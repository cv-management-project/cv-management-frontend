<script setup>
import { onMounted, reactive, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { authState } from '../stores/auth'
import { createPerson } from '../services/personService'
import PasswordInput from './PasswordInput.vue'
import { EMAIL_MESSAGE } from '../utils/validation'

const emit = defineEmits(['close', 'created'])

const FIELD_MESSAGES = {
  lastName: 'Le nom est obligatoire (100 caractères maximum).',
  firstName: 'Le prénom est obligatoire (100 caractères maximum).',
  email: EMAIL_MESSAGE,
  website: "L'adresse web doit commencer par http:// ou https:// (255 caractères maximum).",
  birthDate: 'La date de naissance doit être dans le passé.',
  password: 'Le mot de passe doit contenir entre 8 caractères et 72 octets.',
}

const UNSAVED_MESSAGE = 'Les informations saisies seront perdues. Voulez-vous continuer ?'

const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]

const form = reactive({
  lastName: '',
  firstName: '',
  email: '',
  website: '',
  birthDate: '',
  password: '',
})
const initialForm = JSON.stringify(form)

const fieldErrors = ref({})
const formError = ref(null)
const saving = ref(false)
const firstField = ref(null)

let created = false

const isDirty = () => JSON.stringify(form) !== initialForm

const hasActiveSession = () => Boolean(authState.token) && authState.expiresAt > Date.now()

const requestClose = () => {
  if (!saving.value) emit('close')
}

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
    formError.value = 'Certaines informations sont invalides. Vérifiez le formulaire.'
    return
  }
  if (status === 409) {
    fieldErrors.value = { email: 'Une personne utilise déjà cet email.' }
    return
  }
  if (status === 403) {
    formError.value = 'Vous ne pouvez pas ajouter de personne pour le moment.'
    return
  }
  formError.value = 'Impossible de créer la personne. Réessayez plus tard.'
}

const submit = async () => {
  if (saving.value) return
  saving.value = true
  fieldErrors.value = {}
  formError.value = null

  try {
    const response = await createPerson({
      ...form,
      email: form.email.trim(),
      website: form.website.trim() || null,
    })
    created = true
    emit('created', response.data)
  } catch (err) {
    handleError(err)
  } finally {
    saving.value = false
  }
}

onBeforeRouteLeave(
  () => created || !hasActiveSession() || !isDirty() || window.confirm(UNSAVED_MESSAGE),
)

onMounted(() => firstField.value?.focus())
</script>

<template>
  <div class="modal-backdrop fade show"></div>
  <div
    class="modal d-block"
    tabindex="-1"
    role="dialog"
    aria-modal="true"
    aria-labelledby="person-create-title"
    @click.self="requestClose"
    @keydown.esc="requestClose"
  >
    <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
      <form class="modal-content" novalidate @submit.prevent="submit">
        <div class="modal-header">
          <h2 id="person-create-title" class="modal-title h5">Ajouter une personne</h2>
          <button
            type="button"
            class="btn-close"
            aria-label="Fermer"
            :disabled="saving"
            @click="requestClose"
          ></button>
        </div>

        <div class="modal-body">
          <p class="text-muted mb-4">
            Ajoutez une nouvelle personne à l'annuaire. Le mot de passe choisi ici est provisoire,
            elle devra le remplacer à sa première connexion.
          </p>
          <div v-if="formError" class="alert alert-danger" role="alert">{{ formError }}</div>

          <div class="row g-3">
            <div class="col-6">
              <label for="create-lastName" class="form-label">Nom *</label>
              <input
                id="create-lastName"
                ref="firstField"
                v-model="form.lastName"
                type="text"
                class="form-control"
                :class="{ 'is-invalid': fieldErrors.lastName }"
                maxlength="100"
              />
              <div class="invalid-feedback">{{ fieldErrors.lastName }}</div>
            </div>

            <div class="col-6">
              <label for="create-firstName" class="form-label">Prénom *</label>
              <input
                id="create-firstName"
                v-model="form.firstName"
                type="text"
                class="form-control"
                :class="{ 'is-invalid': fieldErrors.firstName }"
                maxlength="100"
              />
              <div class="invalid-feedback">{{ fieldErrors.firstName }}</div>
            </div>

            <div class="col-6">
              <label for="create-birthDate" class="form-label">Date de naissance *</label>
              <input
                id="create-birthDate"
                v-model="form.birthDate"
                type="date"
                class="form-control"
                :class="{ 'is-invalid': fieldErrors.birthDate }"
                :max="yesterday"
              />
              <div class="invalid-feedback">{{ fieldErrors.birthDate }}</div>
            </div>

            <div class="col-6">
              <label for="create-website" class="form-label">Site web</label>
              <input
                id="create-website"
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
              <h3 class="h6 text-muted text-uppercase small mb-0">Identifiants de connexion</h3>
            </div>

            <div class="col-6">
              <label for="create-email" class="form-label">Email *</label>
              <input
                id="create-email"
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
              <label for="create-password" class="form-label">Mot de passe provisoire *</label>
              <PasswordInput
                id="create-password"
                v-model="form.password"
                :error="fieldErrors.password"
                autocomplete="new-password"
                maxlength="72"
              />
              <div v-if="!fieldErrors.password" class="form-text">8 caractères minimum.</div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button
            type="button"
            class="btn btn-outline-secondary"
            :disabled="saving"
            @click="requestClose"
          >
            Annuler
          </button>
          <button type="submit" class="btn btn-primary" :disabled="saving">
            {{ saving ? 'Ajout...' : 'Ajouter la personne' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
