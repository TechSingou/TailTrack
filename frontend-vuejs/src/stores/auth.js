
import { defineStore } from 'pinia'
import AuthService from '../services/auth-service.js'

const user = JSON.parse(localStorage.getItem('user'))
const initialState = user
    ? { loggedIn: true, user }
    : { loggedIn: false, user: null }

export const useAuthStore = defineStore('auth', {
    state: () => ({
        loggedIn: initialState.loggedIn,
        user: initialState.user
    }),

    actions: {
        async login(userData) {
            try {
                const user = await AuthService.login(userData)
                this.loggedIn = true
                this.user = user
                console.log('Authenticated  user',user);
                return user
            } catch (error) {
                this.loggedIn = false
                this.user = null
                throw error
            }
        },

        logout() {
            AuthService.logout()
            this.loggedIn = false
            this.user = null
        },

        async register(userData) {
            try {
                const response = await AuthService.register(userData)
                this.loggedIn = false
                return response.data
            } catch (error) {
                this.loggedIn = false
                throw error
            }
        }
    }
})
