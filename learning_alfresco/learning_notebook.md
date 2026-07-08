# 📓 Alfresco Content App: Learning Notebook

Use this notebook to study specific components, trace detailed code logic, and understand how the application handles data flow.

---

## 📂 Chapter 1: The Sidenav (Sidebar Navigation)

The Sidenav component is the visual backbone of the application. It loads its navigation categories dynamically from a JSON file and tracks layout visibility states using the NgRx store.

### 1. Component Files Location
📂 `projects/aca-content/src/lib/components/sidenav/`
* [sidenav.component.html](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/src/lib/components/sidenav/sidenav.component.html)
* [sidenav.component.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/src/lib/components/sidenav/sidenav.component.ts)
* [sidenav.component.scss](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/src/lib/components/sidenav/sidenav.component.scss)

### 2. Tracing the Code Logic

#### A. The HTML View
The template [sidenav.component.html](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/src/lib/components/sidenav/sidenav.component.html) uses a dynamic loop layout:

```html
<div class="aca-sidenav">
  <!-- 1. Sidenav Header Component -->
  <app-sidenav-header (toggleNavBar)="toggleClick()" />

  <div class="aca-sidenav__section">
    <!-- 2. Loop through navigation groups (e.g., Primary & Secondary) -->
    <div *ngFor="let group of groups; trackBy: trackByGroupId" class="aca-sidenav__section__actions">
      <!-- 3. Loop through individual items inside the group -->
      <nav
        [attr.aria-label]="item.title | translate"
        class="aca-sidenav__section__actions__item"
        *ngFor="let item of group.items; trackBy: trackByLinkId"
      >
        <!-- 4. Render standard navigation links (Home, Files, Trash) -->
        <ng-container *ngIf="!item.component">
          <app-expand-menu [item]="item" />
        </ng-container>
        
        <!-- 5. Render custom elements dynamically (e.g. Search Bar) -->
        <ng-container *ngIf="item.component">
          <adf-dynamic-component [data]="{ item: item, state: 'expanded' }" [id]="item.component" />
        </ng-container>
      </nav>
    </div>
  </div>
</div>
```

* **`<app-sidenav-header>` & Event Binding**: Renders the branding/logo and emits toggle states.
  * In `(toggleNavBar)="toggleClick()"`, the parentheses `()` represent **Event Binding**.
  * The parent component (`SidenavComponent`) listens to the `toggleNavBar` output event emitted by the child component (`app-sidenav-header`).
  * When this event fires, it executes the parent's `toggleClick()` method.
* **`*ngFor="let group of groups"` & Structural Directives**: 
  * `*ngFor` is a **Structural Directive** that dynamically alters the DOM structure by adding, removing, or repeating elements.
  * The outer loop repeats the layout sections for each navigation group (e.g., Primary & Secondary groups).
* **`*ngFor="let item of group.items"`**: 
  * The inner loop iterates over individual menu items within each group (e.g., Personal Files, Libraries, Favorites) to display them.
* **`trackBy: trackByGroupId` / `trackByLinkId`**:
  * An optimization helper that tells Angular how to uniquely track items. Instead of destroying and recreating the entire list when data changes, Angular only updates the specific DOM elements that changed.
* **`[attr.aria-label]="item.title | translate"`**:
  * **Attribute Binding** (`[attr.aria-label]`) sets the accessibility label.
  * The `| translate` syntax is an **Angular Pipe** that dynamically translates localization keys (like `APP.BROWSE.PERSONAL.SIDENAV_LINK.LABEL`) into the user's selected language.
* **`<app-expand-menu>`**: Component that renders normal static page links.
* **`<adf-dynamic-component>`**: ADF wrapper that instantiates a custom Angular component by registering its ID.

#### B. The TypeScript Logic
In the TS class, the component binds configuration updates and handles sidebar sizing:
1. **NgRx Store Connection**: It subscribes to the NgRx `getSideNavState` selector:
   ```typescript
   this.store.select(getSideNavState).subscribe(() => {
     this.groups = this.extensions.getApplicationNavigation(this.extensions.navbar);
   });
   ```
2. **Configuration Reader**: The `AppExtensionService` reads [app.extensions.json](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/assets/app.extensions.json) and formats the navbar items.
3. **Layout Syncing**: Subscribes to layout changes to toggle the sidebar menu minimizations.

---

## 📂 Chapter 2: Routing & Layout Bootstrapping

This chapter explains how the main application starts up and loads layout frames without reloading page structures.

### 1. Bootstrapping Steps
* **[main.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/app/src/main.ts)**: Serves as the Javascript entry point.
* **[app.config.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/app/src/app/app.config.ts)**: Provides global configurations and calls `provideShellRoutes(CONTENT_LAYOUT_ROUTES)`.
* **[app.components.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/app/src/app/app.components.ts)**: Root HTML containing the high-level router outlet.

> 📖 **[Full Detailed Guide: Chapter 2 — All Lines Explained](./chapter_2_routing_and_layout_bootstrap.md)** — Complete line-by-line breakdown of every provider in app.config.ts, every route in CONTENT_LAYOUT_ROUTES, how provideShellRoutes wraps routes, the full startup sequence, and 12 additional sections with diagrams.

