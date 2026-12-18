import axios from 'axios'
import router from '../router'
import { authState, logout } from '../stores/auth'

const LOGIN_URL = '/auth/login'
const LOGOUT_URL = '/auth/logout'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

const needsToken = (config) => config.method !== 'get' && config.url !== LOGIN_URL

api.interceptors.request.use((config) => {
  if (authState.token && needsToken(config)) {
    config.headers.Authorization = `Bearer ${authState.token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      error.config?.headers?.Authorization &&
      error.config.url !== LOGOUT_URL
    ) {
      logout()
      router.push({
        name: 'login',
        query: { redirect: router.currentRoute.value.fullPath, expired: '1' },
      })
    }
    return Promise.reject(error)
  },
)

export { LOGIN_URL, LOGOUT_URL }
export default api
