<template>
  <Header />
  <div class="p-6 max-w-7xl mx-auto">
    <div class="border border-gray-400 p-6 rounded-2xl">
      <!-- Table header -->
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-2xl font-semibold">Activity log</h2>
        <div class="flex items-center gap-3">
          <input
            v-model="search"
            type="text"
            placeholder="Search activity..."
            class="px-4 py-2 border border-gray-400 rounded-lg w-64"
          />
          <button class="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 text-sm font-medium">
            Filter
          </button>
        </div>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto shadow-md">
        <table class="min-w-full text-left text-sm">
          <thead class="border-b border-gray-400 font-medium bg-gray-100">
            <tr>
              <th class="px-4 py-3">Number</th>
              <th class="px-4 py-3">Date and time</th>
              <th class="px-4 py-3">Service</th>
              <th class="px-4 py-3">Level</th>
              <th class="px-4 py-3">Message</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(log, index) in filteredLogs"
              :key="index"
              class="text-gray-500 hover:bg-gray-50 transition"
              :class="
                log.level === 'WARN'
                  ? 'bg-yellow-100'
                  : log.level === 'INFO'
                  ? 'bg-green-100'
                  : 'bg-red-100'
              "
            >
              <td class="px-4 py-3">{{ Number(log.id) + 1 }}</td>
              <td class="px-4 py-3 whitespace-nowrap">{{ log.timestamp }}</td>
              <td class="px-4 py-3">{{ log.service }}</td>
              <td class="px-4 py-3 font-semibold">{{ log.level }}</td>
              <td class="px-4 py-3">{{ log.message }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex items-center justify-between mt-4 text-sm text-gray-600">
        <span>Rows per page</span>
        <select v-model="rowsPerPage" class="border px-2 py-1 rounded">
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="30">30</option>
          <option :value="50">50</option>
        </select>
        <!-- P2 fix: paginationText now shows correct ascending range e.g. "1 - 10 of 42" -->
        <span>{{ paginationText }}</span>
        <div class="flex gap-2">
          <button
            @click="prevPage"
            :disabled="page === 1"
            class="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-40"
          >&lt;</button>
          <button
            @click="nextPage"
            :disabled="page >= totalPages"
            class="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-40"
          >&gt;</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import Header from './Header.vue'
import { useLogStore } from '@/stores/logStore'

const search = ref('')
const page = ref(1)
const rowsPerPage = ref(10)
const logStore = useLogStore()
const logs = ref([])

// Seed from store on mount
onMounted(() => {
  logs.value = logStore.getLogs
})

// P1 fix: watch store directly — old watchEffect had an early-return guard that
// prevented updates when the table was first opened (logs were empty at that point)
watch(
  () => logStore.logs,
  (newLogs) => {
    logs.value = [...newLogs]
    page.value = 1 // reset to first page when new data arrives
  },
  { deep: true }
)

// Reset page when search changes
watch(search, () => { page.value = 1 })

const searchedLogs = computed(() =>
  logs.value.filter(
    (log) =>
      log.service?.toLowerCase().includes(search.value.toLowerCase()) ||
      log.level?.toLowerCase().includes(search.value.toLowerCase()) ||
      log.message?.toLowerCase().includes(search.value.toLowerCase())
  ).sort((a, b) => Number(b.id) - Number(a.id))
)

const totalPages = computed(() =>
  Math.max(1, Math.ceil(searchedLogs.value.length / rowsPerPage.value))
)

const filteredLogs = computed(() => {
  const start = (page.value - 1) * rowsPerPage.value
  return searchedLogs.value.slice(start, start + rowsPerPage.value)
})

// P2 fix: standard ascending range "1 - 10 of 42"
const paginationText = computed(() => {
  const total = searchedLogs.value.length
  if (total === 0) return '0 of 0'
  const start = (page.value - 1) * rowsPerPage.value + 1
  const end = Math.min(start + rowsPerPage.value - 1, total)
  return `${start} - ${end} of ${total}`
})

function nextPage() {
  if (page.value < totalPages.value) page.value++
}

function prevPage() {
  if (page.value > 1) page.value--
}
</script>

<style scoped>
input:focus {
  outline: none;
  border-color: #60a5fa;
  box-shadow: 0 0 0 1px #60a5fa;
}
</style>
