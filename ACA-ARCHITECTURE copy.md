# Alfresco Content Application (ACA) Architecture

This document provides a comprehensive overview of the architecture of the Alfresco Content Application (ACA), a monorepo designed to showcase and implement content management features using the Alfresco Development Framework (ADF).

---

## 1. MONOREPO STRUCTURE

The ACA project is structured as an Nx monorepo, promoting modularity and code reuse.

### Projects & Packages
- **`app` (content-ce)**: The main Angular application. It serves as the entry point and coordinates the high-level shell, authentication, and the bootstrapping of the dynamic extension system.
- **`projects/aca-content`**: The core library containing the business logic, primary components (like Sidenav, Home, Search), and the integration with ADF content services.
- **`projects/aca-shared`**: A shared utility library containing common services, models, state management (NgRx), and the rule engine.
- **`projects/aca-playwright-shared`**: Contains shared page objects and utilities for End-to-End (E2E) testing using Playwright.

### Dependency Graph
`app` $\rightarrow$ `aca-content` $\rightarrow$ `aca-shared`

---

## 2. COMPLETE COMPONENT TREE

The application uses a shell-based layout where the main frame remains constant while the content area changes based on the route.

### ASCII Component Tree 
```text
AppComponent (app-root)
└── Router-Outlet
    └── ShellLayoutComponent (ADF Core)
        ├── SidenavComponent (app-sidenav)
        │   ├── SidenavHeaderComponent (app-sidenav-header)
        │   │   └── ToolbarComponent (aca-toolbar)
        │   ├── ExpandMenuComponent (app-expand-menu)
        │   │   └── IconComponent (adf-icon)
        │   └── DynamicExtensionComponent (adf-dynamic-component)
        │       └── [Custom Registered Component]
        └── Main Content Area (Router-Outlet)
            ├── HomeComponent
            ├── FilesComponent
            ├── LibrariesComponent
            ├── SearchResultsComponent
            ├── DetailsComponent
            └── ... (Other Page Components)
```

---

## 3. HOW ADF IS USED IN ACA

ACA is built on top of the **Alfresco Development Framework (ADF)**.

### ADF Components
- **`ShellLayoutComponent`**: Used as the primary layout wrapper (`app.layout.main`).
- **`DynamicExtensionComponent`**: Used in the sidenav to render custom components defined in JSON.
- **`IconComponent`**: Standardized icon rendering throughout the app.
- **`LoginComponent`**: Used for the initial authentication screen.
- **`PaginationComponent`**: Used in file and search lists.

### ADF Services
- **`AppConfigService`**: Reads global application configuration.
- **`AuthenticationService`**: Manages user sessions and login/logout states.
- **`NotificationService`**: Handles global app notifications.
- **`PageTitleService`**: Manages the browser tab title.
- **`ExtensionService`**: The heart of the dynamic UI, used to load and query `app.extensions.json`.
- **`AlfrescoApiService`**: Base service for API communication.
- **`UploadService`**: Handles file upload operations.

### ADF Directives
- Various ADF core directives for data-binding and content-service interaction are used within the library components.

---

## 4. EXTENSIONS / JSON CONFIG SYSTEM

ACA uses a metadata-driven UI approach where the structure of the sidebar, toolbars, and context menus is defined in `app.extensions.json`.

### The Flow: JSON $\rightarrow$ Service $\rightarrow$ Component $\rightarrow$ Template

