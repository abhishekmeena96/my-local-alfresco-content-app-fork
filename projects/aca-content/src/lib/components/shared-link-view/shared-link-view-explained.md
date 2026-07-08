# SharedLinkViewComponent — Complete Explanation

## What is this component?

`SharedLinkViewComponent` is the component that renders when a user opens a shared link. A shared link is a URL that someone generated from their Alfresco account and sent to another person so that person can view a specific file without needing to log into the app. For example, if a colleague shares a PDF document with you via email, the link you click will open this component.

The component lives at:

```
projects/aca-content/src/lib/components/shared-link-view/
```

It contains three files:

- `shared-link-view.component.ts` — the TypeScript logic
- `shared-link-view.component.html` — the HTML template
- `shared-link-view.component.scss` — the CSS styles

This component is different from every other component in the app because it does NOT live inside the shell layout. It is a standalone page with no header and no sidenav.

## Where is it used in the routes?

In `aca-content.routes.ts` at line 55, there is a route constant called `CONTENT_ROUTES`:

```typescript
export const CONTENT_ROUTES: ExtensionRoute[] = [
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
]
```

The URL that triggers this component looks like:

```
/#/preview/s/abc123xyz
```

The `:id` part is a route parameter. Angular Router captures the value `abc123xyz` and stores it in the route params. This ID uniquely identifies the shared link in the Alfresco backend.

## Why does this component not have a header or sidenav?

There are two route constants in `aca-content.routes.ts`:

1. `CONTENT_ROUTES` (line 55-84) — for shared link preview only
2. `CONTENT_LAYOUT_ROUTES` (line 116-482) — for all main app pages like personal-files, libraries, favorites, etc.

`CONTENT_LAYOUT_ROUTES` is wrapped by `provideShellRoutes` in `app.config.ts`:

```typescript
// app.config.ts line 85
provideShellRoutes(CONTENT_LAYOUT_ROUTES)
```

This function wraps every route inside `CONTENT_LAYOUT_ROUTES` with `ShellLayoutComponent`, which provides the header, sidenav, and router outlet.

`CONTENT_ROUTES` is NOT wrapped by `provideShellRoutes`. The `SharedLinkViewComponent` route lives outside of it. So when Angular Router creates this component, there is no `ShellLayoutComponent` around it. No header. No sidenav. Just the component and its template.

## Why might the user not be logged in?

A shared link is created by someone who has an Alfresco account. They select a file, click "Share", and get a URL. They send that URL to someone else — a colleague, a client, or a partner — who might not even have an Alfresco account. When that person opens the link, they should be able to view the file without logging in.

The main app routes (`CONTENT_LAYOUT_ROUTES`) have `canActivateChild: [AuthGuard]` at line 480 of `aca-content.routes.ts`. The `AuthGuard` forces users to log in before accessing any route. But `SharedLinkViewComponent` is inside `CONTENT_ROUTES`, which has no such guard. The user can view the file without authentication.

## Component imports and metadata

In the TypeScript file at line 39-45:

```typescript
@Component({
  imports: [CommonModule, ViewerModule, AlfrescoViewerModule, ToolbarComponent],
  selector: 'app-shared-link-view',
  templateUrl: './shared-link-view.component.html',
  styleUrls: ['shared-link-view.component.scss'],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'app-shared-link-view' }
})
```

The `imports` array tells Angular which modules this component needs:

- `CommonModule` — provides basic Angular directives like `*ngIf`
- `ViewerModule` — from ADF, provides the file viewer components
- `AlfrescoViewerModule` — from ADF content services, provides the specific viewer implementation
- `ToolbarComponent` — from the ACA shared module, renders the toolbar buttons above the viewer

The `selector: 'app-shared-link-view'` is the HTML tag name, though it is never used directly in a template because Angular Router creates this component automatically.

The `encapsulation: ViewEncapsulation.None` means this component's CSS styles apply globally rather than only to its own template. This is often used with ADF components so that their styles are not blocked by Angular's styling isolation.

## TypeScript logic — step by step

### Properties declared at the top

Lines 48-60:

```typescript
private readonly route = inject(ActivatedRoute);
private readonly store = inject<Store<AppStore>>(Store);
private readonly extensions = inject(AppExtensionService);
private readonly alfrescoApiService = inject(AlfrescoApiService);
private readonly appService = inject(AppService);

sharedLinkId: string = null;
viewerToolbarActions: Array<ContentActionRef> = [];

@LazyApi((self: SharedLinkViewComponent) => new SharedlinksApi(self.alfrescoApiService.getInstance()))
declare private readonly sharedLinksApi: SharedlinksApi;

private readonly destroyRef = inject(DestroyRef);
```

Here is what each property does:

