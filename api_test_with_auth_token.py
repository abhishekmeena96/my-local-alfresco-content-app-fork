import os
os.environ["no_proxy"] = "localhost,127.0.0.1"
os.environ["NO_PROXY"] = "localhost,127.0.0.1"

import requests

# ─────────────────────────────────────────────────────────────────
# BASE URLs
# ─────────────────────────────────────────────────────────────────
ALFRESCO_HOST = "http://localhost:8080"
AUTH_URL = f"{ALFRESCO_HOST}/alfresco/api/-default-/public/authentication/versions/1/tickets"
BASE_URL = f"{ALFRESCO_HOST}/alfresco/api/-default-/public/alfresco/versions/1"

USERNAME = "admin"
PASSWORD = "admin"


def get_auth_ticket(username, password):
    """
    STEP 0: Authenticate once and get a ticket.
    ─────────────────────────────────────────────────────────────
    API call  : POST /authentication/versions/1/tickets
    Body sent : { "userId": "admin", "password": "admin" }

    Response fields used:
      entry["id"]     → the ticket string e.g. "TICKET_abc123..."
      entry["userId"] → confirms which user authenticated
    ─────────────────────────────────────────────────────────────
    The ticket is then passed as query parameter in all subsequent calls:
      ?alf_ticket=TICKET_xxx
    """
    print(f"[AUTH] POST {AUTH_URL}")
    print(f"[AUTH] Body: userId={username}\n")

    resp = requests.post(
        AUTH_URL,
        json={
            "userId": username,
            "password": password
        }
    )

    resp.raise_for_status()

    data = resp.json()
    ticket = data["entry"]["id"]
    user   = data["entry"]["userId"]

    print(f"[AUTH] ← Ticket received for user: {user}")
    print(f"[AUTH] ← Ticket: {ticket[:20]}...{ticket[-5:]}\n")

    return ticket


def validate_ticket(ticket):
    """Validate the ticket is still active."""
    url = f"{AUTH_URL}/-me-"
    params = {"alf_ticket": ticket}

    print(f"[AUTH] Validating ticket: GET {url}?alf_ticket=***")
    resp = requests.get(url, params=params)
    resp.raise_for_status()

    print(f"[AUTH] ← Ticket valid\n")
    return True


def delete_ticket(ticket):
    """
    Optional: Logout — delete the ticket when done.
    ─────────────────────────────────────────────────────────────
    API call  : DELETE /authentication/versions/1/tickets/-me-?alf_ticket=TICKET_xxx

    Response codes:
      204 → ticket deleted (logged out)
    ─────────────────────────────────────────────────────────────
    """
    url = f"{AUTH_URL}/-me-"
    params = {"alf_ticket": ticket}

    print(f"\n[AUTH] Logging out: DELETE {url}?alf_ticket=***")
    resp = requests.delete(url, params=params)
    resp.raise_for_status()
    print(f"[AUTH] ← Logged out successfully (ticket deleted)")


def get_children(node_id, ticket, folder_only=False):
    """
    Calls: GET /nodes/{nodeId}/children?alf_ticket=TICKET_xxx
    ─────────────────────────────────────────────────────────────
    Query params sent:
      - alf_ticket: the authentication ticket
      - maxItems  : 100 per page
      - skipCount : pagination offset
      - where     : "(isFolder=true)" if folder_only=True

    Response fields used:
      data["list"]["entries"]                    → list of child nodes
      data["list"]["pagination"]["hasMoreItems"] → more pages?
      data["list"]["pagination"]["count"]        → items in this page
      data["list"]["pagination"]["totalItems"]   → total items

    From each entry["entry"]:
      node["id"]                         → node UUID
      node["name"]                       → file/folder name
      node["isFolder"]                   → True if folder
      node["content"]["sizeInBytes"]     → file size (files only)
      node["content"]["mimeType"]        → file type (files only)
    ─────────────────────────────────────────────────────────────
    """
    url = f"{BASE_URL}/nodes/{node_id}/children"
    params = {
        "alf_ticket": ticket,
        "maxItems": 100,
        "skipCount": 0,
    }
    if folder_only:
        params["where"] = "(isFolder=true)"

    all_entries = []
    page = 1

    while True:
        print(f"      [API] GET /nodes/{node_id}/children"
              f" | maxItems={params['maxItems']}"
              f" | skipCount={params['skipCount']}"
              f" | where={params.get('where', 'none')}"
              f" | page={page}"
              f" | alf_ticket=***")

        resp = requests.get(url, params=params)
        resp.raise_for_status()

        data = resp.json()
        entries = data["list"]["entries"]
        pagination = data["list"]["pagination"]

        print(f"      [API] ← {pagination['count']} items"
              f" | total={pagination.get('totalItems', '?')}"
              f" | hasMoreItems={pagination['hasMoreItems']}")

        all_entries.extend(entries)

        if not pagination["hasMoreItems"]:
            break
        params["skipCount"] += pagination["count"]
        page += 1

    return all_entries


