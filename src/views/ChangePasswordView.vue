<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import PasswordInput from '../components/PasswordInput.vue'
import { changePasswordRequest, logoutRequest } from '../services/authService'
import { authState, login, logout } from '../stores/auth'

const router = useRouter()

const form = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const fieldErrors = ref({})
const error = ref(null)
const loading = ref(false)

const PASSWORD_MAX_BYTES = 72

const validate = () => {
  const errors = {}
  if (!form.currentPassword) {
    errors.currentPassword = 'Veuillez saisir le mot de passe provisoire.'
  }
  if (form.newPassword.length < 8) {
    errors.newPassword = 'Le nouveau mot de passe doit contenir au moins 8 caractères.'
  } else if (new TextEncoder().encode(form.newPassword).length > PASSWORD_MAX_BYTES) {
    errors.newPassword =
      'Le mot de passe est trop long (72 octets maximum, un caractère accentué compte pour 2).'
  } else if (form.newPassword === form.currentPassword) {
    errors.newPassword = 'Le nouveau mot de passe doit être différent du mot de passe provisoire.'
  }
  if (!form.confirmPassword) {
    errors.confirmPassword = 'Veuillez confirmer le nouveau mot de passe.'
  } else if (form.confirmPassword !== form.newPassword) {
    errors.confirmPassword = 'Les deux mots de passe ne correspondent pas.'
  }
  fieldErrors.value = errors
  return Object.keys(errors).length === 0
}

const handleError = (err) => {
  const status = err.response?.status
  const data = err.response?.data
  if (status === 400 && data?.errors) {
    fieldErrors.value = data.errors
    return
  }
  if (status === 403) {
    logout()
    error.value =
      'Ce mot de passe a déjà été modifié. Reconnectez-vous avec votre nouveau mot de passe.'
    return
  }
  error.value = 'Impossible de modifier le mot de passe. Réessayez plus tard.'
}

const submit = async () => {
  error.value = null
  if (!validate()) {
    return
  }
  loading.value = true

  try {
    const response = await changePasswordRequest({ ...form })
    login(response.data, authState.email)
    router.push({ name: 'my-cv' })
  } catch (err) {
    handleError(err)
  } finally {
    loading.value = false
  }
}

const signOut = async () => {
  await logoutRequest()
  logout()
  router.push('/')
}
</script>

<template>
  <div class="container page-center py-4">
    <div class="row justify-content-center">
      <div class="col-5">
        <div class="card">
          <div class="card-body px-5 py-4">
            <h1 class="h3 card-title text-center mb-2">Sécurisez votre compte</h1>
            <p class="text-muted text-center mb-4">
              Votre compte a été créé par un autre membre, qui connaît votre mot de passe
              provisoire. Choisissez un mot de passe personnel pour continuer.
            </p>

            <div v-if="error" class="alert alert-danger" role="alert">
              {{ error }}
              <RouterLink v-if="!authState.token" to="/login" class="alert-link">
                Se connecter
              </RouterLink>
            </div>

            <form novalidate @submit.prevent="submit">
              <input
                type="email"
                class="d-none"
                :value="authState.email"
                autocomplete="username"
                readonly
                tabindex="-1"
                aria-hidden="true"
              />

              <div class="mb-3">
                <label for="currentPassword" class="form-label">Mot de passe provisoire</label>
                <PasswordInput
                  id="currentPassword"
                  v-model="form.currentPassword"
                  :error="fieldErrors.currentPassword"
                />
              </div>

              <div class="mb-3">
                <label for="newPassword" class="form-label">Nouveau mot de passe</label>
                <PasswordInput
                  id="newPassword"
                  v-model="form.newPassword"
                  :error="fieldErrors.newPassword"
                  autocomplete="new-password"
                  maxlength="72"
                />
                <div v-if="!fieldErrors.newPassword" class="form-text">8 caractères minimum.</div>
              </div>

              <div class="mb-4">
                <label for="confirmPassword" class="form-label">Confirmation du mot de passe</label>
                <PasswordInput
                  id="confirmPassword"
                  v-model="form.confirmPassword"
                  :error="fieldErrors.confirmPassword"
                  autocomplete="new-password"
                  maxlength="72"
                />
              </div>

              <button type="submit" class="btn btn-primary w-100" :disabled="loading">
                {{ loading ? 'Enregistrement...' : 'Enregistrer mon mot de passe' }}
              </button>
            </form>

            <p class="text-muted small text-center mt-4 mb-0">
              Vous préférez le faire plus tard ?
              <button type="button" class="btn btn-link btn-sm p-0 align-baseline" @click="signOut">
                Se déconnecter
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
