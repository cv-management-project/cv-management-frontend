<script setup>
import { onMounted, reactive, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { authState } from '../stores/auth'
import { NATURE_LABELS, createActivity, updateActivity } from '../services/activityService'

const props = defineProps({
  personId: { type: [Number, String], required: true },
  activity: { type: Object, default: null },
})

const emit = defineEmits(['close', 'saved', 'outdated'])

const FIELD_MESSAGES = {
  year: "L'année est obligatoire (entre 1900 et l'année en cours).",
  nature: 'La nature est obligatoire.',
  title: 'Le titre est obligatoire (150 caractères maximum).',
  description: 'La description ne doit pas dépasser 2000 caractères.',
  website: "L'adresse web doit commencer par http:// ou https:// (255 caractères maximum).",
}

const UNSAVED_MESSAGE = 'Vos modifications non enregistrées seront perdues. Voulez-vous continuer ?'

const currentYear = new Date().getFullYear()

const form = reactive({
  year: props.activity?.year ?? currentYear,
  nature: props.activity?.nature ?? '',
  title: props.activity?.title ?? '',
  description: props.activity?.description ?? '',
  website: props.activity?.website ?? '',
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
    fieldErrors.value = { title: 'Cette activité existe déjà dans votre CV.' }
    return
  }
  if (status === 403) {
    formError.value = 'Vous ne pouvez modifier que votre propre CV.'
    return
  }
  if (status === 404) {
    formError.value = "Cette activité n'existe plus."
    emit('outdated')
    return
  }
  formError.value = "Impossible d'enregistrer l'activité. Réessayez plus tard."
}

const submit = async () => {
  if (saving.value) return
  saving.value = true
  fieldErrors.value = {}
  formError.value = null

  const payload = {
    year: form.year === '' ? null : Number(form.year),
    nature: form.nature || null,
    title: form.title.trim(),
    description: form.description.trim() || null,
    website: form.website.trim() || null,
  }

  if (payload.year !== null && !Number.isInteger(payload.year)) {
    fieldErrors.value = {
      year: `L'année doit être un nombre entier compris entre 1900 et ${currentYear}.`,
    }
    saving.value = false
    return
  }

  try {
    if (props.activity) {
      await updateActivity(props.personId, props.activity.id, payload)
      emit('saved', 'Activité modifiée.')
    } else {
      await createActivity(props.personId, payload)
      emit('saved', 'Activité ajoutée.')
    }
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
    aria-labelledby="activity-modal-title"
    @click.self="requestClose"
    @keydown.esc="requestClose"
  >
    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
      <form class="modal-content" novalidate @submit.prevent="submit">
        <div class="modal-header">
          <h2 id="activity-modal-title" class="modal-title h5">
            {{ activity ? "Modifier l'activité" : 'Ajouter une activité' }}
          </h2>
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
            <div class="col-4">
              <label for="year" class="form-label">Année *</label>
              <input
                id="year"
                ref="firstField"
                v-model="form.year"
                type="number"
                class="form-control"
                :class="{ 'is-invalid': fieldErrors.year }"
                min="1900"
                :max="currentYear"
              />
              <div class="invalid-feedback">{{ fieldErrors.year }}</div>
              <div v-if="!fieldErrors.year" class="form-text">Entre 1900 et {{ currentYear }}.</div>
            </div>

            <div class="col-8">
              <label for="nature" class="form-label">Nature *</label>
              <select
                id="nature"
                v-model="form.nature"
                class="form-select"
                :class="{ 'is-invalid': fieldErrors.nature }"
              >
                <option value="" disabled>Sélectionnez une nature</option>
                <option v-for="(label, value) in NATURE_LABELS" :key="value" :value="value">
                  {{ label }}
                </option>
              </select>
              <div class="invalid-feedback">{{ fieldErrors.nature }}</div>
            </div>

            <div class="col-12">
              <label for="title" class="form-label">Titre *</label>
              <input
                id="title"
                v-model="form.title"
                type="text"
                class="form-control"
                :class="{ 'is-invalid': fieldErrors.title }"
                maxlength="150"
              />
              <div class="invalid-feedback">{{ fieldErrors.title }}</div>
            </div>

            <div class="col-12">
              <label for="description" class="form-label">Description</label>
              <textarea
                id="description"
                v-model="form.description"
                class="form-control"
                :class="{ 'is-invalid': fieldErrors.description }"
                rows="4"
                maxlength="2000"
              ></textarea>
              <div class="invalid-feedback">{{ fieldErrors.description }}</div>
            </div>

            <div class="col-12">
              <label for="website" class="form-label">Adresse web</label>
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
            {{ saving ? 'Enregistrement...' : activity ? 'Enregistrer' : 'Ajouter' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
