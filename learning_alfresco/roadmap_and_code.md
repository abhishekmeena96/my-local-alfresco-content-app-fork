# 🗺️ Alfresco Content App: Roadmap & Code Map

This file is your permanent high-level map of the codebase. Use it as a directory to locate files and understand how the project is structured.

---

## 🏛️ Monorepo Architecture

The project is managed as an **Nx Monorepo**. Code is divided into three key layers: the main Application shell, the core business Logic, and the Shared utilities.

```mermaid
graph TD
    App[app / content-ce] -->|Coordinates & Boots| ACAContent[projects/aca-content]
    ACAContent -->|Implements UI & Logic| ACAShared[projects/aca-shared]
    ACAShared -->|Provides Shared State & Utils| ADF[Alfresco Development Framework]
```

---

## 📐 Sidenav Layout & Component Structure

Below is the layout hierarchy of the Sidenav feature. It shows how the Sidenav container loads its sub-components and applies directives at runtime.

```mermaid
graph TD
    Sidenav[SidenavComponent app-sidenav]
    
    %% Sidenav Header Structure
    Sidenav --> Header[SidenavHeaderComponent app-sidenav-header]
    Header --> ToggleButton[Toggle Button - Minimized/Expanded]
    Header --> AppBranding[Logo & App Title]
    
    %% Sidenav Section Structure
    Sidenav --> Section[Sidenav Sections aca-sidenav__section]
    Section --> Group[Groups NavBarGroupRef *ngFor]
    Group --> LinkItem[Items NavBarLinkRef *ngFor]
    
    %% Navigation Rendering Decisions
    LinkItem -->|If item has NO custom component| ExpandMenu[ExpandMenuComponent app-expand-menu]
    LinkItem -->|If item has custom component| DynamicComp[Dynamic Component adf-dynamic-component]
    
    %% Directives applied on expand menu items
    ExpandMenu --> ActionDir[ActionDirective aca-action]
    ExpandMenu --> ActiveLinkDir[ActiveLinkDirective aca-active-link]
```

### Component & Directive Breakdown:
* **[sidenav.component.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/src/lib/components/sidenav/sidenav.component.ts)**: The primary parent shell. Binds layout states to the Store.
* **[sidenav-header.component.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/src/lib/components/sidenav/components/sidenav-header.component.ts)**: Handles the top branding and the menu expand/collapse toggle action.
* **[expand-menu.component.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/src/lib/components/sidenav/components/expand-menu.component.ts)**: Renders individual items. Supports nested sub-menus (like library lists) via expandable panels.
* **[action.directive.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/src/lib/components/sidenav/directives/action.directive.ts)**: Click listener that dynamically runs route changes or dispatches NgRx actions.
* **[active-link.directive.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/src/lib/components/sidenav/directives/active-link.directive.ts)**: Automatically highlights the currently active navigation item.

---

## 📂 Key Folders & Files Directory

Below are the most important folders and files you will encounter on your learning journey. Click any link to open the file directly.

### 1. Main Entry & Layout Bootstrap
* **[app/src/main.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/app/src/main.ts)**: Boots the Angular application.
* **[app.config.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/app/src/app/app.config.ts)**: Configures global providers, services, and dynamic route loading.
* **[app.components.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/app/src/app/app.components.ts)**: The root element rendering the shell outlet.

### 2. UI Extension System (Dynamic UI)
* **[app.extensions.json](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/assets/app.extensions.json)**: The "brain" of the UI. Defines all sidebars, buttons, toolbars, and context menu options.
* **[app.extension.service.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-shared/src/lib/services/app.extension.service.ts)**: Service that reads the JSON configuration and supplies it to UI components.

### 3. Core Pages & Layouts
* **[sidenav.component.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/src/lib/components/sidenav/sidenav.component.ts)**: Coordinates sidebar toggle states and navigation link items.
* **[aca-content.routes.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-content/src/lib/aca-content.routes.ts)**: Maps all major content views (Home, Files, Trashcan, Search, Custom Pages) to their Angular components.

### 4. NgRx State Management
* **[app.state.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-shared/store/src/states/app.state.ts)**: Defines the global state interface (e.g. selection, navigation history).
* **[app.selectors.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-shared/store/src/selectors/app.selectors.ts)**: Functions used by components to query reactive state slices.

### 5. Rules & Permissions Engine
* **[app.rules.ts](file:///D:/ADF-enterprise-learning/alfresco-content-app/projects/aca-shared/rules/src/app.rules.ts)**: Validates if a user is allowed to perform action tasks (e.g. `canDeleteSelection`).
