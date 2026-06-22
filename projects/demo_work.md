# Step 1 — Create Monorepo Architecture Using NX

We will use **NX** to create our monorepo architecture.

NX is the same tool used by **ACA (Alfresco Content Application)** for managing multiple applications and libraries inside a single repository.

---

# What is NX?

**NX** is a monorepo management tool that helps manage:

* Multiple applications
* Multiple libraries
* Shared code
* Build processes
* Testing
* Deployment workflows

All inside a **single repository**.

### Example

Instead of:

```text
frontend-app/
backend-app/
shared-library/
```

Having separate repositories, NX allows:

```text
my-dms/
├── apps/
│   ├── web-app/
│   └── admin-app/
│
├── libs/
│   ├── shared-ui/
│   ├── shared-services/
│   └── shared-models/
│
└── nx.json
```

Everything is managed from one workspace.

---

# Step 1.1 — Install NX

## Option 1: Install Globally

```bash
npm install -g nx
```

### Meaning

* `npm` → Node Package Manager
* `install` → Install package
* `-g` → Global installation
* `nx` → NX CLI tool

After installation, the `nx` command is available from anywhere on your machine.

---

## Option 2: Project-Wise Installation

```bash
npm install nx
```

### Meaning

Installs NX only inside the current project.

The NX package will be added to:

```text
node_modules/
```

and listed in:

```json
package.json
```

---

# Step 1.2 — Create a New NX Workspace

Run:

```bash
npx create-nx-workspace@latest my-dms --preset=angular-monorepo
npx create-nx-workspace@19 my-dms --preset=angular-monorepo ( for angular 19 )
```

---

# Command Breakdown

## 1. npx

```bash
npx
```

**Meaning:**

Runs a package without permanently installing it globally.

It downloads the package temporarily, executes it, and then exits.

Example:

```bash
npx create-nx-workspace
```

---

## 2. create-nx-workspace@latest

```bash
create-nx-workspace@latest
```

**Meaning:**

NX's official workspace generator.

### @latest

```text
@latest
```

Means:

> Use the newest available version.

---

## 3. my-dms

```bash
my-dms
```

**Meaning:**

Name of the workspace folder that will be created.

Example:

```text
my-dms/
```

You can replace it with any project name.

Example:

```bash
npx create-nx-workspace@latest company-dms
```

Creates:

```text
company-dms/
```

---

## 4. --preset=angular-monorepo

```bash
--preset=angular-monorepo
```

### Meaning

`--preset`

Tells NX which project template should be generated.

`angular-monorepo`

Tells NX to create:

* Angular-ready workspace
* Monorepo structure
* Support for multiple Angular applications
* Support for shared libraries
* NX configuration files

---

# Complete Command

```bash
npx create-nx-workspace@latest my-dms --preset=angular-monorepo
```

---

# What Happens After Running This Command?

NX will:

### 1. Create a New Folder

```text
my-dms/
```

---

### 2. Generate Monorepo Structure

Example:

```text
my-dms/
├── apps/
├── libs/
├── nx.json
├── package.json
└── tsconfig.base.json
```

---

### 3. Configure Angular

Angular dependencies and configuration files are added automatically.

---

### 4. Configure NX

NX build tools, generators, and workspace settings are added.

---

### 5. Prepare for Multiple Applications

You can later create:

```text
apps/
├── content-app
├── admin-app
└── portal-app
```

inside the same repository.

---

# Full Picture

```bash
npx create-nx-workspace@latest my-dms --preset=angular-monorepo
```

This command:

✅ Creates a folder named `my-dms`

✅ Sets up an NX monorepo workspace

✅ Installs Angular support

✅ Installs NX tooling

✅ Creates a structure for multiple apps and shared libraries

✅ Follows the same monorepo concept used by ACA

---

# Key Takeaway

NX allows us to manage:

* Multiple Angular applications
* Shared libraries
* Reusable components
* Shared services
* Common models

all from a **single repository**, making it ideal for large enterprise applications such as ACA.
---
---
# Bundler, SSR, and SSG Basics

These are foundational concepts used in Angular, NX, ACA, and modern web applications.

---

# What is a Bundler?

A **Bundler** is a tool that collects all application files and prepares them for the browser.

Modern applications contain many different types of files:

* TypeScript files (`.ts`)
* HTML files (`.html`)
* CSS/SCSS files (`.css`, `.scss`)
* Images
* Fonts
* Third-party libraries
* Configuration files

---

# Why Do We Need a Bundler?

Browsers cannot directly understand TypeScript.

Example:

```typescript
const user: string = "Angular";
```

The browser only understands JavaScript.

Additionally, a real Angular application may contain:

```text
500+ TypeScript files
100+ HTML files
100+ CSS files
Many images and libraries
```

Loading hundreds of separate files would be very slow.

---

# What Does a Bundler Do?

The bundler performs several tasks automatically.

```text
Application Files
        ↓
TypeScript → JavaScript
        ↓
Combine files together
        ↓
Remove unused code
        ↓
Compress and optimize
        ↓
Generate production files
        ↓
Browser loads application
```

---

# Simple Mental Model

Without Bundler:

```text
500 Separate Files
        ↓
Many Network Requests
        ↓
Slow Loading
```

With Bundler:

