<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="w-full max-w-md p-6 bg-white rounded-lg shadow-md space-y-6">
      <h1 class="text-4xl font-extrabold text-center text-blue-600 tracking-tight">TailTrack</h1>

      <form @submit="onSubmit" class="space-y-4">
        <h2 class="text-xl font-semibold text-center text-gray-700">Create account</h2>

        <InputText name="firstName" placeholder="First name" />
        <InputText name="email" type="email" placeholder="Email" />
        <InputText name="password" type="password" placeholder="Password" />
        <InputText name="passwordConfirm" type="password" placeholder="Confirm password" />

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-md transition-colors"
        >Sign up</button>

        <div v-if="message">
          <div
            class="p-4 rounded-md text-sm font-medium"
            :class="successful
              ? 'bg-green-100 text-green-800 border border-green-300'
              : 'bg-red-100 text-red-800 border border-red-300'"
          >{{ message }}</div>
        </div>

        <p class="text-center text-sm text-gray-600">
          Already have an account?
          <RouterLink to="/login" class="text-blue-600 hover:text-blue-800 font-medium underline">
            Login
          </RouterLink>
        </p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { useForm } from 'vee-validate'
import * as yup from 'yup'
import InputText from './InputText.vue'

const router    = useRouter()
const authStore = useAuthStore()

const successful = ref(false)
const loading    = ref(false)
const message    = ref('')

const loggedIn = computed(() => authStore.loggedIn)
onMounted(() => { if (loggedIn.value) router.push('/dashboard') })

const { handleSubmit } = useForm({
  validationSchema: yup.object({
    firstName:       yup.string().required('First name is required'),
    email:           yup.string().required('Email is required').email('Invalid email'),
    password:        yup.string().required('Password is required').min(6, 'Minimum 6 characters'),
    passwordConfirm: yup.string().required('Please confirm your password')
                        .oneOf([yup.ref('password')], 'Passwords must match'),
  }),
})

const onSubmit = handleSubmit(async (values) => {
  message.value    = ''
  successful.value = false
  loading.value    = true
  try {
    const data = await authStore.register({
      firstName: values.firstName,
      email:     values.email,
      password:  values.password,
    })
    message.value    = data.message || 'Registered successfully!'
    successful.value = true
    // P2 fix: removed alert() — use the inline message instead
    router.push('/login')
  } catch (error) {
    message.value    = error?.response?.data?.message || error.message || 'Registration failed.'
    successful.value = false
  } finally {
    loading.value = false
  }
})
</script>
