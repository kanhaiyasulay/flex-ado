<template>
    <article>
        <!-- handeled the conversion dynamic of input and para (when user clicks edit btn) using if-else -->
        <template v-if="isEditing">
            <form @submit.prevent="saveChanges">
                <h2>{{ id }}. Edit task</h2>
                <label :for="`task-title-${id}`">Title</label>
                <input :id="`task-title-${id}`" v-model="draft.title" required type="text">

                <label :for="`task-description-${id}`">Description</label>
                <textarea :id="`task-description-${id}`" v-model="draft.description"></textarea>

                <label :for="`task-status-${id}`">Status</label>
                <select :id="`task-status-${id}`" v-model="draft.status" required>
                    <option value="New">New</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Done">Done</option>
                </select>
                <label :for="`task-priority-${id}`">Priority</label>
                <select :id="`task-priority-${id}`" v-model="draft.priority" required>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                </select>

                <button type="submit">Save</button>
                <button type="button" @click="isEditing = false">Cancel</button>
            </form>
        </template>
        <template v-else>
            <h2 style="display: inline;">{{ id }}. </h2>
            <h2 style="display: inline;">{{ title }}</h2>
            <p>{{ description }}</p>
            <p>{{ status }}</p>
            <p>{{ priority }}</p>
            <button type="button" @click="editHandler">Edit</button>
            <button type="button" @click="deleteHandler">Delete</button>
        </template>
    </article>
</template>

<script setup>
import { provide, reactive, ref } from 'vue';

const props = defineProps({
    id: {
        type: Number,
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        required: true,
    },
    priority: {
        type: String,
        required: true,
    }
});

const emit = defineEmits(['task-updated', 'task-deleted']);
const isEditing = ref(false);
const draft = reactive({
    title: '',
    description: '',
    status: '',
    priority: '',
});

const editHandler = () => {
    Object.assign(draft, {
        title: props.title,
        description: props.description,
        status: props.status,
        priority: props.priority
    });
    isEditing.value = true;
};

const saveChanges = () => {
    emit('task-updated', {
        id: props.id,
        title: draft.title,
        description: draft.description,
        status: draft.status,
        priority: draft.priority
    });
    isEditing.value = false;
};

const deleteHandler = () => {
    return emit('task-deleted', props.id);
}
</script>
