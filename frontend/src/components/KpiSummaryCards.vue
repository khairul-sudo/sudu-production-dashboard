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
      <p class="kpi-label">Total Orders</p>
      <p class="kpi-value">{{ summary.totalOrders }}</p>
      <p class="kpi-meta">{{ summary.completed }} completed runs</p>
    </article>

    <article class="kpi-card">
      <p class="kpi-label">Pending Queue</p>
      <p class="kpi-value">{{ summary.pending }}</p>
      <p class="kpi-meta">Awaiting line allocation</p>
    </article>

    <article class="kpi-card">
      <p class="kpi-label">In Progress (WIP)</p>
      <p class="kpi-value">{{ summary.inProgress }}</p>
      <p class="kpi-meta">
        {{ (summary.activeUnits || 0).toLocaleString() }} active units scheduled
      </p>
    </article>

    <article class="kpi-card">
      <p class="kpi-label">AI Critical Priority</p>
      <p class="kpi-value" style="color: #b91c1c">{{ criticalCount }}</p>
      <p class="kpi-meta">Imminent due date or high batch load</p>
    </article>
  </section>
</template>
