import { defineStore } from 'pinia';
import { ordersApi } from '../services/api';

export const useOrderStore = defineStore('orders', {
  state: () => ({
    orders: [],
    summary: {
      totalOrders: 0,
      pending: 0,
      inProgress: 0,
      completed: 0,
      activeUnits: 0,
    },
    filters: {
      status: '',
      search: '',
      sortBy: 'priority',
      order: 'desc',
    },
    loading: false,
    submitting: false,
    updatingIds: {},
    error: null,
    announcement: '',
  }),

  getters: {
    criticalCount: (state) =>
      state.orders.filter(
        (o) => o.status !== 'Completed' && o.priorityLevel === 'Critical'
      ).length,
  },

  actions: {
    async fetchOrders() {
      this.loading = true;
      this.error = null;
      try {
        const response = await ordersApi.list(this.filters);
        this.orders = response.data || [];
        if (response.meta?.summary) {
          this.summary = response.meta.summary;
        }
      } catch (err) {
        this.error = err.message || 'Failed to load production orders.';
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async createOrder(payload) {
      this.submitting = true;
      this.error = null;
      try {
        const response = await ordersApi.create(payload);
        this.announcement = `Created production order ${response.data.orderCode} for ${response.data.productName}.`;
        await this.fetchOrders();
        return response.data;
      } catch (err) {
        this.error = err.message || 'Failed to create production order.';
        throw err;
      } finally {
        this.submitting = false;
      }
    },

    async updateOrderStatus(orderId, nextStatus) {
      this.updatingIds = { ...this.updatingIds, [orderId]: true };
      this.error = null;
      try {
        const response = await ordersApi.updateStatus(orderId, nextStatus);
        this.announcement = `Order ${response.data.orderCode} updated to ${response.data.status}.`;
        await this.fetchOrders();
        return response.data;
      } catch (err) {
        this.error = err.message || 'Failed to update order status.';
        throw err;
      } finally {
        const copy = { ...this.updatingIds };
        delete copy[orderId];
        this.updatingIds = copy;
      }
    },

    setFilter(key, value) {
      this.filters[key] = value;
      return this.fetchOrders();
    },
  },
});
