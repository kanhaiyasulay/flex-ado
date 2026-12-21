<template>
    <RouterView />
</template>
<script>
const demoSecret = import.meta.env.VITE_DEMO_SECRET;

const apiUrl = import.meta.env.VITE_API_BASE_URL;

console.log('Demo Secret:', demoSecret);
console.log('API URL:', apiUrl);
</script>