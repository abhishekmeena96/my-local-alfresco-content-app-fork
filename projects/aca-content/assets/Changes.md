<!-- file for changing and updating with full history -->

<!-- Date 27-05-2026-->

<!-- 1 -->
<!-- adding -->

**File:** `app.extensions.json`
**What:** Added custom sidebar item `app.navbar.myCustomPage`
**Why:** Testing how to add custom nav item
**Location:** navbar → app.navbar.primary → items → app.navbar.menu → children
**Code added:**
```json
{
  "id": "app.navbar.myCustomPage",
  "order": 850,
  "title": "APP.BROWSE.MY_CUSTOM.SIDENAV_LINK.LABEL",
  "route": "my-custom-page"
}
```
then also 
<!-- adding -->
**File:** `en.json`  
**What:** Added translation key for custom page
**Why:** sidebar needs real text from key
**Location:** APP → BROWSE → MY_CUSTOM
**Code added:**

```json
"MY_CUSTOM": {
  "SIDENAV_LINK": {
    "LABEL": "My Custom Page",
    "TOOLTIP": "Open My Custom Page"
  }
}
```


<!-- 2 -->
<!-- adding -->

## Description
Adding a new custom page component inside the ACA monorepo project (aca-content).
The goal is to create a new page and connect it to the sidebar navigation.

## Files changed
- app.extensions.json   → added new sidebar item
- en.json               → added translation keys
- aca-content.routes.ts → added route for new page
- my-custom-page/       → new component created
---

## Step 1 — Generate Component

**Command:**
npx nx g @schematics/angular:component my-custom-page --project=aca-content --path=projects/aca-content/src/lib/components

**Files created:**
projects/aca-content/src/lib/components/my-custom-page/
  my-custom-page.ts
  my-custom-page.html
  my-custom-page.css
  my-custom-page.spec.ts

---

## Step 2 — Add Translation in en.json

**File:** app/src/assets/i18n/en.json
**Location:** APP → BROWSE → MY_CUSTOM

"MY_CUSTOM": {
  "_comment": "Added by me on 27-05-2026 for testing",
  "TITLE": "My Custom Pages",
  "SIDENAV_LINK": {
    "LABEL": "My Custom Page",
    "TOOLTIP": "View my custom page"
  },
  "EMPTY_STATE": {
    "TITLE": "My Custom Page is empty",
    "FIRST_TEXT": "This is my custom page.",
    "SECOND_TEXT": "Add content to see it here."
  }
}

---

## Step 3 — Add Sidebar Item in app.extensions.json

**File:** projects/aca-content/assets/app.extensions.json
**Location:** navbar → app.navbar.primary → items → app.navbar.menu → children

{
  "_comment": "This is my custom item for checking and testing added on 27-May-2026",
  "id": "app.navbar.myCustomPage",
  "order": 850,
  "title": "APP.BROWSE.MY_CUSTOM.SIDENAV_LINK.LABEL",
  "description": "APP.BROWSE.MY_CUSTOM.SIDENAV_LINK.TOOLTIP",
  "route": "my-custom-page"
}

---

## Step 4 — Add Import in aca-content.routes.ts

**File:** projects/aca-content/src/lib/aca-content.routes.ts
**Location:** top of file with other imports

import { MyCustomPage } from './components/my-custom-page/my-custom-page';

---

## Step 5 — Add Route in aca-content.routes.ts

**File:** projects/aca-content/src/lib/aca-content.routes.ts
**Location:** after trashcan route

{
  path: 'my-custom-page',
  children: [
    {
      path: '',
      component: MyCustomPage,
      data: {
        title: 'APP.BROWSE.MY_CUSTOM.TITLE'
      }
    }
  ]
}

---

## Step 6 — Run and Test

npm start

Then:
1. open localhost:4200
2. check sidebar → My Custom Page item visible
3. click item → your component loads







-------
1) Where the sidebar items come from
The menu data is defined in app.extensions.json.

This file contains the sidebar structure, for example:

a top-level menu group
child links like:
Personal Files
My Libraries
Favorites
Recent Files
Shared
Trashcan
So this file is the source of truth for what the sidebar should show.

What you should understand here
Each item has:

an id
a title
a description
a route or a component
Example idea:

route: "personal-files"
route: "libraries"
route: "favorites"
That means the sidebar is not hardcoded in the HTML.
It is loaded from configuration data.
------




-------NOW

2) How the sidebar receives that data
The code in app.extension.service.ts loads the extension config and transforms it into usable navigation objects.

This is the important step:

read features.navbar from the config
filter visible items
convert route values into actual URLs
prepare the final list for the UI
The key function
In app.extension.service.ts, the method getApplicationNavigation() is the one that prepares sidebar items.

It does this work:

takes the navbar groups
removes hidden / disabled items
sorts the items
for each item:
if it has a route, it creates a URL
if it has a component, it keeps that for dynamic rendering
So after this step, the sidebar has a clean list of items that are ready to render.

-------

Final Summary — Step 2:

app starts
        ↓
ExtensionService (ADF)
→ reads app.extensions.json
→ stores raw data in memory
(we skip this — black box)
        ↓
AppExtensionService (ACA)
→ takes raw data
→ filters hidden items
→ sorts by order
→ converts route to URL
→ gives clean data
        ↓
SidenavComponent
→ receives clean groups[]
→ stores in this.groups
        ↓
HTML template
→ *ngFor loops groups[]
→ renders sidebar items
        ↓
user clicks item
        ↓
action.directive
→ reads route
→ Angular Router navigates
        ↓
routes.ts matches path
→ loads component
→ shows in router-outlet

3 simple rules to remember:
Rule 1:
ExtensionService   →  reads JSON (black box, skip)

Rule 2:
AppExtensionService →  filters + cleans data (our focus)

Rule 3:
SidenavComponent   →  uses clean data to render sidebar

