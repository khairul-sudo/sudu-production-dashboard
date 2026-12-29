<script setup>
defineProps({
  summary: {
    type: Object,
    required: true,
  },
  criticalCount: {
    type: Number,
    default: 0,
  },
});
</script>

<template>
  <section aria-label="Production Key Performance Indicators" class="kpi-grid">
    <article class="kpi-card">
      <div class="kpi-top">
        <p class="kpi-label">Total Orders</p>
        <span class="kpi-badge kpi-badge-neutral">All</span>
      </div>
      <p class="kpi-value">{{ summary.totalOrders }}</p>
      <p class="kpi-meta">{{ summary.completed }} completed runs</p>
    </article>

    <article class="kpi-card">
      <div class="kpi-top">
        <p class="kpi-label">Pending Queue</p>
        <span class="kpi-badge kpi-badge-amber">Queued</span>
      </div>
      <p class="kpi-value">{{ summary.pending }}</p>
      <p class="kpi-meta">Awaiting line allocation</p>
    </article>

    <article class="kpi-card">
      <div class="kpi-top">
        <p class="kpi-label">In Progress (WIP)</p>
        <span class="kpi-badge kpi-badge-blue">Active</span>
      </div>
      <p class="kpi-value">{{ summary.inProgress }}</p>
      <p class="kpi-meta">
        {{ (summary.activeUnits || 0).toLocaleString() }} active units scheduled
      </p>
    </article>

    <article class="kpi-card kpi-card-critical">
      <div class="kpi-top">
        <p class="kpi-label">Critical Priority</p>
        <span class="kpi-badge kpi-badge-red">Urgent</span>
      </div>
      <p class="kpi-value kpi-value-critical">{{ criticalCount }}</p>
      <p class="kpi-meta">Imminent due date or high batch load</p>
    </article>
  </section>
</template>
