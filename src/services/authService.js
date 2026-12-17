import api, { LOGIN_URL } from './api'

export const loginRequest = (email, password) => {
  return api.post(LOGIN_URL, { email, password })
}

export const changePasswordRequest = (passwords) => {
  return api.post('/auth/change-password', passwords)
}
