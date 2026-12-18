<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { authState, updateSessionEmail } from '../stores/auth'
import { getPersonById } from '../services/personService'
import { NATURE_LABELS, deleteActivity, getActivities } from '../services/activityService'
import ActivityFormModal from '../components/ActivityFormModal.vue'
import ProfileFormModal from '../components/ProfileFormModal.vue'

const person = ref(null)
const activities = ref([])
const loading = ref(true)

const profileError = ref(null)
const activitiesError = ref(null)
const listError = ref(null)

const profileModalOpen = ref(false)
const activityModal = ref(null)
const activityToDelete = ref(null)
const deleting = ref(false)
const success = ref(null)

let successTimer = null

watch(success, (message) => {
  clearTimeout(successTimer)

  if (message) {
    successTimer = setTimeout(() => {
      success.value = null
    }, 3000)
  }
})

const initials = computed(() => {
  const firstName = person.value?.firstName?.charAt(0) ?? ''
  const lastName = person.value?.lastName?.charAt(0) ?? ''

  return `${firstName}${lastName}`.toUpperCase()
})

const birthDate = computed(() => {
  return person.value?.birthDate?.split('-').reverse().join('/') ?? null
})

// Regroupement des activités par catégorie et tri par année décroissante.
const groupedActivities = computed(() => {
  return Object.entries(NATURE_LABELS)
    .map(([nature, label]) => ({
      nature,
      label,
      activities: activities.value
        .filter((activity) => activity.nature === nature)
        .sort((a, b) => b.year - a.year || b.id - a.id),
    }))
    .filter((group) => group.activities.length > 0)
})

const loadPerson = async () => {
  try {
    const response = await getPersonById(authState.personId)
    person.value = response.data
  } catch {
    profileError.value = 'Impossible de récupérer votre profil.'
  }
}

const loadActivities = async () => {
  activitiesError.value = null

  try {
    const response = await getActivities(authState.personId)
    activities.value = response.data
  } catch {
    activitiesError.value = 'Impossible de récupérer vos activités.'
  }
}

const onProfileSaved = (updatedPerson) => {
  person.value = updatedPerson

  if (updatedPerson.email !== authState.email) {
    updateSessionEmail(updatedPerson.email)
  }

  profileModalOpen.value = false
  success.value = 'Profil mis à jour.'
}

const openActivityModal = (activity = null) => {
  listError.value = null
  activityModal.value = { activity }
}

const onActivitySaved = async (message) => {
  activityModal.value = null
  success.value = message
  await loadActivities()
}

const closeDeleteDialog = () => {
  if (!deleting.value) {
    activityToDelete.value = null
  }
}

const confirmDelete = async () => {
  if (deleting.value || !activityToDelete.value) return

  deleting.value = true
  listError.value = null

  try {
    await deleteActivity(authState.personId, activityToDelete.value.id)
    success.value = 'Activité supprimée.'
  } catch (err) {
    listError.value =
      err.response?.status === 404
        ? "Cette activité n'existe plus."
        : "Impossible de supprimer l'activité. Réessayez plus tard."
  } finally {
    deleting.value = false
    activityToDelete.value = null
  }

  await loadActivities()
}

onMounted(async () => {
  await Promise.all([loadPerson(), loadActivities()])
  loading.value = false
})
</script>

