# Alfresco Content Services REST API - Backend Endpoints & Frontend Integration

This document details the Alfresco Content Services (ACS) REST API endpoints that are available when the backend runs at `http://localhost:8080/alfresco` (proxied via `/alfresco` in the frontend). It explains the request/response structure for each endpoint, demonstrates how the Alfresco Digital Frontend (ADF) consumes these APIs under the hood, and shows where in the frontend code these calls originate (or can be extended).

> **Note**: The frontend (`alfresco-content-app`) does not call the REST API directly; it relies on ADF components and services (e.g., `@alfresco/adf-core`, `@alfresco/adf-content-services`) which internally use the Alfresco JS API (`@alfresco/js-api`). This document maps those internal calls to the underlying REST endpoints.

## Table of Contents
1. [API Base & Proxy Configuration](#api-base--proxy-configuration)  
2. [Authentication](#authentication)  
3. [Node Management (Documents & Folders)](#node-management-documents--folders)  
4. [Search](#search)  
5. [Workflow](#workflow)  
6. [Sites](#sites)  
7. [Social Features (Comments, Likes, Tags)](#social-features-comments-likes-tags)  
8. [Versioning & Renditions](#versioning--renditions)  
9. [How ADF Components Map to Endpoints](#how-adf-components-map-to-endpoints)  
10. [Extending / Customizing API Calls](#extending--customizing-api-calls)  
11. [References](#references)  

---  

## API Base & Proxy Configuration  

The frontend proxies requests under `/alfresco` to the backend defined by the environment variable `BASE_URL` (default `http://localhost:8080`).  

**proxy.conf.js**
```js
module.exports = {
  '/alfresco': {
    target: BASE_URL,          // e.g., http://localhost:8080
    secure: false,
    pathRewrite: { '^/alfresco/alfresco': '' },
    changeOrigin: true,
    // …
  }
};
```

Thus a request to `http://localhost:4200/alfresco/api/-default-/public/alfresco/versions/1/nodes/-my-/children` is forwarded to `http://localhost:8080/api/-default-/public/alfresco/versions/1/nodes/-my-/children`.

The Alfresco Public API version used by ADF is **v1** (`/api/-default-/public/alfresco/versions/1`). The `-default-` partition is the default tenant.

### Swagger / API Explorer  

When the backend is running, the interactive API documentation is available at:  
**http://localhost:8080/api-explorer/**  
( Swagger UI showing all endpoints, request/response models, and allowing try‑out. )

---  

## Authentication  

Alfresco supports two authentication mechanisms relevant to this app: **Basic** (default in `app.config.json`) and **OAuth2** (configured but not used unless `authType` changed).  

### Login (Basic)  

- **Endpoint**: `POST /api/-default-/public/auth/versions/1/tickets`  
- **Proxy URL**: `http://localhost:4200/alfresco/api/-default-/public/auth/versions/1/tickets`  
- **Request Body** (JSON):
  ```json
  {
    "userId": "admin",
    "password": "admin"
  }
  ```
- **Response** (201):
  ```json
  {
    "entry": {
      "id": "TICKET_12345abcde",
      "userId": "admin"
    }
  }
  ```
- **Usage**: ADF’s `AuthService` (from `@alfresco/adf-core`) calls the Alfresco JS API method `alfrescoJsApi.login(username, password)`, which under the hood hits this endpoint. The returned ticket is stored and added as the `Alfresco-Ticket` header on subsequent requests.

### Login (OAuth2 – Implicit/Code Flow)  

If `authType` is set to `OAUTH` in `app.config.json`, ADF delegates to OAuth2 endpoints:  
- **Authorization Endpoint**: `{oauth2Host}/auth/realms/alfresco/protocol/openid-connect/auth`  
- **Token Endpoint**: `.../protocol/openid-connect/token`  

These are handled by ADF’s `AuthGuardOAuth` and are outside the scope of the Basic ticket flow.

### Logout  

- **Endpoint**: `DELETE /api/-default-/public/auth/versions/1/tickets/{ticketId}`  
- **Proxy**: `/alfresco/api/-default-/public/auth/versions/1/tickets/{ticketId}`  
- ADF’s `AuthService.logout()` calls this to invalidate the ticket.

> **Frontend Reference**: `app.config.ts` → `provideCoreAuth({ useHash: true })` creates the auth guard that manages ticket lifecycle.  

---  

## Node Management (Documents & Folders)  

Nodes are the core ECM objects (folders, documents, links). Most UI (document list, preview, properties) revolves around node APIs.

### Get Children (Folder Contents)  

- **Endpoint**: `GET /api/-default-/public/alfresco/versions/1/nodes/{nodeId}/children`  
- **Proxy**: `/alfresco/api/-default-/public/alfresco/versions/1/nodes/{nodeId}/children`  
- **Query Parameters** (common):
  - `skipCount` – pagination offset  
  - `maxItems` – page size (default from app config pagination.size = 25)  
  - `include` – aspects/properties to return (e.g., `include=properties`)  
  - `where` – CMIS‑style filter (e.g., `where=(cmis:name like 'report%')`)  
  - `orderBy` – sorting (e.g., `orderBy=cmis:name ASC`)  
- **Response** (200):
  ```json
  {
    "list": {
      "pagination": { "count": 2, "hasMoreItems": false, "totalItems": 2, "skipCount": 0, "maxItems": 100 },
      "entries": [
        {
          "entry": {
            "id": "1234-5678-90ab-cdef",
            "name": "Project Plan.docx",
            "nodeType": "cm:content",
            "isFolder": false,
            "isFile": true,
            "createdAt": "2024-05-01T10:00:00.000Z",
            "modifiedAt": "2024-05-15T14:30:00.000Z",
            "createdByUser": { "id": "admin", "displayName": "Admin User" },
            "modifiedByUser": { "id": "admin", "displayName": "Admin User" },
            "properties": {
              "cm:title": "Project Plan",
              "cm:description": "Q3 project plan",
              "cm:contentSizeInBytes": 102400
            }
          }
        },
        { /* folder entry */ }
      ]
    }
  }
  ```
- **Frontend Use**:  
  The `<adf-document-list>` component (from `@alfresco/adf-content-services`) internally uses the `NodeService.getList()` method, which calls the above endpoint. The component’s `[node]` input (or default `-my-` for the user’s home folder) determines `nodeId`. Pagination, sorting, and filtering are passed through via `[sort]`, `[filter]` etc.

### Create Folder  

- **Endpoint**: `POST /api/-default-/public/alfresco/versions/1/nodes/{parentId}/children`  
- **Request Body**:
  ```json
  {
    "name": "New Folder",
    "nodeType": "cm:folder"
  }
  ```
- **Response** (201): same structure as a node entry (including generated `id`).  
- **Frontend Use**: Triggered via the ADF toolbar’s “Create Folder” button or via custom actions; the `NodeService.createFolder(parentId, name)` method maps to this call.

### Create Document (Upload)  

- **Endpoint**: `POST /api/-default-/public/alfresco/versions/1/nodes/{parentId}/children`  
- **Request**: `multipart/form-data` with:
  - `filedata`: the binary file  
  - `name`: filename  
  - `nodeType`: `cm:content` (optional, inferred)  
  - Optional properties as fields (e.g., `properties={"cm:title":"My Doc"}`)
- **Response** (201): node entry for the uploaded file.  
- **Frontend Use**: `<adf-upload-button>` component (ADF) uses this endpoint internally.

### Get Node Details  

- **Endpoint**: `GET /api/-default-/public/alfresco/versions/1/nodes/{nodeId}`  
- **Query**: `include=properties,path,allowableOperations` (common)  
- **Response**: node entry with selected aspects.  
- **Frontend Use**: Info Drawer (`<adf-info-drawer>`) calls this to display metadata; preview component also needs node info.

### Update Node (Properties)  

- **Endpoint**: `PUT /api/-default-/public/alfresco/versions/1/nodes/{nodeId}`  
- **Request Body** (partial update):
  ```json
  {
    "properties": {
      "cm:title": "Updated Title",
      "cm:description": "New description"
    }
  }
  ```
- **Response**: updated node entry.  
- **Frontend Use**: Inline editing in document list or properties panel uses `NodeService.updateNode(nodeId, { properties: ... })`.

### Delete Node  

- **Endpoint**: `DELETE /api/-default-/public/alfresco/versions/1/nodes/{nodeId}`  
- **Response**: 204 No Content.  
- **Frontend Use**: Delete action in toolbar calls `NodeService.deleteNode(nodeId)`.

---  

## Search  

Alfresco provides a full‑text search endpoint backed by SOLR.

### Search (GET)  

- **Endpoint**: `GET /api/-default-/public/alfresco/versions/1/search`  
- **Query Parameters**:
  - `q` – Lucene‑style query string (e.g., `q=TEXT:"report"` )  
  - `skipCount`, `maxItems` – pagination  
  - `include` – `path`, `properties`, `allowableOperations` etc.  
  - `fields` – list of properties to return (optimizes payload)  
- **Response** (200):
  ```json
  {
    "list": {
      "pagination": { "count": 5, "hasMoreItems": true, ... },
      "entries": [
        {
          "entry": {
            "id": "node-id",
            "name": "filename.pdf",
            "nodeType": "cm:content",
            "isFile": true,
            "properties": { "cm:title": "Report", ... },
            "highlight": {   // if requested
              "cm:content": [ "<em>report</em>" ]
            }
          }
        }
      ]
    }
  }
  ```
- **Frontend Use**:  
  The `<adf-search-bar>` component (with `[searchPlaceholder]`, `[searchButtonLabel]`, etc.) calls the `SearchService.search()` method, which hits this endpoint. Results are fed to an `<adf-search-results>` component that renders a document list using the same node entry structure.

### Search (POST – SQL/Language)  

- **Endpoint**: `POST /api/-default-/public/alfresco/versions/1/search`  
- **Request Body** (example for CMIS query):
  ```json
  {
    "query": {
      "language": "cmis-alfresco",
      "statement": "SELECT * FROM cmis:document WHERE cm:name LIKE 'report%'"
    },
    "skipCount": 0,
    "maxItems": 25
  }
  ```
- **Response**: same structure as GET search.  
- **Frontend Use**: Less common in UI; used by custom actions or the advanced search panel if configured.

---  

## Workflow  

Activiti-based workflow engine exposed via REST.

### Get Process Definitions  

- **Endpoint**: `GET /api/-default-/public/activiti/versions/1/process-definitions`  
- **Query**: `sort`, `size`, `start` (pagination)  
- **Response**:
  ```json
  {
    "data": [
      {
        "id": "reviewProcess:1:5f8c...",
        "name": "Review Process",
        "key": "reviewProcess",
        "version": 1,
        "deploymentId": "6f7d...",
        "resource": "activiti-review-process.bpmn20.xml",
        "description": "Document review workflow",
        "hasStartForm": true,
        "suspended": false,
        "tenantId": "-default-"
      }
    ],
    "total": 12,
    "start": 0,
    "size": 100
  }
  ```
- **Frontend Use**: ADF’s `<adf-process-list>` component (from `@alfresco/adf-process-services`) uses `ProcessService.getProcessDefinitions()` to populate a dropdown for starting a workflow.

### Start Process  

- **Endpoint**: `POST /api/-default-/public/activiti/versions/1/process-instances`  
- **Request Body**:
  ```json
  {
    "processDefinitionId": "reviewProcess:1:5f8c...",
    "name": "Review of Q3 Report",
    "variables": [
      { "name": "nodeId", "value": "1234-5678", "type": "string" },
      { "name": "reviewer", "value": "john.doe", "type": "string" }
    ]
  }
  ```
- **Response** (201):
  ```json
  {
    "id": "processInstanceId",
    "url": "/activiti-app/processes/...",
    ...
  }
  ```
- **Frontend Use**: Clicking “Start Workflow” in the document list toolbar triggers `ProcessService.startProcessInstance(defId, { variables: ... })`.

### Get Tasks (Assigned to User)  

- **Endpoint**: `GET /api/-default-/public/activiti/versions/1/tasks`  
- **Query**: `assignee`, `state`, `sort`, `size`, `start`  
- **Response**: list of task objects with `id`, `name`, `processInstanceId`, `dueDate`, `priority`, `variables`, etc.  
- **Frontend Use**: `<adf-task-list>` component (ADF Process Services) displays the user’s TODO tasks.

### Complete Task  

- **Endpoint**: `POST /api/-default-/public/activiti/versions/1/tasks/{taskId}`  
- **Request Body**:
  ```json
  {
    "action": "complete",
    "variables": [
      { "name": "outcome", "value": "approved", "type": "string" }
    ]
  }
  ```
- **Response**: 200 OK with updated task (now completed).  
- **Frontend Use**: Task form’s “Complete” button calls `TaskService.completeTask(taskId, { variables: ... })`.

---  

## Sites (Optional)  

If the backend has Alfresco Collaboration (Sites) enabled, the following endpoints are available:

- **Get Sites**: `GET /api/-default-/public/alfresco/versions/1/sites`  
- **Get Site Dashboard**: `GET /api/-default-/public/alfresco/versions/1/sites/{siteId}/dashboard`  
- **Get Site Members**: `GET /api/-default-/public/alfresco/versions/1/sites/{siteId}/memberships`  
- **Get Site Content**: `GET /api/-default-/public/alfresco/versions/1/sites/{siteId}/containers/{containerId}/children`  

The frontend does **not** currently use sites (no site‑specific components in `app.routes.ts` or extensions), but ADF provides `<adf-site-finder>`, `<adf-site-dashboard>` etc. if needed.

---  

## Social Features  

### Comments  

- **Get Comments on a Node**: `GET /api/-default-/public/alfresco/versions/1/nodes/{nodeId}/comments`
  - **Query Parameters**:
    - `skipCount` – pagination offset
    - `maxItems` – page size
    - `fields` – list of fields to return
  - **Response** (200):
    ```json
    {
      "list": {
        "pagination": {
          "count": 2,
          "hasMoreItems": false,
          "totalItems": 2,
          "skipCount": 0,
          "maxItems": 100
        },
        "entries": [
          {
            "entry": {
              "id": "comment-id-1",
              "content": "This is a comment",
              "createdAt": "2024-05-01T10:00:00.000Z",
              "createdBy": {
                "id": "user1",
                "displayName": "User One"
              }
            }
          }
        ]
      }
    }
    ```
- **Create a Comment**: `POST /api/-default-/public/alfresco/versions/1/nodes/{nodeId}/comments`
  - **Request Body**:
    ```json
    {
      "content": "This is a comment"
    }
    ```
    *Note: You can also provide a list of comments to create multiple comments at once.*
  - **Response** (201):
    ```json
    {
      "entry": {
        "id": "comment-id-1",
        "content": "This is a comment",
        "createdAt": "2024-05-01T10:00:00.000Z",
        "createdBy": {
          "id": "user1",
          "displayName": "User One"
        }
      }
    }
    ```
- **Update a Comment**: `PUT /api/-default-/public/alfresco/versions/1/nodes/{nodeId}/comments/{commentId}`
  - **Request Body**:
    ```json
    {
      "content": "Updated comment content"
    }
    ```
  - **Response** (200):
    ```json
    {
      "entry": {
        "id": "comment-id-1",
        "content": "Updated comment content",
        "createdAt": "2024-05-01T10:00:00.000Z",
        "updatedAt": "2024-05-01T11:00:00.000Z",
        "createdBy": {
          "id": "user1",
          "displayName": "User One"
        }
      }
    }
    ```
- **Delete a Comment**: `DELETE /api/-default-/public/alfresco/versions/1/nodes/{nodeId}/comments/{commentId}`
  - **Response** (204): No Content
- **Frontend**: `<adf-comments>` component (ADF) uses these calls.

### Likes  

- **Like a Node**: `POST /api/-default-/public/alfresco/versions/1/nodes/{nodeId}/likes`
  - **Request Body**:
    ```json
    {
      "id": "likes",
      "myRating": true
    }
    ```
    *Note: For "myRating" the type is specific to the rating scheme - boolean for likes and integer for star ratings.*
  - **Response** (201):
    ```json
    {
      "entry": {
        "id": "likes",
        "myRating": true,
        "createdAt": "2024-05-01T10:00:00.000Z",
        "createdBy": {
          "id": "user1",
          "displayName": "User One"
        }
      }
    }
    ```
- **Unlike**: `DELETE /api/-default-/public/alfresco/versions/1/nodes/{nodeId}/likes/{personId}`
  - **Response** (204): No Content
- **Frontend**: `<adf-likes>` button.

### Tags  

- **Get Tags on Node**: `GET /api/-default-/public/alfresco/versions/1/nodes/{nodeId}/tags`
  - **Query Parameters**:
    - `skipCount` – pagination offset
    - `maxItems` – page size
    - `fields` – list of fields to return
  - **Response** (200):
    ```json
    {
      "list": {
        "pagination": {
          "count": 2,
          "hasMoreItems": false,
          "totalItems": 2,
          "skipCount": 0,
          "maxItems": 100
        },
        "entries": [
          {
            "entry": {
              "id": "tag-id-1",
              "tag": "review"
            }
          }
        ]
      }
    }
    ```
- **Add Tag**: `POST /api/-default-/public/alfresco/versions/1/nodes/{nodeId}/tags`
  - **Request Body**:
    ```json
    {
      "tag": "review"
    }
    ```
    *Note: You can also provide a list of tags to add multiple tags at once.*
  - **Response** (201):
    ```json
    {
      "entry": {
        "id": "tag-id-1",
        "tag": "review",
        "createdAt": "2024-05-01T10:00:00.000Z",
        "createdBy": {
          "id": "user1",
          "displayName": "User One"
        }
      }
    }
    ```
- **Frontend**: `<adf-tags>` component.

---  

## Versioning  

- **Get Version History**: `GET /api/-default-/public/alfresco/versions/1/nodes/{nodeId}/versions`  
- **Create Version** (checkout/checkin or auto‑version): `POST /api/-default-/public/alfresco/versions/1/nodes/{nodeId}/versions`  
- **Frontend**: Version list in info drawer uses `NodeService.getNodeVersions(nodeId)`.

### Renditions  

- **Get Renditions**: `GET /api/-default-/public/alfresco/versions/1/nodes/{nodeId}/renditions`  
- **Create Rendition** (e.g., thumbnail, pdf): `POST /api/-default-/public/alfresco/versions/1/nodes/{nodeId}/renditions` with `{ "name": "imgpreview", "format": "png" }`  
- **Frontend**: Preview button uses rendition service to request thumbnail or PDF rendition.

---  

## How ADF Components Map to Endpoints  

Below is a quick reference table linking common ADF UI components to the underlying REST calls (via the Alfresco JS API).

| ADF Component | Primary JS API Service | REST Endpoint(s) | Typical Props / Inputs |
|---------------|-----------------------|------------------|------------------------|
| `<adf-login>` | `AuthService` | `/auth/versions/1/tickets` (POST) | `successRoute`, `logoImageUrl` |
| `<adf-toolbar>` (global actions) | various | depends on action (e.g., create folder → `NodeService.createFolder`) | `[title]`, `[menuActions]` |
| `<adf-sidenav>` | `NavigationService` (internal) | N/A (UI only) | `[places]` |
| `<adf-document-list>` | `NodeService` | `/nodes/{nodeId}/children` (GET) <br> `/nodes` (POST for create) | `[node]` (folder id), `[sort]`, `[filter]`, `[contextMenuActions]` |
| `<adf-preview>` | `NodeService` | `/nodes/{nodeId}/content` (GET) <br> `/nodes/{nodeId}/renditions` (GET/POST) | `[nodeId]` or `[node]` |
| `<adf-info-drawer>` | `NodeService` | `/nodes/{nodeId}` (GET) <br> `/nodes/{nodeId}/properties` (PUT) | `[nodeId]` |
| `<adf-search-bar>` + `<adf-search-results>` | `SearchService` | `/search` (GET/POST) | `[placeholder]`, `[searchButtonLabel]` |
| `<adf-upload-button>` | `NodeService` | `/nodes/{parentId}/children` (POST multipart) | `[folderNodeId]` |
| `<adf-task-list>` | `TaskService` (Activiti) | `/tasks` (GET) <br> `/tasks/{taskId}` (POST) | `[appName]` |
| `<adf-process-list>` | `ProcessService` | `/process-definitions` (GET) <br> `/process-instances` (POST) | `[appName]` |
| `<adf-comments>` | `CommentService` | `/nodes/{nodeId}/comments` (GET/POST) | `[nodeId]` |
| `<adf-likes>` | `LikeService` | `/nodes/{nodeId}/likes` (POST/DELETE) | `[nodeId]` |
| `<adf-tags>` | `TagService` | `/nodes/{nodeId}/tags` (GET/POST) | `[nodeId]` |

All services are Angular injectables provided by ADF modules (e.g., `NodeService` from `@alfresco/adf-content-services`). The JS API singleton (`alfrescoJsApi`) is wrapped by these services, handling ticket authentication automatically.

---  

## Extending / Customizing API Calls  

If you need to call a backend endpoint that is not covered by existing ADF services (e.g., a custom microservice or a non‑standard Alfresco endpoint), you have two main approaches:

### 1. Use the Alfresco JS API Directly  

Inject the `AlfrescoJsApi` token (exposed via `@alfresco/js-api`) into your service/component and call its methods. Example:

```typescript
import { AlfrescoJsApi } from '@alfresco/js-api';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CustomApiService {
  constructor(private jsApi: AlfrescoJsApi) {}

  getCustomReport(reportId: string) {
    // Calls GET /api/-default-/public/your-module/versions/1/reports/{reportId}
    return this.jsApi.core.yourModuleApi.getReport(reportId);
  }
}
```

You would need to generate or install the appropriate JS API extension module for your custom backend.

### 2. Call `$http` / Angular `HttpClient` Manually  

For complete freedom (e.g., proxying to a different service), use Angular’s `HttpClient`. Remember to forward the Alfresco ticket if the target requires it:

```typescript
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AlfrescoAuthenticationService } from '@alfresco/adf-core';

@Injectable({ providedIn: 'root' })
export class ProxyService {
  constructor(
    private http: HttpClient,
    private authService: AlfrescoAuthenticationService
  ) {}

  getFromExternal(url: string) {
    const ticket = this.authService.getEcmTicket();
    const headers = ticket ? { 'Alfresco-Ticket': ticket } : {};
    return this.http.get(url, { headers });
  }
}
```

### 3. Extend Existing ADF Service (Decorator Pattern)  

Create a wrapper that delegates to the original ADF service but adds pre/post‑processing:

```typescript
import { NodeService } from '@alfresco/adf-content-services';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ExtendedNodeService {
  constructor(private nodeService: NodeService) {}

  getChildrenWithCustomFields(nodeId: string) {
    return this.nodeService.getNodeChildren(nodeId, {
      include: ['properties', 'custom:metadata']
    });
  }
}
```

Then provide `ExtendedNodeService` in `app.config.ts` providers (or via `provideApplicationExtensions`) to override the token.

---  

## References  

- [Alfresco Public API Reference (v1)](https://github.com/Alfresco/alfresco-js-api/blob/master/src/alfrescoJsApi.js)  
- [ADF Component Catalog](https://alfresco.github.io/adf-component-catalog/)  
- [ADF Documentation – Extending ADF](https://github.com/Alfresco/alfresco-ng2-components/blob/master/docs/extending/README.md)  
- [Proxy Configuration – `app/src/proxy.conf.js`]  
- [App Configuration – `app/src/app.config.ts`]  
- [Understanding the Frontend – see `@docs/APP-UNDERSTANDING.md`]  

---  

*This document was generated by analyzing the frontend codebase, the Alfresco Public API specification, and the ADF library mappings. For the most accurate and up‑to‑date endpoint details, always consult the running backend’s Swagger UI at **http://localhost:8080/api-explorer/**.*  