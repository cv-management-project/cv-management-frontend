import { computed, reactive } from 'vue'

const STORAGE_KEY = 'cv-management-auth'

const emptySession = () => ({
  token: null,
  personId: null,
  email: null,
  expiresAt: null,
  mustChangePassword: false,
})

const loadSession = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved && saved.token && saved.expiresAt > Date.now()) {
      return saved
    }
  } catch {
    return emptySession()
  }
  return emptySession()
}

const saveSession = (session) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } catch {
    return
  }
}

const removeSession = () => {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    return
  }
}

export const authState = reactive(loadSession())

export const isAuthenticated = computed(
  () => authState.token !== null && authState.expiresAt > Date.now(),
)

export const hasValidSession = () => {
  if (authState.token && authState.expiresAt > Date.now()) {
    return true
  }
  if (authState.token) {
    logout()
  }
  return false
}

export const login = (loginResponse, email) => {
  Object.assign(authState, {
    token: loginResponse.token,
    personId: loginResponse.personId,
    email,
    expiresAt: Date.now() + loginResponse.expiresIn * 1000,
    mustChangePassword: loginResponse.mustChangePassword === true,
  })
  saveSession({ ...authState })
}

export const logout = () => {
  Object.assign(authState, emptySession())
  removeSession()
}

export const updateSessionEmail = (email) => {
  authState.email = email
  saveSession({ ...authState })
}