<template>
  <div class="container py-5">
    <div class="mb-4">
      <h1 class="h3 card-title mb-1">Mon CV</h1>
      <p class="text-muted mb-0">
        Gérez votre profil et les activités affichées sur votre CV public.
      </p>
    </div>

    <div v-if="success" class="alert alert-success app-toast shadow" role="status">
      {{ success }}
    </div>

    <div v-if="loading" class="text-muted py-5 text-center">Chargement de votre CV...</div>

    <template v-else>
      <div v-if="profileError" class="alert alert-danger">
        {{ profileError }}
      </div>

      <div v-else class="card mb-4">
        <div class="card-body p-4 d-flex align-items-center gap-4">
          <div
            class="profile-initials rounded-circle text-white fs-3 fw-semibold d-flex align-items-center justify-content-center flex-shrink-0"
            aria-hidden="true"
          >
            {{ initials }}
          </div>

          <div class="flex-grow-1 text-break">
            <h2 class="h4 mb-2">{{ person.firstName }} {{ person.lastName }}</h2>

            <ul class="list-inline text-muted mb-0">
              <li class="list-inline-item me-4">
                <i class="bi bi-envelope me-2"></i>{{ person.email }}
              </li>

              <li v-if="person.website" class="list-inline-item me-4">
                <i class="bi bi-globe me-2"></i>
                <a :href="person.website" target="_blank" rel="noopener noreferrer">
                  {{ person.website }}
                </a>
              </li>

              <li v-if="birthDate" class="list-inline-item">
                <i class="bi bi-calendar3 me-2"></i>
                Né(e) le {{ birthDate }}
              </li>
            </ul>
          </div>

          <div class="d-flex gap-2 flex-shrink-0">
            <button type="button" class="btn btn-outline-primary" @click="profileModalOpen = true">
              <i class="bi bi-pencil me-2"></i>Modifier mon profil
            </button>

            <RouterLink :to="`/persons/${authState.personId}`" class="btn btn-primary">
              Voir mon CV public
            </RouterLink>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body p-4">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h2 class="h5 card-title mb-0">
              Mes activités
              <span v-if="!activitiesError" class="text-muted fw-normal">
                ({{ activities.length }})
              </span>
            </h2>

            <button type="button" class="btn btn-primary" @click="openActivityModal()">
              <i class="bi bi-plus-lg me-2"></i>Ajouter une activité
            </button>
          </div>

          <div v-if="listError" class="alert alert-danger" role="alert">
            {{ listError }}
          </div>

          <div v-if="activitiesError" class="alert alert-danger mb-0">
            {{ activitiesError }}
          </div>

          <p v-else-if="groupedActivities.length === 0" class="text-muted py-4 text-center mb-0">
            Votre CV est vide. Ajoutez votre première activité.
          </p>

          <div v-else>
            <section
              v-for="group in groupedActivities"
              :key="group.nature"
              class="activity-category mb-4"
            >
              <div class="activity-category-header">
                <h3 class="h5 fw-bold mb-0">
                  {{ group.label }}
                </h3>

                <span class="badge rounded-pill bg-primary">
                  {{ group.activities.length }}
                </span>
              </div>

              <div class="activity-category-body">
                <div v-for="activity in group.activities" :key="activity.id" class="activity-item">
                  <div class="d-flex justify-content-between align-items-start gap-3">
                    <div class="flex-grow-1 text-break">
                      <h4 class="h6 fw-semibold mb-2">
                        {{ activity.title }}
                        <span class="activity-year">
                          {{ activity.year }}
                        </span>
                      </h4>

                      <p v-if="activity.description" class="mb-2 text-muted text-preline">
                        {{ activity.description }}
                      </p>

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
                        @click="openActivityModal(activity)"
                      >
                        Modifier
                      </button>

                      <button
                        type="button"
                        class="btn btn-sm btn-outline-danger"
                        @click="activityToDelete = activity"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </template>

    <ProfileFormModal
      v-if="profileModalOpen"
      :person="person"
      @close="profileModalOpen = false"
      @saved="onProfileSaved"
    />

    <ActivityFormModal
      v-if="activityModal"
      :person-id="authState.personId"
      :activity="activityModal.activity"
      @close="activityModal = null"
      @saved="onActivitySaved"
      @outdated="loadActivities"
    />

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
  </div>
</template>

<style scoped>
.profile-initials {
  width: 5rem;
  height: 5rem;
  background-color: var(--color-primary);
}

/* Bloc indépendant pour chaque catégorie */
.activity-category {
  border: 1px solid #dee2e6;
  border-radius: 12px;
  overflow: hidden;
  background-color: #fff;
}

.activity-category-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background-color: #f1f5f9;
  border-bottom: 1px solid #dee2e6;
}

.activity-category-body {
  padding: 0 20px;
}

.activity-item {
  padding: 18px 0;
  border-bottom: 1px solid #e9ecef;
}

.activity-item:last-child {
  border-bottom: none;
}

/* Année affichée juste à côté du titre */
.activity-year {
  display: inline-block;
  margin-left: 8px;
  padding: 3px 9px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #0d6efd;
  background-color: #e7f1ff;
  border-radius: 6px;
}
</style>
