<script setup>
defineProps({
  orders: {
    type: Array,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  updatingIds: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(['update-status']);

function statusBadgeClass(status) {
  if (status === 'In Progress') return 'badge badge-in-progress';
  if (status === 'Completed') return 'badge badge-completed';
  return 'badge badge-pending';
}

function priorityChipClass(level) {
  const normalized = String(level || 'normal').toLowerCase();
  return `priority-chip priority-${normalized}`;
}

/**
 * Determines the primary next workflow transition for single-click status updates:
 * Pending -> In Progress -> Completed -> Pending
 */
function getNextWorkflowStatus(currentStatus) {
  if (currentStatus === 'Pending') return 'In Progress';
  if (currentStatus === 'In Progress') return 'Completed';
  return 'Pending';
}

function getActionLabel(currentStatus) {
  if (currentStatus === 'Pending') return 'Start Production';
  if (currentStatus === 'In Progress') return 'Mark Completed';
  return 'Reopen Order';
}
</script>

<template>
  <div class="table-wrapper">
    <div v-if="loading && orders.length === 0" class="empty-state" role="status">
      Loading production schedule...
    </div>

    <div v-else-if="orders.length === 0" class="empty-state">
      <p style="font-weight: 600; margin-bottom: 4px">
        No production orders match your current filter.
      </p>
      <p style="font-size: 0.85rem; margin: 0">
        Create a new production order on the left or reset filters above.
      </p>
    </div>

    <table
      v-else
      class="orders-table"
      aria-label="Production Orders Schedule"
    >
      <thead>
        <tr>
          <th scope="col">Order ID</th>
          <th scope="col">Product Name</th>
          <th scope="col">Quantity</th>
          <th scope="col">AI Priority</th>
          <th scope="col">Status</th>
          <th scope="col">Due Date</th>
          <th scope="col">Update Status</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="order in orders"
          :key="order.id"
          :data-testid="`order-row-${order.id}`"
        >
          <td data-label="Order ID">
            <span class="order-code">{{
              order.orderCode || `PO-${1000 + order.id}`
            }}</span>
          </td>

          <td data-label="Product Name">
            <span class="product-name">{{ order.productName }}</span>
          </td>

          <td data-label="Quantity" class="qty-cell">
            {{ Number(order.quantity).toLocaleString() }}
          </td>

          <td data-label="AI Priority">
            <div>
              <span :class="priorityChipClass(order.priorityLevel)">
                {{ order.priorityScore ?? '—' }}/100 •
                {{ order.priorityLevel || 'Normal' }}
              </span>
              <span v-if="order.priorityReason" class="priority-reason">
                {{ order.priorityReason }}
              </span>
            </div>
          </td>

          <td data-label="Status">
            <span :class="statusBadgeClass(order.status)">
              {{ order.status }}
            </span>
          </td>

          <td data-label="Due Date">
            <span>{{ order.dueDate }}</span>
          </td>

          <td data-label="Update Status">
            <div class="action-group">
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                :disabled="Boolean(updatingIds[order.id])"
                :aria-label="`Advance status for ${
                  order.orderCode || order.productName
                } from ${order.status} to ${getNextWorkflowStatus(order.status)}`"
                :data-testid="`toggle-status-btn-${order.id}`"
                @click="
                  emit(
                    'update-status',
                    order.id,
                    getNextWorkflowStatus(order.status)
                  )
                "
              >
                {{
                  updatingIds[order.id]
                    ? 'Updating...'
                    : getActionLabel(order.status)
                }}
              </button>

              <select
                class="form-select status-select-compact"
                :value="order.status"
                :disabled="Boolean(updatingIds[order.id])"
                :aria-label="`Select exact status for ${
                  order.orderCode || order.productName
                }`"
                @change="emit('update-status', order.id, $event.target.value)"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
