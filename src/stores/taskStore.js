import { defineStore } from 'pinia';

const STORAGE_KEY = 'flex-board';
const TODOS_API_URL = 'https://dummyjson.com/todos?limit=0';

export const useTaskStore = defineStore('task', {
    state: () => ({
        taskData: [],
        isLoading: false,
        loadError: '',
        storageError: '',
        hasLoaded: false,
        loadPromise: null,
    }),

    actions: {
        isStoredTask(task) {
            return Number.isInteger(task?.id) &&
                typeof task.title === 'string' &&
                typeof task.description === 'string' &&
                ['New', 'In Progress', 'Done'].includes(task.status) &&
                ['Low', 'Medium', 'High', 'Critical'].includes(task.priority);
        },

        readStoredTasks() {
            try {
                const storedTasks = window.localStorage.getItem(STORAGE_KEY);
                if (storedTasks === null) {
                    return null;
                }

                const parsedTasks = JSON.parse(storedTasks);
                if (!Array.isArray(parsedTasks) || !parsedTasks.every(task => this.isStoredTask(task))) {
                    this.storageError = 'Saved tasks were invalid. Loading tasks from the API.';
                    return null;
                }

                this.storageError = '';
                return parsedTasks;
            } catch (error) {
                this.storageError = error instanceof Error
                    ? `Could not read saved tasks: ${error.message}`
                    : 'Could not read saved tasks.';
                return null;
            }
        },

        persistTasks() {
            try {
                window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.taskData));
                this.storageError = '';
            } catch (error) {
                this.storageError = error instanceof Error
                    ? `Could not save tasks: ${error.message}`
                    : 'Could not save tasks.';
            }
        },

        mapApiTodo(todo) {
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
                priority: 'Medium',
            };
        },

        async loadTasks() {
            if (this.hasLoaded) {
                return true;
            }

            if (this.loadPromise) {
                return this.loadPromise;
            }

            this.isLoading = true;
            this.loadError = '';
            this.loadPromise = (async () => {
                try {
                    const storedTasks = this.readStoredTasks();
                    if (storedTasks !== null) {
                        this.taskData = storedTasks;
                        this.hasLoaded = true;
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

                    this.taskData = payload.todos.map(todo => this.mapApiTodo(todo));
                    this.persistTasks();
                    this.hasLoaded = true;
                    return true;
                } catch (error) {
                    this.loadError = error instanceof Error
                        ? error.message
                        : 'An unexpected error occurred while loading tasks.';
                    return false;
                } finally {
                    this.isLoading = false;
                    this.loadPromise = null;
                }
            })();

            return this.loadPromise;
        },

        receiveTask(task) {
            const taskId = Math.max(0, ...this.taskData.map(task => task.id)) + 1;
            this.taskData.push({ ...task, id: taskId });
            this.persistTasks();
        },

        deleteTask(id) {
            this.taskData = this.taskData.filter(task => task.id !== id);
            this.persistTasks();
        },

        updateTask(updatedTask) {
            this.taskData = this.taskData.map(task =>
                task.id === updatedTask.id ? updatedTask : task
            );
            this.persistTasks();
        },

        clearTasks() {
            this.taskData = [];
            this.persistTasks();
        },
    },
});
