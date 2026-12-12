<template>
    <input type="text" v-model="searchField" @input="handleSearch">
</template>

<script setup>
import { defineEmits, ref } from 'vue';

const searchField = ref('');

const emit = defineEmits(['search-task']);

const handleSearch = () => {
    emit('search-task', searchField.value);
}

</script>