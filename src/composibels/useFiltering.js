import {ref, computed, watch} from 'vue';

export function useFiltering(taskData) {
    const statusFiltering = ref('All');
    const FILTER_STORAGE_KEY = 'flex-ado-filters';
    const priorityFiltering = ref('All');
    const searchQuery = ref('');

    const restoreFilters = () => {
        // 1. Read FILTER_STORAGE_KEY from localStorage.
        const savedFilters = localStorage.getItem(FILTER_STORAGE_KEY);

        // 2. If nothing exists, keep the default values.
        if(savedFilters === null) return null;

        // 3. Parse the saved JSON.
        let parsedFilters = null;
        try {
            parsedFilters = JSON.parse(savedFilters);

            // 4. Restore statusFiltering and priorityFiltering.
            statusFiltering.value = parsedFilters.status
            priorityFiltering.value = parsedFilters.priority;
        } catch (error) {
            console.error('Could not restore filters:', error);
        }

    };
    
    restoreFilters();

    watch(
        [statusFiltering, priorityFiltering],
        ([newStatus, newPriority]) => {
            localStorage.setItem(
                FILTER_STORAGE_KEY,
                JSON.stringify({
                    status: newStatus,
                    priority: newPriority
                })
            );
        }
    );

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
