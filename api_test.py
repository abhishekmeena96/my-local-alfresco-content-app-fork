import os
import requests

# MUST be set before requests is used - tells Python to bypass proxy for localhost
os.environ["no_proxy"] = "localhost,127.0.0.1"
os.environ["NO_PROXY"] = "localhost,127.0.0.1"


# ─────────────────────────────────────────────────────────────────
# BASE URL  : http://localhost:8080
#             /alfresco                  → Alfresco web app context
#             /api                       → REST API entry point
#             /-default-                 → tenant (default tenant)
#             /public                    → public API scope
#             /alfresco                  → API family
#             /versions/1                → API version 1
# ─────────────────────────────────────────────────────────────────
BASE_URL = "http://localhost:8080/alfresco/api/-default-/public/alfresco/versions/1"
AUTH = ("admin", "admin")  # (username, password) sent as HTTP Basic Auth header


def get_children(node_id, folder_only=False):
    """
    Calls: GET /nodes/{nodeId}/children
    ─────────────────────────────────────────────────────────────
    Query params sent:
      - maxItems  : how many results per page (100 here)
      - skipCount : offset for pagination (starts at 0, increments by count)
      - where     : optional filter → "(isFolder=true)" if folder_only=True

    Response JSON structure used:
      data["list"]["entries"]              → list of child nodes (each is {"entry": {...}})
      data["list"]["pagination"]["hasMoreItems"] → True if more pages exist
      data["list"]["pagination"]["count"]       → number of items in current page

    From each entry["entry"] we later use:
      node["id"]        → unique node identifier (UUID)
      node["name"]      → file or folder name
      node["isFolder"]  → True if folder, False if file
      node["isFile"]    → True if file
      node["content"]["sizeInBytes"] → file size in bytes (files only)
      node["content"]["mimeType"]    → file MIME type e.g. image/png (files only)
    ─────────────────────────────────────────────────────────────
    Pagination loop:
      1. Call API with current skipCount
      2. Collect entries
      3. If hasMoreItems=True → increment skipCount by count → repeat
      4. If hasMoreItems=False → stop loop, return all collected entries
    """

    url = f"{BASE_URL}/nodes/{node_id}/children"

    params = {
        "maxItems": 100,   # max results per API call
        "skipCount": 0,    # start from first result
    }
    if folder_only:
        params["where"] = "(isFolder=true)"

    all_entries = []
    page = 1

    while True:
        # ── API CALL ──────────────────────────────────────────────
        # GET /nodes/{node_id}/children
        #   ?maxItems=100
        #   &skipCount={current offset}
        #   &where=(isFolder=true)  ← only if folder_only=True
        print(f"      [API] GET /nodes/{node_id}/children"
              f" | maxItems={params['maxItems']}"
              f" | skipCount={params['skipCount']}"
              f" | where={params.get('where', 'none')}"
              f" | page={page}")

        resp = requests.get(url, auth=AUTH, params=params)

        # ── RESPONSE ──────────────────────────────────────────────
        # HTTP 200 → success
        # HTTP 401 → wrong credentials
        # HTTP 403 → no permission
        # HTTP 404 → nodeId does not exist
        # HTTP 503 → proxy issue or Alfresco not running
        resp.raise_for_status()

        data = resp.json()
        entries = data["list"]["entries"]
        pagination = data["list"]["pagination"]

        # ── RESPONSE PARAMS USED ──────────────────────────────────
        # pagination["count"]        → items returned in this page
        # pagination["hasMoreItems"] → whether more pages exist
        # pagination["totalItems"]   → total items in folder
        print(f"      [API] ← {pagination['count']} items returned"
              f" | totalItems={pagination.get('totalItems', '?')}"
              f" | hasMoreItems={pagination['hasMoreItems']}")

        all_entries.extend(entries)

        # If more pages exist, move skipCount forward and fetch next page
        if not pagination["hasMoreItems"]:
            break
        params["skipCount"] += pagination["count"]
        page += 1

    return all_entries


