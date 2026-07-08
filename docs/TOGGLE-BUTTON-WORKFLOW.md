# 🔄 Toggle Info Drawer Workflow Graph

## Complete File Flow Diagram

```
┌───────────────────────────────────────────────────────────────────────────┐
│                          TOGGLE BUTTON WORKFLOW                            │
└───────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────┐
│  STEP 1: COMPONENT (UI Layer)                                             │
└───────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────┐
│  File: projects/aca-content/src/lib/components/toolbar/                  │
│          toggle-info-drawer/                                              │
│          toggle-info-drawer.component.ts                                  │
│                                                                           │
│  Key Lines:                                                               │
│    ├─ Line 65: Observable definition                                      │
│    │  infoDrawerOpened$: Observable<boolean>;                              │
│    ├─ Line 68: Read state from store                                       │
│    │  this.infoDrawerOpened$ = this.store.select(isInfoDrawerOpened);     │
│    ├─ Line 71-73: Click handler                                            │
│    │  onClick() {                                                          │
│    │    this.store.dispatch(new ToggleInfoDrawerAction());                │
│    │  }                                                                   │
│    └─ Line 41: Template binding                                            │
│       (color)="(infoDrawerOpened$ | async) ? 'primary' : null"            │
└───────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ Click Event
                                    │ (click)="onClick()"
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│  STEP 2: ACTION CLASS (What happens when dispatched)                     │
└───────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────┐
│  File: projects/aca-shared/store/src/actions/                             │
│          app-action-types.ts                                              │
│                                                                           │
│  Key Lines:                                                               │
│    ├─ Line 31: Action type definition                                      │
│    │  ToggleInfoDrawer = 'TOGGLE_INFO_DRAWER'                             │
│                                                                           │
└───────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ Exported
                                    │ (imported by component)
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│  File: projects/aca-shared/store/src/actions/                             │
│          app.actions.ts                                                   │
│                                                                           │
│  Key Lines:                                                               │
│    ├─ Line 27: Import type                                                 │
│    │  import { AppActionTypes } from './app-action-types';                 │
│    ├─ Line 54-56: Action class definition                                  │
│    │  export class ToggleInfoDrawerAction implements Action {              │
│    │    readonly type = AppActionTypes.ToggleInfoDrawer;                  │
│    │  }                                                                   │
│    └─ Line 54-56: This action object is dispatched                        │
└───────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ Dispatched to Store
                                    │ (store.dispatch())
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│  STEP 3: REDUCER (State Updates)                                          │
└───────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────┐
│  File: projects/aca-content/src/lib/store/reducers/                       │
│          app.reducer.ts                                                   │
│                                                                           │
│  Key Lines:                                                               │
│    ├─ Line 43: Import actions                                              │
│    │  import { AppActionTypes, ... } from '@alfresco/aca-shared/store';   │
│    ├─ Line 45: Main reducer function                                       │
│    │  function appReducer(state: AppState = INITIAL_APP_STATE, action)    │
│    │    switch (action.type) {                                             │
│    │    ...                                                                │
│    │    case AppActionTypes.ToggleInfoDrawer:                             │
│    │      newState = toggleInfoDrawer(state);                             │
│    │      break;                                                           │
│    │    ...                                                                │
│    │  }                                                                   │
│                                                                           │
│  Key Lines:                                                               │
│    ├─ Line 123-136: Toggle function (handles the action)                  │
│    │  function toggleInfoDrawer(state: AppState) {                        │
│    │    const newState = { ...state };                                     │
│    │    let value = state.infoDrawerOpened;                                │
│    │    if (state.selection.isEmpty) {                                     │
│    │      value = false;  // No selection = close drawer                   │
│    │    } else {                                                           │
│    │      value = !value;  // Toggle: true ↔ false                         │
│    │    }                                                                  │
│    │    newState.infoDrawerOpened = value;                                 │
│    │    return newState;                                                   │
│    │  }                                                                   │
│                                                                           │
└───────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ New state computed
                                    │ (newState.infoDrawerOpened = value)
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│  STEP 4: SELECTOR (Reads the updated state)                               │
└───────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────┐
│  File: projects/aca-shared/store/src/selectors/                           │
│          app.selectors.ts                                                 │
│                                                                           │
│  Key Lines:                                                               │
│    ├─ Line 29: Root selector                                               │
│    │  const selectApp = (state: AppStore) => state.app;                   │
│    ├─ Line 37: Info drawer selector                                       │
│    │  export const isInfoDrawerOpened = createSelector(                    │
│    │    selectApp,                                                         │
│    │    (state) => state.infoDrawerOpened                                 │
│    │  );                                                                   │
│                                                                           │
└───────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ Imported by component
                                    │ (this.store.select(isInfoDrawerOpened))
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│  STEP 5: STATE (Data Shape)                                               │
└───────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────┐
│  File: projects/aca-shared/store/src/states/                               │
│          app.state.ts                                                     │
│                                                                           │
│  Key Lines:                                                               │
│    ├─ Defines: AppState interface                                          │
│    │  export interface AppState {                                          │
│    │    user: ...,                                                        │
│    │    selection: ...,                                                   │
│    │    navigation: ...,                                                  │
│    │    infoDrawerOpened: boolean,                                       │  ← This field!
│    │    infoDrawerPreview: boolean,                                      │
│    │    ...                                                               │
│    │  }                                                                   │
│    └─ Defines: INITIAL_APP_STATE                                           │
│                                                                           │
└───────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ Used by selector
                                    │ (createSelector(selectApp, state => state.infoDrawerOpened))
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│  STEP 6: STORE CONFIGURATION (Where everything is registered)             │
└───────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────┐
│  File: projects/aca-content/src/lib/store/                                 │
│          app-store.module.ts                                              │
│                                                                           │
│  Key Lines:                                                               │
│    ├─ Line 27: Import reducer                                              │
│    │  import { appReducer } from './reducers/app.reducer';                │
│    ├─ Line 28: Import router-store                                         │
│    │  import { FullRouterStateSerializer, provideRouterStore }             │
│    │       from '@ngrx/router-store';                                     │
│    ├─ Line 30: Import router effects                                       │
│    │  import { RouterEffects } from '@alfresco/aca-shared/store';         │
│    ├─ Line 31-42: Import all effects                                       │
│    │  import { AppEffects, NodeEffects, UploadEffects, ... }              │
│    │       from './effects';                                              │
│    ├─ Line 54-62: Register reducer                                         │
│    │  provideStore({ app: appReducer }, { ... });                         │
│    ├─ Line 64-77: Register effects                                         │
│    │  provideEffects([ AppEffects, NodeEffects, ..., RouterEffects ]);   │
│    ├─ Line 80-83: Enable DevTools                                          │
│    │  provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() });       │
│                                                                           │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 📊 Connection Map

```
┌───────────────────────────────────────────────────────────────────────────┐
│  CONNECTION DIAGRAM                                                        │
└───────────────────────────────────────────────────────────────────────────┘

