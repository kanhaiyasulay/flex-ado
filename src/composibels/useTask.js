import { storeToRefs } from 'pinia';
import { useTaskStore } from '@/stores/taskStore';

export default function useTask() {
    const taskStore = useTaskStore();
    const {
        taskData,
        isLoading,
        loadError,
        storageError,
    } = storeToRefs(taskStore);

    const {
        receiveTask,
        deleteTask,
        updateTask,
        clearTasks,
        loadTasks,
    } = taskStore;

    // here void is not necessary but it is considered a good practice to mention void for the fire-and-forget kind of methods
    void loadTasks();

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
