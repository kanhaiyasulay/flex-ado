<template>
    <Filtering @selected-status="handleStatusChange"></Filtering>
    <h1 style="padding-bottom: 30px;">Flex Board</h1> 
    <Stats :taskData="taskData"></Stats>
    <p v-if="filteredTasks.length === 0">No tasks available</p>
    <TaskCard
        v-for="task in filteredTasks"
        :id="task.id"
        :key="task.id"
        :title="task.title"
        :description="task.description"
        :status="task.status"
        @task-updated="updateTask"
        @task-deleted="deleteTask"
    />
    <TaskForm @task-created="receiveTask"></TaskForm>
    <SearchTask @search-task="handleSearchBar"></SearchTask>
    <button @click="cleanBoard">Clean Board</button>
    <button @click="resetBoard">Reset Board</button>
</template>

<script setup>
    import { computed, ref, watch } from 'vue';
    import TaskCard from './components/TaskCard.vue';
    import Stats from './components/Stats.vue';
    import TaskForm from './components/TaskForm.vue';
    import Filtering from './components/Filtering.vue';
    import SearchTask from './components/SearchTask.vue';
    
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
    const filteringStatus = ref('All');
    const searchQuery = ref('');

    const receiveTask = (task) => {
        const taskId = Math.max(
            0,
            ...taskData.value.map(task => task.id)
        ) + 1;
        const newTask = {...task, id: taskId};
        taskData.value.push(newTask);
    }

    const updateTask = (updatedTask) => {
        taskData.value = taskData.value.map(task =>
            task.id === updatedTask.id ? updatedTask : task
        );
    }

    const deleteTask = (id) => {
        return taskData.value = taskData.value.filter(task => 
            task.id !== id
        );
    }

    const handleStatusChange = (newStatus) => {
        filteringStatus.value = newStatus;
    }

    const filteredTasks = computed(() => {
        return taskData.value.filter(task => {

            const matchesStatus =
                filteringStatus.value === 'All' ||
                task.status === filteringStatus.value;

            const matchesSearch =
                task.title.toLowerCase().includes(
                    searchQuery.value.trim().toLowerCase()
                );

            return matchesStatus && matchesSearch;
        });
    });

    const handleSearchBar = (text) => searchQuery.value = text;

    const cleanBoard = () => {
        taskData.value = [];
        filteringStatus.value = 'All';
        searchQuery.value = '';
    }

    const resetBoard = () => {
        filteredTasks.value = defaultTasks.values;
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
</script>
