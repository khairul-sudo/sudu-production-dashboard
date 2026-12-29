<script setup>
import { onMounted, watch } from 'vue';
import { useAuthStore } from './stores/authStore';
import { useOrderStore } from './stores/orderStore';
import AppHeader from './components/AppHeader.vue';
import LoginPanel from './components/LoginPanel.vue';
import KpiSummaryCards from './components/KpiSummaryCards.vue';
import CreateOrderForm from './components/CreateOrderForm.vue';
import OrderFilterBar from './components/OrderFilterBar.vue';
import OrderTable from './components/OrderTable.vue';
import LiveFactoryBackground from './components/LiveFactoryBackground.vue';

const authStore = useAuthStore();
const orderStore = useOrderStore();

async function loadDashboard() {
  if (!authStore.isAuthenticated) return;
  try {
    await orderStore.fetchOrders();
  } catch (err) {
    if (err.status === 401) {
      authStore.logout();
    }
  }
}

onMounted(() => {
  if (authStore.isAuthenticated) {
    loadDashboard();
  }
});

watch(
  () => authStore.isAuthenticated,
  (loggedIn) => {
    if (loggedIn) {
      loadDashboard();
    }
  }
);

async function handleLogin({ email, password }) {
  try {
    await authStore.login(email, password);
  } catch (_err) {
    // Handled in authStore.error
  }
}

async function handleCreateOrder(payload) {
  try {
    await orderStore.createOrder(payload);
  } catch (err) {
    if (err.status === 401) authStore.logout();
  }
}

async function handleUpdateStatus(orderId, nextStatus) {
  try {
    await orderStore.updateOrderStatus(orderId, nextStatus);
  } catch (err) {
    if (err.status === 401) authStore.logout();
  }
}

function handleFilterChange(key, value) {
  orderStore.setFilter(key, value).catch(() => {});
}
</script>

<template>
  <div
    class="app-backdrop"
    :class="{ 'app-backdrop-canvas': authStore.isAuthenticated }"
    aria-hidden="true"
  >
    <LiveFactoryBackground :mode="authStore.isAuthenticated ? 'canvas' : 'video'" />
  </div>
  <a href="#main-content" class="skip-link">Skip to main content</a>

  <AppHeader
    :user="authStore.user"
    :is-authenticated="authStore.isAuthenticated"
    @logout="authStore.logout()"
  />

  <!-- Screen-reader polite announcer for non-disruptive status feedback -->
  <div class="sr-only" role="status" aria-live="polite" aria-atomic="true">
    {{ orderStore.announcement }}
  </div>

  <main id="main-content" class="main-content container" tabindex="-1">
    <LoginPanel
      v-if="!authStore.isAuthenticated"
      :loading="authStore.loading"
      :error="authStore.error"
      @login="handleLogin"
    />

    <template v-else>
      <div
        v-if="orderStore.error"
        class="alert-banner alert-error"
        role="alert"
      >
        <span>{{ orderStore.error }}</span>
        <button
          type="button"
          class="btn btn-secondary btn-sm"
          @click="orderStore.error = null"
        >
          Dismiss
        </button>
      </div>

      <KpiSummaryCards
        :summary="orderStore.summary"
        :critical-count="orderStore.criticalCount"
      />

      <div class="dashboard-grid">
        <CreateOrderForm
          :submitting="orderStore.submitting"
          @create-order="handleCreateOrder"
        />

        <section class="panel" aria-labelledby="schedule-heading">
          <div class="panel-header">
            <div>
              <h2 id="schedule-heading" class="panel-title">
                Active Production Orders
              </h2>
              <p class="panel-subtitle">
                Prioritized shop-floor queue ranked by AI urgency &amp; batch volume
              </p>
            </div>
          </div>

          <OrderFilterBar
            :filters="orderStore.filters"
            :loading="orderStore.loading"
            @update-filter="handleFilterChange"
            @refresh="loadDashboard"
          />

          <OrderTable
            :orders="orderStore.orders"
            :loading="orderStore.loading"
            :updating-ids="orderStore.updatingIds"
            @update-status="handleUpdateStatus"
          />
        </section>
      </div>
    </template>
  </main>
</template>
