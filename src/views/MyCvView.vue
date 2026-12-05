<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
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
  website: "L'adresse web ne doit pas dépasser 255 caractères.",
}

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
}

const startEdit = (activity) => {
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
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handleError = (err) => {
  const status = err.response?.status
  const data = err.response?.data

  if (status === 400 && data?.errors) {
    fieldErrors.value = Object.fromEntries(
      Object.keys(data.errors).map((field) => [field, FIELD_MESSAGES[field] || data.errors[field]]),
    )
    return
  }
  if (status === 401) {
    formError.value = 'Votre session a expiré. Reconnectez-vous.'
    return
  }
  if (status === 403) {
    formError.value = "Vous ne pouvez modifier que votre propre CV."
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

const remove = async (activity) => {
  if (!window.confirm(`Supprimer « ${activity.title} » de votre CV ?`)) {
    return
  }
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
  }
}

onMounted(loadActivities)
</script>

<template>
  <div class="container py-5">
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <h1 class="mb-0">Mon CV</h1>
      <RouterLink :to="`/persons/${authState.personId}`" class="btn btn-outline-primary">
        Voir mon CV public
      </RouterLink>
    </div>

    <div v-if="success" class="alert alert-success" role="alert">{{ success }}</div>

    <div class="card shadow-sm mb-5">
      <div class="card-body p-4">
        <h2 class="h5 mb-3">
          {{ editingId ? "Modifier l'activité" : 'Ajouter une activité' }}
        </h2>

        <div v-if="formError" class="alert alert-danger" role="alert">{{ formError }}</div>

        <form novalidate @submit.prevent="submit">
          <div class="row g-3">
            <div class="col-md-3">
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
            </div>

            <div class="col-md-4">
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

            <div class="col-md-5">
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
                rows="3"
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

          <div class="d-flex gap-2 mt-4">
            <button type="submit" class="btn btn-primary" :disabled="saving">
              {{ saving ? 'Enregistrement...' : editingId ? 'Enregistrer' : 'Ajouter' }}
            </button>
            <button
              v-if="editingId"
              type="button"
              class="btn btn-outline-secondary"
              :disabled="saving"
              @click="resetForm"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>

    <h2 class="h4 mb-3">Mes activités</h2>

    <div v-if="loading" class="text-center py-4">Chargement de vos activités...</div>

    <div v-else-if="loadError" class="alert alert-danger">{{ loadError }}</div>

    <div v-else-if="sortedActivities.length === 0" class="alert alert-info">
      Votre CV est vide. Ajoutez votre première activité avec le formulaire ci-dessus.
    </div>

    <div v-else class="list-group">
      <div
        v-for="activity in sortedActivities"
        :key="activity.id"
        class="list-group-item py-3"
        :class="{ 'list-group-item-primary': editingId === activity.id }"
      >
        <div class="d-flex flex-wrap justify-content-between gap-3">
          <div class="flex-grow-1">
            <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
              <span class="badge text-bg-secondary">{{ activity.year }}</span>
              <span class="badge text-bg-light border">{{ NATURE_LABELS[activity.nature] }}</span>
            </div>
            <h3 class="h6 mb-1">{{ activity.title }}</h3>
            <p v-if="activity.description" class="mb-1 text-muted">{{ activity.description }}</p>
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

          <div class="d-flex align-items-start gap-2">
            <button type="button" class="btn btn-sm btn-outline-primary" @click="startEdit(activity)">
              Modifier
            </button>
            <button type="button" class="btn btn-sm btn-outline-danger" @click="remove(activity)">
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
