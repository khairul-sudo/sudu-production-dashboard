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
  <header v-if="isAuthenticated" class="app-header" role="banner">
    <div class="container header-inner">
      <div class="brand-group">
        <div class="brand-mark" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>
        <div>
          <div class="brand-title-row">
            <h1 class="brand-title">SuDu ERP</h1>
            <span class="env-badge">Production Control</span>
          </div>
          <p class="brand-subtitle">
            Manufacturing Execution &amp; Order Scheduling
          </p>
        </div>
      </div>

      <div v-if="isAuthenticated" class="user-controls">
        <div class="user-pill" aria-label="Authenticated operator">
          <span class="status-dot" aria-hidden="true"></span>
          <span class="user-name">{{ user?.name || user?.email || 'Plant Manager' }}</span>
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
