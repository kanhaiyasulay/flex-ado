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
