<template>
  <header class="bg-blue-500 shadow flex items-center justify-between mb-8">
    <div class="flex items-center space-x-3">
      <i class="pi pi-align-left text-white" style="font-size: 2rem"></i>
      <span class="text-white text-2xl font-extrabold tracking-wide">TailTrack</span>
    </div>

    <ul class="flex flex-wrap -mb-px mx-auto">
      <li class="me-2">
        <!-- P2 fix: was "Dashbaord" (typo) -->
        <RouterLink
          to="/dashboard"
          class="inline-block text-xl font-bold text-white p-4 rounded-t-lg"
          :class="isDashboardActive ? borderBottom : ''"
          aria-current="page"
        >Dashboard</RouterLink>
      </li>
      <li class="me-2">
        <RouterLink
          to="/activity"
          class="inline-block text-xl font-bold text-white p-4 border-white rounded-t-lg"
          :class="isActivityLogActive ? borderBottom : ''"
          aria-current="page"
        >Activity log</RouterLink>
      </li>
    </ul>

    <div class="flex items-center space-x-4 mr-4">
      <div class="w-10 h-10 rounded-full bg-white flex items-center justify-center text-blue-500 text-xl font-bold">
        {{ userInitials }}
      </div>
      <button
        @click="handleLogout"
        class="bg-white text-blue-500 px-4 py-2 rounded font-semibold hover:bg-blue-100 transition"
      >Logout</button>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const borderBottom = 'border-b-4'
const isDashboardActive  = ref(false)
const isActivityLogActive = ref(false)

const route    = useRoute()
const authStore = useAuthStore()
const router   = useRouter()

// P2 fix: was checking '/dashbord' (typo) — route is '/dashboard'
watch(
  () => route.fullPath,
  (newPath) => {
    isDashboardActive.value   = newPath === '/dashboard'
    isActivityLogActive.value = newPath === '/activity'
  },
  { immediate: true }
)

// Show user initials from store if available
const userInitials = computed(() => {
  const name = authStore.user?.firstName || ''
  return name.slice(0, 2).toUpperCase() || 'SD'
})

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>
