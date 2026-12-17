<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { loginRequest } from '../services/authService'
import { login } from '../stores/auth'

const router = useRouter()
const route = useRoute()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref(route.query.expired ? 'Votre session a expiré. Reconnectez-vous.' : null)
const fieldErrors = ref({})

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const validate = () => {
  const errors = {}
  const value = email.value.trim()
  if (!value) {
    errors.email = 'Veuillez saisir votre email.'
  } else if (!EMAIL_PATTERN.test(value)) {
    errors.email = 'Veuillez saisir un email valide, par exemple nom@exemple.com.'
  }
  if (!password.value) {
    errors.password = 'Veuillez saisir votre mot de passe.'
  }
  fieldErrors.value = errors
  return Object.keys(errors).length === 0
}

const redirectPath = () => {
  const redirect = route.query.redirect
  return typeof redirect === 'string' && redirect.startsWith('/') ? redirect : '/my-cv'
}

const errorMessage = (err) => {
  const status = err.response?.status
  if (status === 401) {
    return 'Email ou mot de passe incorrect.'
  }
  if (status === 400) {
    return 'Veuillez saisir un email valide et un mot de passe.'
  }
  return 'Impossible de contacter le serveur. Réessayez plus tard.'
}

const submit = async () => {
  error.value = null
  if (!validate()) {
    return
  }
  loading.value = true

  try {
    const normalizedEmail = email.value.trim().toLowerCase()
    const response = await loginRequest(normalizedEmail, password.value)
    login(response.data, normalizedEmail)
    router.push(redirectPath())
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="container page-center py-5">
    <div class="row justify-content-center">
      <div class="col-5">
        <div class="card">
          <div class="card-body p-5">
            <h1 class="h3 card-title text-center mb-2">Connexion</h1>
            <p class="text-muted text-center mb-4">Connectez-vous pour modifier votre CV.</p>

            <div v-if="error" class="alert alert-danger" role="alert">
              {{ error }}
            </div>

            <form novalidate @submit.prevent="submit">
              <div class="mb-3">
                <label for="email" class="form-label">Email</label>
                <input
                  id="email"
                  v-model="email"
                  type="email"
                  class="form-control"
                  :class="{ 'is-invalid': fieldErrors.email }"
                  placeholder="nom@exemple.com"
                  autocomplete="username"
                />
                <div class="invalid-feedback">{{ fieldErrors.email }}</div>
              </div>

              <div class="mb-4">
                <label for="password" class="form-label">Mot de passe</label>
                <input
                  id="password"
                  v-model="password"
                  type="password"
                  class="form-control"
                  :class="{ 'is-invalid': fieldErrors.password }"
                  autocomplete="current-password"
                />
                <div class="invalid-feedback">{{ fieldErrors.password }}</div>
              </div>

              <button type="submit" class="btn btn-primary w-100" :disabled="loading">
                {{ loading ? 'Connexion...' : 'Se connecter' }}
              </button>
            </form>

            <p class="text-muted small text-center mt-4 mb-0">
              Pas encore de compte ? Un membre connecté peut vous ajouter à l'annuaire.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