def walk_tree(node_id, path="/", depth=0):
    """
    Recursive function that walks the folder tree.
    ─────────────────────────────────────────────────────────────
    How recursion works:
      1. Call get_children(node_id)   → get all children of current node
      2. Loop through each child:
           a. If child isFolder=True:
              - Print folder info
              - Call walk_tree(child_id, ...)  ← RECURSE deeper into folder
           b. If child isFile=True:
              - Print file info (no recursion, files have no children)
      3. Recursion unwinds back up the tree once all children are processed

    depth param controls indentation:
      depth=0 → top level folders in Personal Files
      depth=1 → contents of those folders
      depth=2 → contents of subfolders
      ... and so on
    ─────────────────────────────────────────────────────────────
    Response fields used for display:
      node["name"]                       → displayed name
      node["id"]                         → displayed node ID
      node["isFolder"]                   → routing to folder vs file display
      node["content"]["sizeInBytes"]     → converted to B / KB / MB
      node["content"]["mimeType"]        → file type e.g. image/png
    """

    indent = "  " * depth
    print(f"\n{indent}[TREE] Fetching children of node: {node_id} (depth={depth})")

    children = get_children(node_id)

    for item in children:
        # Each item is {"entry": { id, name, isFolder, isFile, content, ... }}
        node = item["entry"]

        if node["isFolder"]:
            # ── FOLDER ───────────────────────────────────────────
            # Display folder, then recurse into it
            print(f"{indent}📁 {node['name']}"
                  f"  [id: {node['id']}]"
                  f"  path: {path}{node['name']}/")

            # ── RECURSIVE CALL ───────────────────────────────────
            # Walk into this folder by passing its id as the new node_id
            # depth+1 increases indentation for children
            walk_tree(
                node_id=node["id"],
                path=f"{path}{node['name']}/",
                depth=depth + 1
            )

        else:
            # ── FILE ─────────────────────────────────────────────
            # node["content"] contains sizeInBytes and mimeType
            # node["content"] may be missing for some node types so use .get()
            size = node.get("content", {}).get("sizeInBytes", 0)

            # Convert bytes to human readable
            if size < 1024:
                size_str = f"{size} B"
            elif size < 1024 * 1024:
                size_str = f"{size / 1024:.1f} KB"
            else:
                size_str = f"{size / (1024 * 1024):.1f} MB"

            # node["content"]["mimeType"] e.g. image/png, application/pdf
            mime = node.get("content", {}).get("mimeType", "unknown")

            print(f"{indent}📄 {node['name']}"
                  f"  [id: {node['id']}]"
                  f"  size: {size_str}"
                  f"  type: {mime}")


# ─────────────────────────────────────────────────────────────────
# STEP 1: Find Personal Files node ID
# ─────────────────────────────────────────────────────────────────
# We know the demo folder's node ID from the browser URL.
# Calling GET /nodes/{DEMO_NODE_ID} returns the demo node's info.
# From that response we extract entry["parentId"] which is the
# Personal Files folder node ID.
#
# API call  : GET /nodes/18659fde-c8f9-4516-a59f-dec8f995164b
# Response fields used:
#   entry["parentId"] → node ID of the Personal Files folder
#   entry["name"]     → should be "demo"
# ─────────────────────────────────────────────────────────────────
DEMO_NODE_ID = "18659fde-c8f9-4516-a59f-dec8f995164b"

print(f"[STEP 1] GET /nodes/{DEMO_NODE_ID}")
print(f"         Purpose: find parentId = Personal Files node ID\n")

resp = requests.get(f"{BASE_URL}/nodes/{DEMO_NODE_ID}", auth=AUTH)

# Response used:
#   resp.json()["entry"]["parentId"] → Personal Files node ID
#   resp.json()["entry"]["name"]     → "demo" (confirms correct node)
resp.raise_for_status()
entry = resp.json()["entry"]
personal_files_id = entry["parentId"]

print(f"[STEP 1] ← Response: name={entry['name']} | parentId={personal_files_id}\n")
print(f"📂 Personal Files  [id: {personal_files_id}]")
print(f"{'─' * 60}")

# ─────────────────────────────────────────────────────────────────
# STEP 2: Recursively walk the tree from Personal Files
# ─────────────────────────────────────────────────────────────────
# walk_tree calls get_children on each folder it finds
# get_children calls GET /nodes/{nodeId}/children for each folder
#
# Call chain example:
#   walk_tree(personal_files_id)
#     → get_children(personal_files_id)      [depth=0]
#       → finds: demo/, Data Dictionary/, ...
#     → walk_tree(demo_id)                   [depth=1]
#       → get_children(demo_id)
#         → finds: 1.png, 1-1.png
#     → walk_tree(data_dict_id)              [depth=1]
#       → get_children(data_dict_id)
#         → finds: Scripts/, ...
#       → walk_tree(scripts_id)              [depth=2]
#         → get_children(scripts_id)
#           → finds: script files ...
# ─────────────────────────────────────────────────────────────────
print(f"\n[STEP 2] Starting recursive tree walk from Personal Files...\n")
walk_tree(personal_files_id)
print(f"\n{'─' * 60}")
print(f"[DONE] Tree walk complete.")