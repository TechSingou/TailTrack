<template>
    <div class="min-h-screen flex items-center justify-center bg-gray-100">
        <div class="w-full max-w-md p-6 bg-white rounded-lg shadow-md space-y-6">
            <!-- App Name / Brand Title -->
            <h1 class="text-4xl font-extrabold text-center text-blue-600 tracking-tight">
                TailTrack
            </h1>

            <!--  Login Form -->
            <form @submit="onSubmit" class="space-y-4">
                <h2 class="text-xl font-semibold text-center text-gray-700">Login</h2>

                <InputText name="email" type="email" placeholder="Email" />
                <InputText name="password" type="password" placeholder="Password" />

                <button type="submit"
                    class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition-colors">
                    Login
                </button>

                <div v-if="message" class="mb-2">
                    <div class="p-4 bg-red-100 text-red-800 border border-red-300 rounded-md text-sm font-medium"
                        role="alert">
                        {{ message }}
                    </div>
                </div>

                <p class="text-center text-sm text-gray-600">
                    Don’t have an account?
                    <RouterLink to="/signup" class="text-blue-600 hover:text-blue-800 font-medium underline">
                        Sign up
                    </RouterLink>
                </p>
            </form>
        </div>
    </div>
</template>


<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ref, computed, onMounted } from 'vue'
import { useForm } from 'vee-validate';
import * as yup from 'yup';
import InputText from './InputText.vue';

// Reactive form state
const message = ref('')
const router = useRouter()
const authStore = useAuthStore()

const { handleSubmit } = useForm({
    validationSchema: yup.object({
        email: yup.string().required('Email is required').email('Invalid email'),
        password: yup.string().required('Password is required'),
    }),
});

// Redirect if already logged in
const loggedIn = computed(() => authStore.loggedIn)
onMounted(() => {
    if (loggedIn.value) {
        router.push('/dashboard')
    }
})


const onSubmit = handleSubmit(async values => {
    message.value = ''
    const user = {
        email: values.email,
        password: values.password
    }

    try {
        await authStore.login(user)
        router.push('/dashboard')
    } catch (error) {
        message.value =
            error?.response?.data?.message || error.message || 'Login failed.'
        console.log((message.value));
    }
    // replace this with your login logic
   // alert('Logging in with: ' + JSON.stringify(values, null, 2));
});
</script>
