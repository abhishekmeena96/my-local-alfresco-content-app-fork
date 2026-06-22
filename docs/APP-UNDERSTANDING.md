# Alfresco Content App - Architecture & Customization Guide

This document provides a detailed walkthrough of the Alfresco Content Application codebase, explaining how the frontend is built using Alfresco Digital Frontend (ADF), how the application boots, how routing works, which backend APIs are invoked, and how developers can create their own custom frontend components.

## Table of Contents
1. [Project Overview](#project-overview)
2. [Dependencies & Build Setup](#dependencies--build-setup)
3. [Application Bootstrap](#application-bootstrap)
4. [Configuration](#configuration)
5. [Routing & Navigation](#routing--navigation)
6. [Core Components](#core-components)
7. [Extension Mechanism](#extension-mechanism)
8. [Styling & Theming](#styling--theming)
9. [Backend API Interaction](#backend-api-interaction)
10. [Creating Custom Frontend Components](#creating-custom-frontend-components)
11. [Further Reading](#further-reading)

---

## Project Overview

The Alfresco Content App is a single‑page Angular application that leverages the **Alfresco Digital Frontend (ADF)** library suite to provide ready‑to‑use UI components for interacting with Alfresco Content Services (ECM), Alfresco Office Services (AOS), and related capabilities.

- **Framework**: Angular 19 (standalone components)
- **UI Library**: Angular Material + ADF components
- **State Management**: NGXS (via `@ngrx/store` etc.) – observed in `package.json`
- **Translation**: `@ngx-translate/core`
- **Build Tool**: Nx (monorepo‑style commands) though the source resides in a single `app/` folder.

Key ADF npm packages (see `package.json`):
- `@alfresco/adf-core` – core services, authentication, routing, shell
- `@alfresco/adf-content-services` – ECM‑specific UI (document list, preview, etc.)
- `@alfresco/adf-extensions` – extension points for custom logic
- `@alfresco/js-api` – low‑level JavaScript wrapper for Alfresco REST APIs

## Dependencies & Build Setup

```json
{
  "name": "alfresco-content-app",
  "version": "7.5.0",
  "license": "LGPL-3.0",
  "scripts": {
    "start": "nx serve content-ce",
    "build": "nx build content-ce",
    "test": "nx test",
    "lint": "nx run-many --all --target=lint",
    // … many Nx‑powered CI scripts
  },
  "dependencies": {
    "@alfresco/adf-core": "8.6.0-25384976868",
    "@alfresco/adf-content-services": "8.6.0-25384976868",
    "@alfresco/adf-extensions": "8.6.0-25384976868",
    "@alfresco/js-api": "9.6.0-25384976868",
    "@angular/*": "19.2.x",
    "@angular/material": "19.2.19",
    "@ngrx/store": "19.2.1",
    "rxjs": "7.8.2",
    // …
  },
  "devDependencies": {
    "@alfresco/adf-cli": "8.6.0-25384976868",
    "@nx/angular": "22.5.4",
    "@angular-eslint/*": "...",
    "typescript": "5.8.2",
    // …
  }
}
```

The app is built and served via Nx targets (`nx serve content-ce`). The `nx.json` defines caching and target defaults.

## Application Bootstrap

`src/main.ts` is the entry point:

```typescript
import { enableProdMode } from '@angular/core';
import { environment } from './environments/environment';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.components';
import { AppConfig } from './app/app.config';

if (environment.production) { enableProdMode(); }

(async () => {
  await bootstrapApplication(AppComponent, AppConfig);
})();
```

- **`bootstrapApplication`** launches the standalone `AppComponent`.
- **`AppConfig`** (see next section) supplies Angular providers via the `ApplicationConfig` object.

## Configuration

Configuration is split between a JSON file (`app.config.json`) and a TypeScript provider file (`app.config.ts`).

### app.config.json

Contains the majority of runtime settings:
- **Hosts**: `ecmHost`, `aosHost`, `baseShareUrl`
- **Authentication**: `authType` (BASIC), OAuth2 configuration
- **Plugins**: enables/disables ADF plugins (folder rules, AOS, tags, categories, knowledge retrieval)
- **Locale & pagination**
- **UI settings**: sideNav, date formats, file exclusions, content‑metadata presets, search‑header configuration, viewer options, etc.
- **Schema reference**: `"$schema": "../../node_modules/@alfresco/adf-core/app.config.schema.json"` enables IDE autocompletion.

### app.config.tsdocker

Creates an Angular `ApplicationConfig` that registers essential providers:

| Provider | Purpose |
|----------|---------|
| `provideCoreAuth({ useHash: true })` | Sets up ADF authentication service, guards, token storage |
| `provideAppConfig()` | Loads `app.config.json` and makes it injectable |
| `importProvidersFrom(ContentServiceExtensionModule)` | Adds ADF Content Services module (document list, preview, etc.) |
| `provideI18N({ assets: [['app','assets']] })` | Configures ngx‑translate to load translation files |
| `provideContentAppExtensions()` | Registers UI extensions shipped with the content app (e.g., actions, views) |
| `provideApplicationExtensions()` | (from `extensions.module.ts`) adds custom extensions: AOS, folder‑rules, about, dev‑mode flag |
| `provideRouter(APP_ROUTES, withHashLocation())` | Defines application routes (see Routing section) |
| `provideShellRoutes(CONTENT_LAYOUT_ROUTES)` | **Key** – injects ADF’s shell layout routes (toolbar, sidenav, content area) |
| Various Angular Material default option providers | Snack‑bar, form‑field appearance |
| Locale registration | Registers many locale files for date/number pipes |

### Extensions Module (`extensions.module.ts)

```typescript
export function provideApplicationExtensions(): (Provider | EnvironmentProviders)[] {
  return [
    ...provideAboutExtension(),
    ...provideAosExtension(),
    ...provideFolderRulesExtension(),
    { provide: PACKAGE_JSON, useValue: packageJson },
    { provide: DEV_MODE_TOKEN, useValue: !environment.production }
  ];
}
```

- **`provideAboutExtension`** – shows version/info dialog.
- **`provideAosExtension`** – enables Alfresco Office Services (online edit).
- **`provideFolderRulesExtension`** – adds folder‑rules UI.
- Allows the app to toggle features via environment flags.

## Routing & Navigation

### Defined Routes (`app.routes.ts`)

```typescript
import { AppLoginComponent } from './components/login/app-login.component';

export const APP_ROUTES = [
  {
    path: 'login',
    component: AppLoginComponent,
    data: { title: 'APP.SIGN_IN' }
  }
];
```

Only the login route is explicitly declared. After successful authentication, ADF’s **shell routes** take over.

### Shell Routes (`CONTENT_LAYOUT_ROUTES`)

Imported from `@alfresco/aca-content` and added via `provideShellRoutes(CONTENT_LAYOUT_ROUTES)` in `app.config.ts`. These routes provide:

- **Root path (`/`)** – redirects to `/personal-files` (the default start location)
- **Personal Files** – displays the user’s home folder via `<adf-document-list>`
- **Shared Files, Recent, Trash, etc.**
- **Admin Console** (if user has rights)
- **Settings** – profile, preferences, etc.
- **Dynamic feature routes** – plugins can inject additional routes (e.g., workflow, governance)

The shell renders a consistent layout:
- **Toolbar** (global actions, search, user menu)
- **Side Navigation** (folders, sites, favorites)
- **Main Content Area** – outlet where the route’s component is displayed
- **Info Drawer** (slidable panel for item details)

All these UI pieces are built from ADF components (e.g., `<adf-toolbar>`, `<adf-sidenav>`, `<adf-info-drawer>`).

## Core Components

### AppComponent (`app.components.ts`)

```typescript
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [RouterOutlet]
})
export class AppComponent {
  private readonly appService = inject(AppService);
  constructor() {
    const matIconRegistry = inject(MatIconRegistry);
    this.appService.init();          // initializes shared app service (title, etc.)
    matIconRegistry.setDefaultFontSetClass('material-icons-outlined');
  }
}
```

- **Template** (`app.component.html`) contains only `<router-outlet />`, meaning the entire UI is rendered by the routed component (login or shell layout).
- Uses **standalone component** API (Angular 14+), no NgModule needed.

### LoginComponent (`app-login.component.ts`)

```typescript
@Component({
  imports: [LoginComponent from '@alfresco/adf-core', TranslatePipe],
  templateUrl: './app-login.component.html',
  styles: [`.adf-login { background-color: var(--theme-white-background); }`],
  encapsulation: ViewEncapsulation.None
})
export class AppLoginComponent {
  settings = inject(AppSettingsService);
}
```

- Delegates the actual login UI to ADF’s `<adf-login>` component (see template).
- Injects `AppSettingsService` to retrieve copyright text for translation.
- Custom styling overrides the login background via CSS variable.

#### Login Template (`app-login.component.html`)

```html
<adf-login
  [copyrightText]="settings.appCopyright | translate"
  successRoute="/personal-files"
  logoImageUrl="./assets/images/updated-alfresco-logo.svg"
  backgroundImageUrl="./assets/images/Wallpaper-BG-generic.svg"
  [showRememberMe]="false"
  [showLoginActions]="false" />
```

Properties:
- `successRoute`: where to go after login (handled by shell routes)
- `logoImageUrl` / `backgroundImageUrl`: assets from `src/assets/images`
- `showRememberMe` / `showLoginActions`: UI toggles

## Extension Mechanism

ADF provides **extension points** that let you inject or replace UI without forking the library:

1. **Providers** – as seen in `app.config.ts`, you can add custom services or replace tokens.
2. **Extension Modules** – e.g., `ContentServiceExtensionModule` adds document‑list, preview, etc.
3. **Extension Points in UI** – many ADF components expose `*content` or `*action` template slots.
4. **Custom Routes** – add entries to the router configuration (via `provideRouter` or `provideShellRoutes` extensions).
5. **Actions & Views** – define new actions (buttons) or views (alternative layouts) that appear in document‑list toolbars or info drawers.

The `extensions.module.ts` shows how to register provider‑based extensions (AOS, folder rules, about). UI‑based extensions would be added by importing component modules and declaring them in the `providers` array or via `importProvidersFrom`.

## Styling & Theming

- Global stylesheet: `src/styles.scss` imports Material Icons and Open Sans font.
- Theme variables are exposed via CSS custom properties (e.g., `--theme-white-background`). ADF components use these variables for dark/light mode switching.
- Component‑specific SCSS files (e.g., `app.component.scss`, `app-login.component.scss`) allow scoped overrides.
- To create a dark theme, override the ADF theme selectors or use the built‑in theme service (`AdfThemeService`).

## Backend API Interaction

Although the frontend code rarely calls REST directly, ADF services internally use the **Alfresco JS API** (`@alfresco/js-api`). The Alfresco REST API follows RESTful principles and provides endpoints for all core ECM functionality.

### Key API Endpoints

The Alfresco REST API (version 1) is accessible via the base path: `/api/-default-/public/alfresco/versions/1`

#### Node Management (Documents & Folders)
Nodes are the core ECM objects (folders, documents, links). Most UI (document list, preview, properties) revolves around node APIs.

**Get Children (Folder Contents)**
- **Endpoint**: `GET /nodes/{nodeId}/children`
- **Parameters**:
  - `nodeId` (path): Node identifier (can use aliases like `-my-`, `-shared-`, `-root-`)
  - `skipCount` (query): Pagination offset (default: 0)
  - `maxItems` (query): Page size (default: 100)
  - `include` (query): Comma-separated list of fields to include (e.g., `properties`, `allowableOperations`, `path`)
  - `where` (query): CMIS-style filter (e.g., `(cmis:name like 'report%')`)
  - `orderBy` (query): Sorting (e.g., `cmis:name ASC`)
- **Response**: Paginated list of node entries
- **ADF Mapping**: `<adf-document-list>` component uses `NodeService.getList()` which calls this endpoint

**Create Folder**
- **Endpoint**: `POST /nodes/{parentId}/children`
- **Request Body**:
  ```json
  {
    "name": "Folder Name",
    "nodeType": "cm:folder"
  }
  ```
- **Response**: Created node entry
- **ADF Mapping**: `NodeService.createFolder(parentId, name)`

**Create Document (Upload)**
- **Endpoint**: `POST /nodes/{parentId}/children`
- **Request**: `multipart/form-data` with:
  - `filedata`: Binary file
  - `name`: Filename
  - `nodeType`: `cm:content` (optional)
  - Optional properties as form fields
- **Response**: Created node entry
- **ADF Mapping**: `<adf-upload-button>` component

**Get Node Details**
- **Endpoint**: `GET /nodes/{nodeId}`
- **Parameters**: Same as Get Children plus `nodeId` path parameter
- **Common Includes**: `properties`, `path`, `allowableOperations`
- **Response**: Node entry with requested details
- **ADF Mapping**: `<adf-info-drawer>` component uses `NodeService.getNode(nodeId)`

**Update Node Properties**
- **Endpoint**: `PUT /nodes/{nodeId}`
- **Request Body** (partial update):
  ```json
  {
    "properties": {
      "cm:title": "Updated Title",
      "cm:description": "New description"
    }
  }
  ```
- **Response**: Updated node entry
- **ADF Mapping**: Inline editing uses `NodeService.updateNode(nodeId, { properties: ... })`

**Delete Node**
- **Endpoint**: `DELETE /nodes/{nodeId}`
- **Response**: 204 No Content
- **ADF Mapping**: Delete action uses `NodeService.deleteNode(nodeId)`

#### Social Features

**Comments**
- **Get Comments**: `GET /nodes/{nodeId}/comments`
  - Parameters: `nodeId`, `skipCount`, `maxItems`, `fields`
  - Response: Paginated list of comments
- **Create Comment**: `POST /nodes/{nodeId}/comments`
  - Request: `{ "content": "Comment text" }` or array for multiple comments
  - Response: Created comment entry
- **Update Comment**: `PUT /nodes/{nodeId}/comments/{commentId}`
  - Request: Updated comment object
- **Delete Comment**: `DELETE /nodes/{nodeId}/comments/{commentId}`
  - Response: 204 No Content
- **ADF Mapping**: `<adf-comments>` component

**Ratings/Likes**
- **Get Ratings**: `GET /nodes/{nodeId}/ratings`
  - Parameters: `nodeId`, `skipCount`, `maxItems`, `fields`
  - Response: Paginated list of ratings
- **Create Rating**: `POST /nodes/{nodeId}/ratings`
  - Request: 
    ```json
    {
      "id": "likes",
      "myRating": true
    }
    ```
    (for likes) or 
    ```json
    {
      "id": "fiveStar",
      "myRating": 4
    }
    ```
    (for star ratings)
  - Response: Created rating entry
- **Delete Rating**: `DELETE /nodes/{nodeId}/ratings/{ratingId}`
  - Response: 204 No Content
- **ADF Mapping**: `<adf-likes>` component

**Tags**
- **Get Tags**: `GET /nodes/{nodeId}/tags`
  - Parameters: `nodeId`, `skipCount`, `maxItems`, `fields`
  - Response: Paginated list of tags
- **Add Tag**: `POST /nodes/{nodeId}/tags`
  - Request: `{ "tag": "tag-name" }` or array for multiple tags
  - Response: Created tag entry
- **ADF Mapping**: `<adf-tags>` component

#### Search
- **Search (GET)**: `GET /search`
  - Parameters: `q` (Lucene query), `skipCount`, `maxItems`, `include`, `fields`
  - Response: Paginated list of search results with highlighting
- **Search (POST)**: `POST /search`
  - Request Body: 
    ```json
    {
      "query": {
        "language": "afts",
        "statement": "TEXT:\"test\""
      },
      "skipCount": 0,
      "maxItems": 25
    }
    ```
  - Response: Same structure as GET search
- **ADF Mapping**: `<adf-search-bar>` + `<adf-search-results>` components use `SearchService.search()`

#### Versioning
- **Get Version History**: `GET /nodes/{nodeId}/versions`
  - Response: Paginated list of versions
- **Create Version**: `POST /nodes/{nodeId}/versions`
  - Response: Created version entry
- **ADF Mapping**: Version list in info drawer uses `NodeService.getNodeVersions(nodeId)`

#### Renditions
- **Get Renditions**: `GET /nodes/{nodeId}/renditions`
  - Response: List of available renditions
- **Create Rendition**: `POST /nodes/{nodeId}/renditions`
  - Request: 
    ```json
    {
      "name": "imgpreview",
      "format": "png"
    }
    ```
  - Response: Created rendition info
- **ADF Mapping**: Preview button uses rendition service to request thumbnail/PDF

#### Authentication
- **Login (Basic)**: `POST /auth/versions/1/tickets`
  - Request: `{ "userId": "username", "password": "password" }`
  - Response: `{ "entry": { "id": "TICKET_...", "userId": "..." } }`
  - ADF Mapping: `AuthService.login()` stores ticket and adds `Alfresco-Ticket` header to requests
- **Logout**: `DELETE /auth/versions/1/tickets/{ticketId}`
  - Response: 204 No Content
  - ADF Mapping: `AuthService.logout()`

All requests are automatically proxied through the Angular CLI proxy (`proxy.conf.js`) in development to avoid CORS, pointing to a local Alfresco stack defined by the `BASE_URL` environment variable.

## Creating Custom Frontend Components

Below is a step‑by‑step guide to add a new custom component (e.g., a welcome banner) and make it reachable via a new route (`/welcome`).

### Step 1 – Generate the Component

Using Angular CLI (or manually):

```bash
ng generate component welcome --standalone --skip-tests
```

This creates:
- `src/app/welcome/welcome.component.ts`
- `src/app/welcome/welcome.component.html`
- `src/app/welcome/welcome.component.scss`

### Step 2 – Implement the Component

**welcome.component.ts**

```typescript
import { Component } from '@angular/core';
import { MatCard } from '@angular/material/card';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [MatCard],
  templateUrl: './welcome.component.html',
  styleUrls: ['./welcome.component.scss']
})
export class WelcomeComponent {
  title = 'Welcome to Alfresco Content App!';
  subtitle = 'This is a custom component demonstrating extension.';
}
```

**welcome.component.html**

```html
<mat-card class="welcome-card">
  <mat-card-title>{{ title }}</mat-card-title>
  <mat-card-subtitle>{{ subtitle }}</mat-card-subtitle>
  <mat-card-content>
    <p>You can replace this with any custom UI – charts, external widgets, etc.</p>
  </mat-card-content>
</mat-card>
```

**welcome.component.scss** (optional styling)

```scss
.welcome-card {
  max-width: 600px;
  margin: 2rem auto;
  text-align: center;
}
```

### Step 3 – Add a Route

Option A – **Add to APP_ROUTES** (if you want the route to be available before login – not recommended for protected UI).

Edit `src/app/app.routes.ts`:

```typescript
import { WelcomeComponent } from './welcome/welcome.component';

export const APP_ROUTES = [
  { path: 'login', component: AppLoginComponent, data: { title: 'APP.SIGN_IN' } },
  { path: 'welcome', component: WelcomeComponent, data: { title: 'APP.WELCOME' } }
];
```

Option B – **Add via Shell Routes Extension** (preferred for UI that should appear inside the ADF shell, i.e., after login).

Create a file `src/app/custom-routes.ts`:

```typescript
import { Routes } from '@angular/router';
import { WelcomeComponent } from './welcome/welcome.component';

export const CUSTOM_ROUTES: Routes = [
  {
    path: 'welcome',
    component: WelcomeComponent,
    data: { title: 'APP.WELCOME', icon: 'home' } // icon for sidenav if desired
  }
];
```

Then provide these routes in `app.config.ts` alongside the existing shell routes:

```typescript
import { CUSTOM_ROUTES } from './custom-routes';
// ... inside AppConfig providers array:
provideShellRoutes([...CONTENT_LAYOUT_ROUTES, ...CUSTOM_ROUTES]),
```

### Step 4 – Provide Any Required Services (Optional)

If your component needs a custom service, create it and add it to the providers array in `app.config.ts` or create a dedicated extension module similar to `extensions.module.ts`.

### Step 5 – Build & Test

```bash
npm start   # or nx serve content-ce
```

Navigate to `http://localhost:4200/#/welcome` (hash‑location enabled). You should see your custom card.

### Step 6 – Make It Appear in the UI (Optional)

To surface the new route in the side navigation, you can extend the `SideNavService` or use the `provideShellSettings` extension to add a nav item. Refer to ADF docs for **Shell Settings Extension**.

### Alternative: Inline Extension via Component Content

If you only want to add a small widget inside an existing ADF view (e.g., the header), you can use the **content projection** slots offered by many ADF components:

```html
<adf-toolbar>
  <div adf-toolbar-content>
    <app-welcome></app-welcome>
  </div>
</adf-toolbar>
```

This approach avoids touching routes and leverages ADF’s extension points.

## Further Reading

- **ADF Documentation**: https://github.com/Alfresco/alfresco-ng2-components (official docs)
- **ADF Components Reference**: https://alfresco.github.io/adf-component-catalog/
- **Extension Points Guide**: see `docs/extending/` in this repository (already present)
- **Theming**: https://github.com/Alfresco/alfresco-ng2-components#theming
- **Authentication Deep Dive**: look at `@alfresco/adf-core/lib/services/auth.service.ts`
- **Proxy Configuration**: `app/src/proxy.conf.js` (maps `/api/*` to backend)

## Summary

- The app boots a standalone `AppComponent` that merely renders a `<router-outlet>`.
- Authentication and core services are bootstrapped via providers in `app.config.ts`.
- After login, ADF supplies a full shell layout (`CONTENT_LAYOUT_ROUTES`) offering toolbar, sidenav, content area, and info drawer.
- All UI building blocks are ADF components (`<adf-login>`, `<adf-document-list>`, `<adf-toolbar>`, etc.) which internally call Alfresco REST endpoints via the JS API.
- Custom functionality is added by:
  - Creating Angular standalone components.
  - Adding routes (either to `APP_ROUTES` for public pages or via `provideShellRoutes` for shell‑integrated pages).
  - Registering provider‑based extensions in `extensions.module.ts` or directly in `app.config.ts`.
  - Leveraging ADF’s content projection slots for inline enhancements.
- Styling is handled through global SCSS and component‑scoped files, with CSS custom properties for theme flexibility.

With this foundation you can now explore the existing ADF components, replace or extend them, and build sophisticated custom extensions that seamlessly integrate into the Alfresco Content App experience.