1.  **JSON**: `app.extensions.json` defines lists of features (e.g., `navbar`, `toolbar`, `contextMenu`).
2.  **Service**: `AppExtensionService` (extending ADF's `ExtensionService`) reads this file and provides methods like `getApplicationNavigation()` to retrieve structured data.
3.  **Component**: `SidenavComponent` calls the service during `ngOnInit` to get the `groups` of navigation links.
4.  **Template**: The `SidenavComponent` template iterates over these groups using `*ngFor`, rendering either an `app-expand-menu` (for standard links) or a `adf-dynamic-component` (for complex custom features).

### Configurable Elements
- **Navbar**: Groups, items, labels, icons, and routes.
- **Toolbar**: Buttons, menus, and custom action components.
- **Context Menus**: Right-click options and their visibility rules.
- **Routes**: Dynamic routing mapping via `RouterExtensionService`.

---

## 5. DATA FLOW AND STATE MANAGEMENT

ACA uses **NgRx Store** for predictable state management across the application.

### Store Architecture
The state is centralized in `AppState` (defined in `projects/aca-shared/store/src/states/app.state.ts`).

- **Store State**: Tracks `user` (profile), `selection` (selected nodes), `navigation` (current folder), and UI flags (`infoDrawerOpened`).
- **Actions**: Defined in `projects/aca-shared/store/src/actions/` to trigger state changes (e.g., `SetCurrentUrlAction`).
- **Reducers**: Handle state transitions based on actions.
- **Selectors**: Used by components to reactively get slices of state (e.g., `getSideNavState`).

### The Rule Engine
One of the most critical parts of the data flow is the **Rule Context**.
The `getRuleContext` selector aggregates state from multiple slices (selection, navigation, profile, repository) into a single object. This context is then passed to rule functions (e.g., `canDeleteSelection`) to determine if a UI element should be visible or enabled.

---

## 6. ROUTING SYSTEM

Routing is a hybrid of static and dynamic configurations.

### Static Routes
Defined in `CONTENT_LAYOUT_ROUTES`. These handle main pages like `/personal-files`, `/repositories`, and `/search`.

### Dynamic Routes
`RouterExtensionService` reads route definitions from `app.extensions.json` and injects them into the Angular `Router` config at runtime. This allows adding new pages without modifying the TypeScript routing files.

### Guards
- **`ExtensionsDataLoaderGuard`**: Ensures that `app.extensions.json` and other config files are loaded before the page renders.
- **`AuthGuard`**: Protects routes from unauthenticated access.
- **`PluginEnabledGuard`**: Checks if a specific feature flag is enabled in `app.extensions.json`.

---

## 7. SIDENAV DEEP DIVE

The Sidenav is the primary navigation hub of the application.

### Core Components
- **`SidenavComponent`**: The container. It manages the `expanded/collapsed` state via `AppService` and iterates through navigation groups.
- **`SidenavHeaderComponent`**: Displays the app logo and name, and contains a toolbar for header actions.
- **`ExpandMenuComponent`**: Renders a single nav item. If the item has children, it uses a `mat-expansion-panel` to create a nested menu.
- **`UserMenuComponent`**: A specialized menu triggered from the header, rendering user-specific actions defined in the extension JSON.

### Key Directives
- **`ActionDirective`**: Handles the click event for a nav item. It determines if the item should trigger a route navigation or dispatch an NgRx action.
- **`ActiveLinkDirective`**: Listens to router events and applies a CSS class (`aca-action-button--active`) when the current URL matches the item's target.
- **`ExpansionPanelDirective`**: Enhances the behavior of expansion panels, such as navigating to the first child when the panel is clicked.

---

## 8. CSS AND THEMING STRUCTURE

ACA uses a modern SCSS approach with CSS Variables for theming.

### Structure
- **Global Styles**: `app/src/app/styles.scss` contains the main theme definitions.
- **Component Styles**: Components have their own `.scss` files (e.g., `sidenav.component.scss`).
- **Theming**: The app uses CSS variables like `--theme-sidenav-background-color` and `--theme-body-1-font-size`. This allows for easy theme switching by simply redefining the variables at the root level.
- **Material Integration**: Uses `@use '.../mat-selectors'` to override Angular Material component styles.

---

## 9. SERVICES MAP

### App Services
| Service | Purpose |
| :--- | :--- |
| `AppService` | Global app lifecycle, navbar state, and initialization. |
| `AppExtensionService` | Manages the JSON extension system and dynamic UI components. |
| `RouterExtensionService` | Dynamically maps routes from JSON to the Angular router. |
| `AppSettingsService` | Provides app-level configuration (Logo, Name, Landing Page). |
| `UserProfileService` | Handles fetching and updating the user's profile data. |

### Content Services
| Service | Purpose |
| :--- | :--- |
| `ContentManagementService` | Core business logic for node manipulation and content viewing. |
| `ContentUrlService` | Transforms node IDs and paths into routable URLs. |
| `NodeActionsService` | Orchestrates actions like Move, Copy, and Delete. |
| `ContentApiService` | Low-level wrapper for communicating with the Alfresco API. |

---

## 10. KEY FILES TO UNDERSTAND

1.  **`projects/aca-content/assets/app.extensions.json`**: The "brain" of the UI; defines the entire structure.
2.  **`projects/aca-content/src/lib/components/sidenav/sidenav.component.ts`**: Controls the main navigation experience.
3.  **`projects/aca-shared/src/lib/services/app.service.ts`**: Main app coordinator.
4.  **`projects/aca-shared/src/lib/services/router.extension.service.ts`**: Bridges JSON config to Angular routing.
5.  **`projects/aca-shared/store/src/states/app.state.ts`**: Defines the global state shape.
6.  **`projects/aca-shared/store/src/selectors/app.selectors.ts`**: Key for understanding how state is consumed.
7.  **`projects/aca-shared/rules/src/app.rules.ts`**: Contains the logic for UI visibility and action availability.
8.  **`projects/aca-content/src/lib/aca-content.module.ts`**: The central registration point for ADF components and extensions.
9.  **`projects/aca-content/src/lib/aca-content.routes.ts`**: Static route definitions for core pages.
10. **`app/src/app/app.components.ts`**: The application root.

---

## 11. HOW TO ADD A CUSTOM FEATURE

### Adding a Sidebar Item
1.  Open `app.extensions.json`.
2.  Find the `navbar` section $\rightarrow$ `app.navbar.primary` $\rightarrow$ `items`.
3.  Add a new object with `id`, `title`, `icon`, and `route`.
4.  If the item needs a custom component instead of a route, specify `component: "my.custom.component"`.

### Adding a New Page/Route
1.  Create the component in `projects/aca-content/src/lib/components/...`.
2.  Add the route to `CONTENT_LAYOUT_ROUTES` in `aca-content.routes.ts`.
3.  Register the component in the `provideExtensions` block of `aca-content.module.ts` if it needs to be referenced by ID in JSON.

### Adding a Custom Component to the UI
1.  Create the Angular component.
2.  In `aca-content.module.ts`, add it to the `provideExtensions` $\rightarrow$ `components` map:
    `'my.custom.component': MyCustomComponent`.
3.  Reference `'my.custom.component'` in `app.extensions.json` within a toolbar or navbar item.

---

## 12. MERMAID DIAGRAMS

### Component Tree
```mermaid
graph TD
    AppComponent --> RouterOutlet
    RouterOutlet --> ShellLayout[ShellLayoutComponent]
    ShellLayout --> Sidenav[SidenavComponent]
    Sidenav --> SidenavHeader[SidenavHeaderComponent]
    SidenavHeader --> Toolbar[ToolbarComponent]
    Sidenav --> ExpandMenu[ExpandMenuComponent]
    Sidenav --> DynamicComp[DynamicExtensionComponent]
    ShellLayout --> MainContent[Router-Outlet]
    MainContent --> Home[HomeComponent]
    MainContent --> Files[FilesComponent]
    MainContent --> Search[SearchResultsComponent]
```

### Data Flow
```mermaid
graph LR
    JSON[app.extensions.json] --> AppExtService[AppExtensionService]
    AppExtService --> Sidenav[SidenavComponent]
    Sidenav --> Store[NgRx Store]
    Store --> Selectors[Selectors]
    Selectors --> Rules[Rule Functions]
    Rules --> UI[UI Visibility/State]
```

### Routing
```mermaid
graph TD
    User[User Navigation] --> Router[Angular Router]
    Router --> StaticRoutes[CONTENT_LAYOUT_ROUTES]
    Router --> DynamicRoutes[RouterExtensionService]
    DynamicRoutes --> JSON[app.extensions.json]
    StaticRoutes --> Page[Page Component]
    DynamicRoutes --> Page
```
