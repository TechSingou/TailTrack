<template>
  <div class="min-h-screen bg-gray-100 text-gray-800">
    <Header />
    <main>
      <div class="px-12 pt-6">
        <Dropdown
          v-model="selectedTime"
          :options="timestamps"
          optionLabel="name"
          optionValue="code"
          class="w-full md:w-64"
        />
      </div>
      <div class="flex flex-row p-12 flex-wrap justify-center">
        <LogChart class="basis-1/4" />
        <LogStackedBar class="basis-1/2 sm:basis-1/2" />
      </div>
    </main>
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, provide, watch } from 'vue'
import { io } from 'socket.io-client'
import Dropdown from 'primevue/dropdown'
import LogChart from './LogChart.vue'
import LogStackedBar from './LogStackedBar.vue'
import Header from './Header.vue'
import Footer from './Footer.vue'
import UserService from '@/services/user-service.js'
import { useAuthStore } from '@/stores/auth'
import { useLogStore } from '@/stores/logStore'

const authStore = useAuthStore()
const logStore = useLogStore()

// P1 fix: translated from French
const selectedTime = ref('all')
const timestamps = [
  { name: 'All logs',    code: 'all' },
  { name: 'Today',       code: 'today' },
  { name: 'This week',   code: 'thisweek' },
  { name: 'Last week',   code: 'lastweek' },
]

const logs = ref([])
provide('logs', logs)

let socket = null

onMounted(async () => {
  try {
    await UserService.getUserBoard()
  } catch (error) {
    if (error?.response?.status === 401) authStore.logout()
    return
  }

  // P1 fix: use VITE_SOCKET_URL env var — was hardcoded
  socket = io(import.meta.env.VITE_SOCKET_URL)

  socket.on('connect', () => {
    socket.emit('setFilter', { desiredTime: selectedTime.value })
  })

  // P1 fix: watch replaces watchEffect — no stale closure, emits only on actual change
  watch(selectedTime, (newVal) => {
    if (socket?.connected) {
      socket.emit('setFilter', { desiredTime: newVal })
    }
  })

  socket.on('filteredLogs', (data) => {
    // P1 fix: normalise level here then pass the raw array (not the ref) to the store
    logs.value = data.map((log) => ({ ...log, level: log.level.toUpperCase() }))
    logStore.setLogs(logs.value)
  })

  socket.on('error', (err) => {
    console.error('WebSocket error:', err)
  })
})

// Clean up socket on unmount to avoid memory leaks
onUnmounted(() => {
  socket?.disconnect()
})
</script>
