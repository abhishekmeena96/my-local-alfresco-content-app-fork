# Chapter 2: Routing & Layout Bootstrap — Full Detailed Guide

This file contains the complete, line-by-line explanation of how the Alfresco Content Application boots up, sets up routing, wraps every page in a shell layout, and renders the final screen with header, sidenav, and content.

---

## Part 1: The Bootstrap Chain — main.ts → app.config.ts → app.routes.ts

### 1.1 main.ts — The Entry Point

Location: `app/src/main.ts`

This is the very first file that runs when the application starts. It does three things:

1. **Import Angular's platform browser APIs** — Angular needs to know which platform to run on. The browser platform is what handles DOM manipulation, event listeners, and rendering.

2. **Import app.config.ts** — This file holds the ApplicationConfig, which is a collection of all providers. Providers tell Angular how to create and wire up every service, component, and module in the app.

3. **Call bootstrapApplication()** — This is Angular 17+'s modern way of starting an app. It takes the root component (AppComponents) and the configuration from app.config.ts, builds the application injector, and renders the app into the browser's `<app-root>` element.

The entire bootstrap chain looks like this:

```
main.ts
  → bootstrapApplication(AppComponents, importProvidersFrom(AppConfig))
    → Reads AppConfig.providers array
      → Each provider registers services, modules, and routes
        → Angular creates the application injector
          → Renders <app-root> with the root component
            → Root component's template contains the router outlet
              → Router matches the current URL
                → Renders the matching component inside the outlet
```

### 1.2 app.routes.ts — The Login Route

Location: `app/src/app/app.routes.ts`

This file exports a single constant called `APP_ROUTES`. It contains exactly one route:

```typescript
export const APP_ROUTES = [
  {
    path: 'login',
    component: AppLoginComponent,
    data: {
      title: 'APP.SIGN_IN'
    }
  }
]
```

This route maps the URL path `/login` to the `AppLoginComponent`. When the app first loads, the browser URL is usually just `/#/` or `/#/login`. Angular Router looks at `APP_ROUTES`, finds the login route, and renders the login page. The login page asks the user for their Alfresco username and password. After successful authentication, the user is redirected to the main app routes.

This is the ONLY route defined in `app.routes.ts`. Everything else — personal-files, libraries, favorites, trashcan, custom pages — lives in `CONTENT_LAYOUT_ROUTES` inside `aca-content.routes.ts`.

### 1.3 app.config.ts — The Configuration File

Location: `app/src/app/app.config.ts`

This file is the brain of the application. It exports an `ApplicationConfig` object that contains a `providers` array. Each item in this array is a provider — something that tells Angular how to create or configure a piece of the app. Here is every provider, explained line by line.

---

## Part 2: app.config.ts — Every Line Explained

### Line 73: `export const AppConfig: ApplicationConfig = {`

This declares the configuration object. `ApplicationConfig` is a TypeScript type from Angular that defines the shape of app configuration. It has one main property called `providers`.

### Line 74: `providers: [`

This opens the providers array. Each provider inside this array registers something for the entire application. Providers are read in order from top to bottom during app startup.

### Line 75: `provideCoreAuth({ useHash: true })`

This function comes from `@alfresco/adf-core`. It configures authentication for the app.

- **`useHash: true`** — Angular Router uses hash-based routing. This means the URL looks like `/#/personal-files` instead of `/personal-files`. The hash part (everything after `#`) is not sent to the server, which avoids issues with servers that do not know how to handle Angular routes. Authentication tokens and session data are managed by this provider.

### Line 76: `provideAppConfig()`

This function also comes from `@alfresco/adf-core`. It loads the application configuration. This might include settings like the backend URL, app title, logo URL, and other global settings. The exact source of this config depends on how the app is deployed.

### Line 77: `importProvidersFrom(ContentServiceExtensionModule)`

This function wraps an Angular module and makes it available as a provider. `ContentServiceExtensionModule` is defined in `aca-content.module.ts`. It imports all the Angular modules that handle content operations — file browsing, folder creation, metadata display, version management, and more. By importing this module, all its components, directives, pipes, and services become available throughout the application.

### Line 78-80: `provideI18N({ assets: [['app', 'assets']] })`

