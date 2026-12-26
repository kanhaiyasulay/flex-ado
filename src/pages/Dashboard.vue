<template>
    <p v-if="isLoading">Loading tasks...</p>
    <section v-else-if="loadError" role="alert">
        <p>Could not load tasks: {{ loadError }}</p>
        <button type="button" @click="loadTasks">Retry</button>
    </section>
    <template v-else>
        <p v-if="storageError" role="alert">{{ storageError }}</p>
        <StatusFiltering @selected-status="handleStatusChange"></StatusFiltering>
        <PriorityFiltering @selected-priority="handlePriorityChange"></PriorityFiltering>
        <SearchTask @search-task="handleSearchBar"></SearchTask>
        <h1 style="padding-bottom: 30px;">Flex Board</h1>
        <Stats :taskData="taskData"></Stats>
        <p v-if="filteredTasks.length === 0">No tasks available</p>
        <div v-for="task in filteredTasks" :key="task.id">
            <TaskCard
                :id="task.id"
                :title="task.title"
                :description="task.description"
                :status="task.status"
                :priority="task.priority"
                @task-updated="updateTask"
                @task-deleted="deleteTask"
            />
            <button @click="handleShowDetails(task.id)">Show Details</button>
        </div>
        <TaskForm @task-created="receiveTask"></TaskForm>
        <button @click="cleanBoard">Clean Board</button>
    </template>
</template>

<script setup>
    import TaskCard from '../components/TaskCard.vue';
    import Stats from '../components/Stats.vue';
    import TaskForm from '../components/TaskForm.vue';
    import StatusFiltering from '../components/StatusFiltering.vue';
    import PriorityFiltering from '@/components/PriorityFiltering.vue';
    import SearchTask from '../components/SearchTask.vue';
    import useTask from '../composibels/useTask.js';
    import { useFiltering } from '../composibels/useFiltering.js';
    import { useRouter } from 'vue-router';
    import { onMounted } from 'vue';

    const {
        receiveTask,
        deleteTask,
        updateTask,
        clearTasks,
        taskData,
        isLoading,
        loadError,
        storageError,
        loadTasks,
    } = useTask();

    // here void is not necessary but it is considered a good practice to mention void for the fire-and-forget kind of methods
    onMounted(() => {
        void loadTasks();
    });

    const router = useRouter()

    const handleShowDetails = (taskId) => {
        router.push({
            name: 'task-details',
            params: {
                id: taskId
            }
        })
    }

    const {
        handleSearchBar,
        handleStatusChange,
        handlePriorityChange,
        statusFiltering,
        priorityFiltering,
        searchQuery,
        filteredTasks
    } = useFiltering(taskData);

    const cleanBoard = () => {
        clearTasks();
        statusFiltering.value = 'All';
        priorityFiltering.value = 'All';
        searchQuery.value = '';
    }
</script>
