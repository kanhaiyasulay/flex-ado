# Local Storage in a Vue Frontend

This guide covers a reusable cache-first pattern for a Vue.js frontend-only
project, followed by the concrete implementation in this project.

## Implementing local storage in another Vue project

1. **Choose what belongs in the browser.** Store only data the client needs to
   restore its UI. Local storage is scoped to the current browser origin and
   device; it is not a shared database or a backup. Do not put secrets,
   credentials, or sensitive personal data in it.
2. **Choose a stable, versioned key.** For example,
   `my-app:tasks:v1`. A key should identify both the data and its format so
   unrelated features do not overwrite each other.
3. **Load before fetching.** Read the key when the app's shared data store or
   composable initializes. Parse the JSON and validate its shape before using
   it. If a valid saved value exists, hydrate Vue state from it. Treat an
   intentionally saved empty list as valid data, not as a cache miss.
4. **Fetch only on a cache miss.** When no usable saved value exists, request
   the initial data from the API, check the response, and normalize it into the
   shape used by the Vue components.
5. **Persist API data and user changes.** Save the normalized API response
   after loading, then save after every create, update, and delete operation.
   Also persist explicit reset/clear actions. Keep reads and writes in the
   same shared state owner so all views see the same data and key.
6. **Handle storage errors.** `localStorage` access can fail (for example,
   because browser storage is disabled or full), and saved JSON can be stale or
   malformed. Catch and surface those errors in the UI rather than silently
   claiming that data was saved. Decide whether the app should continue with
   in-memory data when persistence is unavailable.
7. **Test both paths.** Verify that a missing key triggers the API and saves
   its result, a valid saved value skips the API, mutations survive reload, and
   malformed or unavailable storage produces a clear outcome.

Basic browser API:

```js
const key = 'my-app:tasks:v1';

const readTasks = () => {
  const json = window.localStorage.getItem(key);
  return json === null ? null : JSON.parse(json);
};

const saveTasks = (tasks) => {
  window.localStorage.setItem(key, JSON.stringify(tasks));
};
```

In an actual application, wrap these operations with data validation and
`try`/`catch` handling, as shown by the project-specific implementation below.
For a frontend-only app, each browser profile has its own copy of this data;
clearing site data, switching devices, or using another browser will not sync
it.

## This project's implementation

### Data flow

The shared task state is owned by
[`src/composibels/useTask.js`](./src/composibels/useTask.js), and the storage
key is `flex-board-tasks`.

1. The dashboard or task-details page calls `useTask()`, which starts
   `loadTasks()` once and shares any in-flight request.
2. `loadTasks()` reads the key from `window.localStorage` first. It accepts a
   saved array only if every task has an integer `id`, string `title` and
   `description`, and a supported status (`New`, `In Progress`, or `Done`).
   An empty array is valid, so clearing the board remains effective after a
   reload.
3. A valid saved list is assigned to the shared Vue `ref`; no API request is
   made.
4. If there is no saved value or it is invalid/unreadable, the composable
   fetches `https://dummyjson.com/todos?limit=0`, checks the response, maps
   each API todo into the app's task shape, and saves the result under the
   storage key.
5. `receiveTask`, `updateTask`, `deleteTask`, and `clearTasks` save the current
   list after modifying it. The dashboard uses `clearTasks` for its Clean Board
   action.
6. Storage problems are exposed as `storageError` and displayed on the
   dashboard and task-details page. API loading failures remain separately
   exposed as `loadError`, with the existing retry controls.

### Important behavior

- User edits are local to this browser and survive page reloads, but they are
  not sent back to DummyJSON or synchronized to a server/device.
- A malformed cached list is ignored and the API is used to rebuild it.
- If storage writes fail, the current page can still use its in-memory task
  list, and the storage warning explains that the changes could not be saved.
- To clear the saved list intentionally, use the app's Clean Board action. To
  reset the browser cache manually, remove the `flex-board-tasks` key from the
  site's local storage in browser developer tools.