This function from `@alfresco/adf-core` registers the internationalization (i18n) system.

- **`assets: [['app', 'assets']]`** — This tells the i18n system where to find translation JSON files. The first element `'app'` is the namespace. The second element `'assets'` is the folder path. So the system looks for translation files at `assets/i18n/en.json`, `assets/i18n/es.json`, etc. This registers the `translate` pipe that you use in templates like `[attr.aria-label]="item.title | translate"`. The pipe splits the key by dots and looks up the nested value in the JSON file.

### Line 81: `provideContentAppExtensions()`

This function comes from `@alfresco/aca-shared`. It sets up the extension system. Extensions allow the app to load UI elements from JSON configuration instead of hardcoding them in TypeScript. The sidebar items, toolbar buttons, context menu actions, and header actions all come from this extension system. The service reads `app.extensions.json` at startup and builds a registry of all registered items.

### Line 82: `provideApplicationExtensions()`

This is another function from `@alfresco/adf-extensions` (imported via `./extensions.module.ts`). It registers dynamic component IDs. When `app.extensions.json` has an item with a `component` property like `"app.search.navbar"`, this registration creates a mapping between that ID string and the actual Angular component class. The mapping is stored in a registry that `adf-dynamic-component` looks up at runtime.

### Line 83: `provideRouter(APP_ROUTES, withHashLocation())`

This function from `@angular/router` creates the Angular Router and registers the routes.

- **`APP_ROUTES`** — The login route from `app.routes.ts`.
- **`withHashLocation()`** — Tells the router to use hash-based routing. The URL will be `/#/login` instead of `/login`.

At this point, the router only knows about the login route. It does NOT yet know about personal-files, libraries, favorites, or any other content routes. Those will be added by the next provider.

### Line 84: `environment.e2e ? provideNoopAnimations() : provideAnimations()`

This is a conditional provider. If `environment.e2e` is true (meaning the app is running in an automated end-to-end test), it provides noop animations, which means animations are disabled. If it is false (normal development or production), it provides real animations. This prevents test flakiness caused by animation timing.

### Line 85: `provideShellRoutes(CONTENT_LAYOUT_ROUTES)`

**This is the most important line for understanding the shell layout.**

- **`CONTENT_LAYOUT_ROUTES`** — Imported from `@alfresco/aca-content`. This is a large array of routes defined in `aca-content.routes.ts` starting at line 116. It contains all the main app pages: personal-files, libraries, favorites, trashcan, search, custom pages, and more.
- **`provideShellRoutes`** — A function from `@alfresco/adf-core/shell`. It takes this array and wraps every route inside `ShellLayoutComponent`.

The function returns a provider. When Angular reads this provider at startup, it creates a new route structure where `ShellLayoutComponent` is the parent of all routes in `CONTENT_LAYOUT_ROUTES`. This is how the header and sidenav appear on every page without being hardcoded in each route.

### Line 86-89: `SHELL_APP_SERVICE` provider

```typescript
{
  provide: SHELL_APP_SERVICE,
  useClass: AppService
}
```

This registers the `AppService` as the implementation of `SHELL_APP_SERVICE`. The shell service provides app-wide functionality like navigation, selection, and layout management.

### Line 90-93: `SHELL_AUTH_TOKEN` provider

```typescript
{
  provide: SHELL_AUTH_TOKEN,
  useValue: AuthGuard
}
```

This tells the shell which guard to use for authentication. `AuthGuard` comes from `@alfresco/adf-core`. It checks if the user is logged in before allowing access to routes.

### Line 94-100: `MAT_SNACK_BAR_DEFAULT_OPTIONS`

```typescript
{
  provide: MAT_SNACK_BAR_DEFAULT_OPTIONS,
  useValue: {
    duration: 10000,
    politeness: 'polite'
  }
}
```

This configures Angular Material snack bars (the small popup notifications). The duration is set to 10000 milliseconds (10 seconds) and the politeness is set to 'polite', which means screen readers will announce them but they won't interrupt the user.

### Line 101-104: `MAT_FORM_FIELD_DEFAULT_OPTIONS`

```typescript
{
  provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
  useValue: { appearance: 'outline', floatLabel: 'always', subscriptSizing: 'dynamic' }
}
```

