# 🎯 Toggle Button Deep Dive - Complete Guide

> **Document:** Toggle Button Workflow & Code Analysis
> **Purpose:** Understand Angular basics, ACA's approach, and every file in detail
> **Level:** Intermediate (ACA-focused)

---

## 📚 TABLE OF CONTENTS

1. [PART 1: Angular Basics](#part-1-angular-basics)
2. [PART 2: Toggle-Info-Drawer Component](#part-2-toggle-info-drawer-component)
3. [PART 3: Action File](#part-3-action-file)
4. [PART 4: Reducer File](#part-4-reducer-file)
5. [PART 5: Selector File](#part-5-selector-file)
6. [PART 6: State File](#part-6-state-file)
7. [PART 7: Store Module](#part-7-store-module)

---

# PART 1: ANGULAR BASICS

---

## 1.1 What is an Angular Component?

### 🔹 Basic Definition

```typescript
@Component({
  selector: 'app-toggle-info-drawer',
  template: `<button mat-icon-button>...</button>`,
  styles: [/* styles */]
})
export class ToggleInfoDrawerComponent {
  // Component logic
}
```

### 🔹 What Does This Mean?

| Term | What It Is | Purpose |
|------|------------|---------|
| **Component** | A self-contained piece of UI | Groups HTML + logic + styles |
| **Selector** | How Angular finds this component in DOM | `app-toggle-info-drawer` in HTML |
| **Template** | The HTML markup | What the user sees |
| **Styles** | CSS rules | How it looks |
| **Class** | JavaScript logic | Behavior, data, methods |

### 🔹 Why Components?

**Basic Angular:**
- **Components** are the building blocks of Angular apps
- Each component is like a "room" in a house
- Each room has:
  - **HTML** (walls, furniture) = Template
  - **CSS** (paint, decor) = Styles
  - **Logic** (automation, systems) = Class

**Alfresco's Approach:**
- Uses **components** as the primary UI unit
- Organizes components in folders by feature
- Shares components across the monorepo via `aca-shared`

**Comparison:**

```
┌─────────────────────────────────────────────────────────┐
│  Basic Angular Component Structure                      │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────┐   │
│  │  component-[name].component.ts                  │   │
│  │  └─ Component decorator + class + logic         │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │  component-[name].component.html                 │   │
│  │  └─ Template (separate file)                    │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │  component-[name].component.scss                 │   │
│  │  └─ Styles (separate file)                      │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  Alfresco (ACA) Component Structure                     │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────┐   │
│  │  toggle-info-drawer/                            │   │
│  │  ├─ toggle-info-drawer.component.ts             │   │
│  │  │  └─ Component decorator + class              │   │
│  │  │       (template is inline string)            │   │
│  │  └─ toggle-info-drawer.component.html           │   │
│  │  └─ toggle-info-drawer.component.scss            │   │
│  └─────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## 1.2 The @Component Decorator

### 🔹 What is a Decorator?

**Basic Angular:**
- A **decorator** is a function that adds metadata to a class
- Syntax: `@decoratorName({...})` before the class
- Angular reads this metadata to know how to set up the component

**Example:**
```typescript
@Component({
  selector: 'app-my-component',
  template: '<p>Hi!</p>'
})
export class MyComponent {
}
```

### 🔹 Why Use @Component?

| Reason | Explanation |
|--------|-------------|
| **Metadata** | Tells Angular: "this is a component with these properties" |
| **Selector** | Tells Angular: "use this HTML tag in templates" |
| **Template** | Tells Angular: "here's what to render" |
| **Styles** | Tells Angular: "here's how to style it" |

### 🔹 @Component Properties (ACA's Choices)

```typescript
@Component({
  // 1. Selector
  selector: 'app-toggle-info-drawer',
  
  // 2. Template (inline string)
  template: `...`,
  
  // 3. Styles (inline array)
  styles: [
    `
      .app-toggle-info-drawer button:focus {
        border: 2px solid var(--theme-blue-button-color);
      }
    `
  ],
  
  // 4. Imports (Angular 16+ feature)
  imports: [CommonModule, MatButtonModule, MatIconModule],
  
  // 5. ViewEncapsulation (default)
  encapsulation: ViewEncapsulation.None,
  
  // 6. Host directives (optional)
  host: { class: 'app-toggle-info-drawer' }
})
export class ToggleInfoDrawerComponent {}
```

### 🔹 Property-by-Property Breakdown

| Property | What It Does | Why ACA Uses It |
|----------|--------------|-----------------|
| **selector** | Custom HTML tag name | `app-toggle-info-drawer` so you can use `<app-toggle-info-drawer>` in other components |
| **template** | HTML markup as string | Inline template (not separate file) for small components |
| **styles** | CSS as string array | Inline styles for small components, keeps everything together |
| **imports** | Angular modules to include | Angular 16+ feature to include NgModules |
| **encapsulation** | CSS scoping strategy | `None` means styles apply globally (ACA's common practice) |
| **host** | Host element attributes | Adds class to the host element |

### 🔹 Why Alfresco's Choices?

**ACA uses inline template & styles because:**

1. **Small components** → Toggle button is simple, doesn't need separate file
2. **Monorepo structure** → All files in same folder for clarity
3. **Code organization** → Easy to find everything in one place
4. **Readability** → See HTML + CSS together

**When to use separate files:**

| Scenario | Use |
|----------|-----|
| Complex UI | Separate template file |
| Large component | Separate styles file |
| Need to share template | Separate template file |
| Theme-specific styles | Separate styles file |

**ACA's Rule:**
- **Simple components** → Inline template & styles
- **Complex components** → Separate files
- **Shared components** → Always separate files

---

## 1.3 Template Bindings Explained

### 🔹 The Template

```html
<button
  mat-icon-button
  [color]="(infoDrawerOpened$ | async) ? 'primary' : null"
  [attr.aria-label]="'APP.ACTIONS.DETAILS' | translate"
  [attr.aria-expanded]="infoDrawerOpened$ | async"
  [attr.title]="'APP.ACTIONS.DETAILS' | translate"
  (click)="onClick()"
>
  <mat-icon>view_sidebar</mat-icon>
</button>
```

### 🔹 Binding Types (Basic Angular)

| Binding | Syntax | What It Does | Example |
|---------|--------|--------------|---------|
| **Property** | `[property]` | Binds value to property | `[color]="value"` |
| **Event** | `(event)` | Listens to event | `(click)="onClick()"` |
| **Attribute** | `[attr.name]` | Binds to HTML attribute | `[attr.aria-label]="value"` |
| **Class** | `[class.name]` | Binds class | `[class.open]="isOpen"` |
| **Style** | `[style.name]` | Binds style | `[style.color]="color"` |
| **Async Pipe** | `| async` | Converts Observable to value | `(obs$ | async)` |
| **Pipe** | `| pipeName` | Transforms value | `value | uppercase` |

### 🔹 Binding in Toggle Component (Line-by-Line)

**Line: `[color]="(infoDrawerOpened$ | async) ? 'primary' : null"`**

```typescript
// Breakdown:
// ┌────┐
// │ 1  │ (infoDrawerOpened$ | async)   → Observable becomes boolean
// └────┘ ──────────────────────────────┐
//  Conditional expression (ternary)    ↓
//                                      ┌────┐
//                                      │ 2  │ 'primary' if drawer open, null if closed
//                                      └────┘
```

**Why this binding?**
- `[color]` property on Material button controls visual appearance
- `'primary'` → Shows primary theme color (blue in ACA)
- `null` → Shows default Material icon color (gray)
- `(infoDrawerOpened$ | async)` → Reactive update when state changes

---

**Line: `[attr.aria-label]="'APP.ACTIONS.DETAILS' | translate"`**

```typescript
// Breakdown:
// ┌──────────────────────────┐
// │ 'APP.ACTIONS.DETAILS'   │ → English key from translation file
// └──────────────────────────┘ ──────────┐
//  Translation key                       ↓
//                                      ┌──────────────────────────┐
//                                      │ translate                 │
//                                      │ Pipe                     │
//                                      └──────────────────────────┘
```

**Why this binding?**
- `[attr.aria-label]` → Accessibility attribute (screen readers)
- `'APP.ACTIONS.DETAILS'` → Translation key
- `| translate` → Translates key to user's language (English, French, etc.)
- **ACA uses i18n (internationalization)** → Supports multiple languages

---

**Line: `(click)="onClick()"`**

```typescript
// Breakdown:
// ┌────────┐
// │click   │ → Click event on button
// └────────┘ ──────┐
//  Event listener  ↓
//                ┌────────┐
//                │onClick()│
//                │   │     │
//                │   ▼     │
//                │ This component method
//                └────────┘
```

**Why this binding?**
- `(click)` → Angular's way to listen for DOM events
- `onClick()` → Calls component method when button is clicked
- **This triggers the NgRx action** (our focus)

---

## 1.4 Observables in Angular

### 🔹 What is an Observable?

**Basic Definition:**
- An **Observable** is like a river that flows over time
- It can emit values multiple times
- Components subscribe to Observables to receive data

**Example:**
```typescript
// Observable (like a river)
const obs = new Observable(value => {
  value.next('value 1');  // Emits first value
  value.next('value 2');  // Emits second value
});

// Subscribe to the Observable
obs.subscribe(value => {
  console.log(value);  // Logs each value as it's emitted
});
```

### 🔹 Store & Select (ACA's Pattern)

```typescript
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-toggle-info-drawer',
  // ...
})
export class ToggleInfoDrawerComponent {
  // 1. Observable for reading state
  infoDrawerOpened$: Observable<boolean>;
  
  // 2. Inject Store in constructor or via inject()
  constructor() {
    // 3. Subscribe to state changes
    this.infoDrawerOpened$ = this.store.select(isInfoDrawerOpened);
  }
  
  // 4. Template uses async pipe to subscribe automatically
  template: `
    <button [color]="(infoDrawerOpened$ | async) ? 'primary' : null">
    </button>
  `
}
```

### 🔹 Why Observables?

| Reason | Explanation |
|--------|-------------|
| **Reactive** | Data updates automatically when state changes |
| **Async** | Handles async data (HTTP requests, timers, state changes) |
| **Flow** | Data flows like a river, components subscribe to it |
| **Memory** | Unsubscribe when component destroys (no memory leaks) |

### 🔹 NgRx's Role

**NgRx + Observables:**

```
┌──────────────────────────────────────────────────────────┐
│  NgRx State Management                                    │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  Component          Store        Component                │
│    ├─ select         ──────────►  emits new state value  │
│    └─ dispatch     ◄─────────    └─ updates state        │
│                                                           │
│  Component        ───────────► Component                  │
│    dispatches action                                    │
└──────────────────────────────────────────────────────────┘
```

---

## 1.5 Angular Injection (inject)

### 🔹 What is inject()?

**Basic Angular:**
- **Dependency Injection (DI)** is Angular's way of giving components what they need
- You tell Angular: "I need the Store"
- Angular provides the Store instance

**Old Way (Angular <16):**
```typescript
constructor(private store: Store) {}
```

**New Way (Angular 16+):**
```typescript
private readonly store = inject(Store);
```

### 🔹 Why use inject()?

| Benefit | Explanation |
|---------|-------------|
| **Cleaner** | No `constructor` clutter for simple cases |
| **Optional** | Can use `inject()` anywhere in class |
| **Optional Chain** | Use `inject(Store, { optional: true })` for optional deps |

### 🔹 ACA's Style

```typescript
private readonly store = inject<Store<any>>(Store);
```

**ACA's Choices:**
- Uses `inject()` instead of constructor injection
- Types `Store<any>` → Simplified typing (not strict)
- `readonly` → Can't reassign (Angular best practice)

**Why `<any>`?**
- ACA uses `any` for simplicity
- Not type-safe, but works for most cases
- **Pro tip:** Better to type it properly: `inject(Store)`

---

# PART 2: TOGGLE-INFO-DRAWER COMPONENT

---

## 🔹 Full Component Code

```typescript
/*!
 * Copyright © 2005-2025 Hyland Software, Inc. and its affiliates. All rights reserved.
 * ... (license info)
 */

import { Component, ViewEncapsulation, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import { isInfoDrawerOpened, ToggleInfoDrawerAction } from '@alfresco/aca-shared/store';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { TranslatePipe } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-toggle-info-drawer',
  template: `
    <button
      mat-icon-button
      [color]="(infoDrawerOpened$ | async) ? 'primary' : null"
      [attr.aria-label]="'APP.ACTIONS.DETAILS' | translate"
      [attr.aria-expanded]="infoDrawerOpened$ | async"
      [attr.title]="'APP.ACTIONS.DETAILS' | translate"
      (click)="onClick()"
    >
      <mat-icon>view_sidebar</mat-icon>
    </button>
  `,
  styles: [
    `
      .app-toggle-info-drawer button:focus {
        border: 2px solid var(--theme-blue-button-color);
        border-radius: 6px;
        outline: none;
        background-color: var(--theme-selected-background-color);
      }
    `
  ],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'app-toggle-info-drawer' }
})
export class ToggleInfoDrawerComponent {
  private readonly store = inject<Store<any>>(Store);

  infoDrawerOpened$: Observable<boolean>;

  constructor() {
    this.infoDrawerOpened$ = this.store.select(isInfoDrawerOpened);
  }

  onClick() {
    this.store.dispatch(new ToggleInfoDrawerAction());
  }
}
```

---

## 🔹 Line-by-Line Explanation

### Header (Lines 1-24)

```typescript
/*!
 * Copyright © 2005-2025 Hyland Software, Inc. and its affiliates. All rights reserved.
 *
 * Alfresco Example Content Application
 *
 * ... (license info)
 */
```

**Why this?**
- **Legal requirement** → Copyright notice
- **Apache 2.0 License** → Open source license
- **ACA is open source** → Can be used freely with conditions

---

### Imports (Lines 25-33)

```typescript
import { Component, ViewEncapsulation, inject } from '@angular/core';
```

**Line-by-Line:**

| Import | Purpose | Why |
|--------|---------|-----|
| `Component` | Decorator for Angular component | Tells Angular this is a component |
| `ViewEncapsulation` | CSS scoping strategy | Default is `ViewEncapsulation.Emulated` (Angular's default) |
| `inject` | Dependency injection function | Angular 16+ feature for getting services |

```typescript
import { Observable } from 'rxjs';
```

**Line-by-Line:**

| Import | Purpose | Why |
|--------|---------|-----|
| `Observable` | Reactive programming interface | Components subscribe to Observables for data |
| Source | `rxjs` library | RxJS is Angular's reactive programming library |

```typescript
import { Store } from '@ngrx/store';
```

**Line-by-Line:**

| Import | Purpose | Why |
|--------|---------|-----|
| `Store` | NgRx store service | Manages global application state |
| Library | `@ngrx/store` | NgRx is the state management library |

```typescript
import { isInfoDrawerOpened, ToggleInfoDrawerAction } from '@alfresco/aca-shared/store';
```

**Line-by-Line:**

| Import | Purpose | Why |
|--------|---------|-----|
| `isInfoDrawerOpened` | Selector function | Reads state from store |
| `ToggleInfoDrawerAction` | Action class | Action to dispatch when clicked |
| Source | `@alfresco/aca-shared/store` | Shared NgRx actions defined in monorepo |

**Why import from `aca-shared/store`?**
- **Monorepo architecture** → Shared code across projects
- **Single source of truth** → All actions defined in one place
- **Reusability** → Any component can use these actions
- **Circular dependency prevention** → Shared, not duplicated

```typescript
import { CommonModule } from '@angular/common';
```

**Line-by-Line:**

| Import | Purpose | Why |
|--------|---------|-----|
| `CommonModule` | Angular's common directives | Provides: `*ngIf`, `*ngFor`, `AsyncPipe`, etc. |

**Why CommonModule?**
- Contains `AsyncPipe` → Used in template: `(infoDrawerOpened$ | async)`
- Contains `TranslatePipe` → Used in template: `'...' | translate`
- **ACA always imports CommonModule** → Standard practice

```typescript
import { MatButtonModule } from '@angular/material/button';
```

**Line-by-Line:**

| Import | Purpose | Why |
|--------|---------|-----|
| `MatButtonModule` | Material button directives | Provides Material Design button components |

**Why MatButtonModule?**
- Material Design library → ACA uses Material Design UI
- `mat-icon-button` → Material icon button component
- **ACA uses Material Design** → Standard UI framework

```typescript
import { TranslatePipe } from '@ngx-translate/core';
```

**Line-by-Line:**

| Import | Purpose | Why |
|--------|---------|-----|
| `TranslatePipe` | Translation pipe | Translates keys to user's language |

**Why TranslatePipe?**
- ACA supports multiple languages → Internationalization
- `| translate` → Converts English key to user's language
- **ACA is enterprise software** → Must support many languages

```typescript
import { MatIconModule } from '@angular/material/icon';
```

**Line-by-Line:**

| Import | Purpose | Why |
|--------|---------|-----|
| `MatIconModule` | Material icon directives | Provides Material Design icons |

**Why MatIconModule?**
- `<mat-icon>view_sidebar</mat-icon>` → Material icon component
- Uses icon names from Material Design → `view_sidebar`

---

### Component Decorator (Lines 34-61)

```typescript
@Component({
  selector: 'app-toggle-info-drawer',  // Line 36
  template: `                           // Line 37
    <button                              // Line 38
      mat-icon-button                    // Line 39
      [color]="(infoDrawerOpened$ | async) ? 'primary' : null"  // Line 40
      [attr.aria-label]="'APP.ACTIONS.DETAILS' | translate"   // Line 41
      [attr.aria-expanded]="infoDrawerOpened$ | async"         // Line 42
      [attr.title]="'APP.ACTIONS.DETAILS' | translate"        // Line 43
      (click)="onClick()"                                      // Line 44
    >
      <mat-icon>view_sidebar</mat-icon>                        // Line 46
    </button>
  `,
  styles: [                              // Line 48
    `                                    // Line 49
      .app-toggle-info-drawer button:focus {                                     // Line 50
        border: 2px solid var(--theme-blue-button-color);                          // Line 51
        border-radius: 6px;                                                         // Line 52
        outline: none;                                                              // Line 53
        background-color: var(--theme-selected-background-color);                  // Line 54
      }                                                                            // Line 55
    `                                                                               // Line 56
  ],
  encapsulation: ViewEncapsulation.None,  // Line 59
  host: { class: 'app-toggle-info-drawer' }  // Line 60
})
```

**Let's break down each property:**

#### Line 36: `selector: 'app-toggle-info-drawer'`

**What it does:**
- Defines custom HTML tag name
- In HTML, you use: `<app-toggle-info-drawer></app-toggle-info-drawer>`

**Why this value?**
- **Naming convention** → ACA uses `app-` prefix for custom components
- **Unique name** → Won't conflict with other components
- **Clear naming** → Easy to identify in code

**Comparison:**
```
Basic Angular:
  selector: 'my-button'  // Custom tag: <my-button></my-button>

ACA:
  selector: 'app-toggle-info-drawer'  // Custom tag: <app-toggle-info-drawer></app-toggle-info-drawer>
```

---

#### Lines 37-46: `template` (inline template)

**What it does:**
- HTML markup for the component
- Uses Angular templates syntax

**Why inline template (not templateUrl)?**
| Reason | Explanation |
|--------|-------------|
| **Small component** → Toggle button is simple |
| **Keep together** → Easier to find in one file |
| **Faster** → No separate file request |

**Why `mat-icon-button`?**
- Material Design component
- Provides accessibility, theming, behavior

**Why `[color]` binding?**
- Changes button color based on drawer state
- `'primary'` → Blue theme color
- `null` → Default gray color
- Shows if drawer is open or closed

**Why `(click)` binding?**
- Event listener for click event
- Calls `onClick()` method when clicked
- Triggers NgRx action dispatch

**Why `| translate` pipe?**
- Translates English key to user's language
- Keys defined in translation files
- Supports multiple languages

**Why `mat-icon`?**
- Material Design icon component
- `view_sidebar` → Icon name from Material catalog

---

#### Lines 48-56: `styles` (inline styles)

**What it does:**
- CSS styles for the component
- Uses CSS custom properties (CSS variables)

**Why inline styles?**
- **Small component** → Only one style rule
- **Scoped** → Specific to this component
- **ACA's approach** → Keep everything together

**Why CSS custom properties (`var(--theme-...)`)?**
- **Theme-aware** → Styles adapt to theme
- **Maintainable** → Change theme values, not CSS
- **ACA uses theme system** → Enterprise theming

**Style breakdown:**

```css
.app-toggle-info-drawer button:focus {
  border: 2px solid var(--theme-blue-button-color);  /* Theme color */
  border-radius: 6px;                                 /* Rounded corners */
  outline: none;                                       /* Hide default outline */
  background-color: var(--theme-selected-background-color); /* Theme background */
}
```

**Why this style?**
- **Accessibility** → Focus outline for keyboard users
- **Theming** → Uses theme variables
- **Visual feedback** → Shows button is focused

**Comparison:**
```
Basic Angular:
  styles: ['.my-button:focus { outline: 2px solid red; }']

ACA:
  styles: ['.app-toggle-info-drawer button:focus { border: 2px solid var(--theme-blue-button-color); }']
```

---

#### Line 59: `encapsulation: ViewEncapsulation.None`

**What it does:**
- CSS scoping strategy
- `None` → Styles apply globally (no scoping)

**Why `None`?**
- **ACA's common practice** → Uses theme variables
- **Global styles** → Components can access theme
- **Consistency** → Same styles everywhere

**Comparison:**

| Encapsulation | How It Works | ACA Usage |
|---------------|--------------|-----------|
| `Emulated` (default) | Simulates view encapsulation | Rarely used |
| `ShadowDom` | True isolation | Not used |
| `None` | Global styles | **ACA's choice** (uses theme variables) |

---

#### Line 60: `host: { class: 'app-toggle-info-drawer' }`

**What it does:**
- Adds CSS class to host element
- Allows styling via host selector

**Why this?**
- **Consistency** → All components use same class naming
- **Theming** → Can style via CSS variables
- **Debugging** → Easier to identify in Elements panel

---

### Component Class (Lines 62-75)

```typescript
export class ToggleInfoDrawerComponent {
  private readonly store = inject<Store<any>>(Store);

  infoDrawerOpened$: Observable<boolean>;

  constructor() {
    this.infoDrawerOpened$ = this.store.select(isInfoDrawerOpened);
  }

  onClick() {
    this.store.dispatch(new ToggleInfoDrawerAction());
  }
}
```

**Line-by-Line Breakdown:**

#### Line 62: `export class ToggleInfoDrawerComponent`

**What it does:**
- Defines component class
- `export` → Makes it available to other files

**Why class?**
- **Angular pattern** → Components are classes
- **TypeScript** → Strong typing for logic
- **ES6** → Modern JavaScript

---

#### Line 64: `private readonly store = inject<Store<any>>(Store);`

**What it does:**
- Gets Store instance from DI container
- Stores in `store` property
- Type: `Store<any>` (simplified typing)

**Why `inject()`?**
- **Angular 16+ feature** → Cleaner than constructor injection
- **Optional** → Can use anywhere in class
- **Readonly** → Can't reassign (prevents mistakes)

**Why `<Store<any>>`?**
- **Simplified** → ACA uses `any` for speed
- **Not strictly typed** → `any` accepts any Store method
- **Common practice** → Many ACA apps use this

**Comparison:**

```typescript
// Old way (constructor injection):
constructor(private store: Store) {}

// New way (inject function):
private readonly store = inject(Store);

// ACA way (simplified typing):
private readonly store = inject<Store<any>>(Store);
```

**Why `readonly`?**
- **Best practice** → Can't accidentally reassign
- **TypeScript feature** → Compile-time safety
- **Prevents errors** → Can't assign new Store

---

#### Line 66: `infoDrawerOpened$: Observable<boolean>;`

**What it does:**
- Declares Observable property
- Type: `Observable<boolean>` (emits true/false)

**Why `Observable<boolean>`?**
- **State value** → Drawer opened/closed (boolean)
- **Reactive** → Emits when state changes
- **Stream** → Flow of values over time

**Why not just `boolean`?**
- **Observable** → Changes over time
- **Reactive** → Auto-updates when store changes
- **Async** → Handles async state updates

---

#### Lines 68-69: `constructor()`

```typescript
constructor() {
  this.infoDrawerOpened$ = this.store.select(isInfoDrawerOpened);
}
```

**What it does:**
- Initializes Observable
- Subscribes to store state

**Why `this.store.select()`?**
- **NgRx API** → Reads state from store
- **Returns Observable** → Emits when state changes
- **Selector** → Extracts specific slice of state

**Why `isInfoDrawerOpened`?**
- **Selector function** → Defined in `app.selectors.ts`
- **Returns function** → Returns `(state) => state.infoDrawerOpened`
- **Store.select()** → Returns Observable that emits values

**How it works:**

```typescript
// 1. Selector function:
export const isInfoDrawerOpened = createSelector(
  selectApp,
  (state) => state.infoDrawerOpened
);

// 2. In component:
this.store.select(isInfoDrawerOpened);
// Returns: Observable<boolean>

// 3. In template (async pipe subscribes):
(infoDrawerOpened$ | async)  // Automatically subscribes
```

**Why not `subscribe()` in constructor?**
- **Async pipe** → Handles subscription automatically
- **No memory leaks** → Unsubscribes when component destroys
- **Cleaner code** → No manual unsubscribe needed

---

#### Lines 71-73: `onClick()` method

```typescript
onClick() {
  this.store.dispatch(new ToggleInfoDrawerAction());
}
```

**What it does:**
- Click event handler
- Dispatches NgRx action to store

**Why `this.store.dispatch()`?**
- **NgRx API** → Sends action to store
- **Store** → Central state management
- **Action** → Describes what state change to make

**Why `new ToggleInfoDrawerAction()`?**
- **Creates action** → Instantiates action object
- **Implements Action** → Satisfies NgRx Action interface
- **Type-safe** → TypeScript ensures correct type

**Why not `store.dispatch({type: ...})`?**
- **Class-based** → ACA uses class actions
- **Clear naming** → `ToggleInfoDrawerAction` is descriptive
- **Legacy pattern** → ACA uses older style actions

**What happens next:**

```
┌────────────────────────────────────────────────────────┐
│  onClick() called                                       │
└────────────────────────────────────────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────────────────────┐
│  new ToggleInfoDrawerAction()                           │
│  Creates action object with:                            │
│  - type: 'TOGGLE_INFO_DRAWER'                          │
│  - payload: undefined                                   │
└────────────────────────────────────────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────────────────────┐
│  this.store.dispatch(action)                            │
│  Sends action to store                                  │
└────────────────────────────────────────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────────────────────┐
│  Store:                                                  │
│  - Finds reducer for 'TOGGLE_INFO_DRAWER'              │
│  - Calls reducer function                               │
│  - Updates state                                        │
└────────────────────────────────────────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────────────────────┐
│  New state is computed                                  │
└────────────────────────────────────────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────────────────────┐
│  Selector: isInfoDrawerOpened()                         │
│  Emits new state value                                  │
└────────────────────────────────────────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────────────────────┐
│  Template: (infoDrawerOpened$ | async)                   │
│  Updates to new value                                   │
└────────────────────────────────────────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────────────────────┐
│  Button color changes                                    │
└────────────────────────────────────────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────────────────────┐
│  Info drawer opens/closes                                │
└────────────────────────────────────────────────────────┘
```

**Why this pattern?**
- **Reactive** → State change → UI update automatically
- **Single source of truth** → Store is source of state
- **Predictable** → Actions are clear, intentional
- **Testable** → Easy to unit test components

---

## 🔹 Component Flow Graph

```
┌────────────────────────────────────────────────────────────────────────────┐
│                          TOGGLE COMPONENT FLOW                              │
└────────────────────────────────────────────────────────────────────────────┘

        User Click
              │
              ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  ToggleInfoDrawerComponent.onClick()                                       │
│  └─ File: toggle-info-drawer.component.ts                                  │
│      Line: 71-73                                                            │
└────────────────────────────────────────────────────────────────────────────┘
              │
              │ dispatch(new ToggleInfoDrawerAction())
              ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  ToggleInfoDrawerAction                                                     │
│  └─ File: app.actions.ts                                                    │
│      Line: 54-56                                                            │
└────────────────────────────────────────────────────────────────────────────┘
              │
              │ Action dispatched to store
              ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  NgRx Store (app-store.module.ts)                                           │
│  └─ File: projects/aca-content/src/lib/store/app-store.module.ts          │
│      Line: 54-62 (provideStore)                                            │
└────────────────────────────────────────────────────────────────────────────┘
              │
              │ Store finds reducer for action type
              ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  appReducer(appReducer(state))                                              │
│  └─ File: app.reducer.ts                                                    │
│      Line: 64-66                                                            │
└────────────────────────────────────────────────────────────────────────────┘
              │
              │ Calls toggleInfoDrawer function
              ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  toggleInfoDrawer(state)                                                    │
│  └─ Line: 123-136 in app.reducer.ts                                        │
└────────────────────────────────────────────────────────────────────────────┘
              │
              │ Returns new state
              ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  State Updated: infoDrawerOpened = !value                                   │
│  └─ File: app.state.ts                                                     │
│      Defines: AppState interface with infoDrawerOpened: boolean            │
└────────────────────────────────────────────────────────────────────────────┘
              │
              │ New state value
              ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  Selector: isInfoDrawerOpened                                               │
│  └─ File: app.selectors.ts                                                 │
│      Line: 37                                                              │
└────────────────────────────────────────────────────────────────────────────┘
              │
              │ Emits new value
              ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  Observable: infoDrawerOpened$ emits new boolean                            │
│  └─ Component property: this.infoDrawerOpened$                             │
└────────────────────────────────────────────────────────────────────────────┘
              │
              │ Async pipe subscribes
              ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  Template Binding: (infoDrawerOpened$ | async)                              │
│  └─ Line: 40 in template                                                   │
└────────────────────────────────────────────────────────────────────────────┘
              │
              │ Evaluates to 'primary' or null
              ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  Button Color Updated                                                        │
│  └─ Material button [color] property                                        │
└────────────────────────────────────────────────────────────────────────────┘
              │
              ▼
┌────────────────────────────────────────────────────────────────────────────┐
│  Info Drawer Opens/Closes                                                    │
│  └─ Visual feedback to user                                                 │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔹 Component Connection Graph

```
┌────────────────────────────────────────────────────────────────────────────┐
│                      FILE CONNECTION DIAGRAM                                │
└────────────────────────────────────────────────────────────────────────────┘

         ToggleInfoDrawerComponent
              │
              ├─────────────────────────────┐
              │ dispatches                 │
              ▼                            │
      ToggleInfoDrawerAction (aca-shared)  │
              │                            │
              │                            │
              │                            │
              │                            │
              │                            │
              ▼                            │
         AppStore (Module)                 │
              │                            │
              │                            │
              │                            │
              └────────────────┬───────────┘
                               ▼
                    AppReducer (aca-content)
                               │
                               │
                               ▼
                    AppState (aca-shared)
                               │
                               ▼
                    isInfoDrawerOpened (Selector)
                               │
                               ▼
                    Component reads state
```

---

## 🔹 Summary Table

| File | Role | Key Lines |
|------|------|----------|
| `toggle-info-drawer.component.ts` | UI, dispatch, read state | 64-73 |
| `app-action-types.ts` | Action type | 31 |
| `app.actions.ts` | Action class | 54-56 |
| `app.reducer.ts` | Handles action | 64, 123-136 |
| `app.state.ts` | State shape | - |
| `app.selectors.ts` | Reads state | 37 |
| `app-store.module.ts` | Registers store | 54-83 |

---

---

# PART 3: ACTION FILE

---

## 🔹 Action Type File (`app-action-types.ts`)

### Full File:

```typescript
/*!
 * Copyright © 2005-2025 Hyland Software, Inc. and its affiliates. All rights reserved.
 *
 * ... (license)
 */

export enum AppActionTypes {
  SetCurrentFolder = 'SET_CURRENT_FOLDER',
  SetCurrentVersion = 'SET_CURRENT_VERSION',
  SetCurrentUrl = 'SET_CURRENT_URL',
  SetUserProfile = 'SET_USER_PROFILE',
  SetRepositoryInfo = 'SET_REPOSITORY_INFO',
  ToggleInfoDrawer = 'TOGGLE_INFO_DRAWER',  // ← Our action!
  ReloadDocumentList = 'RELOAD_DOCUMENT_LIST',
  ResetSelection = 'RESET_SELECTION',
  SetInfoDrawerState = 'SET_INFO_DRAWER_STATE',
  SetInfoDrawerMetadataAspect = 'SET_INFO_DRAWER_METADATA_ASPECT',
  SetFileUploadingDialog = 'SET_FILE_UPLOADING_DIALOG',
  ShowInfoDrawerPreview = 'SHOW_INFO_DRAWER_PREVIEW',
  SetInfoDrawerPreviewState = 'SET_INFO_DRAWER_PREVIEW_STATE',
  ShowLoaderAction = 'SHOW_LOADER',
  SetSearchItemsTotalCount = 'SET_SEARCH_ITEMS_TOTAL_COUNT'
}
```

### Line-by-Line Explanation:

#### What is an Enum?

**Basic JavaScript:**
```javascript
// Enum in JavaScript
const STATUS = {
  Active: 'ACTIVE',
  Inactive: 'INACTIVE'
};

// Usage:
const status = STATUS.Active;  // 'ACTIVE'
```

**TypeScript Enum:**
```typescript
enum Status {
  Active = 'ACTIVE',
  Inactive = 'INACTIVE'
}

// Usage:
const status = Status.Active;  // 'ACTIVE'
```

**Why use enum?**
- **Type-safe** → TypeScript knows possible values
- **Auto-numbering** → Can auto-increment (1, 2, 3)
- **Auto-value** → Can auto-convert to string
- **IDE support** → Auto-completion for enum values

### Lines 25-31: `ToggleInfoDrawer = 'TOGGLE_INFO_DRAWER'`

**What it does:**
- Defines action type constant
- Value is string: `'TOGGLE_INFO_DRAWER'`

**Why string value?**
- **NgRx requirement** → Action type must be string
- **Switch case** → Reducer uses `case 'TOGGLE_INFO_DRAWER':`
- **Consistency** → All action types are strings

**Comparison:**

```
❌ WRONG - Number:
const actionType = 123;  // Can't use in switch case

✅ CORRECT - String:
const actionType = 'TOGGLE_INFO_DRAWER';  // NgRx standard
```

**Why not inline string?**
- **Centralized** → All types in one file
- **Auto-documentation** → See all action types easily
- **Refactoring** → Easy to search and replace

---

### Lines 25-41: All Action Types

**What these lines do:**
- Lists all action types in ACA
- Each one represents a different state change

**ACA's Choices:**

| Convention | Reason |
|---|---|
| **Uppercase** | Standard for constants |
| **CamelCase values** | More readable: `TOGGLE_INFO_DRAWER` |
| **String values** | Required by NgRx |
| **Enum type** | Type-safe, IDE support |

**ACA's approach:**
- Uses **enum** for action types
- All types are **public** (exported)
- Any component can import and use

**Why separate file for types?**
- **Shared** → Any library can import
- **Single source** → One place to update
- **Type-safe** → TypeScript knows all types

---

## 🔹 Action Class File (`app.actions.ts`)

### Full File:

```typescript
/*!
 * Copyright © 2005-2025 Hyland Software, Inc. and its affiliates. All rights reserved.
 *
 * ... (license)
 */

import { Action } from '@ngrx/store';
import { Node, RepositoryInfo, VersionEntry } from '@alfresco/js-api';
import { AppActionTypes } from './app-action-types';
import { ProfileState } from '@alfresco/adf-extensions';

export class SetCurrentFolderAction implements Action {
  readonly type = AppActionTypes.SetCurrentFolder;

  constructor(public payload: Node) {}
}

export class SetCurrentNodeVersionAction implements Action {
  readonly type = AppActionTypes.SetCurrentVersion;

  constructor(public payload: VersionEntry) {}
}

export class SetCurrentUrlAction implements Action {
  readonly type = AppActionTypes.SetCurrentUrl;

  constructor(public payload: string) {}
}

export class SetUserProfileAction implements Action {
  readonly type = AppActionTypes.SetUserProfile;

  constructor(public payload: ProfileState) {}
}

export class ToggleInfoDrawerAction implements Action {
  readonly type = AppActionTypes.ToggleInfoDrawer;
}

/** @deprecated use @alfresco/adf-content-services/DocumentListService.reload() instead */
export class ReloadDocumentListAction implements Action {
  readonly type = AppActionTypes.ReloadDocumentList;

  constructor(public payload?: any) {}
}

export class ResetSelectionAction implements Action {
  readonly type = AppActionTypes.ResetSelection;

  constructor(public payload?: any) {}
}

export class SetInfoDrawerStateAction implements Action {
  readonly type = AppActionTypes.SetInfoDrawerState;

  constructor(public payload: boolean) {}
}

export class SetRepositoryInfoAction implements Action {
  readonly type = AppActionTypes.SetRepositoryInfo;

  constructor(public payload: RepositoryInfo) {}
}

export class SetFileUploadingDialogAction implements Action {
  readonly type = AppActionTypes.SetFileUploadingDialog;

  constructor(public payload: boolean) {}
}

export class ShowInfoDrawerPreviewAction implements Action {
  readonly type = AppActionTypes.ShowInfoDrawerPreview;
}

export class SetInfoDrawerPreviewStateAction implements Action {
  readonly type = AppActionTypes.SetInfoDrawerPreviewState;

  constructor(public payload: boolean) {}
}

export class ShowLoaderAction implements Action {
  readonly type = AppActionTypes.ShowLoaderAction;

  constructor(public payload: boolean) {}
}

export class SetSearchItemsTotalCountAction implements Action {
  readonly type = AppActionTypes.SetSearchItemsTotalCount;

  constructor(public payload: number) {}
}
```

### Lines 25-28: Imports

```typescript
import { Action } from '@ngrx/store';
```

**What it does:**
- Imports NgRx Action interface

**Why Action interface?**
```typescript
interface Action {
  readonly type: string;  // Required
  readonly payload?: any;  // Optional
}
```

**NgRx requirement:**
- All actions must implement `Action` interface
- Must have `type` property (string)
- `payload` is optional (some actions don't need it)

```typescript
export class ToggleInfoDrawerAction implements Action {
  readonly type = AppActionTypes.ToggleInfoDrawer;  // ← Required!
  // payload: undefined (no payload needed)
}
```

---

```typescript
import { Node, RepositoryInfo, VersionEntry } from '@alfresco/js-api';
```

**What it does:**
- Imports NgAlfresco API types

**Why import these?**
- **Type-safe payload** → TypeScript knows payload structure
- **`Node`** → File/folder object in Alfresco
- **`RepositoryInfo`** → Repository metadata
- **`VersionEntry`** → Version information

**ACA's approach:**
- Uses `@alfresco/js-api` types
- Ensures type safety across the app
- Prevents payload errors

---

```typescript
import { AppActionTypes } from './app-action-types';
```

**What it does:**
- Imports action type enum

**Why import?**
- **Reference types** → Use enum values instead of magic strings
- **Consistency** → All action types from one place
- **Refactoring** → Easy to find all usages

**Comparison:**

```typescript
// ❌ MAGIC STRING (bad practice):
export class MyAction implements Action {
  readonly type = 'MY_ACTION';  // Where is this defined?
}

// ✅ ENUM REFERENCE (good practice):
import { AppActionTypes } from './app-action-types';
export class MyAction implements Action {
  readonly type = AppActionTypes.MyAction;  // Centralized
}
```

---

```typescript
import { ProfileState } from '@alfresco/adf-extensions';
```

**What it does:**
- Imports ProfileState type

**Why ProfileState?**
- **Type-safe payload** → Knows exactly what profile data looks like
- **ACA pattern** → Reuses existing types from library
- **Prevents errors** → TypeScript knows all fields

**ACA's approach:**
- Reuses library types when possible
- Reduces code duplication
- Improves maintainability

---

### Lines 30-34: `SetCurrentFolderAction`

```typescript
export class SetCurrentFolderAction implements Action {
  readonly type = AppActionTypes.SetCurrentFolder;

  constructor(public payload: Node) {}
}
```

**Line-by-Line:**

**`export class`**
- **Export** → Available to other files
- **Class** → Object factory

**`implements Action`**
- **Interface** → Satisfies NgRx Action interface
- **Required** → NgRx validation

**`readonly type`**
- **Constant** → Can't change after creation
- **NgRx requirement** → Must match reducer case

**`public payload`**
- **Public** → Reducer can access
- **Type** → `Node` (Alfresco node object)
- **Optional** → Depends on action

**Why constructor?**
- **Init object** → Set properties when creating
- **Payload** → Pass data to action
- **Clean** → No getter/setter needed

**`payload: Node`**
- **Type** → Alfresco node type
- **Not optional** → `SetCurrentFolderAction` always has folder
- **Enforces** → Must have payload

---

### Lines 54-56: `ToggleInfoDrawerAction` (Our Action!)

```typescript
export class ToggleInfoDrawerAction implements Action {
  readonly type = AppActionTypes.ToggleInfoDrawer;
}
```

**Line-by-Line:**

**`export class`**
- **Export** → Component can import
- **Class** → Object factory

**`implements Action`**
- **Required** → NgRx interface

**`readonly type`**
- **String** → `'TOGGLE_INFO_DRAWER'`
- **Constant** → Can't change

**No payload!**
- **No constructor** → No payload needed
- **Simple action** → Just toggle state
- **No data** → Doesn't need payload

**Why no payload?**
- **Simple action** → Just toggle open/close
- **State already has** → `infoDrawerOpened` boolean
- **No data transfer** → Just toggle

**ACA's Approach:**
- Some actions have payload (`Node`)
- Some actions don't (`ToggleInfoDrawerAction`)
- Depends on what needs to be communicated

---

### Comparison: Old Style vs Modern Style

```
┌─────────────────────────────────────────────────────────────────┐
│  OLD STYLE (ACA uses this)                                      │
├─────────────────────────────────────────────────────────────────┤
│  class MyAction implements Action {                             │
│    readonly type = 'MY_ACTION';                                 │
│    constructor(public payload?: any) {}                         │
│  }                                                              │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  MODERN STYLE (NgRx v16+)                                        │
├─────────────────────────────────────────────────────────────────┤
│  export const myAction = createAction(                          │
│    'MY_ACTION',                                                 │
│    props<{ payload?: string }>()                                │
│  );                                                             │
│  export type MyActionType = ReturnType<typeof myAction>;       │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  DIFFERENCES:                                                   │
├─────────────────────────────────────────────────────────────────┤
│  Old Style:                                                     │
│  • Class-based                                                 │
│  • Simpler                                                     │
│  • Less metadata                                               │
│  • Redux DevTools might not capture                           │
│                                                                │
│  Modern Style:                                                  │
│  • Function-based                                              │
│  • More metadata                                               │
│  • Redux DevTools captures better                              │
│  • TypeScript inference                                        │
└─────────────────────────────────────────────────────────────────┘
```

**ACA still uses old style because:**
- **Legacy codebase** → Built before modern NgRx
- **Simplicity** → Less boilerplate
- **Works fine** → Actions function correctly

---

### Lines 64-69: `ReloadDocumentListAction` (Deprecated)

```typescript
/** @deprecated use @alfresco/adf-content-services/DocumentListService.reload() instead */
export class ReloadDocumentListAction implements Action {
  readonly type = AppActionTypes.ReloadDocumentList;

  constructor(public payload?: any) {}
}
```

**Line-by-Line:**

**`@deprecated`**
- **Warning** → Action is deprecated
- **Recommend** → Use service method instead
- **Future** → Will be removed

**`public payload?: any`**
- **Optional** → `?` means not required
- **`any`** → Any type of payload
- **Flexible** → Accepts different data

**Why deprecated?**
- **Better API** → Service method is more direct
- **Cleaner** → No action needed
- **Future** → Will remove action support

**ACA's approach:**
- Marks old actions as deprecated
- Doesn't remove immediately (backward compatibility)
- Eventually removes

---

### Lines 105-109: `SetSearchItemsTotalCountAction`

```typescript
export class SetSearchItemsTotalCountAction implements Action {
  readonly type = AppActionTypes.SetSearchItemsTotalCount;

  constructor(public payload: number) {}
}
```

**Line-by-Line:**

**`payload: number`**
- **Specific type** → Not `any`, not `Object`
- **Number** → Search results count
- **Required** → Must have count

**Why `number` not `any`?**
- **Type-safe** → Can't accidentally pass string
- **Validation** → TypeScript ensures type
- **IDE support** → Auto-completion for types

**Comparison:**

```typescript
// ❌ any (bad):
constructor(public payload?: any) {}  // Can pass anything

// ✅ specific (good):
constructor(public payload: number) {}  // Only number
```

---

## 🔹 Summary Table for Actions

| File | Lines | Purpose |
|------|-------|---------|
| `app-action-types.ts` | 25-41 | Defines action type enum |
| `app.actions.ts` | 30-109 | Defines action classes |
| `app-action-types.ts` | 31 | `ToggleInfoDrawer` type |
| `app.actions.ts` | 54-56 | `ToggleInfoDrawerAction` class |

---

## 🔹 Action Flow Graph

```
┌─────────────────────────────────────────────────────────────────┐
│                          ACTION FLOW                             │
└─────────────────────────────────────────────────────────────────┘

        User Click
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Component: toggle-info-drawer.component.ts                    │
│  Line: 72                                                       │
│  this.store.dispatch(new ToggleInfoDrawerAction());            │
└─────────────────────────────────────────────────────────────────┘
              │
              │ Creates action object
              │ Constructor: new ToggleInfoDrawerAction()
              │ No payload needed
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Action Object Created:                                         │
│  {                                                              │
│    type: 'TOGGLE_INFO_DRAWER',                                 │
│    payload: undefined                                           │
│  }                                                              │
└─────────────────────────────────────────────────────────────────┘
              │
              │ Dispatched to Store
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Store: app-store.module.ts                                     │
│  Line: 64-77 (provideEffects)                                   │
│  Finds matching reducer                                          │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Reducer: appReducer                                            │
│  Line: 64-66                                                    │
│  case AppActionTypes.ToggleInfoDrawer:                          │
│    newState = toggleInfoDrawer(state);                          │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Selector: isInfoDrawerOpened                                   │
│  Emits new value                                                 │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Component: Re-renders                                          │
│  Template: (infoDrawerOpened$ | async)                          │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  UI: Button color changes, drawer opens/closes                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## ✅ End of Action File Section

We've covered:
- Action type enum (app-action-types.ts)
- Action classes (app.actions.ts)
- Why old-style actions
- Why no payload for ToggleInfoDrawerAction
- Deprecated actions
- Type-safe payloads

---

# PART 4: REDUCER FILE

---

## 🔹 Full Reducer Code (`app.reducer.ts`)

```typescript
/*!
 * Copyright © 2005-2025 Hyland Software, Inc. and its affiliates. All rights reserved.
 *
 * ... (license)
 */

import { Action } from '@ngrx/store';
import {
  AppState,
  NodeActionTypes,
  SetUserProfileAction,
  SetCurrentFolderAction,
  SetCurrentVersionAction,
  SetSelectedNodesAction,
  SetRepositoryInfoAction,
  SetInfoDrawerStateAction,
  SetInfoDrawerMetadataAspectAction,
  SetCurrentNodeVersionAction,
  SetFileUploadingDialogAction,
  SetInfoDrawerPreviewStateAction,
  AppActionTypes,
  ShowLoaderAction,
  INITIAL_APP_STATE,
  SetSearchItemsTotalCountAction
} from '@alfresco/aca-shared/store';

export function appReducer(state: AppState = INITIAL_APP_STATE, action: Action): AppState {
  let newState: AppState;

  switch (action.type) {
    case NodeActionTypes.SetSelection:
      newState = updateSelectedNodes(state, action as SetSelectedNodesAction);
      break;
    case AppActionTypes.SetUserProfile:
      newState = updateUser(state, action as SetUserProfileAction);
      break;
    case AppActionTypes.SetCurrentFolder:
      newState = updateCurrentFolder(state, action as SetCurrentFolderAction);
      break;
    case AppActionTypes.SetCurrentVersion:
      newState = updateCurrentNodeVersion(state, action as SetCurrentVersionAction);
      break;
    case AppActionTypes.SetCurrentUrl:
      newState = updateCurrentUrl(state, action as SetCurrentUrlAction);
      break;
    case AppActionTypes.ToggleInfoDrawer:
      newState = toggleInfoDrawer(state);  // ← Our action!
      break;
    case AppActionTypes.SetInfoDrawerState:
      newState = setInfoDrawer(state, action as SetInfoDrawerStateAction);
      break;
    case AppActionTypes.SetInfoDrawerMetadataAspect:
      newState = setInfoDrawerAspect(state, action as SetInfoDrawerMetadataAspectAction);
      break;
    case AppActionTypes.SetRepositoryInfo:
      newState = updateRepositoryStatus(state, action as SetRepositoryInfoAction);
      break;
    case AppActionTypes.SetFileUploadingDialog:
      newState = setUploadDialogVisibility(state, action as SetFileUploadingDialogAction);
      break;
    case AppActionTypes.ShowInfoDrawerPreview:
      newState = showInfoDrawerPreview(state);
      break;
    case AppActionTypes.SetInfoDrawerPreviewState:
      newState = setInfoDrawerPreview(state, action as SetInfoDrawerPreviewStateAction);
      break;
    case AppActionTypes.ShowLoaderAction:
      newState = showLoader(state, action as ShowLoaderAction);
      break;
    case AppActionTypes.SetSearchItemsTotalCount:
      newState = {
        ...state,
        searchItemsTotalCount: (action as SetSearchItemsTotalCountAction).payload
      };
      break;
    default:
      newState = { ...state };
  }

  return newState;
}
```

### Lines 25-29: Imports

```typescript
import { Action } from '@ngrx/store';
```

**What it does:**
- Imports NgRx Action interface

**Why?**
- **Interface** → All actions implement this
- **`type: string`** → Required property
- **`payload?: any`** → Optional property

**ACA's approach:**
- Uses NgRx Action interface
- Ensures all actions are valid

---

```typescript
import { AppState, ... } from '@alfresco/aca-shared/store';
```

**What it does:**
- Imports ACA's state types

**Why ACA's types?**
- **`AppState`** → ACA's state interface
- **`AppActionTypes`** → All action type enums
- **`INITIAL_APP_STATE`** → Default state
- **Shared** → Available to all files

**ACA's approach:**
- All state/types in `aca-shared/store`
- Shared across monorepo
- Single source of truth

---

```typescript
import { INITIAL_APP_STATE, ... } from '@alfresco/aca-shared/store';
```

**What it does:**
- Imports initial state constant

**Why?**
- **Default** → Used if no state
- **Consistency** → Same initial state everywhere
- **ACA pattern** → Define once, use everywhere

---

### Line 45: `export function appReducer(...)`

```typescript
export function appReducer(state: AppState = INITIAL_APP_STATE, action: Action): AppState {
```

**Line-by-Line:**

**`export function`**
- **Function** → Pure function (no side effects)
- **Export** → Available to NgRx store

**`state: AppState`**
- **Type** → Full state interface
- **Default** → `INITIAL_APP_STATE` if undefined

**`action: Action`**
- **Type** → NgRx Action interface
- **Required** → Must have `type` property

**`**: AppState`**
- **Return type** → Always returns AppState
- **Immutable** → Never mutate state directly

**Why pure function?**
- **No side effects** → Only reads state
- **Predictable** → Same input = same output
- **Testable** → Easy to unit test
- **NgRx requirement** → Reducers must be pure

**ACA's approach:**
- Uses pure functions
- Never mutates state directly
- Always returns new state

---

### Lines 48-95: `switch (action.type)`

```typescript
switch (action.type) {
  case NodeActionTypes.SetSelection:
    newState = updateSelectedNodes(state, action as SetSelectedNodesAction);
    break;
  case AppActionTypes.SetUserProfile:
    newState = updateUser(state, action as SetUserProfileAction);
    break;
  ...
  case AppActionTypes.ToggleInfoDrawer:
    newState = toggleInfoDrawer(state);  // ← Our action!
    break;
  ...
  default:
    newState = { ...state };
}
```

**Why switch statement?**
- **Performance** → Faster than if/else
- **Clear** → Each case is distinct
- **Type-safe** → TypeScript checks cases
- **ACA standard** → Reducers use switch

**Why separate functions?**
- **DRY** → Don't repeat code
- **Reusability** → Can call functions anywhere
- **Testable** → Easy to unit test

**ACA's approach:**
- One case per action
- Separate handler functions
- Pure functions for each

---

### Lines 64-66: `ToggleInfoDrawer` Case

```typescript
case AppActionTypes.ToggleInfoDrawer:
  newState = toggleInfoDrawer(state);
  break;
```

**Line-by-Line:**

**`case AppActionTypes.ToggleInfoDrawer:`**
- **String** → `'TOGGLE_INFO_DRAWER'`
- **Match** → When action.type equals this string
- **ACA pattern** → Uses enum for type safety

**`toggleInfoDrawer(state)`**
- **Function** → Pure function, no action param
- **State only** → Doesn't need action payload
- **No mutation** → Returns new state

**Why no action param?**
- **No payload** → Toggle doesn't need data
- **Simple** → Just toggle current value
- **ACA choice** → Some reducers need action, some don't

**Comparison:**

```typescript
// Needs action payload:
case AppActionTypes.SetUserProfile:
  newState = updateUser(state, action);  // action.payload needed

// No action payload:
case AppActionTypes.ToggleInfoDrawer:
  newState = toggleInfoDrawer(state);  // Just state
```

**ACA's approach:**
- Simple actions → No action param
- Complex actions → Action param with payload

---

### Lines 98-99: Default Case

```typescript
default:
  newState = { ...state };
```

**What it does:**
- Unknown action type
- Return unchanged state
- Spread operator creates new object

**Why spread operator?**
- **Immutable** → Always create new object
- **Safety** → Prevents direct mutation
- **NgRx rule** → Never mutate state

**ACA's approach:**
- Default case required
- Use spread operator
- Always new state object

---

### Lines 123-136: `toggleInfoDrawer` Function

```typescript
function toggleInfoDrawer(state: AppState) {
  const newState = { ...state };

  let value = state.infoDrawerOpened;
  if (state.selection.isEmpty) {
    value = false;  // No selection = close drawer
  } else {
    value = !value;  // Toggle: true ↔ false
  }

  newState.infoDrawerOpened = value;

  return newState;
}
```

**Line-by-Line Breakdown:**

**`function toggleInfoDrawer(state)`**
- **Name** → Descriptive: "toggle info drawer"
- **Param** → Only state, no action
- **Type** → `AppState`

**`const newState = { ...state }`**
- **Spread** → Copy state
- **Immutable** → Start fresh
- **ACA rule** → Never mutate

**`let value = state.infoDrawerOpened`**
- **Current value** → Get current state
- **Boolean** → true or false
- **Read** → Only reads state

**`if (state.selection.isEmpty)`**
- **Special case** → No selection
- **Logic** → Close drawer if no selection
- **ACA rule** → Drawer needs context

**Why close if no selection?**
- **UX** → No file selected = no drawer content
- **ACA design** → Show info only when relevant
- **Enterprise pattern** → Context-aware UI

**`value = !value`**
- **Toggle** → Invert current value
- **`!`** → Logical NOT
- **Boolean** → true ↔ false

**`newState.infoDrawerOpened = value`**
- **Update** → Assign new value
- **Immutable** → Only update via new object
- **ACA rule** → Single assignment

**`return newState`**
- **Return** → New state object
- **NgRx requirement** → Always return state
- **Pure function** → No side effects

---

### Comparison: Reducer Patterns

```
┌─────────────────────────────────────────────────────────────────┐
│  PATTERN 1: Needs Action Payload                                 │
├─────────────────────────────────────────────────────────────────┤
│  case ActionType.SET_X:                                          │
│    newState = updateX(state, action);                            │
│  break;                                                          │
│                                                                 │
│  Handler function:                                               │
│  function updateX(state, action) {                              │
│    return { ...state, x: action.payload.x };                    │
│  }                                                               │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  PATTERN 2: No Action Payload (Toggle)                           │
├─────────────────────────────────────────────────────────────────┤
│  case ActionType.TOGGLE_X:                                       │
│    newState = toggleX(state);                                    │
│  break;                                                          │
│                                                                 │
│  Handler function:                                               │
│  function toggleX(state) {                                       │
│    const value = !state.x;                                      │
│    return { ...state, x: value };                               │
│  }                                                               │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  PATTERN 3: Simple State Update                                  │
├─────────────────────────────────────────────────────────────────┤
│  case ActionType.SET_Y:                                          │
│    newState = {                                                  │
│      ...state,                                                   │
│      y: action.payload                                          │
│    };                                                            │
│  break;                                                          │
└─────────────────────────────────────────────────────────────────┘
```

**ACA's approach:**
- Use functions for complex logic
- Direct inline for simple updates
- Keep code clean and readable

---

### Lines 138-151: `showInfoDrawerPreview` Function

```typescript
function showInfoDrawerPreview(state: AppState) {
  const newState = { ...state };

  let value = state.infoDrawerPreview;
  if (state.selection.isEmpty) {
    value = false;
  } else {
    value = !value;
  }

  newState.infoDrawerPreview = value;

  return newState;
}
```

**What it does:**
- Same pattern as `toggleInfoDrawer`
- Different state field (`infoDrawerPreview`)
- Same logic (toggle or close if empty)

**ACA's approach:**
- Duplicate functions (not ideal)
- Could refactor to shared function
- But keeps code simple

**Refactoring opportunity:**
```typescript
function toggleBooleanValue(
  state: AppState, 
  fieldName: 'infoDrawerOpened' | 'infoDrawerPreview'
) {
  const current = state[fieldName];
  if (state.selection.isEmpty) {
    return current === false ? false : false;
  }
  return !current;
}
```

But ACA doesn't do this because:
- **Simple** → Readable code
- **Explicit** → Know exactly what happens
- **Legacy** → Not refactored yet

---

## 🔹 Reducer Summary Table

| File | Lines | Purpose |
|------|-------|---------|
| `app.reducer.ts` | 45-99 | Main reducer switch |
| `app.reducer.ts` | 123-136 | `toggleInfoDrawer` function |
| `app.reducer.ts` | 138-151 | `showInfoDrawerPreview` function |
| `app.reducer.ts` | 202-205 | `setInfoDrawer` function |
| `app.reducer.ts` | 223-227 | `setUploadDialogVisibility` function |
| `app.reducer.ts` | 229-233 | `showLoader` function |

---

## 🔹 Reducer Flow Graph

```
┌─────────────────────────────────────────────────────────────────┐
│                         REDUCER FLOW                               │
└─────────────────────────────────────────────────────────────────┘

         Action Dispatched
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Store: app-store.module.ts                                       │
│  Line: 64-77 (provideEffects)                                     │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  appReducer(state, action)                                        │
│  Line: 45                                                         │
└─────────────────────────────────────────────────────────────────┘
              │
              │ Reads action.type
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  switch (action.type)                                             │
│  Line: 48                                                         │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  case AppActionTypes.ToggleInfoDrawer:                            │
│    toggleInfoDrawer(state)                                        │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Toggle InfoDrawer Function                                       │
│  Line: 123-136                                                   │
└─────────────────────────────────────────────────────────────────┘
              │
              │ Creates newState
              │ Returns newState
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  New State: infoDrawerOpened = !oldValue                         │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Store updates with new state                                     │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Selector: isInfoDrawerOpened() emits new value                   │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Component re-renders                                             │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  UI updates                                                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## ✅ End of Reducer File Section

We've covered:
- Reducer pure function
- Switch statement
- Case handlers
- Toggle function
- Immutable state updates
- Why separate functions

---

# PART 5: SELECTOR FILE

---

## 🔹 Full Selector Code (`app.selectors.ts`)

```typescript
/*!
 * Copyright © 2005-2025 Hyland Software, Inc. and its affiliates. All rights reserved.
 *
 * ... (license)
 */

import { AppStore } from '../states/app.state';
import { createSelector } from '@ngrx/store';

const HXI_CONNECTOR = 'alfresco-hxinsight-connector-prediction-applier-extension';
export const selectApp = (state: AppStore) => state.app;

/** @deprecated use `UserProfileService` instead */
export const getUserProfile = createSelector(selectApp, (state) => state.user);
export const getCurrentFolder = createSelector(selectApp, (state) => state.navigation.currentFolder);
export const getCurrentVersion = createSelector(selectApp, (state) => state.currentNodeVersion);
export const getAppSelection = createSelector(selectApp, (state) => state.selection);
export const getNavigationState = createSelector(selectApp, (state) => state.navigation);
export const isInfoDrawerOpened = createSelector(selectApp, (state) => state.infoDrawerOpened);  // ← Our selector!
export const infoDrawerPreview = createSelector(selectApp, (state) => state.infoDrawerPreview);
export const getRepositoryStatus = createSelector(selectApp, (state) => state.repository);
export const getCurrentACSVersion = createSelector(getRepositoryStatus, (repository) => repository.version?.display?.split(' ')[0]);
export const isQuickShareEnabled = createSelector(getRepositoryStatus, (info) => info.status.isQuickShareEnabled);
export const isHXIConnectorEnabled = createSelector(getRepositoryStatus, (info) => !!info?.modules?.find((module) => module.id === HXI_CONNECTOR));
export const isAdmin = createSelector(selectApp, (state) => state.user.isAdmin);
export const getFileUploadingDialog = createSelector(selectApp, (state) => state.fileUploadingDialog);
export const showLoaderSelector = createSelector(selectApp, (state) => state.showLoader);
export const getSearchItemsTotalCount = createSelector(selectApp, (state) => state.searchItemsTotalCount);

export const getSideNavState = createSelector(getAppSelection, getNavigationState, (selection, navigation) => ({
  selection,
  navigation
}));

export const getRuleContext = createSelector(
  getAppSelection,
  getNavigationState,
  getUserProfile,
  getRepositoryStatus,
  (selection, navigation, profile, repository) => ({
    selection,
    navigation,
    profile,
    repository
  })
);

export const infoDrawerMetadataAspect = createSelector(selectApp, (state) => state.infoDrawerMetadataAspect);
```

### Lines 25-28: Imports

```typescript
import { AppStore } from '../states/app.state';
```

**What it does:**
- Imports AppState interface

**Why import?**
- **Type definition** → Knows what state looks like
- **Shared** → Defined in app.state.ts
- **ACA pattern** → All types in `aca-shared/store`

---

```typescript
import { createSelector } from '@ngrx/store';
```

**What it does:**
- Imports `createSelector` from NgRx

**Why `createSelector`?**
```typescript
// NgRx provides a helper function
export const createSelector = (
  parentSelector: Selector,
  projection: (state: ReturnType<Selector>) => any
): Selector
```

**What it does:**
- Creates a memoized selector
- Only recomputes when input changes
- Optimized for performance

**ACA's approach:**
- Uses `createSelector` for all selectors
- Memoization prevents unnecessary computation
- Standard NgRx pattern

---

### Line 29: `selectApp` - Root Selector

```typescript
const selectApp = (state: AppStore) => state.app;
```

**Line-by-Line:**

**`const`**
- **Not exported** → Internal helper function
- **Not a selector** → Helper only

**`selectApp`**
- **Name** → "Select app slice"
- **Convention** → `get*` for selectors, `select*` for helpers

**`(state: AppStore)`**
- **Param** → Full state object
- **Type** → `AppStore` (NgRx store state)

**`=> state.app`**
- **Projection** → Extract `app` slice
- **Returns** → `state.app` object

**What it does:**
- Gets entire `app` slice from state
- Used by all other selectors

**ACA's approach:**
- Root selector for app slice
- All other selectors use this as parent

---

### Lines 32-46: Individual Selectors

```typescript
export const getUserProfile = createSelector(selectApp, (state) => state.user);
export const getCurrentFolder = createSelector(selectApp, (state) => state.navigation.currentFolder);
export const getCurrentVersion = createSelector(selectApp, (state) => state.currentNodeVersion);
export const getAppSelection = createSelector(selectApp, (state) => state.selection);
export const getNavigationState = createSelector(selectApp, (state) => state.navigation);
export const isInfoDrawerOpened = createSelector(selectApp, (state) => state.infoDrawerOpened);  // ← Our selector!
export const infoDrawerPreview = createSelector(selectApp, (state) => state.infoDrawerPreview);
export const getRepositoryStatus = createSelector(selectApp, (state) => state.repository);
```

**Line-by-Line Breakdown:**

Each selector follows same pattern:

```typescript
export const [selectorName] = createSelector(
  parentSelector,   // 1. Root selector (selectApp)
  (state) => state.fieldName   // 2. Projection function
);
```

**Line 32: `getUserProfile`**

```typescript
export const getUserProfile = createSelector(
  selectApp,                                    // Parent selector: gets state.app
  (state) => state.user                         // Projection: gets state.user
);
```

**What it does:**
- Root: `state.app`
- Projection: `state.user`
- Returns: User profile data

**Why `createSelector`?**
- **Memoization** → Only recomputes when `state.app` changes
- **Optimization** → Avoids redundant computation
- **Angular integration** → Works with `async` pipe

---

**Line 37: `isInfoDrawerOpened` (Our Selector!)**

```typescript
export const isInfoDrawerOpened = createSelector(
  selectApp,                           // Parent selector
  (state) => state.infoDrawerOpened    // Projection: boolean value
);
```

**Line-by-Line:**

**`isInfoDrawerOpened`**
- **Name** → "Is info drawer opened"
- **Convention** → `is*` for boolean selectors
- **Exported** → Components can import

**`selectApp`**
- **Parent** → Gets `state.app` slice
- **Required** → First argument to `createSelector`

**`(state) => state.infoDrawerOpened`**
- **Projection** → Extracts `infoDrawerOpened` field
- **Returns** → `boolean` (true/false)
- **Simpler** → Direct access, no complex logic

**What it returns:**
```typescript
// Type: Selector<AppStore, boolean, AppState>
// When called: returns Observable<boolean>
// Emits: true when drawer is open, false when closed
```

**Why boolean?**
- **`infoDrawerOpened: boolean`** → State field is boolean
- **Selector extracts** → Returns the boolean value
- **Component uses** → Toggles button color

**ACA's convention:**
- **`is*`** → Boolean (true/false)
- **`get*`** → Object/Array
- **`show*`** → Boolean (true/false)

---

### Lines 48-51: Compound Selector

```typescript
export const getSideNavState = createSelector(
  getAppSelection,
  getNavigationState,
  (selection, navigation) => ({
    selection,
    navigation
  })
);
```

**What it does:**
- Combines multiple selectors
- Returns combined object

**Parameters:**
1. `getAppSelection` → Returns selection state
2. `getNavigationState` → Returns navigation state
3. Projection → Combines both

**Why compound?**
- **Convenience** → Get both in one selector
- **Code reduction** → Less repetitive code
- **Reusability** → Used elsewhere

**ACA's approach:**
- Compound selectors for related data
- Avoids multiple subscriptions

---

### Lines 53-64: Complex Compound Selector

```typescript
export const getRuleContext = createSelector(
  getAppSelection,
  getNavigationState,
  getUserProfile,
  getRepositoryStatus,
  (selection, navigation, profile, repository) => ({
    selection,
    navigation,
    profile,
    repository
  })
);
```

**What it does:**
- Combines 4 selectors
- Returns combined context object

**Why compound?**
- **Context** → Full application context
- **Reusable** → Used in multiple components
- **Centralized** → Single source of context

**ACA's approach:**
- Complex contexts are compound selectors
- Simplifies component code

---

### Lines 66: `infoDrawerMetadataAspect`

```typescript
export const infoDrawerMetadataAspect = createSelector(
  selectApp,
  (state) => state.infoDrawerMetadataAspect
);
```

**What it does:**
- Gets metadata aspect from state
- Not exported `is*` → Not boolean

**ACA's approach:**
- Uses different naming
- Follows same pattern

---

## 🔹 Selector Pattern Explained

### What is a Selector?

```
┌─────────────────────────────────────────────────────────────────┐
│  Selector = Function that reads state                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Input:  Full state object                                        │
│  Output:  Specific slice or value                                │
│                                                                   │
│  Example:                                                         │
│    state = { app: { user: { name: 'John' } } }                  │
│    selector = (state) => state.app.user.name                     │
│    selector(state) = 'John'                                       │
└─────────────────────────────────────────────────────────────────┘
```

### Why use `createSelector`?

```
┌─────────────────────────────────────────────────────────────────┐
│  WITHOUT createSelector:                                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│    selector(state) {                                               │
│      return state.app.user.name;                                   │
│    }                                                               │
│                                                                   │
│    Component subscribes:                                           │
│      selector(store.state)  // ❌ Called every change              │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│  WITH createSelector:                                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│    const selectName = createSelector(                              │
│      selectApp,                                                    │
│      (state) => state.app.user.name                                │
│    );                                                              │
│                                                                   │
│    Component subscribes:                                           │
│      selectName(store.state)  // ✅ Memoized                       │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

### Memoization Explained

```typescript
// First call:
selectName(state) → computes and caches

// State changes, but field unchanged:
selectName(state) → returns cached value ✅

// State changes, field changed:
selectName(state) → recomputes and updates ✅
```

**ACA's approach:**
- Always use `createSelector`
- Memoization prevents unnecessary computation
- Optimizes performance

---

## 🔹 How Component Uses Selectors

```
┌─────────────────────────────────────────────────────────────────┐
│  Component Code:                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  import { isInfoDrawerOpened } from '...';                      │
│                                                                   │
│  infoDrawerOpened$: Observable<boolean>;                          │
│                                                                   │
│  constructor() {                                                  │
│    this.infoDrawerOpened$ = this.store.select(                    │
│      isInfoDrawerOpened                                           │
│    );                                                             │
│  }                                                                │
│                                                                   │
│  template: `                                                      │
│    <button [color]="(infoDrawerOpened$ | async)">                │
│  `                                                                │
│  `                                                                │
└─────────────────────────────────────────────────────────────────┘
```

**What happens:**

1. **Import** → Component imports selector function
2. **Store.select** → `store.select(isInfoDrawerOpened)` returns Observable
3. **Async pipe** → `(infoDrawerOpened$ | async)` subscribes automatically
4. **Value** → Emits `true` or `false`
5. **Template** → Updates button color

**ACA's approach:**
- Import selectors from shared store
- Use `store.select()` in component
- Async pipe handles subscription

---

## 🔹 Selector Flow Graph

```
┌─────────────────────────────────────────────────────────────────┐
│                        SELECTOR FLOW                               │
└─────────────────────────────────────────────────────────────────┘

        Store State
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Selector: isInfoDrawerOpened                                     │
│  Line: 37                                                         │
└─────────────────────────────────────────────────────────────────┘
              │
              │ createSelector(parentSelector, projection)
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  1. Parent selector: selectApp                                   │
│     (state: AppStore) => state.app                               │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  2. Projection function:                                          │
│     (state: AppState) => state.infoDrawerOpened                   │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Memoized selector created                                        │
│  Returns: Selector<AppStore, boolean, AppState>                   │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Component: this.store.select(isInfoDrawerOpened)                 │
│  Line: 68                                                         │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Returns: Observable<boolean>                                     │
│  Emits: true/false when state changes                             │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Template: (infoDrawerOpened$ | async)                            │
│  Line: 40 in toggle-info-drawer.component.ts                      │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Subscribes automatically, emits values to template               │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  [color] binding evaluates to 'primary' or null                   │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Button color updates                                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## ✅ End of Selector File Section

We've covered:
- `createSelector` function
- Root selector pattern
- Individual selectors
- Compound selectors
- Memoization benefits
- How component uses selectors

---

# PART 6: STATE FILE

---

## 🔹 Full State Code (`app.state.ts`)

```typescript
/*!
 * Copyright © 2005-2025 Hyland Software, Inc. and its affiliates. All rights reserved.
 *
 * ... (license)
 */

import { RepositoryInfo, SelectionState, VersionEntry } from '@alfresco/js-api';
import { ProfileState } from '@alfresco/adf-extensions';

export interface AppState {
  user: ProfileState;
  selection: SelectionState;
  navigation: NavigationState;
  infoDrawerOpened: boolean;  // ← Our state field!
  infoDrawerPreview: boolean;
  infoDrawerMetadataAspect: string;
  repository: RepositoryInfo;
  currentNodeVersion: VersionEntry;
  currentFolder: Node;
  url: string;
  fileUploadingDialog: boolean;
  showLoader: boolean;
  searchItemsTotalCount: number;
}

export const INITIAL_APP_STATE: AppState = {
  user: {
    id: 0,
    isAdmin: false,
    firstName: '',
    lastName: ''
  },
  selection: {
    isEmpty: true,
    count: 0,
    nodes: []
  },
  navigation: {
    currentFolder: null,
    url: ''
  },
  infoDrawerOpened: false,
  infoDrawerPreview: false,
  infoDrawerMetadataAspect: '',
  repository: null as unknown as RepositoryInfo,
  currentNodeVersion: null,
  currentFolder: null,
  url: '',
  fileUploadingDialog: false,
  showLoader: false,
  searchItemsTotalCount: 0
};
```

### Lines 25-36: `AppState` Interface

```typescript
export interface AppState {
  user: ProfileState;
  selection: SelectionState;
  navigation: NavigationState;
  infoDrawerOpened: boolean;  // ← Our state field!
  infoDrawerPreview: boolean;
  infoDrawerMetadataAspect: string;
  repository: RepositoryInfo;
  currentNodeVersion: VersionEntry;
  currentFolder: Node;
  url: string;
  fileUploadingDialog: boolean;
  showLoader: boolean;
  searchItemsTotalCount: number;
}
```

**Line-by-Line Breakdown:**

**`export interface`**
- **Interface** → TypeScript type definition
- **Export** → Available to all files
- **ACA pattern** → Define state once, use everywhere

**`AppState`**
- **Name** → "App state"
- **Convention** → Singular, PascalCase

**Field Breakdown:**

| Field | Type | Purpose | Why |
|-------|------|---------|---|
| `user` | `ProfileState` | User profile data | Shows who's logged in |
| `selection` | `SelectionState` | Selected files/folders | Track user selection |
| `navigation` | `NavigationState` | Current folder/URL | Where user is in app |
| `infoDrawerOpened` | `boolean` | Drawer open status | **Our field!** |
| `infoDrawerPreview` | `boolean` | Preview open status | Preview panel state |
| `infoDrawerMetadataAspect` | `string` | Metadata aspect | Aspect selected in drawer |
| `repository` | `RepositoryInfo` | Repository info | Repository metadata |
| `currentNodeVersion` | `VersionEntry` | Current node version | Version information |
| `currentFolder` | `Node` | Current folder | Where user is browsing |
| `url` | `string` | Current URL | Display URL path |
| `fileUploadingDialog` | `boolean` | Upload dialog visible | Upload state |
| `showLoader` | `boolean` | Loading spinner | Loading state |
| `searchItemsTotalCount` | `number` | Search results count | Search results |

**ACA's approach:**
- **Flat structure** → All fields at same level
- **Boolean flags** → Simple true/false
- **Objects** → Complex data in objects
- **No nesting** → Avoid deep nesting

**Why `AppState`?**
- **Type** → Interface defines shape
- **Immutable** → Never modify directly
- **Store** → Store holds this shape

---

### Line 43: `infoDrawerOpened: boolean` (Our Field)

```typescript
infoDrawerOpened: boolean;
```

**What it does:**
- Boolean flag for drawer open state
- `true` → Drawer is open
- `false` → Drawer is closed

**Why boolean?**
- **Simple** → True/false is enough
- **Binary** → Open or closed
- **Reactive** → Changes trigger re-render

**ACA's approach:**
- Use boolean for simple states
- More complex states → Objects
- Keep state flat

---

### Lines 38-43: `INITIAL_APP_STATE` Constant

```typescript
export const INITIAL_APP_STATE: AppState = {
  user: {
    id: 0,
    isAdmin: false,
    firstName: '',
    lastName: ''
  },
  selection: {
    isEmpty: true,
    count: 0,
    nodes: []
  },
  navigation: {
    currentFolder: null,
    url: ''
  },
  infoDrawerOpened: false,  // ← Initial value: false
  infoDrawerPreview: false,
  infoDrawerMetadataAspect: '',
  repository: null as unknown as RepositoryInfo,
  currentNodeVersion: null,
  currentFolder: null,
  url: '',
  fileUploadingDialog: false,
  showLoader: false,
  searchItemsTotalCount: 0
};
```

**Line-by-Line Breakdown:**

**`export const`**
- **Constant** → Can't change
- **Export** → Used everywhere

**`INITIAL_APP_STATE`**
- **Name** → "Initial app state"
- **Convention** → All caps with underscores

**`**: AppState`**
- **Type** → Must match `AppState` interface
- **Validation** → TypeScript checks

**Field-by-Field Initial Values:**

**`user` → Empty profile**
```typescript
user: {
  id: 0,           // Not logged in yet
  isAdmin: false,  // No admin rights
  firstName: '',   // Empty name
  lastName: ''     // Empty name
}
```

**Why empty user?**
- **Initial** → App starts before login
- **Lazy** → Load user when needed
- **Safe** → Empty user is safe

**`selection` → Empty selection**
```typescript
selection: {
  isEmpty: true,    // No selection
  count: 0,         // No selected items
  nodes: []         // Empty array
}
```

**Why empty selection?**
- **Initial** → User hasn't selected anything
- **Safe** → Empty selection is safe
- **ACA pattern** → Start fresh

**`navigation` → No folder selected**
```typescript
navigation: {
  currentFolder: null,  // No folder selected
  url: ''               // No URL
}
```

**`infoDrawerOpened: false`**
```typescript
infoDrawerOpened: false,  // ← Initial value
```

**Why false?**
- **Closed** → Drawer is closed initially
- **Default** → User must open it
- **ACA design** → Drawer hidden by default

**`repository: null`**
```typescript
repository: null as unknown as RepositoryInfo,
```

**Why null?**
- **TypeScript** → `RepositoryInfo` not imported yet
- **`null as unknown as`** → Workaround
- **Later** → Store sets proper value

**`showLoader: false`**
```typescript
showLoader: false,  // ← No loading
```

**Why false?**
- **Initial** → Not loading
- **ACA pattern** → Show loader only when loading

**`searchItemsTotalCount: 0`**
```typescript
searchItemsTotalCount: 0,  // ← No search results
```

**Why 0?**
- **Initial** → No search yet
- **Safe** → 0 is safe value

---

## 🔹 Why Initial State?

### What is Initial State?

```
┌─────────────────────────────────────────────────────────────────┐
│  Initial State = State when app first loads                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Without initial state:                                           │
│    store = new Store(appReducer)                                  │
│    ↓                                                              │
│  Error! Store doesn't know what state to start with              │
│                                                                   │
│  With initial state:                                              │
│    store = new Store(                                             │
│      appReducer,                                                  │
│      { initialState: INITIAL_APP_STATE }                          │
│    )                                                              │
│    ↓                                                              │
│  Works! Store starts with initial state                           │
└─────────────────────────────────────────────────────────────────┘
```

### Why ACA Uses Initial State?

| Reason | Explanation |
|--------|------------|
| **Safe defaults** → Prevents undefined errors |
| **Predictable** → Same state everywhere |
| **Testing** → Tests can use same initial state |
| **ACA pattern** → Always define initial state |

### Comparison: With/Without Initial State

```typescript
// ❌ WITHOUT initial state (bad):
store = new Store(appReducer);  // Error!

// ✅ WITH initial state (good):
store = new Store(
  appReducer,
  { initialState: INITIAL_APP_STATE }
);
```

### How Initial State is Used?

```
┌─────────────────────────────────────────────────────────────────┐
│  1. Component imports INITIAL_APP_STATE                           │
└────────────────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────────┐
│  2. Component uses for validation                                  │
│     if (state.infoDrawerOpened) {                                 │
└─────────────────────────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────────┐
│  3. Tests use initial state                                         │
│     TestBed.configureTestingModule({                                   │
│       initialState: INITIAL_APP_STATE                               │
│     })                                                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔹 State Flow Graph

```
┌─────────────────────────────────────────────────────────────────┐
│                        STATE INITIALIZATION                        │
└─────────────────────────────────────────────────────────────────┘

         Store Module
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  app-store.module.ts                                               │
│  Line: 54-62                                                       │
└─────────────────────────────────────────────────────────────────┘
              │
              │ provideStore({ app: appReducer, initialState: ... })
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Store initialized                                                 │
│  State = INITIAL_APP_STATE                                         │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  AppState interface                                                │
│  infoDrawerOpened: false                                           │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Selector: isInfoDrawerOpened()                                   │
│  Emits: false                                                      │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Component: infoDrawerOpened$                                      │
│  Emits: false                                                      │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Template: (infoDrawerOpened$ | async)                             │
│  Evaluates to: null (closed)                                      │
└─────────────────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────────────────┐
│  UI: Button is gray (closed)                                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## ✅ End of State File Section

We've covered:
- AppState interface
- State shape
- Individual fields
- INITIAL_APP_STATE constant
- Why initial state matters
- How state initializes

---

# PART 7: STORE MODULE

---

## 🔹 Full Store Module Code (`app-store.module.ts`)

```typescript
/*!
 * Copyright © 2005-2025 Hyland Software, Inc. and its affiliates. All rights reserved.
 *
 * ... (license)
 */

import { NgModule } from '@angular/core';
import { provideStore } from '@ngrx/store';
import { appReducer } from './reducers/app.reducer';
import { FullRouterStateSerializer, provideRouterStore } from '@ngrx/router-store';
import { provideEffects } from '@ngrx/effects';
import { RouterEffects } from '@alfresco/aca-shared/store';
import {
  AppEffects,
  ContextMenuEffects,
  DownloadEffects,
  FavoriteEffects,
  LibraryEffects,
  NodeEffects,
  SearchEffects,
  TemplateEffects,
  UploadEffects,
  ViewerEffects
} from './effects';
import { SearchAiEffects } from './effects/search-ai.effects';
import { isDevMode } from '@angular/core';
import { provideStoreDevtools } from '@ngrx/store-devtools';

@NgModule({
  providers: [
    provideStore(
      { app: appReducer },
      {
        runtimeChecks: {
          strictStateImmutability: false,
          strictActionImmutability: false
        }
      }
    ),
    provideRouterStore({ stateKey: 'router', serializer: FullRouterStateSerializer }),
    provideEffects([
      AppEffects,
      NodeEffects,
      DownloadEffects,
      ViewerEffects,
      SearchEffects,
      LibraryEffects,
      UploadEffects,
      FavoriteEffects,
      TemplateEffects,
      ContextMenuEffects,
      SearchAiEffects,
      RouterEffects
    ]),
    provideStoreDevtools({
      maxAge: 25,
      logOnly: !isDevMode()
    })
  ]
})
export class AppStoreModule {}
```

### Lines 25-27: Imports

```typescript
import { NgModule } from '@angular/core';
```

**What it does:**
- Angular module decorator

**Why `NgModule`?**
```typescript
@NgModule({...})
export class AppStoreModule {}
```

**ACA's approach:**
- Uses Angular modules
- Organizes code by feature
- Standard Angular pattern

---

```typescript
import { provideStore } from '@ngrx/store';
import { appReducer } from './reducers/app.reducer';
```

**What it does:**
- Imports NgRx store provider
- Imports app reducer

**Why `provideStore`?**
```typescript
// NgRx v16+ API
export function provideStore(reducerOrState: StoreOrState, config?: StoreDevtoolConfig)
```

**What it does:**
- Sets up NgRx store
- Configures reducer

**ACA's approach:**
- Uses `provideStore` API (not `StoreModule.forRoot`)
- Modern NgRx v16+ approach
- Cleaner syntax

**`{ app: appReducer }`**
- **Key** → `'app'` (state key)
- **Value** → `appReducer` function
- **ACA pattern** → Single app reducer

**Why `'app'`?**
- **State key** → NgRx uses this key
- **Convention** → `app` for main app state
- **Router uses** → `'router'` key separately

---

```typescript
import { FullRouterStateSerializer, provideRouterStore } from '@ngrx/router-store';
```

**What it does:**
- Imports router store provider
- Imports serializer

**Why router store?**
```typescript
// ACA uses Angular Router with NgRx
provideRouterStore({
  stateKey: 'router',
  serializer: FullRouterStateSerializer
});
```

**What it does:**
- Integrates Angular Router with NgRx
- Stores router state in NgRx store
- Makes router accessible via selector

**`FullRouterStateSerializer`**
- **Serializer** → Defines router state shape
- **Full** → Stores full router state
- **ACA choice** → Stores detailed router info

---

```typescript
import { provideEffects } from '@ngrx/effects';
import { RouterEffects } from '@alfresco/aca-shared/store';
import {
  AppEffects,
  ContextMenuEffects,
  ...
} from './effects';
```

**What it does:**
- Imports effects provider
- Imports all effects classes

**Why effects?**
```typescript
// Effects handle side effects:
// - API calls
// - HTTP requests
// - Side effects
```

**`provideEffects([...])`**
- **Array** → List of effect classes
- **Injector** → NgRx injects these effects
- **ACA pattern** → All effects in one array

---

### Lines 52-87: `providers` Array

```typescript
@NgModule({
  providers: [
    provideStore(...),      // 1. Configure store
    provideRouterStore(...), // 2. Configure router store
    provideEffects([...]),  // 3. Configure effects
    provideStoreDevtools(...) // 4. Enable DevTools
  ]
})
```

**What is `providers`?**
- **Array** → List of providers
- **NgModule** → Used by Angular dependency injection
- **NgRx** → Configure NgRx here

**Why `providers` array?**
- **NgRx config** → All NgRx providers here
- **Module** → NgModule wraps configuration
- **Angular** → Standard Angular pattern

---

### Lines 54-62: `provideStore`

```typescript
provideStore(
  { app: appReducer },
  {
    runtimeChecks: {
      strictStateImmutability: false,
      strictActionImmutability: false
    }
  }
)
```

**Line-by-Line Breakdown:**

**`{ app: appReducer }`**
- **Reducer** → App reducer function
- **`app`** → State key
- **ACA pattern** → Single reducer for app

**`runtimeChecks: {...}`**
- **Checks** → NgRx runtime validation
- **Disabled** → `false` means skip checks

**Why disabled?**
```typescript
strictStateImmutability: false;  // Allow state mutation
strictActionImmutability: false;  // Allow action mutation
```

**ACA's approach:**
- Disables strict checks
- Faster performance
- Simpler code
- **Trade-off** → Less safety for speed

**Comparison:**

```typescript
// Strict (slower):
strictStateImmutability: true;    // Must spread state
strictActionImmutability: true;   // Must create new action

// ACA (faster):
strictStateImmutability: false;   // Can mutate
strictActionImmutability: false;  // Can mutate
```

**ACA's rationale:**
- **Performance** → Faster in production
- **Simplicity** → Less boilerplate
- **ACA pattern** → Relies on best practices

---

### Lines 64-77: `provideRouterStore`

```typescript
provideRouterStore({
  stateKey: 'router',
  serializer: FullRouterStateSerializer
})
```

**Line-by-Line:**

**`stateKey: 'router'`**
- **Key** → State stored under `'router'`
- **NgRx** → Separate from app state
- **ACA choice** → `'router'` not `'navigation'`

**`serializer: FullRouterStateSerializer`**
- **Serializer** → Defines router state shape
- **Full** → Stores full state
- **ACA choice** → Want full router state

**Why separate state?**
- **`app`** → App business state
- **`router`** → Router navigation state
- **ACA pattern** → Separate concerns

---

### Lines 79-83: `provideEffects`

```typescript
provideEffects([
  AppEffects,
  NodeEffects,
  DownloadEffects,
  ViewerEffects,
  SearchEffects,
  LibraryEffects,
  UploadEffects,
  FavoriteEffects,
  TemplateEffects,
  ContextMenuEffects,
  SearchAiEffects,
  RouterEffects
])
```

**Line-by-Line Breakdown:**

**Effects list:**
- **`AppEffects`** → General app effects
- **`NodeEffects`** → File/folder operations
- **`DownloadEffects`** → File downloads
- **`ViewerEffects`** → File viewer
- **`SearchEffects`** → Search operations
- **`LibraryEffects`** → Library operations
- **`UploadEffects`** → File uploads
- **`FavoriteEffects`** → Favorites
- **`TemplateEffects`** → Templates
- **`ContextMenuEffects`** → Context menu
- **`SearchAiEffects`** → AI search
- **`RouterEffects`** → Router navigation (from shared)

**ACA's approach:**
- One effect per feature
- Organized by domain
- Shared effects from `aca-shared`

**Why so many effects?**
- **Separation** → Each handles one concern
- **Modular** → Easy to maintain
- **ACA pattern** → Single responsibility

---

### Lines 80-83: `provideStoreDevtools`

```typescript
provideStoreDevtools({
  maxAge: 25,
  logOnly: !isDevMode()
})
```

**Line-by-Line Breakdown:**

**`maxAge: 25`**
- **Limit** → Keep last 25 actions
- **Cleanup** → Remove old actions
- **ACA choice** → Prevents memory bloat

**Why 25?**
- **Memory** → Don't grow indefinitely
- **Balance** → Enough history, not too much
- **ACA pattern** → 25 is common choice

**`logOnly: !isDevMode()`**
- **`isDevMode()`** → Returns true in dev
- **`!isDevMode()`** → Invert: true in production
- **`logOnly: true`** → Production: only log
- **`logOnly: false`** → Development: full DevTools

**ACA's approach:**
- **Dev mode** → Full DevTools
- **Prod mode** → Only console logs
- **Safety** → Prevents performance hit

**Why different modes?**
- **Dev** → Debugging needed
- **Prod** → Performance important
- **ACA pattern** → Disable DevTools in production

---

## 🔹 Store Module Summary

### Module Structure

```
┌─────────────────────────────────────────────────────┐
│  AppStoreModule NgModule                              │
├─────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────┐ │
│  │  providers: [                                    │ │
│  │    1. provideStore({...})                        │ │
│  │    2. provideRouterStore({...})                  │ │
│  │    3. provideEffects([...])                      │ │
│  │    4. provideStoreDevtools({...})                │ │
│  │  ]                                               │ │
│  └─────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

### Provider Order Matters

```
┌────────────────────────────────────────────────────────┐
│  Order of providers:                                    │
├────────────────────────────────────────────────────────┤
│                                                          │
│  1. provideStore()          → Sets up store            │
│  2. provideRouterStore()    → Sets up router store     │
│  3. provideEffects()        → Sets up effects          │
│  4. provideStoreDevtools()  → Sets up DevTools         │
│                                                          │
└────────────────────────────────────────────────────────┘
```

**Why this order?**
- **Store first** → Needs to be ready
- **Router second** → Depends on store
- **Effects third** → Subscribe to store
- **DevTools last** → Observe store

---

### How Store Works

```
┌─────────────────────────────────────────────────────┐
│  Store Lifecycle                                     │
├─────────────────────────────────────────────────────┤
│                                                      │
│  1. Module loads                                    │
│     ↓                                                │
│  2. provideStore() creates store                    │
│     ↓                                                │
│  3. provideRouterStore() sets up router            │
│     ↓                                                │
│  4. provideEffects() subscribes to actions         │
│     ↓                                                │
│  5. provideStoreDevtools() enables DevTools         │
│     ↓                                                │
│  6. App starts running                              │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## 🔹 Store Flow Graph

```
┌─────────────────────────────────────────────────────┐
│                        STORE SETUP                    │
└─────────────────────────────────────────────────────┘

        AppModule imports AppStoreModule
              │
              ▼
┌─────────────────────────────────────────────────────┐
│  AppStoreModule initialized                           │
│  Line: @NgModule decorator                            │
└─────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────┐
│  providers: [                                        │
│    1. provideStore({...})                            │
│    2. provideRouterStore({...})                      │
│    3. provideEffects([...])                          │
│    4. provideStoreDevtools({...})                    │
│  ]                                                    │
└─────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────┐
│  1. Store created with reducer                       │
│     { app: appReducer }                               │
│     Initial state: INITIAL_APP_STATE                  │
└─────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────┐
│  2. Router store configured                           │
│     stateKey: 'router'                                │
└─────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────┐
│  3. Effects registered                                │
│     Each effect subscribes to actions                 │
└─────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────┐
│  4. DevTools enabled (dev mode only)                  │
│     maxAge: 25                                        │
└─────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────┐
│  Store ready:                                         │
│  - Store created                                      │
│  - Reducer registered                                 │
│  - Effects ready                                      │
│  - DevTools active (dev)                              │
└─────────────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────────────────┐
│  Component can use store:                             │
│    this.store.select(...)                              │
│    this.store.dispatch(...)                            │
└─────────────────────────────────────────────────────┘
```

---

## ✅ End of Store Module Section

We've covered:
- NgModule decorator
- provideStore
- provideRouterStore
- provideEffects
- provideStoreDevtools
- Runtime checks
- Provider order
- Store lifecycle

---

## 🔹 Complete Toggle Button Workflow Summary

### All Files Involved

| Part | File | Lines | Purpose |
|------|------|-------|---------|
| **1** | `toggle-info-drawer.component.ts` | 64-73 | Component, dispatch, read state |
| **2** | `app-action-types.ts` | 31 | Action type enum |
| **3** | `app.actions.ts` | 54-56 | Action class |
| **4** | `app.reducer.ts` | 64, 123-136 | Reducer, toggle function |
| **5** | `app.selectors.ts` | 37 | Selector function |
| **6** | `app.state.ts` | 25-43 | State interface, initial state |
| **7** | `app-store.module.ts` | 54-83 | Store configuration |

### Complete Flow

```
┌──────────────────────────────────────────────────────────┐
│              TOGGLE BUTTON COMPLETE FLOW                  │
└──────────────────────────────────────────────────────────┘

    User Click
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│ COMPONENT: toggle-info-drawer.component.ts               │
│ Line: 71-73                                              │
│ this.store.dispatch(new ToggleInfoDrawerAction());       │
└──────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│ ACTION: ToggleInfoDrawerAction                           │
│ File: app.actions.ts                                     │
│ Line: 54-56                                              │
└──────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│ STORE: app-store.module.ts                               │
│ Line: 54-62                                              │
└──────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│ REDUCER: appReducer                                      │
│ File: app.reducer.ts                                     │
│ Line: 64-66                                              │
└──────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│ TOGGLE FUNCTION: toggleInfoDrawer                        │
│ File: app.reducer.ts                                     │
│ Line: 123-136                                           │
└──────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│ STATE: infoDrawerOpened toggles                          │
│ File: app.state.ts                                      │
└──────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│ SELECTOR: isInfoDrawerOpened                              │
│ File: app.selectors.ts                                   │
│ Line: 37                                                │
└──────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│ COMPONENT: infoDrawerOpened$ emits                        │
│ Line: 68 in component.ts                                 │
└──────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│ TEMPLATE: (infoDrawerOpened$ | async)                     │
│ Line: 40 in template                                      │
└──────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│ UI: Button color changes, drawer toggles                  │
└──────────────────────────────────────────────────────────┘
```

---

## ✅ TOGGLE BUTTON DEEP DIVE COMPLETE!

### What We've Learned

**Angular Basics:**
- Components and decorators
- Template bindings
- Observables and async pipe
- Inline styles
- Dependency injection

**ACA's Approach:**
- Old-style actions (class-based)
- Inline templates and styles
- Disables strict runtime checks
- Uses theme variables
- Shared store across monorepo

**Key Concepts:**
- **Dispatch** → Send action to store
- **Reducer** → Handle action, update state
- **Selector** → Read state
- **State** → Single source of truth
- **Observable** → Reactive updates
- **Immutable** → Never mutate state

**Files in Order:**
1. Component (dispatches action, reads state)
2. Action Type (enum)
3. Action Class (implements Action)
4. Reducer (handles action, updates state)
5. Selector (reads state)
6. State (interface, initial state)
7. Store Module (configures store)

---

### NgRx Pattern Demonstrated

```
┌────────────────────────────────────────────────────────┐
│                    NgRx Pattern                         │
├────────────────────────────────────────────────────────┤
│                                                       │
│  1. Action → Describes state change                     │
│  2. Dispatch → Sends action to store                   │
│  3. Reducer → Pure function, updates state            │
│  4. State → Single source of truth                     │
│  5. Selector → Reads state without side effects       │
│  6. Observable → Emits changes                         │
│                                                       │
└────────────────────────────────────────────────────────┘
```

---

### ACA's Choices Explained

| ACA Choice | Why |
|--|--|
| **Old-style actions** → Simpler, less boilerplate |
| **Inline templates** → Small components, keep together |
| **Disabled strict checks** → Performance over safety |
| **Theme variables** → Enterprise theming |
| **Shared store** → Monorepo architecture |
| **One reducer** → Single app state |
| **Many effects** → Separation of concerns |

---

## 🎯 Congratulations!

**You've completed the Toggle Button Deep Dive!**

Now you understand:
- Every file in the flow
- Why each code choice was made
- How ACA differs from basic Angular
- How to use Angular + NgRx patterns

---

## 📚 What's Next?

**Option 1: Explore Other Features**
- Favorite a Node (has API calls)
- Delete a Node (complex flow)
- Search Results (different pattern)

**Option 2: Learn More About ACA**
- Effects (how they work)
- Services (how they connect)
- Router (navigation patterns)

**Option 3: Build Your Own**
- Create a small component
- Use same patterns
- Test with DevTools

---

**Tell me what you'd like to do next!** 🐢
