<script setup>
import { ref } from 'vue';
import { DEMO_CREDENTIALS } from '../stores/authStore';

defineProps({
  loading: {
    type: Boolean,
    default: false,
  },
  error: {
    type: String,
    default: null,
  },
});

const emit = defineEmits(['login']);

const email = ref(DEMO_CREDENTIALS.email);
const password = ref(DEMO_CREDENTIALS.password);
const rememberMe = ref(true);
const showPassword = ref(false);

function handleSubmit() {
  emit('login', {
    email: email.value.trim(),
    password: password.value,
  });
}
</script>

<template>
  <section class="auth-split" aria-labelledby="login-heading">
    <aside class="auth-brand-panel" aria-label="SuDu ERP overview">
      <div class="auth-brand-content">
        <div class="brand-group" style="margin-bottom: 24px">
          <div class="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div>
            <div class="brand-title-row">
              <span class="brand-title" style="color: #ffffff">SuDu ERP</span>
              <span class="env-badge">Production Control</span>
            </div>
            <p class="brand-subtitle">
              Manufacturing Execution &amp; Order Scheduling
            </p>
          </div>
        </div>
        <span class="auth-eyebrow">Manufacturing Execution</span>
        <h2 class="auth-hero-title">
          Production Order &amp; Execution Console
        </h2>
        <p class="auth-hero-copy">
          Centralized scheduling, live WIP visibility, and automated priority
          dispatch for manufacturing operations.
        </p>

        <ul class="auth-highlights">
          <li>
            <span class="auth-check" aria-hidden="true">✓</span>
            <span>Automatic urgency &amp; batch-size priority scoring</span>
          </li>
          <li>
            <span class="auth-check" aria-hidden="true">✓</span>
            <span>Real-time WIP and queue KPIs across lines</span>
          </li>
          <li>
            <span class="auth-check" aria-hidden="true">✓</span>
            <span>JWT-secured operator session &amp; audit trail</span>
          </li>
        </ul>
      </div>

      <div class="auth-metrics-bar">
        <div>
          <span class="auth-metric-val">80%</span>
          <span class="auth-metric-lbl">Routine triage automated</span>
        </div>
        <div>
          <span class="auth-metric-val">0-100</span>
          <span class="auth-metric-lbl">Live dispatch scoring</span>
        </div>
        <div>
          <span class="auth-metric-val">Plant 01</span>
          <span class="auth-metric-lbl">Active facility</span>
        </div>
      </div>
    </aside>

    <div class="auth-form-panel">
      <h2 id="login-heading" class="auth-title">Sign in to SuDu ERP</h2>
      <p class="auth-subtitle">
        Enter your operator credentials to access the production console.
      </p>

      <div v-if="error" class="alert-banner alert-error" role="alert">
        <span>{{ error }}</span>
      </div>

      <form @submit.prevent="handleSubmit" novalidate>
        <div class="form-group">
          <label class="form-label" for="login-email">Work Email</label>
          <input
            id="login-email"
            v-model="email"
            type="email"
            class="form-input"
            autocomplete="username"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label" for="login-password">Password</label>
          <div class="password-input-wrap">
            <input
              id="login-password"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              class="form-input password-input"
              autocomplete="current-password"
              required
            />
            <button
              type="button"
              class="password-toggle-btn"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :aria-pressed="showPassword"
              @click="showPassword = !showPassword"
            >
              <svg v-if="!showPassword" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            </button>
          </div>
        </div>

        <div class="auth-options-row">
          <label class="checkbox-label">
            <input v-model="rememberMe" type="checkbox" />
            <span>Keep me signed in</span>
          </label>
          <span class="auth-workspace-tag">Plant 01</span>
        </div>

        <button
          type="submit"
          class="btn btn-primary btn-full"
          :disabled="loading"
        >
          {{ loading ? 'Signing in...' : 'Sign In' }}
        </button>

        <p class="auth-footnote">
          Demo workspace: <code>{{ DEMO_CREDENTIALS.email }}</code>
        </p>
      </form>
    </div>
  </section>
</template>
