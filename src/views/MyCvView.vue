<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { authState } from '../stores/auth'
import {
  NATURE_LABELS,
  createActivity,
  deleteActivity,
  getActivities,
  updateActivity,
} from '../services/activityService'

const FIELD_MESSAGES = {
  year: "L'année est obligatoire (entre 1900 et l'année en cours).",
  nature: 'La nature est obligatoire.',
  title: 'Le titre est obligatoire (150 caractères maximum).',
  description: 'La description ne doit pas dépasser 2000 caractères.',
  website: "L'adresse web doit commencer par http:// ou https:// (255 caractères maximum).",
}

const INVALID_FORM_MESSAGE = 'Certaines informations sont invalides. Vérifiez le formulaire.'

const DUPLICATE_MESSAGE = 'Cette activité existe déjà dans votre CV.'

const UNSAVED_MESSAGE = 'Vos modifications non enregistrées seront perdues. Voulez-vous continuer ?'

const currentYear = new Date().getFullYear()

const emptyForm = () => ({
  year: currentYear,
  nature: 'EXPERIENCE',
  title: '',
  description: '',
  website: '',
})

const activities = ref([])
const loading = ref(true)
const loadError = ref(null)

const form = reactive(emptyForm())
const editingId = ref(null)
const fieldErrors = ref({})
const formError = ref(null)
const saving = ref(false)
const success = ref(null)
const activityToDelete = ref(null)
const deleting = ref(false)
let successTimer = null
let savedForm = JSON.stringify(form)

const markFormSaved = () => {
  savedForm = JSON.stringify(form)
}

const confirmDiscard = () => JSON.stringify(form) === savedForm || window.confirm(UNSAVED_MESSAGE)

watch(success, (message) => {
  clearTimeout(successTimer)
  if (message) {
    successTimer = setTimeout(() => (success.value = null), 3000)
  }
})

const sortedActivities = computed(() =>
  [...activities.value].sort((a, b) => b.year - a.year || b.id - a.id),
)

const loadActivities = async () => {
  loading.value = true
  loadError.value = null
  try {
    const response = await getActivities(authState.personId)
    activities.value = response.data
  } catch {
    loadError.value = 'Impossible de récupérer vos activités.'
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  Object.assign(form, emptyForm())
  editingId.value = null
  fieldErrors.value = {}
  formError.value = null
  markFormSaved()
}

const startEdit = (activity) => {
  if (!confirmDiscard()) {
    return
  }
  resetForm()
  success.value = null
  editingId.value = activity.id
  Object.assign(form, {
    year: activity.year,
    nature: activity.nature,
    title: activity.title,
    description: activity.description || '',
    website: activity.website || '',
  })
  markFormSaved()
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
    formError.value = INVALID_FORM_MESSAGE
    return
  }
  if (status === 409) {
    fieldErrors.value = { title: DUPLICATE_MESSAGE }
    return
  }
  if (status === 403) {
    formError.value = 'Vous ne pouvez modifier que votre propre CV.'
    return
  }
  if (status === 404) {
    formError.value = "Cette activité n'existe plus."
    loadActivities()
    return
  }
  formError.value = "Impossible d'enregistrer l'activité. Réessayez plus tard."
}

const submit = async () => {
  saving.value = true
  fieldErrors.value = {}
  formError.value = null
  success.value = null

  const payload = {
    year: form.year === '' ? null : Number(form.year),
    nature: form.nature,
    title: form.title.trim(),
    description: form.description.trim() || null,
    website: form.website.trim() || null,
  }

  try {
    if (editingId.value) {
      await updateActivity(authState.personId, editingId.value, payload)
      success.value = 'Activité modifiée.'
    } else {
      await createActivity(authState.personId, payload)
      success.value = 'Activité ajoutée.'
    }
    resetForm()
    await loadActivities()
  } catch (err) {
    handleError(err)
  } finally {
    saving.value = false
  }
}

const askDelete = (activity) => {
  activityToDelete.value = activity
}

const closeDeleteDialog = () => {
  if (!deleting.value) activityToDelete.value = null
}

const confirmDelete = async () => {
  const activity = activityToDelete.value
  deleting.value = true
  success.value = null
  formError.value = null
  try {
    await deleteActivity(authState.personId, activity.id)
    if (editingId.value === activity.id) {
      resetForm()
    }
    success.value = 'Activité supprimée.'
    await loadActivities()
  } catch (err) {
    handleError(err)
  } finally {
    deleting.value = false
    activityToDelete.value = null
  }
}

