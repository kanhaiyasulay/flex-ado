import {ref, computed} from 'vue';

export function useFiltering(taskData) {
    const statusFiltering = ref('All');
    const priorityFiltering = ref('All');
    const searchQuery = ref('');

    const handleStatusChange = (newStatus) => {
        statusFiltering.value = newStatus;
    }

    const handlePriorityChange = (newPriority) => {
        priorityFiltering.value = newPriority;
    }

    const handleSearchBar = (text) => searchQuery.value = text;

    const filteredTasks = computed(() => {
        return taskData.value.filter(task => {

            const matchesStatus =
                statusFiltering.value === 'All' ||
                task.status === statusFiltering.value;

            const matchesPriority = 
                priorityFiltering.value === 'All' ||
                task.priority === priorityFiltering.value;

            const matchesSearch =
                task.title.toLowerCase().includes(
                    searchQuery.value.trim().toLowerCase()
                );    

            return matchesStatus && matchesPriority && matchesSearch;
        });
    });

    return {
        handleStatusChange,
        handlePriorityChange,
        handleSearchBar,
        statusFiltering,
        priorityFiltering,
        searchQuery,
        filteredTasks
    }
}
