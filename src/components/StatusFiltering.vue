<template>
    <button style="width: 40px; height: 20px;" @click="handleDropdown"><hr><hr><hr></button>

    <article v-if="isSelecting===true">
        <label for="select-status">
            <select id="select-status" v-model="selectedStatus" @change="handleStatusChange">
                <option value="All">All</option>
                <option value="New">New</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
            </select>
        </label>
    </article>
</template>
<script setup>
    import {ref} from 'vue';

    const isSelecting = ref(false);
    const selectedStatus = ref('All');
    const emit = defineEmits(['selected-status']);

    const handleDropdown = () => {
        isSelecting.value = true;
    }

    const handleStatusChange = () => {
        isSelecting.value = false;
        emit('selected-status', selectedStatus.value);
    }
</script>