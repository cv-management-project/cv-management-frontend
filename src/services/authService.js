import api from './api'

export const loginRequest = (email, password) => {
  return api.post('/auth/login', { email, password })
}
