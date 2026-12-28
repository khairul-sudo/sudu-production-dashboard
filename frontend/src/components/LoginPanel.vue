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

const emit = defineEmits(['login', 'demo-login']);

const email = ref(DEMO_CREDENTIALS.email);
const password = ref(DEMO_CREDENTIALS.password);

function handleSubmit() {
  emit('login', {
    email: email.value.trim(),
    password: password.value,
  });
}
</script>

<template>
  <section class="auth-wrapper panel" aria-labelledby="login-heading">
    <div class="panel-header">
      <div>
        <h2 id="login-heading" class="panel-title">Operator Authentication</h2>
        <p class="panel-subtitle">
          JWT-protected ERP session for manufacturing managers
        </p>
      </div>
    </div>

    <div class="panel-body">
      <div class="demo-hint">
        <strong>Evaluator Quick Access:</strong> Demo manager credentials are
        pre-filled below (<code>{{ DEMO_CREDENTIALS.email }}</code>).
      </div>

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
          <input
            id="login-password"
            v-model="password"
            type="password"
            class="form-input"
            autocomplete="current-password"
            required
          />
        </div>

        <div style="display: flex; flex-direction: column; gap: 10px">
          <button
            type="submit"
            class="btn btn-primary"
            :disabled="loading"
          >
            {{ loading ? 'Authenticating...' : 'Sign In with JWT' }}
          </button>

          <button
            type="button"
            class="btn btn-secondary"
            :disabled="loading"
            @click="$emit('demo-login')"
          >
            1-Click Demo Manager Login
          </button>
        </div>
      </form>
    </div>
  </section>
</template>
