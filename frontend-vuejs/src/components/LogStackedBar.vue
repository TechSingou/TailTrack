<template>
  <div v-if="chartData.datasets">
    <div class="card mb-8">
      <Chart type="bar" :data="chartData" :options="chartOptions" class="h-[30rem]" />
    </div>

    <div class="relative overflow-x-auto">
      <table class="w-full text-sm text-left text-gray-500 dark:text-gray-400">
        <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
          <tr>
            <th class="px-6 py-3">Log level</th>
            <th class="px-6 py-3">Auth</th>
            <th class="px-6 py-3">User</th>
            <th class="px-6 py-3">Payment</th>
            <th class="px-6 py-3">Shipping</th>
            <th class="px-6 py-3">Inventory</th>
            <th class="px-6 py-3">Search</th>
            <th class="px-6 py-3">Notification</th>
            <th class="px-6 py-3">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="level in ['INFO', 'WARNING', 'ERROR']" :key="level"
              class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 border-gray-200 hover:bg-gray-50">
            <th scope="row" class="px-6 py-4 font-bold whitespace-nowrap"
                :class="level === 'INFO' ? 'text-green-600' : level === 'WARNING' ? 'text-yellow-600' : 'text-red-600'">
              {{ level }}
            </th>
            <td v-for="svc in serviceList" :key="svc" class="px-6 py-4">
              {{ countFor(svc, levelKey(level)) }}
            </td>
            <td class="font-bold px-6 py-4 bg-gray-50 dark:bg-gray-700">
              {{ serviceList.reduce((s, svc) => s + countFor(svc, levelKey(level)), 0) }}
            </td>
          </tr>
        </tbody>
        <tfoot class="uppercase bg-gray-50 dark:bg-gray-700">
          <tr>
            <th class="text-xs text-gray-700 dark:text-gray-400 px-6 py-3">Total</th>
            <th v-for="svc in serviceList" :key="svc" class="font-bold px-6 py-3">
              {{ counts[svc] ? counts[svc].info + counts[svc].warn + counts[svc].error : 0 }}
            </th>
            <th class="px-6 py-3 bg-gray-200">{{ grandTotal }}</th>
          </tr>
        </tfoot>
      </table>
    </div>
  </div>
  <div v-else class="flex justify-center m-10">
    <div class="w-20 h-20 border-[5px] border-blue-500 border-b-transparent rounded-full inline-block box-border animate-spin" />
  </div>
</template>

<script setup>
// P2 fix: counts are now reactive refs — were plain let objects so template
// bindings never updated after the first watchEffect run
import { ref, computed, inject, watchEffect } from 'vue'
import Chart from 'primevue/chart'

const chartData = ref({})
const chartOptions = ref({})
const logs = inject('logs')
let alreadyLoaded = false

const serviceList = ['auth', 'user', 'payment', 'shipping', 'inventory', 'search', 'notification']

// Reactive counts object — keyed by service name
const counts = ref({})

function levelKey(label) {
  return label === 'WARNING' ? 'warn' : label.toLowerCase()
}

function countFor(service, level) {
  return counts.value[service]?.[level] ?? 0
}

const grandTotal = computed(() =>
  serviceList.reduce((total, svc) => {
    const c = counts.value[svc]
    return c ? total + c.info + c.warn + c.error : total
  }, 0)
)

watchEffect(() => {
  if (!logs.value.length) return

  const filterCount = (service, level) =>
    logs.value.filter(
      (log) =>
        log.service.toLowerCase() === service &&
        log.level.toUpperCase() === level.toUpperCase()
    ).length

  // Assign to reactive ref so the template updates
  const newCounts = {}
  for (const svc of serviceList) {
    newCounts[svc] = {
      info:  filterCount(svc, 'INFO'),
      warn:  filterCount(svc, 'WARN'),
      error: filterCount(svc, 'ERROR'),
    }
  }
  counts.value = newCounts

  const documentStyle = getComputedStyle(document.documentElement)

  chartData.value = {
    labels: serviceList.map((s) => s.charAt(0).toUpperCase() + s.slice(1)),
    datasets: [
      {
        type: 'bar',
        label: 'INFO',
        backgroundColor: documentStyle.getPropertyValue('--p-green-400'),
        data: serviceList.map((s) => counts.value[s].info),
      },
      {
        type: 'bar',
        label: 'WARNING',
        backgroundColor: documentStyle.getPropertyValue('--p-yellow-400'),
        data: serviceList.map((s) => counts.value[s].warn),
      },
      {
        type: 'bar',
        label: 'ERROR',
        backgroundColor: documentStyle.getPropertyValue('--p-red-400'),
        data: serviceList.map((s) => counts.value[s].error),
      },
    ],
  }

  const textColor          = documentStyle.getPropertyValue('--p-text-color')
  const textColorSecondary = documentStyle.getPropertyValue('--p-text-muted-color')
  const surfaceBorder      = documentStyle.getPropertyValue('--p-content-border-color')

  chartOptions.value = {
    maintainAspectRatio: false,
    aspectRatio: 0.8,
    animation: alreadyLoaded ? false : { duration: 500, easing: 'easeOutCubic' },
    plugins: {
      legend: { labels: { color: textColor } },
    },
    scales: {
      x: { stacked: true, ticks: { color: textColorSecondary }, grid: { color: surfaceBorder } },
      y: { stacked: true, ticks: { color: textColorSecondary }, grid: { color: surfaceBorder } },
    },
  }
  alreadyLoaded = true
})
</script>
