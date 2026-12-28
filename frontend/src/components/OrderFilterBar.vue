<script setup>
defineProps({
  filters: {
    type: Object,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update-filter', 'refresh']);
</script>

<template>
  <div class="filter-bar" role="region" aria-label="Order list filters">
    <div class="filter-controls">
      <label for="filter-search" class="sr-only">
        Search by order ID or product name
      </label>
      <input
        id="filter-search"
        type="search"
        class="form-input search-input"
        placeholder="Search Order ID or Product..."
        :value="filters.search"
        @input="emit('update-filter', 'search', $event.target.value)"
      />

      <label for="filter-status" class="sr-only">Filter by status</label>
      <select
        id="filter-status"
        class="form-select"
        style="width: auto"
        :value="filters.status"
        @change="emit('update-filter', 'status', $event.target.value)"
      >
        <option value="">All Statuses</option>
        <option value="Pending">Pending</option>
        <option value="In Progress">In Progress</option>
        <option value="Completed">Completed</option>
      </select>

      <label for="filter-sort" class="sr-only">Sort orders by</label>
      <select
        id="filter-sort"
        class="form-select"
        style="width: auto"
        :value="filters.sortBy"
        @change="emit('update-filter', 'sortBy', $event.target.value)"
      >
        <option value="priority">Sort: AI Priority (High → Low)</option>
        <option value="dueDate">Sort: Due Date</option>
        <option value="quantity">Sort: Quantity</option>
        <option value="createdAt">Sort: Newest Created</option>
      </select>
    </div>

    <button
      type="button"
      class="btn btn-secondary btn-sm"
      :disabled="loading"
      aria-label="Refresh production orders"
      @click="emit('refresh')"
    >
      {{ loading ? 'Syncing...' : 'Refresh' }}
    </button>
  </div>
</template>
