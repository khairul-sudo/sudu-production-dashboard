import { defineStore } from 'pinia';
import { authApi, getStoredToken, setStoredToken } from '../services/api';

const USER_STORAGE_KEY = 'sudu_erp_user';

export const DEMO_CREDENTIALS = {
  email: 'manager@sudu.ai',
  password: 'SuduErp2026!',
};

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: getStoredToken() || null,
    user: JSON.parse(localStorage.getItem(USER_STORAGE_KEY) || 'null'),
    loading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token),
  },

  actions: {
    async login(email, password) {
      this.loading = true;
      this.error = null;
      try {
        const result = await authApi.login({ email, password });
        this.token = result.token;
        this.user = result.user;
        setStoredToken(result.token);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(result.user));
        return result.user;
      } catch (err) {
        this.error = err.message || 'Unable to sign in.';
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async loginWithDemoAccount() {
      return this.login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);
    },

    logout() {
      this.token = null;
      this.user = null;
      this.error = null;
      setStoredToken(null);
      localStorage.removeItem(USER_STORAGE_KEY);
    },
  },
});
