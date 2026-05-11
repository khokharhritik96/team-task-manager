import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from '@/lib/api'

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      get isAuthenticated() {
        return !!this.token
      },

      login: async (email, password) => {
        const res = await api.post('/auth/login', { email, password })
        set({ user: res.user, token: res.token })
      },

      register: async (name, email, password) => {
        const res = await api.post('/auth/register', { name, email, password })
        set({ user: res.user, token: res.token })
      },

      fetchMe: async () => {
        const res = await api.get('/auth/me')
        set({ user: res.user })
      },

      logout: () => {
        set({ user: null, token: null })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
)
