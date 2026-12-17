<script setup>
import { onMounted, reactive, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { authState } from '../stores/auth'
import { updatePerson } from '../services/personService'
import { EMAIL_MESSAGE } from '../utils/validation'

const props = defineProps({
  person: { type: Object, required: true },
})

const emit = defineEmits(['close', 'saved'])

const FIELD_MESSAGES = {
  lastName: 'Le nom est obligatoire (100 caractères maximum).',
  firstName: 'Le prénom est obligatoire (100 caractères maximum).',
  email: EMAIL_MESSAGE,
  website: "L'adresse web doit commencer par http:// ou https:// (255 caractères maximum).",
  birthDate: 'La date de naissance doit être dans le passé.',
}

const UNSAVED_MESSAGE = 'Vos modifications non enregistrées seront perdues. Voulez-vous continuer ?'

const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]

const form = reactive({
  lastName: props.person.lastName,
  firstName: props.person.firstName,
  email: props.person.email,
  birthDate: props.person.birthDate ?? '',
  website: props.person.website ?? '',
})
const initialForm = JSON.stringify(form)

const fieldErrors = ref({})
const formError = ref(null)
const saving = ref(false)
const firstField = ref(null)

const isDirty = () => JSON.stringify(form) !== initialForm

const requestClose = () => {
  if (saving.value) return
  if (!isDirty() || window.confirm(UNSAVED_MESSAGE)) emit('close')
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
    formError.value = 'Vous ne pouvez modifier que votre propre profil.'
    return
  }
  formError.value = "Impossible d'enregistrer le profil. Réessayez plus tard."
}

const submit = async () => {
  if (saving.value) return
  saving.value = true
  fieldErrors.value = {}
  formError.value = null

  try {
    const response = await updatePerson(props.person.id, {
      lastName: form.lastName,
      firstName: form.firstName,
      email: form.email.trim(),
      birthDate: form.birthDate || null,
      website: form.website.trim() || null,
    })
    emit('saved', response.data)
  } catch (err) {
    handleError(err)
  } finally {
    saving.value = false
  }
}

onBeforeRouteLeave(() => !authState.token || !isDirty() || window.confirm(UNSAVED_MESSAGE))

onMounted(() => firstField.value?.focus())
</script>

<template>
  <div class="modal-backdrop fade show"></div>
  <div
    class="modal d-block"
    tabindex="-1"
    role="dialog"
    aria-modal="true"
    aria-labelledby="profile-modal-title"
    @click.self="requestClose"
    @keydown.esc="requestClose"
  >
    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
      <form class="modal-content" novalidate @submit.prevent="submit">
        <div class="modal-header">
          <h2 id="profile-modal-title" class="modal-title h5">Modifier mon profil</h2>
          <button
            type="button"
            class="btn-close"
            aria-label="Fermer"
            :disabled="saving"
            @click="requestClose"
          ></button>
        </div>

        <div class="modal-body">
          <div v-if="formError" class="alert alert-danger" role="alert">{{ formError }}</div>

          <div class="row g-3">
            <div class="col-6">
              <label for="firstName" class="form-label">Prénom *</label>
              <input
                id="firstName"
                ref="firstField"
                v-model="form.firstName"
                type="text"
                class="form-control"
                :class="{ 'is-invalid': fieldErrors.firstName }"
                maxlength="100"
              />
              <div class="invalid-feedback">{{ fieldErrors.firstName }}</div>
            </div>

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

            <div class="col-12">
              <label for="email" class="form-label">Email *</label>
              <input
                id="email"
                v-model="form.email"
                type="email"
                class="form-control"
                :class="{ 'is-invalid': fieldErrors.email }"
                maxlength="150"
                autocomplete="email"
              />
              <div class="invalid-feedback">{{ fieldErrors.email }}</div>
              <div v-if="!fieldErrors.email" class="form-text">
                Cet email sert aussi à vous connecter.
              </div>
            </div>

            <div class="col-12">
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

            <div class="col-12">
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
            {{ saving ? 'Enregistrement...' : 'Enregistrer' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
