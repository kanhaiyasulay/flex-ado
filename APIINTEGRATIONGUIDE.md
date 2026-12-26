# DummyJSON Tasks API Integration Guide

This guide documents the task flow as it existed before the API integration, the shape of the DummyJSON endpoint, and the changes made to connect the two. It explains where task data enters the app and how API records become compatible with the existing task UI.

## What the application did before this change

### Task data ownership

- The shared task state was created in `src/composibels/useTask.js`.
- That composable initialized a Vue `ref` from browser `localStorage` under the key `flex-board-tasks`.
- If there was no saved value (or the saved JSON was invalid), the composable used four hard-coded example tasks.
- A deep Vue `watch` wrote task changes back to local storage.
- The composable was used by both the dashboard and the task-details route, so the state was shared within the running application.

### Existing task shape

The app's task object was already expected to have these properties:

| Property | Existing use |
| --- | --- |
| `id` | Numeric identity used for Vue list keys, update/delete matching, and the `/tasks/:id` route. |
| `title` | Displayed and searched in the board; editable in `TaskCard`. |
| `description` | Displayed and edited in `TaskCard` and shown on the details page. |
| `status` | Compared by filters and statistics. The UI recognizes `New`, `In Progress`, and `Done`. |

`src/pages/Dashboard.vue` supplied `id`, `title`, `description`, and `status` as props to `TaskCard`. The `key` is a Vue list-rendering attribute, not a task field or a `TaskCard` prop.

### Existing task actions and consumers

- `TaskForm.vue` emitted newly entered title, description, and status values.
- `TaskCard.vue` emitted update and delete events. `useTask.js` applied those changes to the shared task array.
- `useStatusFiltering.js` searches titles and matches exact status labels.
- `Stats.vue` counted tasks by the same status labels.
- `TaskDetails.vue` found a task by its `id` from the shared array.

Those components consume the app's normalized task shape. They should not need to understand a particular API's naming conventions.

## DummyJSON response observations

The endpoint is [https://dummyjson.com/todos](https://dummyjson.com/todos). A todo record has this shape:

```json
{
  "id": 1,
  "todo": "Do something nice for someone you care about",
  "completed": false,
  "userId": 152
}
```

The collection response wraps records in a `todos` array and includes pagination metadata such as `total`, `skip`, and `limit`. A request to the bare endpoint returns a paginated subset (30 records by default); the complete collection is currently returned by requesting `?limit=0` (254 records at the time this integration was verified).

Differences from the app's existing model:

- API `todo` is the task title; the app calls this `title`.
- API `completed` is a boolean; the app uses string statuses.
- API has no description field.
- API `id` is already numeric and suitable for the app's routing and keying.
- API `userId` is not used by the current task UI.

## Integration approach

### 1. Fetch centrally from the shared task composable

`src/composibels/useTask.js` now owns the GET request to `https://dummyjson.com/todos?limit=0`. Fetching here means both dashboard and task-details views see the same task array. The request is shared while in flight and is made only once after a successful load during the app's current page session.

The API response is checked for an HTTP success and for the expected `todos` array before the task state is replaced. Unexpected record shapes and request failures are reported through `loadError`; the UI does not silently substitute sample tasks.

### 2. Normalize API data at the boundary

Each API record is mapped into the app's established model before being stored:

| DummyJSON field | App field | Mapping |
| --- | --- | --- |
| `id` | `id` | Kept as the numeric task identifier. |
| `todo` | `title` | Copied as the displayed/searchable title. |
| *(not provided)* | `description` | Set to an empty string. |
| `completed` | `status` | `true` becomes `Done`; `false` becomes `New`. |
| `userId` | *(unused)* | Omitted because no current component needs it. |

Uncompleted does not mean “In Progress”; it only says the API record is not completed. Therefore, the mapping uses `New` rather than guessing that work has started. API-provided records will not initially have the `In Progress` status, but app-created or edited tasks can still use it.

The mapping boundary keeps `TaskCard`, status filtering, stats, and routing independent from DummyJSON's field names.

### 3. Handle loading and failures in both routes

The dashboard and details page now display a loading message while the shared request is pending. On a request or response error, each page displays the error and a Retry button. The dashboard's task controls are only rendered after data has loaded successfully, avoiding edits against an empty, still-loading task list.

### 4. Keep list identity and blank descriptions valid

The dashboard now keys each repeated task wrapper with `task.id`. The same `id` is passed to `TaskCard`, and the details route continues to resolve tasks by that identifier.

Because DummyJSON does not provide descriptions, imported tasks have `description: ''`. The edit form's description field is no longer required, so an imported task with no description can still be saved without inventing API data.

## Current behavior and limitations

- DummyJSON is used as the source for the initial task list, and the full collection is requested with `limit=0`.
- Add, edit, delete, and clean-board actions continue to update the app's shared in-memory task list. They are **not sent to DummyJSON**.
- DummyJSON's write endpoints are demo/simulated behavior and do not provide durable application storage. This integration deliberately does not pretend that local actions are saved remotely.
- The previous local-storage-backed seed and persistence have been removed so stale browser data cannot replace the API response. Local changes are consequently session-only and are replaced by the API collection after a page reload.
- A real application requiring durable edits needs an API/backend that persists create, update, and delete operations (or a deliberate local persistence strategy).
- The application requires network access to load tasks. If the request fails, the error is visible and the user can retry; there is no hard-coded fallback task list.

## Files changed

- `src/composibels/useTask.js`: fetch, validation, normalization, shared loading/error state, and existing in-memory task actions.
- `src/pages/Dashboard.vue`: loading/error/retry UI and list-key placement.
- `src/pages/TaskDetails.vue`: loading/error/retry UI for direct details-page visits.
- `src/components/TaskCard.vue`: allows an empty API-supplied description while editing.

## Verification

The endpoint shape and unpaginated collection count were checked directly. Run `npm run build` from the repository root to verify the Vue application compiles.