- `route` — gives access to the URL parameters. Used to read the shared link ID.
- `store` — the NgRx store. Used to dispatch actions that set the selected node in global state.
- `extensions` — the AppExtensionService. Used to get toolbar actions from the extensions system.
- `alfrescoApiService` — provides access to the Alfresco backend API instance.
- `appService` — the app service. Used to show dialogs and manage app state.
- `sharedLinkId` — stores the raw ID string from the URL. Used by the template to pass to the viewer.
- `viewerToolbarActions` — an array of action objects that define the toolbar buttons shown above the viewer.
- `sharedLinksApi` — a special lazily-loaded API client from Alfresco. The `@LazyApi` decorator tells the framework to create a `SharedlinksApi` instance only when it is actually needed, not when the component loads. This saves memory and startup time.
- `destroyRef` — Angular's destroy reference. Used to clean up subscriptions when the component is destroyed.

### The ngOnInit lifecycle — the core logic

Lines 62-76:

```typescript
ngOnInit() {
  this.route.params
    .pipe(
      mergeMap((params) =>
        forkJoin([from(this.sharedLinksApi.getSharedLink(params.id)), of(params.id)])
          .pipe(catchError(() => of([null, params.id])))
      )
    )
    .subscribe(([sharedEntry, sharedId]: [SharedLinkEntry, string]) => {
      if (sharedEntry) {
        this.store.dispatch(new SetSelectedNodesAction([sharedEntry as any]));
        this.appService.openMobileAppDialog();
      }
      this.sharedLinkId = sharedId;
    });
}
```

This is the most important part of the component. Here is the flow explained step by step:

#### Step 1: Read the ID from the URL

`this.route.params` emits an object containing the URL parameters. If the URL is `/#/preview/s/abc123xyz`, the params object is:

```
{ id: "abc123xyz" }
```

#### Step 2: Call the backend API

`mergeMap((params) => forkJoin([from(this.sharedLinksApi.getSharedLink(params.id)), of(params.id)]))`

This takes the ID from the URL and makes an API call to the Alfresco backend. The `SharedlinksApi.getSharedLink(params.id)` method asks: "Find the shared link with this ID and return its file metadata." The `forkJoin` operator waits for this call to complete. At the same time, `of(params.id)` simply passes the original ID through. `forkJoin` returns both results together: `[sharedLinkData, sharedLinkId]`.

The `catchError(() => of([null, params.id]))` handles failures. If the API call fails — for example, the shared link has expired or the link ID is invalid — the `catchError` prevents the component from crashing. Instead, it returns `[null, params.id]` so the component can still show a page, just without file data.

#### Step 3: Process the result

`subscribe(([sharedEntry, sharedId]: [SharedLinkEntry, string]) => { ... })`

The result from the API call arrives. `sharedEntry` contains the file metadata — the node ID, file name, file type, folder path, and other properties. `sharedId` is the raw ID string from the URL.

If `sharedEntry` exists (the API call succeeded), two things happen:

1. `this.store.dispatch(new SetSelectedNodesAction([sharedEntry as any]))` — This sends the file data into the NgRx store. The store is a global state management system shared by all components in the app. Other components like the toolbar, context menu, or action buttons listen to the store and use this selected node data to decide what to display. For example, the viewer toolbar shows download, share, and delete buttons because the store holds the file data.

2. `this.appService.openMobileAppDialog()` — This shows a dialog for mobile users. It might say something like "Open in mobile app?" prompting the user to launch the Alfresco mobile app if it is installed.

Finally, `this.sharedLinkId = sharedId` stores the raw ID string. This value is used by the HTML template to pass to the viewer component.

### Getting toolbar actions from the extension system

Lines 77-82:

```typescript
this.extensions
  .getSharedLinkViewerToolbarActions()
  .pipe(takeUntilDestroyed(this.destroyRef))
  .subscribe((actions) => {
    this.viewerToolbarActions = actions;
  });
```

This calls `AppExtensionService.getSharedLinkViewerToolbarActions()`. The service reads `app.extensions.json` and looks for entries registered under a specific key for the shared link viewer toolbar. It returns an array of action objects. Each action object has properties like `id`, `title`, `icon`, and `actions`. These actions get stored in `viewerToolbarActions`.

`takeUntilDestroyed(this.destroyRef)` ensures the subscription is cleaned up automatically when the component is destroyed. This prevents memory leaks.

## HTML template — what the user sees

Lines 1-7:

```html
<ng-container *ngIf="sharedLinkId">
  <adf-alfresco-viewer
    [allowPrint]="false"
    [allowDownload]="false"
    [allowFullScreen]="false"
    [sharedLinkId]="sharedLinkId"
    [allowGoBack]="false">
    <adf-viewer-toolbar-actions>
      <aca-toolbar [items]="viewerToolbarActions" />
    </adf-viewer-toolbar-actions>
  </adf-alfresco-viewer>
</ng-container>
```