onBeforeRouteLeave(() => !authState.token || confirmDiscard())

onMounted(loadActivities)
</script>

<template>
  <div class="container py-5">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1 class="h3 card-title mb-1">Mon CV</h1>
        <p class="text-muted mb-0">Gérez les activités affichées sur votre CV public.</p>
      </div>
      <RouterLink :to="`/persons/${authState.personId}`" class="btn btn-primary">
        Voir mon CV public
      </RouterLink>
    </div>

    <div v-if="success" class="alert alert-success app-toast shadow" role="status">
      {{ success }}
    </div>

    <template v-if="activityToDelete">
      <div class="modal-backdrop fade show"></div>
      <div
        class="modal d-block"
        tabindex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        @click.self="closeDeleteDialog"
      >
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h2 id="delete-title" class="modal-title h5">Supprimer l'activité</h2>
              <button
                type="button"
                class="btn-close"
                aria-label="Fermer"
                @click="closeDeleteDialog"
              ></button>
            </div>
            <div class="modal-body">
              <p class="mb-1">
                Voulez-vous vraiment supprimer
                <strong>« {{ activityToDelete.title }} »</strong> de votre CV ?
              </p>
              <p class="text-muted small mb-0">Cette action est irréversible.</p>
            </div>
            <div class="modal-footer">
              <button
                type="button"
                class="btn btn-outline-secondary"
                :disabled="deleting"
                @click="closeDeleteDialog"
              >
                Annuler
              </button>
              <button
                type="button"
                class="btn btn-danger"
                :disabled="deleting"
                @click="confirmDelete"
              >
                {{ deleting ? 'Suppression...' : 'Supprimer' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>

    <div class="row g-4 align-items-start">
      <div class="col-7">
        <div class="card">
          <div class="card-body p-4">
            <h2 class="h5 card-title mb-3">
              Mes activités
              <span v-if="!loading && !loadError" class="text-muted fw-normal">
                ({{ sortedActivities.length }})
              </span>
            </h2>

            <div v-if="loading" class="text-muted py-4 text-center">
              Chargement de vos activités...
            </div>

            <div v-else-if="loadError" class="alert alert-danger mb-0">{{ loadError }}</div>

            <p v-else-if="sortedActivities.length === 0" class="text-muted py-4 text-center mb-0">
              Votre CV est vide. Ajoutez votre première activité avec le formulaire à droite.
            </p>

            <div v-else class="list-group list-group-flush">
              <div
                v-for="activity in sortedActivities"
                :key="activity.id"
                class="list-group-item px-0 py-3"
                :class="{ 'list-group-item-primary px-3': editingId === activity.id }"
              >
                <div class="d-flex justify-content-between gap-3">
                  <div class="flex-grow-1 text-break">
                    <div class="small text-muted mb-1">
                      {{ activity.year }} · {{ NATURE_LABELS[activity.nature] }}
                    </div>
                    <h3 class="h6 fw-semibold mb-1">{{ activity.title }}</h3>
                    <p v-if="activity.description" class="mb-1 text-muted text-preline">{{ activity.description }}</p>
                    <a
                      v-if="activity.website"
                      :href="activity.website"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="small"
                    >
                      {{ activity.website }}
                    </a>
                  </div>

                  <div class="d-flex align-items-start gap-2 flex-shrink-0">
                    <button
                      type="button"
                      class="btn btn-sm btn-outline-primary"
                      @click="startEdit(activity)"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm btn-outline-danger"
                      @click="askDelete(activity)"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-5 sticky-top">
        <div class="card">
          <div class="card-body p-4">
            <h2 class="h5 card-title mb-1">
              {{ editingId ? "Modifier l'activité" : 'Ajouter une activité' }}
            </h2>
            <p class="small text-muted mb-3">* Champs obligatoires</p>

            <div v-if="formError" class="alert alert-danger" role="alert">{{ formError }}</div>

            <form novalidate @submit.prevent="submit">
              <div class="row g-3">
                <div class="col-4">
                  <label for="year" class="form-label">Année *</label>
                  <input
                    id="year"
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

              <div class="d-flex justify-content-end gap-2 mt-4">
                <button
                  v-if="editingId"
                  type="button"
                  class="btn btn-outline-secondary"
                  :disabled="saving"
                  @click="resetForm"
                >
                  Annuler
                </button>
                <button type="submit" class="btn btn-primary" :disabled="saving">
                  {{ saving ? 'Enregistrement...' : editingId ? 'Enregistrer' : 'Ajouter' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
