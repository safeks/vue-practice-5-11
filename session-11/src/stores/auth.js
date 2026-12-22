import { computed } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage, StorageSerializers } from '@vueuse/core'
import { findUser } from '../api/auth'

export const useAuthStore = defineStore('auth', () => {
  const user = useLocalStorage('auth-user', null, {
    serializer: StorageSerializers.object,
  })

  const isAuthenticated = computed(() => user.value !== null)

  async function login(username, password) {
    let found = null
    try {
      found = await findUser(username, password)
    } catch {
      throw new Error('Сервер API недоступен. Запустите JSON Server (npm run api) или проверьте API_URL.')
    }
    if (!found) {
      throw new Error('Неверный логин или пароль')
    }
    user.value = {
      id: found.id,
      username: found.username,
      name: found.name,
    }
  }

  function logout() {
    user.value = null
  }

  return { user, isAuthenticated, login, logout }
})
