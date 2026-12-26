<template>
    <button style="width: 40px; height: 20px;" @click="handleDropdown">Priority filtering</button>

    <article v-if="isSelecting===true">
        <label for="select-Priority">
            <select id="select-Priority" v-model="selectedPriority" @change="handlePriorityChange">
                <option value="All">All</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
            </select>
        </label>
    </article>
</template>
<script setup>
    import {ref} from 'vue';

    const isSelecting = ref(false);
    const selectedPriority = ref('All');
    const emit = defineEmits(['selected-priority']);

    const handleDropdown = () => {
        isSelecting.value = true;
    }

    const handlePriorityChange = () => {
        isSelecting.value = false;
        emit('selected-priority', selectedPriority.value);
    }
</script>