```text
500 Files
        ↓
Bundler
        ↓
3–4 Optimized Files
        ↓
Fast Loading
```

---

# Bundlers Used in Angular Ecosystem

Common bundlers:

| Bundler | Purpose                         |
| ------- | ------------------------------- |
| Webpack | Traditional Angular bundler     |
| Vite    | Modern fast bundler             |
| esbuild | Extremely fast compiler/bundler |
| Rollup  | Library bundling                |

Angular and NX handle these tools automatically.

---

# Where Do We Use It?

When running:

```bash
ng build
```

or

```bash
nx build
```

the bundler runs behind the scenes.

You usually do not interact with it directly.

---

# Build Process Overview

```text
Source Code
(TypeScript, HTML, CSS)
        ↓
ng build / nx build
        ↓
Bundler Starts
        ↓
Optimization
        ↓
Bundle Creation
        ↓
dist/ Folder Generated
        ↓
Ready for Deployment
```

---

# What is SSR (Server-Side Rendering)?

SSR stands for:

```text
Server-Side Rendering
```

The server generates the HTML page before sending it to the browser.

---

# Normal Angular (Client-Side Rendering)

Flow:

```text
Browser Requests Page
        ↓
Server Sends Almost Empty HTML
        ↓
Angular Downloads
        ↓
Angular Executes in Browser
        ↓
Page Gets Built
        ↓
User Sees Content
```

Example:

```html
<body>
  <app-root></app-root>
</body>
```

Initially the page is mostly empty.

Angular must build everything in the browser.

---

# SSR Flow

With SSR:

```text
Browser Requests Page
        ↓
Server Executes Angular
        ↓
Complete HTML Generated
        ↓
HTML Sent To Browser
        ↓
User Sees Content Immediately
```

Example:

```html
<body>
  <h1>Welcome</h1>
  <p>Document List</p>
</body>
```

The content is already present when it reaches the browser.

---

# Benefits of SSR

### Faster First Page Load

User sees content sooner.

### Better SEO

Search engines can read content immediately.

### Better User Experience

Pages appear faster.

---

# Mental Model for SSR

Without SSR:

```text
Request
        ↓
Empty Page
        ↓
Angular Builds Page
        ↓
Content Appears
```

With SSR:

```text
Request
        ↓
Server Builds Page
        ↓
Ready HTML Sent
        ↓
Content Appears Immediately
```

---

# What is SSG (Static Site Generation)?

SSG stands for:

```text
Static Site Generation
```

Pages are generated during the build process.

The HTML files already exist before any user visits the site.

---

# SSG Flow

During Build:

```text
Build Application
        ↓
Generate HTML Pages
        ↓
Store Ready HTML Files
```

When User Visits:

```text
Request Page
        ↓
Serve Existing HTML
        ↓
Instant Response
```

No server-side rendering is required at request time.

---

# Benefits of SSG

### Very Fast

Pages are already generated.

### Low Server Load

No rendering work during requests.

### Excellent SEO

Search engines receive complete HTML.

### Simple Hosting

Can be hosted on static hosting platforms.

---

# SSR vs SSG

| Feature         | SSR             | SSG           |
| --------------- | --------------- | ------------- |
| HTML Generated  | At Request Time | At Build Time |
| Server Required | Yes             | Usually No    |
| Performance     | Fast            | Very Fast     |
| Dynamic Data    | Excellent       | Limited       |
| SEO             | Excellent       | Excellent     |

---

# Quick Revision

## Bundler

```text
Takes all application files
        ↓
Converts TypeScript to JavaScript
        ↓
Bundles files together
        ↓
Optimizes output
        ↓
Creates production build
```

---

## SSR

```text
User Requests Page
        ↓
Server Generates HTML
        ↓
Browser Receives Ready Page
```

---

## SSG

```text
Build Time Generates HTML
        ↓
Pages Stored On Server
        ↓
Users Receive Ready HTML
```

---

# Key Takeaway

### Bundler

Converts and optimizes application files for the browser.

### SSR

Generates HTML on the server when a request arrives.

### SSG

Generates HTML during build time before users visit the application.

All three are commonly used in modern Angular and NX applications to improve performance and user experience.


----
----

# Monorepo, NX, and Tooling Overview

## Why We Created a Monorepo

### Traditional Angular Structure

```text
my-app/
└── src/
    └── app/
```

All components, services, models, and features live in one application.

### Challenges

* Code is tightly coupled to a single application.
* Reusing components across projects is difficult.
* As the application grows, maintenance becomes harder.
* Shared functionality often gets duplicated.

### Monorepo Structure

```text
my-dms/
├── apps/
└── libs/
```

### Purpose

