import {ref, watch} from 'vue';

export default function useTask() {
    const STORAGE_KEY = 'flex-board-tasks';
    const defaultTasks = [
        {
            id: 1,
            title: "Implement Login API",
            description: "You would need to dig in BE",
            status: "In Progress"
        },
        {
            id: 2,
            title: "Create Dashboard",
            description: "Use the existing DB",
            status: "New"
        },
        {
            id: 3,
            title: "Fix Navbar Bug",
            description: "Fix the weird line rendering",
            status: "Done"
        },
        {
            id: 4,
            title: "Add User Profile",
            description: "Make sure to handle duplication case",
            status: "New"
        }
    ];
    
    const loadTasks = () => {
        try {
            const savedTasks = localStorage.getItem(STORAGE_KEY);
            
            if (savedTasks === null) {
                return defaultTasks;
            }
            
            const parsedTasks = JSON.parse(savedTasks);
            
            return Array.isArray(parsedTasks)
            ? parsedTasks
            : defaultTasks;
            
        } catch (error) {
            console.error('Failed to load tasks:', error);
            return defaultTasks;
        }
    };
    const taskData = ref(loadTasks());
    
    const receiveTask = (task) => {
        const taskId = Math.max(
            0,
            ...taskData.value.map(task => task.id)
        ) + 1;
        const newTask = {...task, id: taskId};
        taskData.value.push(newTask);
    }

    const deleteTask = (id) => {
        return taskData.value = taskData.value.filter(task => 
            task.id !== id
        );
    }

    const updateTask = (updatedTask) => {
        taskData.value = taskData.value.map(task =>
            task.id === updatedTask.id ? updatedTask : task
        );
    }

    watch(
        taskData,
        (newTasks) => {
            try {
                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(newTasks)
                );
            } catch (error) {
                console.error('Failed to save tasks:', error);
            }
        },
        {
            deep: true
        }
    );

    return {
        defaultTasks,
        receiveTask,
        deleteTask,
        updateTask,
        taskData
    }
}
