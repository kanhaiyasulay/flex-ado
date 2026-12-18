<template>
    <div v-if="task">
        <h1>{{ task.title }}</h1>
        <p>{{ task.description }}</p>
        <p>{{ task.status }}</p>
    </div>

    <p v-else>Task not found!</p>
</template>

<script setup>
    import { computed } from 'vue';
    import { useRoute } from 'vue-router';
    import useTask from '../composibels/useTask.js';

    const { taskData } = useTask();

    const route = useRoute();

    const task = computed(() => {
        return taskData.value.find(
            task => String(task.id) === String(route.params.id)
        )
    });
</script>