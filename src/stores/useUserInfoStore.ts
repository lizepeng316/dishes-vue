import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

const STORAGE_KEY = 'dishes:user'

type StoredUser = {
  token?: string
  username?: string
}

function readStoredUser(): StoredUser {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as StoredUser) : {}
  } catch {
    return {}
  }
}

function writeStoredUser(user: StoredUser) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

export const useUserInfoStore = defineStore('userInfo', () => {
  const stored = readStoredUser()

  const token = ref<string>(stored.token ?? '')
  const username = ref<string>(stored.username ?? '')

  const isAuthed = computed(() => Boolean(token.value))

  function setAuth(payload: { token: string; username?: string }) {
    token.value = payload.token
    username.value = payload.username ?? username.value
    writeStoredUser({ token: token.value, username: username.value })
  }

  function clearAuth() {
    token.value = ''
    username.value = ''
    writeStoredUser({})
  }

  return {
    token,
    username,
    isAuthed,
    setAuth,
    clearAuth
  }
})

