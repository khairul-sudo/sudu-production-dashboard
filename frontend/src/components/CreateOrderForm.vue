<script setup>
import { ref, computed } from 'vue';
import { estimateClientPriority } from '../utils/priorityPreview';

defineProps({
  submitting: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['create-order']);

function defaultTomorrowIso() {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return d.toISOString().slice(0, 10);
}

const productName = ref('');
const quantity = ref('');
const dueDate = ref(defaultTomorrowIso());
const errors = ref({});

const aiPreview = computed(() =>
  estimateClientPriority({
    quantity: quantity.value,
    dueDate: dueDate.value,
  })
);

function validateForm() {
  const nextErrors = {};

  if (!productName.value || productName.value.trim().length < 2) {
    nextErrors.productName =
      'Enter a product name (at least 2 characters).';
  }

  const parsedQty = Number(quantity.value);
  if (!quantity.value || !Number.isInteger(parsedQty) || parsedQty <= 0) {
    nextErrors.quantity =
      'Quantity must be a positive whole number.';
  }

  if (!dueDate.value || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate.value)) {
    nextErrors.dueDate = 'Select a valid due date.';
  }

  errors.value = nextErrors;
  return Object.keys(nextErrors).length === 0;
}

function onSubmit() {
  if (!validateForm()) return;

  emit('create-order', {
    productName: productName.value.trim(),
    quantity: Number(quantity.value),
    dueDate: dueDate.value,
  });

  productName.value = '';
  quantity.value = '';
  dueDate.value = defaultTomorrowIso();
  errors.value = {};
}
</script>

<template>
  <section class="panel" aria-labelledby="create-order-heading">
    <div class="panel-header">
      <div>
        <h2 id="create-order-heading" class="panel-title">
          New Production Order
        </h2>
        <p class="panel-subtitle">
          Schedule a manufacturing run with AI dispatch scoring
        </p>
      </div>
    </div>

    <div class="panel-body">
      <form @submit.prevent="onSubmit" novalidate aria-label="Create production order form">
        <div class="form-group">
          <label class="form-label" for="order-product-name">
            Product Name <span aria-hidden="true">*</span>
          </label>
          <input
            id="order-product-name"
            v-model="productName"
            type="text"
            class="form-input"
            placeholder="e.g., CNC Servo Actuator Housing"
            :aria-invalid="Boolean(errors.productName)"
            :aria-describedby="errors.productName ? 'err-product-name' : undefined"
            required
          />
          <p
            v-if="errors.productName"
            id="err-product-name"
            class="field-error"
            role="alert"
          >
            {{ errors.productName }}
          </p>
        </div>

        <div class="form-group">
          <label class="form-label" for="order-quantity">
            Quantity (Units) <span aria-hidden="true">*</span>
          </label>
          <input
            id="order-quantity"
            v-model="quantity"
            type="number"
            min="1"
            step="1"
            inputmode="numeric"
            class="form-input"
            placeholder="e.g., 500"
            :aria-invalid="Boolean(errors.quantity)"
            :aria-describedby="errors.quantity ? 'err-quantity' : undefined"
            required
          />
          <p
            v-if="errors.quantity"
            id="err-quantity"
            class="field-error"
            role="alert"
          >
            {{ errors.quantity }}
          </p>
        </div>

        <div class="form-group">
          <label class="form-label" for="order-due-date">
            Due Date <span aria-hidden="true">*</span>
          </label>
          <input
            id="order-due-date"
            v-model="dueDate"
            type="date"
            class="form-input"
            :aria-invalid="Boolean(errors.dueDate)"
            :aria-describedby="errors.dueDate ? 'err-due-date' : undefined"
            required
          />
          <p
            v-if="errors.dueDate"
            id="err-due-date"
            class="field-error"
            role="alert"
          >
            {{ errors.dueDate }}
          </p>
        </div>

        <div
          v-if="aiPreview"
          class="ai-preview-box"
          aria-live="polite"
          data-testid="ai-priority-preview"
        >
          <div class="ai-preview-header">
            <span>AI Priority Estimate</span>
            <span>{{ aiPreview.score }}/100 ({{ aiPreview.level }})</span>
          </div>
          <div class="ai-preview-bar-track" aria-hidden="true">
            <div
              class="ai-preview-bar-fill"
              :style="{ width: `${aiPreview.score}%` }"
            ></div>
          </div>
          <p class="ai-preview-reason">{{ aiPreview.reason }}</p>
        </div>

        <button
          type="submit"
          class="btn btn-primary"
          style="width: 100%"
          :disabled="submitting"
        >
          {{ submitting ? 'Scheduling Order...' : 'Create Production Order' }}
        </button>
      </form>
    </div>
  </section>
</template>