### 2. Tracing the Shell Layout & Routes
* **[ShellLayoutComponent](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/src/lib/aca-content.routes.ts#L70)**: Renders the layout frame containing the header and Sidenav once, keeping them stable during navigations.
* **[aca-content.routes.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/src/lib/aca-content.routes.ts)**: Configures mapping paths (such as `personal-files` or `trashcan`) to physical components.
* **[ExtensionsDataLoaderGuard](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-shared/src/lib/adf-extensions/extensions-data-loader.guard.ts)**: Blocks routes from loading until the application extensions metadata files have finished loading in the background.

### 3. Full Architecture Flow: From Startup to Screen

```mermaid
graph TD
    A[main.ts<br/>bootstrapApplication] --> B[app.config.ts<br/>ApplicationConfig]
    B --> C[provideRouter<br/>APP_ROUTES]
    B --> D[provideShellRoutes<br/>CONTENT_LAYOUT_ROUTES]
    C --> E[/login → AppLoginComponent]
    D --> F[ShellLayoutComponent<br/>wraps ALL routes]
    F --> G[HeaderComponent]
    F --> H[SidenavComponent<br/>from app.sidenav]
    F --> I[RouterOutlet<br/>renders page content]
    I --> J[FilesComponent]
    I --> K[LibrariesComponent]
    I --> L[FavoritesComponent]
    I --> M[TrashcanComponent]
    I --> N[MyCustomPage Component]
    I --> O[SharedLinkViewComponent]

    style A fill:#e1f5fe
    style B fill:#fff3e0
    style D fill:#f3e5f5
    style F fill:#e8f5e9
    style H fill:#e8f5e9
    style I fill:#fff9c4
    style G fill:#e8f5e9
```

### 4. The Wrapper Concept: Before vs After

**Without `provideShellRoutes`** — the shell is missing:

```mermaid
graph LR
    style X fill:#ffcdd2
    X["/#/personal-files"] --> Y["FilesComponent ONLY<br/><br/>─ document.pdf<br/>─ photo.jpg<br/><br/>✻ No header ✻<br/>✻ No sidenav ✻"]
    style Y fill:#ffcdd2
```

**With `provideShellRoutes`** — the full layout:

```mermaid
graph TD
    Z["/#/personal-files"] --> W["ShellLayoutComponent<br/>WRAPPER"]
    W --> H["HeaderComponent<br/>Top bar"]
    W --> S["SidenavComponent<br/>Personal Files<br/>Libraries<br/>Favorites<br/>Trashcan"]
    W --> O["RouterOutlet"]
    O --> FC["FilesComponent<br/>─ document.pdf<br/>─ photo.jpg"]

    style W fill:#c8e6c9,stroke:#2e7d32,stroke-width:3px
    style S fill:#c8e6c9,stroke:#2e7d32,stroke-width:2px
    style O fill:#fff9c4,stroke:#f9a825,stroke-width:2px
```

### 5. How `provideShellRoutes` Wraps Routes — Step by Step

```mermaid
graph LR
    A1["CONTENT_LAYOUT_ROUTES<br/>before wrapper"] -->|"provideShellRoutes<br/>is called"| A2["CONTENT_LAYOUT_ROUTES<br/>after wrapper"]

    subgraph BEFORE ["BEFORE — raw routes list"]
        B1["{ path: 'personal-files' → FilesComponent }"]
        B2["{ path: 'libraries' → LibrariesComponent }"]
        B3["{ path: 'favorites' → FavoritesComponent }"]
        B4["{ path: 'trashcan' → TrashcanComponent }"]
    end

    subgraph AFTER ["AFTER — wrapped in ShellLayoutComponent"]
        C1["ShellLayoutComponent"]
        C1 --> CH["HeaderComponent"]
        C1 --> CS["SidenavComponent"]
        C1 --> CO["RouterOutlet"]
        CO --> F1["personal-files → FilesComponent"]
        CO --> F2["libraries → LibrariesComponent"]
        CO --> F3["favorites → FavoritesComponent"]
        CO --> F4["trashcan → TrashcanComponent"]
    end

    A1 --> B1
    A1 --> B2
    A1 --> B3
    A1 --> B4
    A2 --> C1

    style BEFORE fill:#ffebee
    style AFTER fill:#e8f5e9
    style C1 fill:#a5d6a7,stroke:#2e7d32,stroke-width:3px
```

### 6. Provider Chain in `app.config.ts`

```mermaid
graph LR
    P1["Line 75: provideCoreAuth<br/>Authentication"] --> P2
    P2["Line 76: provideAppConfig<br/>App Config"] --> P3
    P3["Line 77: ContentServiceExtensionModule<br/>Content Modules"] --> P4
    P4["Line 78: provideI18N<br/>Translation Pipe"] --> P5
    P5["Line 81: provideContentAppExtensions<br/>Extension Config"] --> P6
    P6["Line 82: provideApplicationExtensions<br/>Dynamic Component IDs"] --> P7
    P7["Line 83: provideRouter<br/>APP_ROUTES<br/>login route"] --> P8
    P8["Line 85: provideShellRoutes<br/>CONTENT_LAYOUT_ROUTES<br/>Shell wraps all routes"] --> END["App is ready"]

    style P7 fill:#ffe0b2,stroke:#e65100,stroke-width:2px
    style P8 fill:#81c784,stroke:#1b5e20,stroke-width:3px
    style END fill:#c8e6c9
```
