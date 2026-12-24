import { ref } from 'vue';

const TODOS_API_URL = 'https://dummyjson.com/todos?limit=0';
const taskData = ref([]);
const isLoading = ref(false);
const loadError = ref('');
let hasLoaded = false;
let loadPromise = null;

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
            const response = await fetch(TODOS_API_URL);
            if (!response.ok) {
                throw new Error(`Failed to load tasks (HTTP ${response.status}).`);
            }

            const payload = await response.json();
            if (!Array.isArray(payload?.todos)) {
                throw new Error('DummyJSON returned an unexpected response.');
            }

            taskData.value = payload.todos.map(mapApiTodo);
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
    };

    const deleteTask = (id) => {
        return taskData.value = taskData.value.filter(task =>
            task.id !== id
        );
    };

    const updateTask = (updatedTask) => {
        taskData.value = taskData.value.map(task =>
            task.id === updatedTask.id ? updatedTask : task
        );
    };

    return {
        receiveTask,
        deleteTask,
        updateTask,
        taskData,
        isLoading,
        loadError,
        loadTasks,
    };
}
