import { createRouter, createWebHistory } from 'vue-router';

import TaskDetails from '../pages/TaskDetails.vue';
import NotFound from '../pages/NotFound.vue';
import Dashboard from '../pages/Dashboard.vue';

const routes = [
    {
        path: '/',
        name: 'dashboard',
        component: Dashboard
    },
    {
        path: '/tasks/:id',
        name: 'task-details',
        component: TaskDetails
    },
    {
        path: '/:pathMatch(.*)*',
        name: 'not-found',
        component: NotFound
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes
});

export default router;