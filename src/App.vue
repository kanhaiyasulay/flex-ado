<template>
    <RouterView />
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
</template>

<script setup>
    import TaskCard from './components/TaskCard.vue';
    import Stats from './components/Stats.vue';
    import TaskForm from './components/TaskForm.vue';
    import Filtering from './components/Filtering.vue';
    import SearchTask from './components/SearchTask.vue';
    import useTask from './composibels/useTask.js';
    import { useFilter } from './composibels/useFilter.js';

    const {
        receiveTask,
        deleteTask,
        updateTask,
        taskData,
    } = useTask();

    const {
        handleSearchBar,
        handleStatusChange,
        filteringStatus,
        searchQuery,
        filteredTasks
    } = useFilter(taskData);

    const cleanBoard = () => {
        taskData.value = [];
        filteringStatus.value = 'All';
        searchQuery.value = '';
    }
</script>