This configures Angular Material form fields. The appearance is 'outline' (borders around inputs), labels always float above the input, and subscript sizing (error/success messages) adjusts dynamically.

---

## Part 3: CONTENT_LAYOUT_ROUTES — The Main Route Array

Location: `aca-content.routes.ts`, lines 116-482

This constant is a large array of route objects. Each object has a `path` and a `component` (or `children` with nested routes). Here is every route explained:

### Route: `profile` (line 122-125)

```typescript
{
  path: 'profile',
  canActivate: [ViewProfileRuleGuard],
  component: ViewProfileComponent
}
```

Navigates to the user profile page. `ViewProfileRuleGuard` checks if the user is allowed to view their profile.

### Route: empty path (line 127-129)

```typescript
{
  path: '',
  component: HomeComponent
}
```

The default route. When the user goes to `/#/` (no path after the hash), this renders the `HomeComponent`.

### Route: `personal-files` (line 131-164)

```typescript
{
  path: 'personal-files',
  children: [
    {
      path: '',
      component: FilesComponent,
      data: {
        sortingPreferenceKey: 'personal-files',
        title: 'APP.BROWSE.PERSONAL.TITLE',
        defaultNodeId: '-my-'
      }
    },
    ...
  ]
}
```

This is the personal files page. It has children routes. The empty child path means `/#/personal-files` renders `FilesComponent`. The `defaultNodeId: '-my-'` tells the component to show the user's personal folder.

### Route: `personal-files/:folderId` (line 165-178)

Navigates into a specific folder within personal files.

### Route: `repository` (line 179-207)

Shows the repository root view. `defaultNodeId: '-root-'` means it shows the repository root folder.

### Route: `repository/:folderId` (line 194-207)

Navigates into a specific folder within the repository.

### Route: `libraries` (line 208-238)

Shows the "My Libraries" page using `LibrariesComponent`.

### Route: `libraries/:folderId` (line 221-238)

Navigates into a specific library.

### Route: `favorite` (line 239-256)

Redirects to `libraries` when accessed directly. Then has a child route `libraries` that renders `FavoriteLibrariesComponent`.

### Route: `favorite/libraries/:folderId` (line 257-270)

Navigates into a specific favorite library.

### Route: `all` (line 271-288)

Redirects to `libraries`. Then has a child route `libraries` that renders `LibraryListComponent`. This shows all libraries the user has access to.

### Route: `favorites` (line 289-305)

Shows the favorites page using `FavoritesComponent`.

### Route: `recent-files` (line 306-321)

Shows recently accessed files using `RecentFilesComponent`.

### Route: `shared` (line 322-337)

Shows shared files using `SharedFilesComponent`. Has `canActivate: [AppSharedRuleGuard]` which checks if the user has permission to see shared content.

### Route: `trashcan` (line 338-350)

Shows the trash/recycle bin using `TrashcanComponent`.

### Route: `my-custom-page-one` (line 355-367)

Your first custom page. Renders `MyCustomPage`.

### Route: `my-custom-page-two` (line 371-383)

Your second custom page. Renders `MyCustomPage2`.

### Route: `my-custom-page-three` (line 385-397)

Your third custom page. Renders `MyCustomPage3`.

### Route: `search` (line 402-415)

Shows search results using `SearchResultsComponent`.

### Route: `search-libraries` (line 416-441)

Shows search results filtered to libraries only.

### Route: `nodes/:nodeId` (line 442-450)

Dynamic route for folder rules. Uses `loadChildren` to lazy-load the folder rules module.

### Route: `knowledge-retrieval` (line 451-465)

AI-powered search results. Uses `SearchAiResultsComponent`. Has `PluginEnabledGuard` which checks if the knowledge retrieval plugin is enabled.

### Route: `saved-searches` (line 466-474)

Shows saved search lists using `SavedSearchesSmartListComponent`.

### Route: `**` (line 475-478)

The wildcard route. If no other route matches, this renders `GenericErrorComponent`. This is the 404 page.

---

## Part 4: CONTENT_ROUTES — Shared Link Routes

Location: `aca-content.routes.ts`, lines 55-84

These routes are separate from `CONTENT_LAYOUT_ROUTES`. They handle shared links that can be opened without authentication.