def walk_tree(node_id, ticket, path="/", depth=0):
    """
    Recursive tree walker.
    ─────────────────────────────────────────────────────────────
    Recursion flow:
      walk_tree(personal_files_id, ticket)
        → get_children(personal_files_id, ticket)     [depth=0]
          → finds folders and files
        → for each folder found:
          → walk_tree(folder_id, ticket)              [depth=1]
            → get_children(folder_id, ticket)
            → for each subfolder:
              → walk_tree(subfolder_id, ticket)       [depth=2]
                ... continues until no more folders
    ─────────────────────────────────────────────────────────────
    """
    indent = "  " * depth
    print(f"\n{indent}[TREE] depth={depth} | node={node_id}")

    children = get_children(node_id, ticket)

    for item in children:
        node = item["entry"]

        if node["isFolder"]:
            print(f"{indent}📁 {node['name']}"
                  f"  [id: {node['id']}]"
                  f"  path: {path}{node['name']}/")
            # RECURSE into folder
            walk_tree(
                node_id=node["id"],
                ticket=ticket,
                path=f"{path}{node['name']}/",
                depth=depth + 1
            )
        else:
            size = node.get("content", {}).get("sizeInBytes", 0)
            if size < 1024:
                size_str = f"{size} B"
            elif size < 1024 * 1024:
                size_str = f"{size / 1024:.1f} KB"
            else:
                size_str = f"{size / (1024 * 1024):.1f} MB"

            mime = node.get("content", {}).get("mimeType", "unknown")
            print(f"{indent}📄 {node['name']}"
                  f"  [id: {node['id']}]"
                  f"  size: {size_str}"
                  f"  type: {mime}")


# ─────────────────────────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────────────────────────
try:
    # STEP 0: Authenticate once → get ticket
    ticket = get_auth_ticket(USERNAME, PASSWORD)

    # Optional: validate ticket
    validate_ticket(ticket)

    # STEP 1: Get Personal Files node ID via demo folder parentId
    DEMO_NODE_ID = "18659fde-c8f9-4516-a59f-dec8f995164b"
    print(f"[STEP 1] GET /nodes/{DEMO_NODE_ID}?alf_ticket=***")

    resp = requests.get(
        f"{BASE_URL}/nodes/{DEMO_NODE_ID}",
        params={"alf_ticket": ticket}
    )
    resp.raise_for_status()
    entry = resp.json()["entry"]
    personal_files_id = entry["parentId"]

    print(f"[STEP 1] ← name={entry['name']} | parentId={personal_files_id}\n")
    print(f"📂 Personal Files  [id: {personal_files_id}]")
    print(f"{'─' * 60}")

    # STEP 2: Recursively walk the tree
    print(f"\n[STEP 2] Starting recursive tree walk...\n")
    walk_tree(personal_files_id, ticket)

    print(f"\n{'─' * 60}")
    print(f"[DONE] Tree walk complete.")

finally:
    # STEP 3: Always logout — delete ticket when done
    try:
        delete_ticket(ticket)
    except:
        pass  # Ignore errors if ticket already expired