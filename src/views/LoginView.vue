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
const error = ref(null)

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
  loading.value = true
  error.value = null

  try {
    const response = await loginRequest(email.value.trim(), password.value)
    login(response.data, email.value.trim())
    router.push(route.query.redirect || '/persons')
  } catch (err) {
    error.value = errorMessage(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-md-6 col-lg-4">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <h1 class="h3 mb-4 text-center">Connexion</h1>

            <div v-if="error" class="alert alert-danger" role="alert">
              {{ error }}
            </div>

            <form @submit.prevent="submit">
              <div class="mb-3">
                <label for="email" class="form-label">Email</label>
                <input
                  id="email"
                  v-model="email"
                  type="email"
                  class="form-control"
                  autocomplete="username"
                  required
                />
              </div>

              <div class="mb-4">
                <label for="password" class="form-label">Mot de passe</label>
                <input
                  id="password"
                  v-model="password"
                  type="password"
                  class="form-control"
                  autocomplete="current-password"
                  required
                />
              </div>

              <button type="submit" class="btn btn-primary w-100" :disabled="loading">
                {{ loading ? 'Connexion...' : 'Se connecter' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