### Route: `preview/s/:id` (line 56-67)

```typescript
{
  path: 'preview/s/:id',
  children: [
    {
      path: '',
      component: SharedLinkViewComponent,
      data: {
        title: 'APP.PREVIEW.TITLE'
      }
    }
  ]
}
```

Opens a shared link. The `:id` captures the unique shared link ID from the URL. Renders `SharedLinkViewComponent`. No header, no sidenav.

### Route: `view` (line 68-83)

```typescript
{
  path: 'view',
  component: ShellLayoutComponent,
  children: [
    {
      path: ':nodeId',
      outlet: 'viewer',
      children: [...]
    }
  ]
}
```

This is for the file viewer. Uses `ShellLayoutComponent` and a named outlet called `viewer`. Lazy-loads the `AcaViewerModule`.

---

## Part 5: How provideShellRoutes Works — Detailed Explanation

### What provideShellRoutes Does

The function `provideShellRoutes(CONTENT_LAYOUT_ROUTES)` is called in `app.config.ts` at line 85. Here is what happens internally:

1. **It receives the routes array** — `CONTENT_LAYOUT_ROUTES` is passed as a parameter.

2. **It creates a wrapper route** — The function builds a new route object where `ShellLayoutComponent` is the component for the parent route, and all routes from `CONTENT_LAYOUT_ROUTES` become children of this parent.

3. **It returns providers** — The function returns an array of `EnvironmentProviders`. These are registered with Angular's dependency injection system.

4. **Angular combines the routes** — At startup, Angular merges the wrapper route with the router configuration. The result is a route tree where `ShellLayoutComponent` is the root of all content routes.

5. **ShellLayoutComponent renders** — When any content route is matched (like `personal-files`), Angular first creates `ShellLayoutComponent`, renders its template, then fills its `<router-outlet>` with the matched component (like `FilesComponent`).

### The Transformation

Before `provideShellRoutes`:

```
CONTENT_LAYOUT_ROUTES = [
  { path: 'personal-files', component: FilesComponent },
  { path: 'libraries', component: LibrariesComponent },
  { path: 'favorites', component: FavoritesComponent },
  ...
]
```

After `provideShellRoutes` transforms it:

```
[
  {
    component: ShellLayoutComponent,
    children: [
      { path: 'personal-files', component: FilesComponent },
      { path: 'libraries', component: LibrariesComponent },
      { path: 'favorites', component: FavoritesComponent },
      ...
    ]
  }
]
```

### Why This Is Important

Without this wrapper, each route would render its component directly into the root outlet. There would be no common layout frame. The header would not appear. The sidenav would not appear. The wrapper ensures that ALL content pages share the same layout structure.

### Visual Representation

```
Before provideShellRoutes:

URL: /#/personal-files
  → Router matches 'personal-files'
  → Renders: [FilesComponent]

After provideShellRoutes:

URL: /#/personal-files
  → Router matches 'personal-files'
  → Renders:
    ┌─────────────────────────────────────┐
    │ ShellLayoutComponent                │
    │ ┌─────────────────────────────────┐ │
    │ │ HeaderComponent                 │ │
    │ ├───────────────┬─────────────────┤ │
    │ │ Sidenav       │  RouterOutlet   │ │
    │ │               │                 │ │
    │ │ Personal Files│  FilesComponent │ │
    │ │ Libraries     │                 │ │
    │ │ Favorites     │                 │ │
    │ │ Trashcan      │                 │ │
    │ └───────────────┴─────────────────┘ │
    └─────────────────────────────────────┘
```

---

## Part 6: ShellLayoutComponent — The Layout Shell

### What is it?

`ShellLayoutComponent` is a component from the ADF library (`@alfresco/adf-core/shell`). It is NOT defined in your project. You can only use it — you cannot modify it.

### Where is it imported?

In `aca-content.routes.ts` at line 42:

```typescript
import { ShellLayoutComponent } from '@alfresco/adf-core/shell';
```

### Where is it used?

Two places:

1. **Line 70** — As the component for the `view` route in `CONTENT_ROUTES` (shared link viewer)

2. **aca-content.module.ts line 95** — Registered in the extensions map:
   ```typescript
   'app.layout.main': ShellLayoutComponent,
   ```