### `<ng-container *ngIf="sharedLinkId">`

The entire template is wrapped in a `*ngIf`. This means nothing renders until `sharedLinkId` has a value. The ID gets set inside `ngOnInit` after the API call completes. Until then, the page is blank. `<ng-container>` is used instead of a regular `<div>` because it does not create an extra HTML element in the DOM. It is an invisible wrapper.

### `<adf-alfresco-viewer>`

This is the core viewer component from the ADF library. It receives the `sharedLinkId` as an input property and uses it to fetch the actual file content from the Alfresco backend. Based on the file type, it renders different viewers:

- For PDFs → a PDF renderer with page navigation
- For images → the image displayed at full size
- For videos → a video player with playback controls
- For text files → plain text displayed in the browser

Some viewer features are disabled by setting input properties to `false`:

- `[allowPrint]="false"` — no print button is shown
- `[allowDownload]="false"` — no download button is shown
- `[allowFullScreen]="false"` — no fullscreen mode is available
- `[allowGoBack]="false"` — no back button is shown

These restrictions are intentional. When someone shares a link, the link owner might want the recipient to view the file but not download or print it.

### `<adf-viewer-toolbar-actions>` and `<aca-toolbar>`

Inside the viewer component, there is a slot for toolbar actions:

```html
<adf-viewer-toolbar-actions>
  <aca-toolbar [items]="viewerToolbarActions" />
</adf-viewer-toolbar-actions>
```

`<aca-toolbar>` receives the `viewerToolbarActions` array from the TypeScript file. It renders each action as a button above the file content. The toolbar might show buttons for actions like "Download", "Share", "Delete", or "Properties" depending on what is registered in `app.extensions.json` under the shared link viewer toolbar key.

## The complete flow from URL to screen

```
User opens: /#/preview/s/abc123xyz
  ↓
Angular Router matches 'preview/s/:id' in CONTENT_ROUTES
  ↓
Angular Router creates SharedLinkViewComponent
  ↓
NO provideShellRoutes wrapper → NO ShellLayoutComponent → NO header → NO sidenav
  ↓
ngOnInit() runs:
  - Reads ID from URL: abc123xyz
  - Calls SharedlinksApi.getSharedLink(abc123xyz)
  - Backend returns file metadata (nodeId, fileName, fileType, etc.)
  - Dispatches SetSelectedNodesAction to NgRx store
  - Sets sharedLinkId = "abc123xyz"
  - Gets toolbar actions from extension system → viewerToolbarActions array
  ↓
Template renders <ng-container *ngIf="sharedLinkId">
  - sharedLinkId has a value, so ng-container passes through
  - <adf-alfresco-viewer> is created with [sharedLinkId]="abc123xyz"
  - Viewer fetches actual file content from backend
  - Based on file type, renders appropriate viewer (PDF, image, video, text)
  - <aca-toolbar> renders buttons from viewerToolbarActions
  ↓
User sees: file viewer + toolbar buttons above
```

## What if the shared link is invalid or expired?

If the API call fails, `catchError` returns `[null, params.id]`. The `sharedEntry` is `null`, so the `if (sharedEntry)` block does not execute. No action is dispatched to the store and no mobile dialog is shown. However, `this.sharedLinkId = sharedId` still runs, so `sharedLinkId` still gets a value. The template shows the `<adf-alfresco-viewer>`, but since there is no valid shared link data, the viewer will likely show an error state or empty state. The exact behavior depends on how ADF's viewer handles an invalid shared link ID.

## How toolbar actions are customized

The toolbar buttons above the viewer are not hardcoded in the component. They come from the extension system. In `app.extensions.json`, someone can register actions under a specific key:

```json
{
  "sharedLinkViewerToolbar": [
    {
      "id": "app.sharedLinkViewer.download",
      "title": "Download",
      "icon": "file_download",
      "actions": {
        "click": "DOWNLOAD"
      }
    }
  ]
}
```

The `AppExtensionService.getSharedLinkViewerToolbarActions()` reads this array and returns it. The component stores it in `viewerToolbarActions`. The `<aca-toolbar>` component then renders each action as a button. This means new toolbar buttons can be added or removed without changing any code — just by editing the JSON file and registering or unregistering action IDs. This is the same extension pattern that powers the sidenav items.

## Summary

`SharedLinkViewComponent` is a standalone viewer page for shared links. It does not live inside the shell layout. It does not have a header or sidenav. It does not require authentication. When a user opens a shared link URL, the component reads the link ID from the URL, fetches the file metadata from the backend via the Alfresco JS API, stores the file data in the NgRx store, and renders an ADF viewer that displays the actual file content. The toolbar buttons above the viewer come from the extension system, making them customizable without code changes. The entire component is very small — a few properties, one lifecycle method, and a simple template — because its only job is to show a file to someone who was given a link to it.
