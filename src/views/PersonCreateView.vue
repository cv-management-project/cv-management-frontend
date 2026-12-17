<script setup>
import { reactive, ref, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { createPerson } from '../services/personService'
import { authState } from '../stores/auth'

const FIELD_MESSAGES = {
  lastName: 'Le nom est obligatoire (100 caractères maximum).',
  firstName: 'Le prénom est obligatoire (100 caractères maximum).',
  email: 'Veuillez saisir un email valide.',
  website: "L'adresse web doit commencer par http:// ou https:// (255 caractères maximum).",
  birthDate: 'La date de naissance doit être dans le passé.',
  password: 'Le mot de passe doit contenir entre 8 caractères et 72 octets.',
}

const INVALID_FORM_MESSAGE = 'Certaines informations sont invalides. Vérifiez le formulaire.'

const UNSAVED_MESSAGE = 'Les informations saisies seront perdues. Voulez-vous quitter cette page ?'

const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]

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
let createdTimer = null

const isFormEmpty = () => JSON.stringify(form) === JSON.stringify(emptyForm())

watch(created, (person) => {
  clearTimeout(createdTimer)
  if (person) {
    createdTimer = setTimeout(() => (created.value = null), 5000)
  }
})

const handleError = (err) => {
  const status = err.response?.status
  const data = err.response?.data

  if (status === 400 && data?.errors) {
    fieldErrors.value = Object.fromEntries(
      Object.keys(data.errors).map((field) => [field, data.errors[field] || FIELD_MESSAGES[field]]),
    )
    return
  }
  if (status === 400) {
    error.value = INVALID_FORM_MESSAGE
    return
  }
  if (status === 409) {
    fieldErrors.value = { email: 'Une personne utilise déjà cet email.' }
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

onBeforeRouteLeave(() => !authState.token || isFormEmpty() || window.confirm(UNSAVED_MESSAGE))
</script>

<template>
  <div class="container page-center py-5">
    <div v-if="created" class="alert alert-success app-toast shadow" role="status">
      {{ created.firstName }} {{ created.lastName }} a bien été ajouté(e) à l'annuaire.
      <RouterLink :to="`/persons/${created.id}`" class="alert-link">Voir son CV</RouterLink>
    </div>

    <div class="row justify-content-center">
      <div class="col-7">
        <div v-if="error" class="alert alert-danger" role="alert">
          {{ error }}
        </div>

        <div class="card">
          <div class="card-body p-5">
            <h1 class="h3 card-title text-center mb-2">Ajouter une personne</h1>
            <p class="text-muted text-center mb-4">
              Ajoutez une nouvelle personne à l'annuaire. Elle pourra se connecter avec l'email et
              le mot de passe choisis ici.
            </p>
            <p class="small text-muted mb-3">* Champs obligatoires</p>

            <form novalidate @submit.prevent="submit">
              <div class="row g-3">
                <div class="col-6">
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

                <div class="col-6">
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

                <div class="col-6">
                  <label for="birthDate" class="form-label">Date de naissance *</label>
                  <input
                    id="birthDate"
                    v-model="form.birthDate"
                    type="date"
                    class="form-control"
                    :class="{ 'is-invalid': fieldErrors.birthDate }"
                    :max="yesterday"
                  />
                  <div class="invalid-feedback">{{ fieldErrors.birthDate }}</div>
                </div>

                <div class="col-6">
                  <label for="website" class="form-label">Site web</label>
                  <input
                    id="website"
                    v-model="form.website"
                    type="url"
                    class="form-control"
                    :class="{ 'is-invalid': fieldErrors.website }"
                    maxlength="255"
                    placeholder="https://..."
                  />
                  <div class="invalid-feedback">{{ fieldErrors.website }}</div>
                </div>

                <div class="col-12 mt-4">
                  <h2 class="h6 text-muted text-uppercase small mb-0">Identifiants de connexion</h2>
                </div>

                <div class="col-6">
                  <label for="email" class="form-label">Email *</label>
                  <input
                    id="email"
                    v-model="form.email"
                    type="email"
                    class="form-control"
                    :class="{ 'is-invalid': fieldErrors.email }"
                    maxlength="150"
                    placeholder="nom@exemple.com"
                    autocomplete="off"
                  />
                  <div class="invalid-feedback">{{ fieldErrors.email }}</div>
                </div>

                <div class="col-6">
                  <label for="password" class="form-label">Mot de passe *</label>
                  <input
                    id="password"
                    v-model="form.password"
                    type="password"
                    class="form-control"
                    :class="{ 'is-invalid': fieldErrors.password }"
                    maxlength="72"
                    autocomplete="new-password"
                  />
                  <div class="invalid-feedback">{{ fieldErrors.password }}</div>
                  <div v-if="!fieldErrors.password" class="form-text">8 caractères minimum.</div>
                </div>
              </div>

              <div class="d-flex justify-content-end gap-2 mt-4">
                <RouterLink to="/persons" class="btn btn-outline-secondary">Annuler</RouterLink>
                <button type="submit" class="btn btn-primary" :disabled="loading">
                  {{ loading ? 'Ajout...' : 'Ajouter la personne' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