3. **Via provideShellRoutes** — Applied automatically to all routes in `CONTENT_LAYOUT_ROUTES`

### What does its template look like?

Since it comes from the ADF library, the HTML is not in your project. But based on how it works, its template contains:

```html
<app-header></app-header>
<app-sidenav></app-sidenav>
<router-outlet></router-outlet>
```

The header renders at the top. The sidenav renders on the left. The router outlet renders on the right, where page components are injected.

### How it stays stable during navigation

Because `ShellLayoutComponent` is rendered ONCE by the router and stays mounted, its header and sidenav never reload. When the user clicks a sidebar link:

1. Router matches the new route
2. Router removes the old component from the outlet
3. Router creates the new component
4. Router injects it into the outlet

The header and sidenav are OUTSIDE the outlet. They are unaffected. This is what makes the app feel fast and smooth — no full page reloads, no re-rendering of the layout.

---

## Part 7: ExtensionsDataLoaderGuard — The Loading Guard

Location: `projects/aca-shared/src/lib/adf-extensions/extensions-data-loader.guard.ts`

This is a route guard. A guard is a piece of code that runs before a route is activated. If the guard returns `true`, the route loads. If it returns `false`, the route is blocked.

`ExtensionsDataLoaderGuard` checks whether the extension system has finished loading. When the app starts, `app.extensions.json` is fetched from the server. The parsing and registration of this file takes time. If a route tries to load before the extensions are ready, the sidenav would not have any items to display, and dynamic components would not be registered. This guard blocks all routes in `CONTENT_LAYOUT_ROUTES` until the extensions are fully loaded.

In `aca-content.routes.ts` at line 119:

```typescript
{
  path: '',
  canActivate: [ExtensionsDataLoaderGuard],
  children: [
    // all content routes...
  ]
}
```

The guard is placed on the parent route, so ALL child routes inherit it. Every content page waits for extensions to load first.

---

## Part 8: Complete Startup Sequence — Step by Step

Here is the full sequence from clicking the app to seeing the first page:

```
Step 1: Browser loads index.html
  ↓
Step 2: Browser loads Angular bundle (JavaScript)
  ↓
Step 3: main.ts runs
  - bootstrapApplication() is called
  ↓
Step 4: Angular reads app.config.ts providers
  - provideCoreAuth() sets up authentication
  - provideI18N() sets up translation pipe
  - provideContentAppExtensions() starts loading app.extensions.json
  - provideApplicationExtensions() registers component IDs
  - provideRouter(APP_ROUTES) creates router with login route
  - provideShellRoutes(CONTENT_LAYOUT_ROUTES) wraps all content routes in ShellLayoutComponent
  ↓
Step 5: App.extensions.json is fetched from server
  ↓
Step 6: ExtensionsDataLoaderGuard checks if extensions are loaded
  ↓
Step 7: User sees login page (AppLoginComponent)
  ↓
Step 8: User enters credentials and submits
  ↓
Step 9: Authentication succeeds
  ↓
Step 10: Router navigates to /#/personal-files
  ↓
Step 11: Router matches route inside CONTENT_LAYOUT_ROUTES
  ↓
Step 12: ShellLayoutComponent is rendered (header + sidenav + outlet)
  ↓
Step 13: FilesComponent is rendered inside the outlet
  ↓
Step 14: User sees the full app with header, sidenav, and file list
```

---

## Part 9: Two Route Constants Compared

### CONTENT_ROUTES

| Property | Value |
|---|---|
| Lines in aca-content.routes.ts | 55-84 |
| Number of routes | 2 (preview and view) |
| Purpose | Shared link preview (external access) |
| Uses ShellLayoutComponent? | Only for the view route |
| Requires AuthGuard? | No |
| Authenticated access required? | No |
| Used by | People with shared link URLs |

### CONTENT_LAYOUT_ROUTES

| Property | Value |
|---|---|
| Lines in aca-content.routes.ts | 116-482 |
| Number of routes | 15+ |
| Purpose | Main application pages |
| Uses ShellLayoutComponent? | Yes, all routes are wrapped |
| Requires AuthGuard? | Yes (canActivateChild: [AuthGuard]) |
| Authenticated access required? | Yes |
| Used by | Logged-in users |

