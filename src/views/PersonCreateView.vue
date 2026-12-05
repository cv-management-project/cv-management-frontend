<script setup>
import { reactive, ref } from 'vue'
import { createPerson } from '../services/personService'

const FIELD_MESSAGES = {
  lastName: 'Le nom est obligatoire (100 caractères maximum).',
  firstName: 'Le prénom est obligatoire (100 caractères maximum).',
  email: 'Veuillez saisir un email valide.',
  website: 'Le site web est invalide.',
  birthDate: 'La date de naissance doit être dans le passé.',
  password: 'Le mot de passe doit contenir au moins 8 caractères.',
}

const today = new Date().toISOString().split('T')[0]

const emptyForm = () => ({
  lastName: '',
  firstName: '',
  email: '',
  website: '',
  birthDate: '',
  password: '',
})

const form = reactive(emptyForm())
const fieldErrors = ref({})
const error = ref(null)
const created = ref(null)
const loading = ref(false)

const handleError = (err) => {
  const status = err.response?.status
  const data = err.response?.data

  if (status === 400 && data?.errors) {
    fieldErrors.value = Object.fromEntries(
      Object.keys(data.errors).map((field) => [field, FIELD_MESSAGES[field] || data.errors[field]]),
    )
    return
  }
  if (status === 409) {
    fieldErrors.value = { email: 'Une personne utilise déjà cet email.' }
    return
  }
  if (status === 401) {
    error.value = 'Votre session a expiré. Reconnectez-vous.'
    return
  }
  error.value = 'Impossible de créer la personne. Réessayez plus tard.'
}

const submit = async () => {
  loading.value = true
  error.value = null
  fieldErrors.value = {}
  created.value = null

  try {
    const response = await createPerson({
      ...form,
      email: form.email.trim(),
      website: form.website.trim() || null,
    })
    created.value = response.data
    Object.assign(form, emptyForm())
  } catch (err) {
    handleError(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-lg-8">
        <h1 class="mb-2">Créer une personne</h1>
        <p class="text-muted mb-4">
          En tant que membre, vous pouvez coopter une nouvelle personne. Elle pourra ensuite se
          connecter avec l'email et le mot de passe choisis ici.
        </p>

        <div v-if="created" class="alert alert-success" role="alert">
          {{ created.firstName }} {{ created.lastName }} a bien été créé(e).
          <RouterLink to="/persons" class="alert-link">Voir l'annuaire</RouterLink>
        </div>

        <div v-if="error" class="alert alert-danger" role="alert">
          {{ error }}
        </div>

        <div class="card shadow-sm">
          <div class="card-body p-4">
            <form novalidate @submit.prevent="submit">
              <div class="row g-3">
                <div class="col-md-6">
                  <label for="lastName" class="form-label">Nom *</label>
                  <input
                    id="lastName"
                    v-model="form.lastName"
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': fieldErrors.lastName }"
                    maxlength="100"
                  />
                  <div class="invalid-feedback">{{ fieldErrors.lastName }}</div>
                </div>

                <div class="col-md-6">
                  <label for="firstName" class="form-label">Prénom *</label>
                  <input
                    id="firstName"
                    v-model="form.firstName"
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': fieldErrors.firstName }"
                    maxlength="100"
                  />
                  <div class="invalid-feedback">{{ fieldErrors.firstName }}</div>
                </div>

                <div class="col-md-6">
                  <label for="email" class="form-label">Email *</label>
                  <input
                    id="email"
                    v-model="form.email"
                    type="email"
                    class="form-control"
                    :class="{ 'is-invalid': fieldErrors.email }"
                    maxlength="150"
                    autocomplete="off"
                  />
                  <div class="invalid-feedback">{{ fieldErrors.email }}</div>
                </div>

                <div class="col-md-6">
                  <label for="birthDate" class="form-label">Date de naissance *</label>
                  <input
                    id="birthDate"
                    v-model="form.birthDate"
                    type="date"
                    class="form-control"
                    :class="{ 'is-invalid': fieldErrors.birthDate }"
                    :max="today"
                  />
                  <div class="invalid-feedback">{{ fieldErrors.birthDate }}</div>
                </div>

                <div class="col-md-6">
                  <label for="website" class="form-label">Site web</label>
                  <input
                    id="website"
                    v-model="form.website"
                    type="url"
                    class="form-control"
                    :class="{ 'is-invalid': fieldErrors.website }"
                    placeholder="https://..."
                  />
                  <div class="invalid-feedback">{{ fieldErrors.website }}</div>
                </div>

                <div class="col-md-6">
                  <label for="password" class="form-label">Mot de passe *</label>
                  <input
                    id="password"
                    v-model="form.password"
                    type="password"
                    class="form-control"
                    :class="{ 'is-invalid': fieldErrors.password }"
                    autocomplete="new-password"
                  />
                  <div class="invalid-feedback">{{ fieldErrors.password }}</div>
                  <div v-if="!fieldErrors.password" class="form-text">8 caractères minimum.</div>
                </div>
              </div>

              <button type="submit" class="btn btn-primary mt-4" :disabled="loading">
                {{ loading ? 'Création...' : 'Créer la personne' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
