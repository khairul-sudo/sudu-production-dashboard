<script setup>
defineProps({
  user: {
    type: Object,
    default: null,
  },
  isAuthenticated: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['logout']);
</script>

<template>
  <header class="app-header" role="banner">
    <div class="container header-inner">
      <div class="brand-group">
        <div class="brand-mark" aria-hidden="true">SD</div>
        <div>
          <h1 class="brand-title">SuDu AI • Manufacturing Execution &amp; ERP</h1>
          <p class="brand-subtitle">
            Intelligent Production Order Scheduling &amp; Dispatch Console
          </p>
        </div>
      </div>

      <div v-if="isAuthenticated" class="user-controls">
        <div class="user-pill" aria-label="Authenticated operator">
          <span class="status-dot" aria-hidden="true"></span>
          <span>{{ user?.name || user?.email || 'Production Manager' }}</span>
        </div>
        <button
          type="button"
          class="btn btn-ghost-light"
          aria-label="Sign out of dashboard"
          @click="$emit('logout')"
        >
          Sign Out
        </button>
      </div>
    </div>
  </header>
</template>
