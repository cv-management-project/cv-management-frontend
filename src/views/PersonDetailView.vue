<script setup>
import { ref, computed, watch } from 'vue'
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

const SUMMARY_LABELS = {
  EXPERIENCE: ['expérience', 'expériences'],
  FORMATION: ['formation', 'formations'],
  PROJET: ['projet', 'projets'],
  AUTRE: ['autre activité', 'autres activités'],
}

const route = useRoute()

const person = ref(null)
const activities = ref([])
const loading = ref(true)
const error = ref(null)

const isOwnCv = computed(
  () => isAuthenticated.value && String(authState.personId) === String(route.params.id),
)

const initials = computed(() =>
  `${person.value?.firstName?.charAt(0) ?? ''}${person.value?.lastName?.charAt(0) ?? ''}`.toUpperCase(),
)

const birthDate = computed(() => person.value?.birthDate?.split('-').reverse().join('/') ?? null)

const age = computed(() => {
  if (!person.value?.birthDate) return null
  const [year, month, day] = person.value.birthDate.split('-').map(Number)
  const today = new Date()
  const birthdayPassed =
    today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day)
  return today.getFullYear() - year - (birthdayPassed ? 0 : 1)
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

const summaryLabel = (section) => {
  const [singular, plural] = SUMMARY_LABELS[section.nature]
  return `${section.items.length} ${section.items.length > 1 ? plural : singular}`
}

const scrollToSection = (nature) => {
  document.getElementById(`section-${nature}`)?.scrollIntoView({ behavior: 'smooth' })
}

const shortUrl = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

const loadPerson = async (id, oldId, onCleanup) => {
  let cancelled = false
  onCleanup(() => {
    cancelled = true
  })

  loading.value = true
  error.value = null
  person.value = null
  activities.value = []

  try {
    const [personResponse, activitiesResponse] = await Promise.all([
      getPersonById(id),
      getActivities(id),
    ])
    if (cancelled) return
    person.value = personResponse.data
    activities.value = activitiesResponse.data
  } catch (err) {
    if (cancelled) return
    error.value =
      err.response?.status === 404
        ? "Cette personne n'existe pas."
        : 'Impossible de récupérer le CV.'
  } finally {
    if (!cancelled) loading.value = false
  }
}

watch(() => route.params.id, loadPerson, { immediate: true })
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

        <article v-else-if="person" class="row g-0 bg-white shadow-sm">
          <aside class="col-4 cv-sidebar text-white p-4 text-break">
            <div
              class="cv-initials rounded-circle bg-white fs-2 fw-semibold d-flex align-items-center justify-content-center mx-auto mt-2 mb-4"
              aria-hidden="true"
            >
              {{ initials }}
            </div>

            <h2 class="cv-sidebar-title">Contact</h2>
            <ul class="list-unstyled mb-4">
              <li class="d-flex mb-2">
                <i class="bi bi-envelope me-2"></i>
                <a :href="`mailto:${person.email}`" class="link-light">{{ person.email }}</a>
              </li>
              <li v-if="person.website" class="d-flex mb-2">
                <i class="bi bi-globe me-2"></i>
                <a
                  :href="person.website"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="link-light"
                >
                  {{ shortUrl(person.website) }}
                </a>
              </li>
              <li v-if="birthDate" class="d-flex mb-2">
                <i class="bi bi-calendar3 me-2"></i>
                <span>Né(e) le {{ birthDate }} ({{ age }} ans)</span>
              </li>
            </ul>

            <template v-if="sections.length > 0">
              <h2 class="cv-sidebar-title">En bref</h2>
              <ul class="list-unstyled mb-0">
                <li v-for="section in sections" :key="section.nature" class="mb-2">
                  <button
                    type="button"
                    class="btn btn-link link-light p-0 text-decoration-none text-start"
                    @click="scrollToSection(section.nature)"
                  >
                    <i class="bi bi-chevron-right small me-2"></i>{{ summaryLabel(section) }}
                  </button>
                </li>
              </ul>
            </template>
          </aside>

          <div class="col-8 p-5 text-break">
            <header class="mb-5">
              <h1 class="cv-name display-6 fw-semibold mb-1">
                {{ person.firstName }} {{ person.lastName }}
              </h1>
              <p class="text-muted text-uppercase small fw-semibold mb-0">Curriculum vitae</p>
            </header>

            <div v-if="sections.length === 0" class="text-center border-top pt-5 pb-3">
              <i class="bi bi-file-earmark-text d-block fs-1 text-secondary mb-2"></i>
              <p class="fw-semibold mb-1">Aucune activité pour le moment</p>
              <p class="text-muted mb-0">Ce CV n'a pas encore été rempli.</p>
              <RouterLink v-if="isOwnCv" to="/my-cv" class="btn btn-primary mt-3">
                Ajouter une activité
              </RouterLink>
            </div>

            <section
              v-for="section in sections"
              :id="`section-${section.nature}`"
              :key="section.nature"
              class="mb-4"
            >
              <h2 class="cv-section-title h6 fw-bold text-uppercase border-bottom pb-2 mb-3">
                {{ section.title }}
              </h2>

              <div v-for="activity in section.items" :key="activity.id" class="d-flex">
                <div class="cv-year fw-semibold text-muted flex-shrink-0">{{ activity.year }}</div>
                <div class="cv-entry border-start border-2 ps-4 pb-3 flex-grow-1">
                  <h3 class="fs-6 fw-semibold mb-1">{{ activity.title }}</h3>
                  <a
                    v-if="activity.website"
                    :href="activity.website"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="d-inline-block small mb-1"
                  >
                    <i class="bi bi-link-45deg me-1"></i>{{ shortUrl(activity.website) }}
                  </a>
                  <p v-if="activity.description" class="text-muted mb-0 text-preline">
                    {{ activity.description }}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cv-sidebar {
  background-color: var(--color-primary);
}

.cv-initials {
  width: 6rem;
  height: 6rem;
  color: var(--color-primary);
}

.cv-sidebar-title {
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  border-bottom: 1px solid rgba(255, 255, 255, 0.3);
  padding-bottom: 0.5rem;
  margin-bottom: 1rem;
}

.cv-name,
.cv-section-title {
  color: var(--color-primary);
}

.cv-year {
  width: 3.5rem;
}

.cv-entry {
  position: relative;
}

.cv-entry::before {
  content: '';
  position: absolute;
  top: 0.3rem;
  left: -0.45rem;
  width: 0.8rem;
  height: 0.8rem;
  border-radius: 50%;
  border: 2px solid #fff;
  background-color: var(--color-secondary);
}
</style>
