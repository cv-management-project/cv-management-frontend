<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getPersonById } from '../services/personService'
import { NATURE_LABELS, getActivities } from '../services/activityService'
import { authState, isAuthenticated } from '../stores/auth'

const SECTION_TITLES = {
  EXPERIENCE: 'Expérience professionnelle',
  FORMATION: 'Formation',
  PROJET: 'Projets',
  AUTRE: 'Autre',
}

const route = useRoute()

const person = ref(null)
const activities = ref([])
const loading = ref(true)
const error = ref(null)

const isOwnCv = computed(
  () => isAuthenticated.value && String(authState.personId) === String(route.params.id),
)

const birthDate = computed(() => {
  if (!person.value?.birthDate) return null
  return person.value.birthDate.split('-').reverse().join('/')
})

const sections = computed(() =>
  Object.keys(NATURE_LABELS)
    .map((nature) => ({
      nature,
      title: SECTION_TITLES[nature],
      items: activities.value
        .filter((activity) => activity.nature === nature)
        .sort((a, b) => b.year - a.year || b.id - a.id),
    }))
    .filter((section) => section.items.length > 0),
)

const shortUrl = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

const loadPerson = async () => {
  try {
    const [personResponse, activitiesResponse] = await Promise.all([
      getPersonById(route.params.id),
      getActivities(route.params.id),
    ])
    person.value = personResponse.data
    activities.value = activitiesResponse.data
  } catch (err) {
    error.value =
      err.response?.status === 404
        ? "Cette personne n'existe pas."
        : 'Impossible de récupérer le CV.'
  } finally {
    loading.value = false
  }
}

onMounted(loadPerson)
</script>

<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-10">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <RouterLink to="/persons" class="link-secondary">
            <i class="bi bi-arrow-left me-2"></i>Retour à l'annuaire
          </RouterLink>

          <RouterLink v-if="person && isOwnCv" to="/my-cv" class="btn btn-sm btn-primary">
            Modifier mon CV
          </RouterLink>
        </div>

        <div v-if="loading" class="text-center text-muted py-5">Chargement du CV...</div>

        <div v-else-if="error" class="alert alert-danger">{{ error }}</div>

        <article v-else-if="person" class="bg-white shadow-sm p-5">
          <header class="d-flex justify-content-between gap-4 mb-5 text-break">
            <div>
              <h1 class="fw-normal mb-1">{{ person.firstName }} {{ person.lastName }}</h1>
              <p class="fs-5 fw-bold mb-0">Curriculum vitae</p>
            </div>

            <ul class="list-unstyled mt-2 mb-0">
              <li class="mb-1">
                <i class="bi bi-envelope me-2"></i>
                <a :href="`mailto:${person.email}`" class="link-dark">{{ person.email }}</a>
              </li>
              <li v-if="person.website" class="mb-1">
                <i class="bi bi-globe me-2"></i>
                <a
                  :href="person.website"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="link-dark"
                >
                  {{ shortUrl(person.website) }}
                </a>
              </li>
              <li v-if="birthDate" class="mb-1">
                <i class="bi bi-calendar3 me-2"></i>Né(e) le {{ birthDate }}
              </li>
            </ul>
          </header>

          <div v-if="sections.length === 0" class="text-center border-top pt-5 pb-3">
            <i class="bi bi-file-earmark-text d-block fs-1 text-secondary mb-2"></i>
            <p class="fw-semibold mb-1">Aucune activité pour le moment</p>
            <p class="text-muted mb-0">Ce CV n'a pas encore été rempli.</p>
            <RouterLink v-if="isOwnCv" to="/my-cv" class="btn btn-primary mt-3">
              Ajouter une activité
            </RouterLink>
          </div>

          <section v-for="section in sections" :key="section.nature" class="mb-4">
            <h2 class="h5 fw-bold text-uppercase border-bottom pb-2 mb-3">{{ section.title }}</h2>

            <div v-for="activity in section.items" :key="activity.id" class="mb-3 text-break">
              <div class="d-flex justify-content-between gap-3">
                <h3 class="fs-6 fw-semibold mb-1">{{ activity.title }}</h3>
                <span class="flex-shrink-0">{{ activity.year }}</span>
              </div>
              <a
                v-if="activity.website"
                :href="activity.website"
                target="_blank"
                rel="noopener noreferrer"
                class="d-inline-block fw-semibold mb-1"
              >
                {{ shortUrl(activity.website) }}
              </a>
              <p v-if="activity.description" class="mb-0 text-preline">{{ activity.description }}</p>
            </div>
          </section>
        </article>
      </div>
    </div>
  </div>
</template>