User Click
     │
     ▼
┌───────┐
│ Component │
│ toggle-info-drawer.component.ts │
└───────┘
        │                              │
        │ dispatch action              │ read state
        ▼                              ▼
┌───────┐      ┌───────────────────────┐
│ Action│      │   Store Module        │
│ Type  │◀─────│   register reducer    │
└───────┘      │   register effects    │
┌───────┐      └───────────────────────┘
│Action  │
│ Class  │
└───────┘
        │ dispatch
        ▼
┌───────┐
│ Reducer │
│ handle  │
└───────┘
        │ update state
        ▼
┌───────┐
│ State  │
└───────┘
        │
        ▼
┌───────┐
│ Selector │
└───────┘
        │
        ▼
┌───────┐
│ Component re-renders │
└───────┘
        │
        ▼
┌───────┐
│ UI Update │
│ Drawer opens/closes │
└───────┘
```

---

## 📋 File Summary Table

| File Location | File Name | Role in Flow | Key Lines |
|---------------|-----------|--------------|-----------|
| `aca-content/src/lib/components/toolbar/toggle-info-drawer/` | toggle-info-drawer.component.ts | UI, dispatches action, reads state | 65-73 |
| `aca-shared/store/src/actions/app-action-types.ts` | Action Types | Defines action type string | 31 |
| `aca-shared/store/src/actions/app.actions.ts` | Action Class | Creates action object | 54-56 |
| `aca-content/src/lib/store/reducers/app.reducer.ts` | Reducer | Handles action, updates state | 64, 123-136 |
| `aca-shared/store/src/states/app.state.ts` | State Interface | Defines state shape | - |
| `aca-shared/store/src/selectors/app.selectors.ts` | Selector | Reads state for components | 37 |
| `aca-content/src/lib/store/app-store.module.ts` | Store Module | Registers everything | 54-83 |

---

## 🎯 What We've Learned

### The Toggle Flow is Simple:

1. **User clicks** the button in the UI
2. **Component dispatches** an action
3. **Store receives** the action
4. **Reducer updates** the state
5. **Selector emits** the new value
6. **Component re-renders**
7. **UI updates** (drawer opens/closes)

### Key NgRx Concepts Demonstrated:

- **Dispatch** → Sending an action to the store
- **Action Type** → Identifying which action it is
- **Reducer** → Pure function that updates state
- **Selector** → Reading state without side effects
- **Store** → Central state management

---

## ✅ End of Toggle Button Workflow

This completes **Option 1** of your learning journey!

You now understand the complete toggle button flow through the code, file by file.








  ---
  ✅ What You Want Me to Do:

  Task 1: Explain toggle-info-drawer.component.ts Line-by-Line

  For each line in the component file:
  - What the code does
  - Why we use that code
  - Why we use that syntax
  - Why we don't do it differently

  Task 2: Explain Angular Fundamentals

  For each concept:
  - How basic Angular works (for beginners)
  - How Alfresco (ACA) handles it (their way)
  - Why they chose that approach

  Task 3: Explain Code Parts

  For each part of the component:
  - Decorator (@Component({}))
    - Why we use it
    - What each property means
  - Template (`template: ``)
    - Why we use template (not templateUrl)
    - What each binding means
  - Styles (styles: [``])
    - Why inline styles
  - Component class (ToggleInfoDrawerComponent)
    - Why class keyword
    - Why inject()
    - Why Observable
  - Constructor
    - Why we use constructor
    - Why this.store.select()
  - onClick() method
    - Why we use method
    - Why this.store.dispatch()

  Task 4: Create Graphs

  After completing each file:
  - Flow graph showing connections
  - Where each part connects to other files
  - Visual diagram of the relationships

  Task 5: Move to Next File

  After component:
  - Action file (app.actions.ts)
    - Same detailed explanation
    - Show where it connects to component

  Then continue with:
  - Reducer (app.reducer.ts)
  - Selector (app.selectors.ts)
  - State (app.state.ts)
  - Store Module (app-store.module.ts)

  ---
  📚 The Purpose:

  Why do this?
  - Help you understand each file's code and structure
  - Learn why each decision was made in ACA
  - See how files connect to each other
  - Understand Angular + NgRx patterns used by Alfresco

  ---
  🎯 My Plan (Step-by-Step):

  ┌────────────────────────────────────────────────┐
  │ STEP 1: COMPONENT (toggle-info-drawer.         │
  │          component.ts)                        │
  └────────────────────────────────────────────────┘
              │
              ▼
  ┌────────────────────────────────────────────────┐
  │  - Line-by-line explanation                   │
  │  - Why each code/choice                        │
  │  - Angular basics + ACA approach               │
  │  - Create graph                               │
  │  - Show connections                            │
  └────────────────────────────────────────────────┘
              │
              ▼
  ┌────────────────────────────────────────────────┐
  │ STEP 2: ACTION (app.actions.ts)               │
  └────────────────────────────────────────────────┘
              │
              ▼
  ┌────────────────────────────────────────────────┐
  │  - Same detailed explanation                   │
  │  - Show connections to component               │
  │  - Create graph                               │
  └────────────────────────────────────────────────┘
              │
              ▼
  ┌────────────────────────────────────────────────┐
  │ STEP 3: REDUCER (app.reducer.ts)              │
  └────────────────────────────────────────────────┘
              │
              ▼
  ┌────────────────────────────────────────────────┐
  │  - Same detailed explanation                   │
  │  - Show connections                            │
  │  - Create graph                               │
  └────────────────────────────────────────────────┘
              │
              ▼
  ┌────────────────────────────────────────────────┐
  │ STEP 4: SELECTOR (app.selectors.ts)           │
  └────────────────────────────────────────────────┘
              │
              ▼
  ┌────────────────────────────────────────────────┐
  │ STEP 5: STATE (app.state.ts)                 │
  └────────────────────────────────────────────────┘
              │
              ▼
  ┌────────────────────────────────────────────────┐
  │ STEP 6: STORE MODULE (app-store.module.ts)    │
  └────────────────────────────────────────────────┘

  ---
  ❓ My Questions Before Starting:

  Question 1: Starting Point

  Should we start with the component file? (toggle-info-drawer.component.ts)
  Or do you want me to begin with Angular basics first?

  Question 2: Depth Level

  How detailed should I be?
  - Beginner level → Explain everything from scratch (like you know nothing)
  - Intermediate level → Assume some Angular knowledge, focus on ACA's choices
  - ACA-focused → Focus on why Alfresco made certain decisions

  Question 3: Format

  How would you like the explanation?
  - Single document → One big MD file with everything
  - Separate files → One MD file per component file
  - Console + Docs → I explain in chat, create files when done

  Question 4: Graph Type

  What kind of graph for each file?
  - Flow diagram → Shows how code flows
  - Connection diagram → Shows where files connect
  - Both → Flow + connection

  ---
  🎯 What I Understand:

  ┌────────────────────────────────────────────────────────┬──────────────┐
  │                     Understanding                      │ Confirmation │
  ├────────────────────────────────────────────────────────┼──────────────┤
  │ Explain each line → ✅ Yes, I'll explain every line    │              │
  ├────────────────────────────────────────────────────────┼──────────────┤
  │ Explain why → ✅ Yes, I'll explain the "why" for each  │              │
  ├────────────────────────────────────────────────────────┼──────────────┤
  │ Angular basics → ✅ Yes, I'll explain concepts         │              │
  ├────────────────────────────────────────────────────────┼──────────────┤
  │ ACA approach → ✅ Yes, I'll explain Alfresco's choices │              │
  ├────────────────────────────────────────────────────────┼──────────────┤
  │ Create graphs → ✅ Yes, after each file                │              │
  ├────────────────────────────────────────────────────────┼──────────────┤
  │ Show connections → ✅ Yes, show where files connect    │              │
  ├────────────────────────────────────────────────────────┼──────────────┤
  │ Step-by-step → ✅ Yes, one file at a time              │              │
  ├────────────────────────────────────────────────────────┼──────────────┤
  │ Beginner-friendly → ✅ Yes, use simple language        │              │
  └────────────────────────────────────────────────────────┴──────────────┘

  ---
  ✅ Ready to Start!

  I'm ready to explain everything in detail.

  Please tell me:

  1. Should I start with Angular basics first? (Before explaining the component)
  2. What depth level do you prefer? (Beginner/Intermediate/ACA-focused)
  3. How would you like the output? (Single document or separate files)
  4. What kind of graph? (Flow, Connection, or Both)

  Take your time to answer, and I'll proceed exactly as you want! 🐢
