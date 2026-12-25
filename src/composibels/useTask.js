import { ref } from 'vue';

const STORAGE_KEY = 'flex-board';
const TODOS_API_URL = 'https://dummyjson.com/todos?limit=0';
const taskData = ref([]);
const isLoading = ref(false);
const loadError = ref('');
const storageError = ref('');
let hasLoaded = false;
let loadPromise = null;

const isStoredTask = (task) => (
    Number.isInteger(task?.id) &&
    typeof task.title === 'string' &&
    typeof task.description === 'string' &&
    ['New', 'In Progress', 'Done'].includes(task.status)
);

const readStoredTasks = () => {
    try {
        const storedTasks = window.localStorage.getItem(STORAGE_KEY);
        if (storedTasks === null) {
            return null;
        }

        const parsedTasks = JSON.parse(storedTasks);
        if (!Array.isArray(parsedTasks) || !parsedTasks.every(isStoredTask)) {
            storageError.value = 'Saved tasks were invalid. Loading tasks from the API.';
            return null;
        }

        storageError.value = '';
        return parsedTasks;
    } catch (error) {
        storageError.value = error instanceof Error
            ? `Could not read saved tasks: ${error.message}`
            : 'Could not read saved tasks.';
        return null;
    }
};

const persistTasks = () => {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(taskData.value));
        storageError.value = '';
    } catch (error) {
        storageError.value = error instanceof Error
            ? `Could not save tasks: ${error.message}`
            : 'Could not save tasks.';
    }
};

const mapApiTodo = (todo) => {
    if (
        !Number.isInteger(todo?.id) ||
        typeof todo.todo !== 'string' ||
        typeof todo.completed !== 'boolean'
    ) {
        throw new Error('DummyJSON returned a todo with an unexpected shape.');
    }

    return {
        id: todo.id,
        title: todo.todo,
        description: '',
        status: todo.completed ? 'Done' : 'New',
    };
};

const loadTasks = () => {
    if (hasLoaded) {
        return Promise.resolve(true);
    }

    if (loadPromise) {
        return loadPromise;
    }

    isLoading.value = true;
    loadError.value = '';
    loadPromise = (async () => {
        try {
            const storedTasks = readStoredTasks();
            if (storedTasks !== null) {
                taskData.value = storedTasks;
                hasLoaded = true;
                return true;
            }

            const response = await fetch(TODOS_API_URL);
            if (!response.ok) {
                throw new Error(`Failed to load tasks (HTTP ${response.status}).`);
            }

            const payload = await response.json();
            if (!Array.isArray(payload?.todos)) {
                throw new Error('DummyJSON returned an unexpected response.');
            }

            taskData.value = payload.todos.map(mapApiTodo);
            persistTasks();
            hasLoaded = true;
            return true;
        } catch (error) {
            loadError.value = error instanceof Error
                ? error.message
                : 'An unexpected error occurred while loading tasks.';
            return false;
        } finally {
            isLoading.value = false;
            loadPromise = null;
        }
    })();

    return loadPromise;
};

export default function useTask() {
    if (!hasLoaded && !loadPromise) {
        void loadTasks();
    }

    const receiveTask = (task) => {
        const taskId = Math.max(
            0,
            ...taskData.value.map(task => task.id)
        ) + 1;
        const newTask = { ...task, id: taskId };
        taskData.value.push(newTask);
        persistTasks();
    };

    const deleteTask = (id) => {
        taskData.value = taskData.value.filter(task =>
            task.id !== id
        );
        persistTasks();
    };

    const updateTask = (updatedTask) => {
        taskData.value = taskData.value.map(task =>
            task.id === updatedTask.id ? updatedTask : task
        );
        persistTasks();
    };

    const clearTasks = () => {
        taskData.value = [];
        persistTasks();
    };

    return {
        receiveTask,
        deleteTask,
        updateTask,
        clearTasks,
        taskData,
        isLoading,
        loadError,
        storageError,
        loadTasks,
    };
}
