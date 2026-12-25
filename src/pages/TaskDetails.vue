<template>
    <p v-if="isLoading">Loading task...</p>
    <section v-else-if="loadError" role="alert">
        <p>Could not load tasks: {{ loadError }}</p>
        <button type="button" @click="loadTasks">Retry</button>
    </section>
    <template v-else>
        <p v-if="storageError" role="alert">{{ storageError }}</p>
        <div v-if="task">
            <h1>{{ task.title }}</h1>
            <p>{{ task.description }}</p>
            <p>{{ task.status }}</p>
            <p>{{ task.priority }}</p>
        </div>
        <p v-else>Task not found!</p>
    </template>
</template>

<script setup>
    import { computed, onMounted } from 'vue';
    import { useRoute } from 'vue-router';
    import useTask from '../composibels/useTask.js';

    const { taskData, isLoading, loadError, storageError, loadTasks } = useTask();

    // here void is not necessary but it is considered a good practice to mention void for the fire-and-forget kind of methods
    onMounted(() => {
        void loadTasks();
    });

    const route = useRoute();

    const task = computed(() => {
        return taskData.value.find(
            task => String(task.id) === String(route.params.id)
        )
    });
</script>