**apps/**

* Executable applications
* User-facing Angular applications

**libs/**

* Reusable components
* Shared services
* Shared models
* Common utilities

### Benefits

* Reuse code across multiple applications.
* Keep shared functionality in one place.
* Easier maintenance.
* Better scalability for large projects.

---

# Why We Use NX

NX is a monorepo management tool.

Without NX, developers must manually manage:

* Library dependencies
* Build order
* Testing
* Code sharing
* Project relationships

NX automates these tasks.

### Benefits

* Manages dependencies automatically.
* Builds projects in the correct order.
* Rebuilds only changed code.
* Provides workspace-wide tooling.
* Improves developer productivity.

---

# esbuild

## What is esbuild?

esbuild is a fast JavaScript and TypeScript bundler.

### Responsibilities

* Converts TypeScript to JavaScript.
* Bundles application files.
* Optimizes output.
* Compresses production builds.

### Build Flow

```text
TypeScript
HTML
SCSS
Libraries
      ↓
esbuild
      ↓
Optimized Build Files
```

### Benefits

* Very fast build times.
* Modern architecture.
* Reduced bundle size.
* Faster application loading.

---

# SCSS

## What is SCSS?

SCSS (Sassy CSS) is an extension of CSS that adds developer-friendly features.

### Features

#### Variables

```scss
$primary-color: blue;
```

#### Nesting

```scss
.card {
  .title {
  }

  .body {
  }
}
```

#### Mixins

```scss
@mixin center {
  display: flex;
  justify-content: center;
  align-items: center;
}
```

### Benefits

* Cleaner stylesheets.
* Reusable styling logic.
* Easier maintenance.
* Better organization for large projects.

---

# Jest

## What is Jest?

Jest is a unit testing framework.

### Purpose

Tests individual pieces of code in isolation.

Examples:

* Services
* Components
* Utility functions
* Pipes

### Workflow

```text
Write Test
      ↓
Run Jest
      ↓
Pass / Fail Result
```

### Benefits

* Detects broken code early.
* Supports automated testing.
* Improves code reliability.

---

# Playwright

## What is Playwright?

Playwright is an End-to-End (E2E) testing framework.

### Purpose

Tests the application as a real user would use it.

Examples:

* Login flow
* Navigation
* Form submission
* Page interactions

### Workflow

```text
Open Browser
      ↓
Perform User Actions
      ↓
Validate Results
```

### Benefits

* Tests complete user journeys.
* Detects UI and integration issues.
* Validates real browser behavior.

---

# Jest vs Playwright

| Feature          | Jest                  | Playwright             |
| ---------------- | --------------------- | ---------------------- |
| Testing Type     | Unit Testing          | End-to-End Testing     |
| Focus            | Individual Code Units | Complete Application   |
| Browser Required | No                    | Yes                    |
| Speed            | Fast                  | Slower                 |
| Purpose          | Verify Logic          | Verify User Experience |

---

# Summary

| Tool       | Purpose               |
| ---------- | --------------------- |
| NX         | Monorepo management   |
| esbuild    | Build and bundling    |
| SCSS       | Advanced CSS features |
| Jest       | Unit testing          |
| Playwright | End-to-end testing    |

Together, these tools provide a scalable and maintainable foundation for modern Angular applications.

---
---
# Project Folder Structure

```text
my-dms/
│
├── apps/
│   └── my-dms-app/
│       ├── src/
│       │   ├── app/
│       │   ├── assets/
│       │   ├── environments/
│       │   ├── index.html
│       │   └── main.ts
│       │
│       ├── project.json
│       └── tsconfig.app.json
│
├── libs/
│   ├── my-components/
│   ├── my-services/
│   └── my-shared/
│
├── node_modules/
├── package.json
├── nx.json
├── tsconfig.json
└── tsconfig.base.json
```

---

# apps/

Contains runnable Angular applications.

```text
apps/
└── my-dms-app/
```

Main application users access in the browser.

---

# src/

Application source code.

```text
src/
├── app/
├── assets/
├── environments/
├── index.html
└── main.ts
```

---

# app/

Main Angular code.

```text
app/
├── app.component.ts
├── app.component.html
├── app.component.scss
├── app.config.ts
└── app.routes.ts
```

| File               | Purpose                   |
| ------------------ | ------------------------- |
| app.component.ts   | Root component            |
| app.component.html | Root template             |
| app.component.scss | Root styles               |
| app.config.ts      | Application configuration |
| app.routes.ts      | Route definitions         |

---

# assets/

Static files.

```text
assets/
└── app.config.json
```

Examples:

* Images
* Icons
* Configuration files

---

# environments/

Environment-specific settings.

```text
environments/
├── environment.ts
└── environment.prod.ts
```

| File                | Purpose              |
| ------------------- | -------------------- |
| environment.ts      | Development settings |
| environment.prod.ts | Production settings  |

---

# index.html

Main HTML page loaded by the browser.

```text
index.html
```

---

# main.ts

Angular application entry point.

```text
main.ts
```

Bootstraps the Angular application.

---

# libs/

Reusable code shared across applications.

```text
libs/
├── my-components/
├── my-services/
└── my-shared/
```

---

# my-components/

Reusable UI components.

```text
my-components/
├── document-list/
├── viewer/
├── upload/
└── search/
```

---

# my-services/

Reusable services.

```text
my-services/
├── acs-auth.service.ts
├── acs-nodes.service.ts
└── acs-search.service.ts
```

---

# my-shared/

Shared utilities and models.

```text
my-shared/
├── models/
└── utils/
```

---

# node_modules/

Installed npm packages.

```text
node_modules/
```

Contains Angular, ADF, NX, and other dependencies.

---

# package.json

Project dependencies and scripts.

```text
package.json
```

Examples:

* Angular packages
* ADF packages
* NX packages

---

# nx.json

NX workspace configuration.

```text
nx.json
```

Defines workspace-level settings.

---

# tsconfig.json

Base TypeScript configuration.

```text
tsconfig.json
```

---

# tsconfig.base.json

Shared TypeScript configuration for all projects.

```text
tsconfig.base.json
```

---

# ACS Data Flow

```text
app.config.json
        ↓
app.config.ts
        ↓
Service Layer
        ↓
ACS REST API
        ↓
Component
        ↓
Browser UI
```

### Flow

1. Configuration contains ACS URL.
2. Services call ACS APIs.
3. ACS returns data.
4. Components receive data.
5. UI displays the result.

---

# Quick Summary

| Folder/File    | Purpose                     |
| -------------- | --------------------------- |
| apps/          | Angular applications        |
| libs/          | Shared code                 |
| app/           | Main Angular code           |
| assets/        | Static files                |
| environments/  | Environment settings        |
| main.ts        | Application entry point     |
| package.json   | Dependencies                |
| nx.json        | NX configuration            |
| node_modules/  | Installed packages          |
| my-services/   | API communication           |
| my-components/ | UI components               |
| my-shared/     | Shared models and utilities |

```
```



# Project Folder Structure

```text id="yvf7pj"
my-dms/
│
├── apps/                          → Contains runnable applications
│
│   └── my-dms-app/                → Main Angular application
│       │
│       ├── src/
│       │   │
│       │   ├── app/               → Main Angular code
│       │   │   ├── app.component.ts      → Root component logic
│       │   │   ├── app.component.html    → Root template
│       │   │   ├── app.component.scss    → Root styles
│       │   │   ├── app.config.ts         → Providers and app setup
│       │   │   └── app.routes.ts         → Route definitions
│       │   │
│       │   ├── assets/            → Static files
│       │   │   └── app.config.json → ACS URL and application config
│       │   │
│       │   ├── environments/      → Environment settings
│       │   │   ├── environment.ts        → Development config
│       │   │   └── environment.prod.ts   → Production config
│       │   │
│       │   ├── index.html         → Browser entry HTML
│       │   └── main.ts            → Angular bootstrap entry point
│       │
│       ├── project.json           → NX project configuration
│       └── tsconfig.app.json      → TypeScript config for this app
│
├── libs/                          → Reusable code shared by apps
│   │
│   ├── my-components/             → Reusable UI components
│   │   ├── document-list/
│   │   ├── viewer/
│   │   ├── upload/
│   │   └── search/
│   │
│   ├── my-services/               → API and business logic
│   │   ├── acs-auth.service.ts
│   │   ├── acs-nodes.service.ts
│   │   └── acs-search.service.ts
│   │
│   └── my-shared/                 → Shared models and utilities
│       ├── models/
│       └── utils/
│
├── node_modules/                  → Installed npm packages
│   ├── @angular/                  → Angular framework
│   ├── @alfresco/                 → ADF packages
│   └── ...many other packages
│
├── package.json                   → Dependencies and npm scripts
│
├── nx.json                        → NX workspace configuration
│
├── tsconfig.json                  → Global TypeScript settings
│
└── tsconfig.base.json             → Shared TS config for all projects
```

---

# ACS Integration Flow

```text id="mqk39s"
app.config.json
      │
      └── Stores ACS URL
                │
                ▼
app.config.ts
      │
      └── Loads configuration
                │
                ▼
acs-nodes.service.ts
      │
      └── Calls ACS REST APIs
                │
                ▼
ACS Server (Docker)
      │
      └── Returns JSON data
                │
                ▼
document-list.component.ts
      │
      └── Displays data in UI
                │
                ▼
Browser
```

## Quick Revision

```text id="xwt0y0"
apps/            → Runnable applications
libs/            → Reusable code
components/      → UI
services/        → API calls
shared/          → Models & utilities
assets/          → Static files
environments/    → Environment configs
main.ts          → Application entry point
package.json     → Dependencies
nx.json          → NX settings
node_modules/    → Installed packages
```



Step -2 after install nx and setup workspace 
check node --version and nx --version
and also check
  "dependencies": {
    "@angular/common": "~21.2.0",
    "@angular/compiler": "~21.2.0",


now we got issue :

Your versions:    
              
              Version 
Node        v24.11.1
NX          v22.7.5
Angular     v21.2.0

The problem:
ADF latest version is 8.x which supports Angular 17/18 maximum.
ADF does NOT support Angular 21 yet. ❌


---
---
# Agent Knowledge Base — My DMS Project
> This file is a living document. Update it as the project progresses.

---

## 1. What is a Monorepo?

A **monorepo** (monolithic repository) is a single repository that contains **multiple projects/apps/libraries** all in one place.

### Normal Repo vs Monorepo

```
Normal Repo (multiple repos):
├── repo-app1/         → separate git repo
├── repo-app2/         → separate git repo
└── repo-shared-lib/   → separate git repo

Monorepo (one repo):
└── my-dms/
    ├── apps/
    │   ├── my-dms/        → main app
    │   └── admin/         → admin app (future)
    └── libs/
        ├── shared/        → shared components
        ├── auth/          → auth feature
        └── document/      → document feature
```

### Why do we need a Monorepo?

- **Share code** between apps easily (no npm publishing)
- **Single `npm install`** for everything
- **Consistent versions** across all apps and libs
- **Easier refactoring** — change shared code in one place
- **ACA (Alfresco Content App) uses monorepo** — so we follow same pattern
- When we build Share-like features, each feature becomes a **lib** inside monorepo

---

## 2. What is NX?

**NX** is a smart build system and monorepo manager built on top of Angular CLI.

Think of NX as a **manager/controller** that:
- Creates and manages multiple apps and libs
- Runs, builds, tests apps efficiently
- Controls which version of Angular is used
- Caches builds so repeated builds are faster
- Understands dependencies between your apps and libs

### NX vs Angular CLI

| | Angular CLI | NX |
|---|---|---|
| Single app | ✅ | ✅ |
| Multiple apps | ❌ | ✅ |
| Shared libraries | ❌ | ✅ |
| Build caching | ❌ | ✅ |
| Dependency graph | ❌ | ✅ |
| Used by ACA | ❌ | ✅ |

### How NX controls Angular version

When you run:
```bash
npx create-nx-workspace@19 ...
```

- `@19` = NX version 19
- NX 19 installs **Angular 19** automatically
- Angular version lives in `node_modules` — project specific
- Your global Node is unaffected

This means you can have:
- Project A → Angular 17
- Project B → Angular 19
- Both on same machine ✅

---

## 3. Why We Used This Specific Command

```powershell
$env:NX_NO_CLOUD=1
npx create-nx-workspace@19 my-dms --preset=angular-monorepo --bundler=esbuild --style=scss --ssr=false --e2eTestRunner=none --unitTestRunner=none --nxCloud=skip --skipGit=true --no-interactive
```

### Breaking it down flag by flag:

| Flag | Why |
|---|---|
| `$env:NX_NO_CLOUD=1` | Prevents NX from calling nx.dev cloud API (fixes 407 proxy error) |
| `create-nx-workspace@19` | NX v19 = Angular 19 (matches ACA requirement) |
| `my-dms` | Workspace name |
| `--preset=angular-monorepo` | Sets up Angular monorepo structure |
| `--bundler=esbuild` | Modern fast bundler (same as ACA) |
| `--style=scss` | SCSS stylesheets (same as ACA) |
| `--ssr=false` | No Server Side Rendering (we are building private DMS behind login — SEO not needed) |
| `--e2eTestRunner=none` | No E2E test setup (keep it minimal) |
| `--unitTestRunner=none` | No unit test setup (keep it minimal) |
| `--nxCloud=skip` | Skip NX Cloud remote caching |
| `--skipGit=true` | Skip git initialization |
| `--no-interactive` | No prompts — fully automated |

### Why Angular 19 specifically?

From ACA README compatibility table:
| ACA | ADF | Node | Angular |
|---|---|---|---|
| 7.4.x | 8.4.1 | 24.x | 19.x |

We target ACA 7.4.x → requires Angular 19.x ✅

---

## 4. NX Workspace Structure

After creation your workspace looks like:

```
my-dms/                        ← WORKSPACE ROOT
├── apps/
│   └── my-dms/                ← MAIN APPLICATION
│       └── src/
│           ├── app/
│           │   ├── app.component.ts
│           │   ├── app.config.ts
│           │   └── app.routes.ts
│           ├── index.html
│           ├── main.ts
│           └── styles.scss
├── libs/                      ← SHARED LIBRARIES (you will add)
├── node_modules/              ← ALL installed packages
├── nx.json                    ← NX configuration
├── package.json               ← ALL dependencies
└── tsconfig.base.json         ← TypeScript path mappings
```

### Key NX commands used in this project:

```bash
# Run the app in development
nx serve my-dms

# Build the app
nx build my-dms

# Run tests
nx test my-dms

# Generate a new library
nx generate @nx/angular:library my-lib

# Generate a new component
nx generate @nx/angular:component my-component --project=my-dms

# See dependency graph
nx graph
```

---

## 5. package.json — Normal vs Monorepo

### Normal Angular package.json:
```json
{
  "name": "my-app",
  "dependencies": {
    "@angular/core": "19.x"
  },
  "devDependencies": {
    "@angular/cli": "19.x"
  }
}
```

### Monorepo (NX) package.json:
```json
{
  "name": "@my-dms/source",       ← scoped name for monorepo
  "dependencies": {
    "@angular/core": "19.x",
    "@alfresco/adf-core": "8.x"   ← all apps share same deps
  },
  "devDependencies": {
    "@nx/angular": "22.x",        ← NX specific tools
    "@nx/workspace": "22.x",
    "nx": "22.x"                  ← NX itself
  }
}
```

### Key differences:

| | Normal | Monorepo |
|---|---|---|
| `name` | simple string | `@scope/name` format |
| `dependencies` | app specific | shared across ALL apps |
| `devDependencies` | basic Angular CLI | NX tools + Angular CLI |
| `scripts` | `ng serve` | `nx serve app-name` |
| Multiple apps | ❌ | ✅ one package.json for all |

---

## 6. Dependencies Installed — What and Why

### Runtime Dependencies (`dependencies`):

| Package | Purpose |
|---|---|
| `@alfresco/adf-core` | Alfresco core components (login, user info, etc.) |
| `@alfresco/adf-content-services` | Document library, file viewer, upload etc. |
| `@alfresco/adf-extensions` | Plugin/extension system |
| `@alfresco/js-api` | JavaScript API for Alfresco REST endpoints |
| `@angular/core` | Angular framework core |
| `@angular/material` | Material Design UI components |
| `@angular/cdk` | Component Dev Kit (overlays, drag-drop etc.) |
| `@ngrx/store` | State management |
| `@ngrx/effects` | Side effects for state management |
| `@ngx-translate/core` | i18n translations |
| `rxjs` | Reactive programming (used everywhere in Angular) |
| `date-fns` | Date utility library |
| `pdfjs-dist` | PDF rendering in browser |
| `zone.js` | Angular change detection |

### Dev Dependencies (`devDependencies`):

| Package | Purpose |
|---|---|
| `@nx/angular` | NX Angular plugin |
| `@nx/workspace` | NX workspace tools |
| `nx` | NX build system itself |
| `@angular-devkit/build-angular` | Angular build tools |
| `typescript` | TypeScript compiler |
| `eslint` | Code linting |
| `prettier` | Code formatting |
| `husky` | Git hooks |

---

## 7. Version Compatibility Reference

| ACA | ADF | Node | Angular | NX |
|---|---|---|---|---|
| 7.4.x | 8.4.1 | 24.x | 19.x | 22.x |
| 6.0.x | 7.0.0 | 20.x | 17.x | — |

**Our target:** ACA 7.4.x stack ✅

---

## 8. Project Goal & Vision

### What we are building:
A custom DMS (Document Management System) inspired by **Alfresco Share** but built on modern **ACA (Alfresco Content App)** stack.

### Architecture decision:
- **UI Style:** ACA modern Angular UI (not Share's old UI)
- **Features:** Share-level full DMS features
- **Backend:** Alfresco Content Services (unchanged)
- **Frontend:** New Angular project using ADF services

### Why new project instead of modifying ACA directly:
- Learn ADF services deeply first
- Understand how everything connects
- Build confidently with full understanding
- ACA monorepo complexity avoided at start

### Feature roadmap:
1. ✅ Workspace setup
2. ✅ Dependencies installed
3. 🔄 App running (in progress)
4. ⬜ Login page + backend connection
5. ⬜ Document library
6. ⬜ Site management
7. ⬜ User dashboard
8. ⬜ Search
9. ⬜ Workflows
10. ⬜ Admin panel

---

## 9. SSR vs CSR — Why We Chose CSR

| | CSR (our choice) | SSR | SSG |
|---|---|---|---|
| How | Browser builds page | Server builds page | Pre-built at build time |
| Good for | Private apps behind login | Public SEO apps | Static websites/blogs |
| Our DMS | ✅ Perfect | ❌ Not needed | ❌ Not needed |

**Our DMS is private, behind login → SEO doesn't matter → CSR is correct.**

---

## 10. Proxy Setup (Office Network)

If on office/corporate network with proxy:

```powershell
# Set proxy in npm config
# Edit C:\Users\<username>\.npmrc
proxy=http://username:password@proxyserver:port
https-proxy=http://username:password@proxyserver:port

# Disable NX cloud to avoid proxy issues
$env:NX_NO_CLOUD=1
```

**Note:** `%40` in password = `@` symbol (URL encoded)

---
---


# app.config.json & AppConfigService — Deep Dive

---

## 1. Why Do We Need It?

Before understanding what it is — understand **why it exists.**

When you build an Angular app with ADF (Alfresco Development Framework), your app needs to know:

- **Where is the Alfresco backend?** (server URL)
- **How should login work?** (Basic auth or OAuth)
- **How should the UI behave?** (sidenav state, language, etc.)

You could put all this inside `environment.ts` — but there is a **big problem:**

---

### The Problem with `environment.ts`:

```
Developer changes backend URL
        ↓
Must rebuild entire app
        ↓
Deploy again
        ↓
Time wasted
```

`environment.ts` is compiled **at build time.** Once built — it is locked inside the JavaScript bundle. You cannot change it without rebuilding.

---

### The Solution — `app.config.json`:

```
Developer changes backend URL in app.config.json
        ↓
No rebuild needed
        ↓
Refresh browser
        ↓
Done ✅
```

`app.config.json` is loaded **at runtime** — after the app starts in the browser. It is just a plain JSON file sitting on the server. Change it anytime without rebuilding.

---

### Simple Comparison:

| | `environment.ts` | `app.config.json` |
|---|---|---|
| When loaded | Build time | Runtime |
| Needs rebuild to change | ✅ Yes | ❌ No |
| Can change on live server | ❌ No | ✅ Yes |
| Used by Angular | ✅ | ❌ |
| Used by ADF | ❌ | ✅ |
| Format | TypeScript | JSON |

---

## 2. What is `app.config.json`?

`app.config.json` is a **plain JSON configuration file** for your ADF application.

It lives in your app's `src/` folder and gets served as a static file.

### Basic Structure:

```json
{
    "ecmHost": "http://localhost:8080",( ecmHost: Enterprise Content Management Host.)
    "baseShareUrl": "http://localhost:8080",
    "providers": "ECM",
    "authType": "BASIC",
    "sideNav": {
        "preserveState": true,
        "expandedSidenav": true
    },
    "languages": [
        {
            "key": "en",
            "label": "English"
        }
    ]
}
```

### Key Properties Explained:

| Property | Purpose | Example |
|---|---|---|
| `ecmHost` | Alfresco backend URL | `http://localhost:8080` |
| `providers` | Which services to use | `ECM` (content only) |
| `authType` | Login method | `BASIC` or `OAUTH` |
| `sideNav.preserveState` | Remember sidenav state | `true` |
| `sideNav.expandedSidenav` | Default sidenav state | `true` |
| `languages` | Available languages | `en`, `fr`, etc. |



### `baseShareUrl`
```json
"baseShareUrl": "http://localhost:8080"
```
- Used for generating **shareable links** to files/folders
- When you share a document link with someone — this is the base URL
- In our project — same as `ecmHost`

| | `ecmHost` | `baseShareUrl` |
|---|---|---|
| Purpose | Connect to backend API | Generate share links |
| Value | Same URL | Same URL |

---

### `providers`
```json
"providers": "ECM"
```
Tells ADF **which Alfresco service** to connect to:

| Value | Meaning |
|---|---|
| `ECM` | Content only (our case) |
| `BPM` | Process/workflow only |
| `ALL` | Both content and process |

We use `ECM` because we only need document management. ✅

---

### `authType`
```json
"authType": "BASIC"
```
Tells ADF **how to login:**

| Value | Meaning |
|---|---|
| `BASIC` | Username + Password directly |
| `OAUTH` | Login via SSO/Keycloak token |

We use `BASIC` — simple username/password login. ✅




### Where it lives:

```
my-dms/
└── apps/
    └── my-dms/
        └── src/
            └── app.config.json   ← HERE
```

---

## 3. What is `AppConfigService`?

`AppConfigService` is an **ADF service** (from `@alfresco/adf-core`) that acts as the **bridge** between `app.config.json` and all other ADF services.

It does three things:

1. **Reads** `app.config.json` file via HTTP
2. **Stores** all values in memory
3. **Provides** values to any ADF service that needs them

### Think of it like this:

```
app.config.json          AppConfigService          ADF Services
(JSON file)        →→→   (bridge/reader)    →→→    (consumers)

{ ecmHost: ... }    reads    stores in memory    provides on demand
```

---

## 4. How It Works — Step by Step

### Step 1: App Starts

```
Browser opens your app
        ↓
Angular framework boots up
        ↓
Angular initializes all services
```

### Step 2: AppConfigService.load() is called automatically

ADF registers `AppConfigService` as an **APP_INITIALIZER** in Angular.

This means Angular calls it **automatically before anything else renders.**

```typescript
// ADF does this internally — you don't write this
{
    provide: APP_INITIALIZER,
    useFactory: () => appConfigService.load(),
    multi: true
}
```

### Step 3: app.config.json is fetched

```
AppConfigService makes HTTP request
        ↓
GET /app.config.json
        ↓
Server returns JSON file
        ↓
AppConfigService stores all values in memory
```

### Step 4: ADF Services read from AppConfigService

```typescript
// Inside AlfrescoApiService (ADF internal)
const backendUrl = this.appConfigService.get('ecmHost');
// → "http://localhost:8080"

// Inside SidenavLayoutComponent (ADF internal)
const isExpanded = this.appConfigService.get('sideNav.expandedSidenav');
// → true

// Inside AuthenticationService (ADF internal)
const authType = this.appConfigService.get('authType');
// → "BASIC"
```

### Step 5: App is fully ready

```
All ADF services now have their config values
        ↓
App renders login page
        ↓
User logs in
        ↓
ADF connects to backend using ecmHost
```

---

## 5. Full Flow Diagram

```
┌─────────────────────────────────────────────────────┐
│                  BROWSER                            │
│                                                     │
│  1. App starts                                      │
│         ↓                                           │
│  2. Angular boots                                   │
│         ↓                                           │
│  3. APP_INITIALIZER fires                           │
│         ↓                                           │
│  4. AppConfigService.load()                         │
│         ↓                                           │
│  5. GET app.config.json ──────────→ app.config.json │
│         ↓                ←──────── { ecmHost... }   │
│  6. Values stored in memory                         │
│         ↓                                           │
│  ┌──────────────────────────────┐                   │
│  │     AppConfigService         │                   │
│  │  memory: {                   │                   │
│  │    ecmHost: "localhost:8080" │                   │
│  │    authType: "BASIC"         │                   │
│  │    sideNav: { ... }          │                   │
│  │  }                           │                   │
│  └──────────┬───────────────────┘                   │
│             ↓                                       │
│  ┌──────────────────────────────┐                   │
│  │  ADF Services ask for values │                   │
│  │                              │                   │
│  │  AlfrescoApiService          │                   │
│  │  AuthenticationService       │                   │
│  │  SidenavLayoutComponent      │                   │
│  │  TranslationService          │                   │
│  └──────────────────────────────┘                   │
│             ↓                                       │
│  7. App fully configured & ready ✅                 │
└─────────────────────────────────────────────────────┘
```

---

## 6. How it Works in Simple Angular vs ADF Project

### Simple Angular Project (no ADF):

```typescript
// environment.ts — build time only
export const environment = {
    apiUrl: 'http://localhost:8080'
};

// component.ts
import { environment } from '../environments/environment';

@Component({})
export class MyComponent {
    constructor(private http: HttpClient) {
        // uses environment variable — locked at build time
        this.http.get(environment.apiUrl + '/api/data');
    }
}
```

Problems:
- Change URL → must rebuild ❌
- Different environments need different builds ❌

---

### ADF Project (with app.config.json):

```typescript
// app.config.json — runtime, change anytime
{
    "ecmHost": "http://localhost:8080"
}

// component.ts
import { AppConfigService } from '@alfresco/adf-core';

@Component({})
export class MyComponent {
    constructor(private appConfigService: AppConfigService) {
        // reads from memory — loaded from app.config.json at runtime
        const url = this.appConfigService.get('ecmHost');
        // → "http://localhost:8080"
    }
}
```

Benefits:
- Change URL → just edit JSON file ✅
- No rebuild needed ✅
- Works in all environments ✅

---

## 7. How ACA Uses It

ACA's `app.config.json` is much larger — it configures everything:

```json
{
    "ecmHost": "{protocol}//{hostname}{:port}",
    "providers": "ECM",
    "authType": "BASIC",
    "sideNav": {
        "preserveState": true,
        "expandedSidenav": true
    },
    "navigation": {
        "main": [...],
        "secondary": [...]
    },
    "content-metadata": {
        "presets": {...}
    },
    "search": [...],
    "languages": [...]
}
```

Notice `"{protocol}//{hostname}{:port}"` — this is a **template** that ADF resolves at runtime based on where the app is deployed. Very powerful.

---

## 8. In Our Project (my-dms)

We need to:

**1. Create `app.config.json` in:**
```
apps/my-dms/src/app.config.json
```

**2. Minimum content needed:**
```json
{
    "ecmHost": "http://localhost:8080",
    "providers": "ECM",
    "authType": "BASIC",
    "sideNav": {
        "preserveState": true,
        "expandedSidenav": true
    }
}
```

**3. Tell Angular to serve it as asset in `project.json`:**
```json
"assets": [
    "apps/my-dms/src/favicon.ico",
    "apps/my-dms/src/assets",
    "apps/my-dms/src/app.config.json"   ← ADD THIS
]
```

**Without step 3 — Angular build will ignore the file and ADF cannot find it.** ❌

---

## 9. Key Takeaways

| Point | Detail |
|---|---|
| `app.config.json` is runtime | Loaded after app starts, not at build |
| `AppConfigService` is the bridge | Reads file → stores in memory → serves to ADF |
| Angular calls it automatically | Via `APP_INITIALIZER` — you don't call it manually |
| ADF services are consumers | They ask `AppConfigService` for their config values |
| Must be declared as asset | Otherwise Angular build ignores it |
| Change without rebuild | Edit JSON on server → refresh browser → done |

---
---
environment.ts

Build time configuration — compiled into JavaScript bundle, cannot change without rebuild.
environment.ts is simply:
A file that holds different values for different environments (dev, staging, production).


app.config.json

Runtime configuration — loaded after app starts, can change anytime without rebuild.


AppConfigService

The bridge that reads app.config.json and provides its values to all ADF services.

---
---
# environment.ts vs tsconfig.json vs app.config.json

These files serve completely different purposes and are often confused.

---

# environment.ts

**Purpose:** Store environment-specific values.

Examples:

* API URLs
* Feature flags
* Production mode settings

### Example

```typescript
// environment.ts (Development)

export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080'
};
```

```typescript
// environment.prod.ts (Production)

export const environment = {
  production: true,
  apiUrl: 'https://myserver.com'
};
```

### How It Works

Development build:

```bash
ng build
```

Uses:

```text
environment.ts
```

Production build:

```bash
ng build --configuration=production
```

Uses:

```text
environment.prod.ts
```

Angular automatically replaces the file during the build process.

### Simple Definition

```text
environment.ts = Different configuration values for different environments.
```

---

# tsconfig.json

**Purpose:** Configure the TypeScript compiler.

This file controls how TypeScript is converted into JavaScript.

### Examples

```json
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2022",
    "module": "ESNext"
  }
}
```

### Responsibilities

* TypeScript compilation rules
* Strict mode settings
* Module configuration
* Path mappings
* Target JavaScript version

### Simple Definition

```text
tsconfig.json = Rules for converting TypeScript into JavaScript.
```

---

# app.config.json

**Purpose:** Runtime application configuration.

Typically used to store values loaded when the application starts.

### Example

```json
{
  "ecmHost": "http://localhost:8080"
}
```

### Responsibilities

* ACS URL
* External configuration
* Runtime settings

### Simple Definition

```text
app.config.json = Configuration loaded while the application is running.
```

---

# Comparison

| File            | Purpose                           |
| --------------- | --------------------------------- |
| environment.ts  | Development and production values |
| tsconfig.json   | TypeScript compiler configuration |
| app.config.json | Runtime application configuration |

---

# Quick Revision

```text
environment.ts
    ↓
Dev vs Production values

tsconfig.json
    ↓
TypeScript compilation rules

app.config.json
    ↓
Runtime application settings
```

---

# Common Mistake

❌ Incorrect:

```text
environment.ts converts TypeScript to JavaScript
```

✅ Correct:

```text
tsconfig.json converts/configures TypeScript compilation

environment.ts stores environment-specific values
```