---

## Part 10: The Provider Chain — Visual Summary

```
app.config.ts providers (read top to bottom):

Line 75: provideCoreAuth({ useHash: true })
  └─→ Sets up authentication with hash-based routing
  └─→ Token storage, session management, login flow

Line 76: provideAppConfig()
  └─→ Loads global app settings (title, logo, backend URL)

Line 77: importProvidersFrom(ContentServiceExtensionModule)
  └─→ Registers content modules (files, folders, metadata, versions)

Line 78: provideI18N({ assets: [['app', 'assets']] })
  └─→ Registers translate pipe
  └─→ Points to assets/i18n/en.json for translations

Line 81: provideContentAppExtensions()
  └─→ Starts loading app.extensions.json from server
  └─→ Parses features: header, navbar, toolbar, context menu

Line 82: provideApplicationExtensions()
  └─→ Registers component IDs from extensions
  └─→ Maps "app.search.navbar" to NavbarSearchComponent class

Line 83: provideRouter(APP_ROUTES, withHashLocation())
  └─→ Creates Angular Router
  └─→ Registers login route
  └─→ Uses hash routing (/#/ instead of /)

Line 85: provideShellRoutes(CONTENT_LAYOUT_ROUTES)
  └─→ WRAPS ALL CONTENT ROUTES in ShellLayoutComponent
  └─→ Creates layout frame: header + sidenav + outlet
  └─→ This is the key to the SPA layout

Line 86: SHELL_APP_SERVICE provider
  └─→ Registers AppService for shell functionality

Line 90: SHELL_AUTH_TOKEN provider
  └─→ Registers AuthGuard for route protection

Line 94: MAT_SNACK_BAR_DEFAULT_OPTIONS
  └─→ Configures snack bar appearance and timing

Line 101: MAT_FORM_FIELD_DEFAULT_OPTIONS
  └─→ Configures input field appearance
```

---

## Part 11: What Happens When You Click a Sidenav Item

```
User clicks "Personal Files" in sidenav
  ↓
app-expand-menu component detects the click
  ↓
action.directive.ts runs the click handler
  ↓
The item has a "route" property: "personal-files"
  ↓
Router.navigate('personal-files') is called
  ↓
URL changes to /#/personal-files
  ↓
Router matches 'personal-files' inside CONTENT_LAYOUT_ROUTES
  ↓
ShellLayoutComponent already exists (header + sidenav stay stable)
  ↓
RouterOutlet removes previous component
  ↓
RouterOutlet creates FilesComponent
  ↓
FilesComponent fetches files from backend
  ↓
User sees the files page
  ↓
Sidenav highlights "Personal Files" as active (active-link.directive.ts)
```

---

## Part 12: Key Takeaways

1. **main.ts** is the entry point. It calls `bootstrapApplication()` which reads `app.config.ts`.

2. **app.config.ts** contains all providers. Each provider registers something: authentication, translations, extensions, routing, layout shell.

3. **provideShellRoutes(CONTENT_LAYOUT_ROUTES)** is the key function. It wraps every content route in `ShellLayoutComponent`, which provides the header, sidenav, and outlet.

4. **CONTENT_LAYOUT_ROUTES** has all main app routes. **CONTENT_ROUTES** has shared link routes. They are separate because shared links do not require authentication.

5. **ShellLayoutComponent** comes from the ADF library. It is not defined in your project. It renders header + sidenav + outlet.

6. **ExtensionsDataLoaderGuard** blocks routes until extensions are loaded. This ensures the sidenav has items before any page renders.

7. **Angular Router** is what connects URLs to components. It matches the URL path, finds the matching route, creates the component, and injects it into the outlet.

8. **The shell stays stable** because it is rendered ONCE. Only the outlet content changes during navigation. This is what makes it a Single Page Application.

9. **The provider system** reads providers in order. `provideRouter` (line 83) sets up the router with the login route. `provideShellRoutes` (line 85) adds the content routes wrapped in the shell. Both providers work together to create the full routing structure.

10. **Every route in CONTENT_LAYOUT_ROUTES** inherits `canActivateChild: [AuthGuard]` from the parent route. Users must be logged in to access any content page. Shared link routes are exempt from this.
