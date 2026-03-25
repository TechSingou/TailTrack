// logStore.js
import { defineStore } from 'pinia'

export const useLogStore = defineStore('log', {
  state: () => ({
    logs: [],
  }),

  actions: {
    // P1 fix: accept raw array value — caller was passing a ref wrapper
    setLogs(newLogs) {
      this.logs = Array.isArray(newLogs) ? newLogs : [];
    },
  },

  getters: {
    getLogs(state) {
      return [...state.logs];
    },
  },
})
