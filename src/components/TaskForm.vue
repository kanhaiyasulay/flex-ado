<template>
    <form @submit.prevent="triggerEmit">
        <p>Task Title: </p>
        <input v-model="title" required type="text" placeholder="enter task title...">
        <p>Task Description: </p>
        <input v-model="description" required type="text" placeholder="enter task description...">
        <label style="display: block;" for="taskStatus">Task Status: </label>
        <select v-model="status" name="taskStatus" id="status">
            <option value="New">New</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
        </select>
        <label style="display: block;" for="taskPriority">Task priority: </label>
        <select v-model="priority" name="taskPriority" id="priority">
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
        </select>
        <br><br>
        <button type="submit" style="display: block;">Submit</button>
    </form>
</template>
<script setup>
    import {ref} from 'vue';
    const emit = defineEmits(['task-created']);
    const title = ref("");
    const description = ref("");
    const status = ref("New");
    const priority = ref("Medium");

    const triggerEmit = () => {
        emit('task-created', {
            title: title.value,
            description: description.value,
            status: status.value,
            priority: priority.value,
        });
        title.value = '';
        description.value = '';
        status.value = 'New';
        priority.value = 'Medium';
    }

</script>