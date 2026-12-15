import {ref, computed} from 'vue';

export function useFilter(taskData) {
    const filteringStatus = ref('All');
    const searchQuery = ref('');

    const handleStatusChange = (newStatus) => {
        filteringStatus.value = newStatus;
    }

    const handleSearchBar = (text) => searchQuery.value = text;

    const filteredTasks = computed(() => {
        return taskData.value.filter(task => {

            const matchesStatus =
                filteringStatus.value === 'All' ||
                task.status === filteringStatus.value;

            const matchesSearch =
                task.title.toLowerCase().includes(
                    searchQuery.value.trim().toLowerCase()
                );

            return matchesStatus && matchesSearch;
        });
    });

    return {
        handleStatusChange,
        handleSearchBar,
        filteringStatus,
        searchQuery,
        filteredTasks
    }
}
