<template>
  <div class="card m-4">
    <div v-if="chartData.datasets">
      <Chart type="pie" :data="chartData" :options="chartOptions" class="w-full md:w-[24rem]" />
    </div>
    <div v-else class="flex justify-center m-10">
      <div class="w-20 h-20 border-[5px] border-blue-500 border-b-transparent rounded-full inline-block box-border animate-spin" />
    </div>
  </div>
</template>

<script setup>
import { ref, watchEffect, inject } from 'vue'
import Chart from 'primevue/chart'

const chartData = ref({})
const chartOptions = ref({})
const logs = inject('logs')
let alreadyLoaded = false

watchEffect(() => {
  if (!logs.value.length) return

  const infoCount    = logs.value.filter((l) => l.level.toUpperCase() === 'INFO').length
  const warningCount = logs.value.filter((l) => l.level.toUpperCase() === 'WARN').length
  const errorCount   = logs.value.filter((l) => l.level.toUpperCase() === 'ERROR').length
  const totalCount   = infoCount + warningCount + errorCount || 1

  const documentStyle = getComputedStyle(document.body)

  chartData.value = {
    // P2 fix: % sign was outside the template literal — now inside
    labels: [
      `INFO: ${infoCount} (${((infoCount / totalCount) * 100).toFixed(0)}%)`,
      `WARNING: ${warningCount} (${((warningCount / totalCount) * 100).toFixed(0)}%)`,
      `ERROR: ${errorCount} (${((errorCount / totalCount) * 100).toFixed(0)}%)`,
    ],
    datasets: [
      {
        data: [infoCount, warningCount, errorCount],
        backgroundColor: [
          documentStyle.getPropertyValue('--p-green-400'),
          documentStyle.getPropertyValue('--p-yellow-400'),
          documentStyle.getPropertyValue('--p-red-400'),
        ],
        hoverBackgroundColor: [
          documentStyle.getPropertyValue('--p-green-300'),
          documentStyle.getPropertyValue('--p-yellow-300'),
          documentStyle.getPropertyValue('--p-red-300'),
        ],
      },
    ],
  }

  chartOptions.value = {
    animation: alreadyLoaded ? false : { duration: 500, easing: 'easeOutCubic' },
    plugins: {
      legend: {
        labels: {
          usePointStyle: true,
          color: documentStyle.getPropertyValue('--p-text-color'),
        },
      },
    },
  }
  alreadyLoaded = true
})
</script>

<style scoped>
@keyframes rotation {
  0%   { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>
