<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { getAllPersons } from '../services/personService'
import { NATURE_LABELS } from '../services/activityService'
import { authState, isAuthenticated } from '../stores/auth'
import { directoryState } from '../stores/directory'
import HighlightText from '../components/HighlightText.vue'

const pageSize = 12

const SEARCH_FIELDS = [
  { value: 'ALL', label: 'Tout', placeholder: 'Nom, prénom ou activité' },
  { value: 'NAME', label: 'Nom ou prénom', placeholder: 'Rechercher un nom ou un prénom' },
  { value: 'ACTIVITY', label: 'Activité', placeholder: "Rechercher un titre d'activité" },
]

const persons = ref([])
const totalElements = ref(0)
const totalPages = ref(0)
const searchInput = ref(directoryState.query)
const searchField = ref(directoryState.field)
const loading = ref(true)
const searching = ref(false)
const error = ref(null)

let searchTimer = null
let lastRequest = 0
let createdTimer = null

const router = useRouter()

const createdPerson = ref(null)

const canAddPerson = computed(() => isAuthenticated.value && !authState.mustChangePassword)

const placeholder = computed(
  () => SEARCH_FIELDS.find((field) => field.value === searchField.value).placeholder,
)

const nameTerm = computed(() => (directoryState.field === 'ACTIVITY' ? '' : directoryState.query))

const resultLabel = computed(() => {
  const count = totalElements.value
  const label =
    count === 0
      ? 'Aucun résultat'
      : count === 1
        ? '1 résultat'
        : `${count.toLocaleString('fr-FR')} résultats`
  return `${label} pour « ${directoryState.query} »`
})

const otherActivitiesLabel = (count) =>
  count === 1 ? '+ 1 autre activité' : `+ ${count} autres activités`

const loadPersons = async () => {
  const request = ++lastRequest
  loading.value = true
  error.value = null

  try {
    const response = await getAllPersons(
      directoryState.page,
      pageSize,
      directoryState.query,
      directoryState.field,
    )
    if (request !== lastRequest) {
      return
    }
    const { content, page } = response.data
    if (content.length === 0 && directoryState.page > 0) {
      directoryState.page = Math.max(page.totalPages - 1, 0)
      loadPersons()
      return
    }
    persons.value = content
    totalElements.value = page.totalElements
    totalPages.value = page.totalPages
    loading.value = false
    searching.value = false
  } catch {
    if (request === lastRequest) {
      error.value = 'Impossible de récupérer la liste des personnes.'
      loading.value = false
      searching.value = false
    }
  }
}

const goTo = (page) => {
  directoryState.page = page
  window.scrollTo(0, 0)
  loadPersons()
}

const applySearch = () => {
  clearTimeout(searchTimer)
  directoryState.query = searchInput.value.trim()
  directoryState.field = searchField.value
  directoryState.page = 0
  searching.value = true
  loadPersons()
}

const clearSearch = () => {
  clearTimeout(searchTimer)
  searchInput.value = ''
  searchField.value = 'ALL'
  directoryState.query = ''
  directoryState.field = 'ALL'
  directoryState.page = 0
  searching.value = true
  loadPersons()
}

watch(searchInput, (value) => {
  clearTimeout(searchTimer)
  if (value.trim() === directoryState.query) return
  searchTimer = setTimeout(applySearch, 300)
})

watch(searchField, (value) => {
  if (value === directoryState.field) return
  if (searchInput.value.trim() || directoryState.query) {
    applySearch()
  } else {
    directoryState.field = value
  }
})

const openCreate = () => router.push({ name: 'person-create' })

const closeCreate = () => {
  if (router.options.history.state.back === '/persons') {
    router.back()
  } else {
    router.replace({ name: 'persons' })
  }
}

const onPersonCreated = (person) => {
  closeCreate()
  createdPerson.value = person
  clearTimeout(createdTimer)
  createdTimer = setTimeout(() => (createdPerson.value = null), 5000)
  loadPersons()
}

onMounted(loadPersons)

onBeforeUnmount(() => {
  clearTimeout(searchTimer)
  clearTimeout(createdTimer)
  lastRequest++
})
</script>

<template>
  <div class="container py-5">
    <div class="d-flex justify-content-between align-items-start mb-4">
      <div>
        <h1 class="h3 card-title mb-1">Annuaire</h1>
        <p
          class="text-muted mb-0"
          :class="{ invisible: error || (loading && persons.length === 0) }"
        >
          <template v-if="searching">Recherche en cours…</template>
          <template v-else-if="directoryState.query">{{ resultLabel }}</template>
          <template v-else>{{ totalElements.toLocaleString('fr-FR') }} personnes</template>
        </p>
      </div>

      <button v-if="canAddPerson" type="button" class="btn btn-primary" @click="openCreate">
        <i class="bi bi-plus-lg me-1"></i>Ajouter une personne
      </button>
    </div>

    <form class="d-flex align-items-center gap-4 mb-4" role="search" @submit.prevent="applySearch">
      <div class="position-relative flex-grow-1">
        <i
          class="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-4 text-muted"
          aria-hidden="true"
        ></i>
        <input
          v-model="searchInput"
          type="text"
          class="form-control form-control-lg rounded-pill shadow-sm px-5"
          :placeholder="placeholder"
          aria-label="Recherche"
          enterkeyhint="search"
        />
        <button
          v-if="searchInput || directoryState.query || searchField !== 'ALL'"
          type="button"
          class="btn btn-link link-secondary position-absolute top-50 end-0 translate-middle-y me-3 p-1"
          aria-label="Effacer la recherche"
          title="Effacer la recherche"
          @click="clearSearch"
        >
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <div class="d-flex gap-2 flex-shrink-0" role="radiogroup" aria-label="Rechercher dans">
        <template v-for="field in SEARCH_FIELDS" :key="field.value">
          <input
            :id="`search-field-${field.value}`"
            v-model="searchField"
            type="radio"
            class="btn-check"
            name="search-field"
            :value="field.value"
            autocomplete="off"
          />
          <label
            class="btn btn-outline-primary rounded-pill px-4"
            :for="`search-field-${field.value}`"
          >
            {{ field.label }}
          </label>
        </template>
      </div>
    </form>

    <div v-if="createdPerson" class="alert alert-success app-toast shadow" role="status">
      Le profil de {{ createdPerson.firstName }} {{ createdPerson.lastName }} a été créé.
      <RouterLink :to="`/persons/${createdPerson.id}`" class="alert-link">Voir son CV</RouterLink>
    </div>

    <RouterView @close="closeCreate" @created="onPersonCreated" />

    <div v-if="error" class="alert alert-danger">{{ error }}</div>

    <div v-else-if="persons.length === 0" class="text-center text-muted py-5">
      <template v-if="loading">Chargement...</template>
      <template v-else>
        <p class="mb-1">Aucune personne trouvée.</p>
        <p v-if="directoryState.query" class="small mb-0">
          Vérifiez l'orthographe ou effacez la recherche.
        </p>
      </template>
    </div>

    <div v-else class="row row-cols-3 g-4" :class="{ 'opacity-50': loading }">
      <div v-for="person in persons" :key="person.id" class="col">
        <RouterLink :to="`/persons/${person.id}`" class="card card-link h-100">
          <div class="card-body d-flex flex-column p-4 text-break">
            <h2 class="h5 card-title mb-2">
              <HighlightText :text="`${person.firstName} ${person.lastName}`" :term="nameTerm" />
            </h2>
            <p class="text-muted" :class="person.matchedActivity ? 'mb-3' : 'mb-4'">
              {{ person.email }}
            </p>
            <div v-if="person.matchedActivity" class="border-top pt-3 mb-4 small">
              <p class="fw-semibold mb-1">
                <HighlightText :text="person.matchedActivity.title" :term="directoryState.query" />
              </p>
              <p class="text-muted mb-0">
                {{ person.matchedActivity.year }} ·
                {{ NATURE_LABELS[person.matchedActivity.nature] }}
              </p>
              <p v-if="person.otherMatchedActivities > 0" class="text-muted mb-0">
                {{ otherActivitiesLabel(person.otherMatchedActivities) }}
              </p>
            </div>
            <span class="btn btn-outline-primary btn-sm mt-auto align-self-start">Voir le CV</span>
          </div>
        </RouterLink>
      </div>
    </div>

    <div
      v-if="!error && totalPages > 1"
      class="d-flex justify-content-center align-items-center gap-3 mt-5"
    >
      <button
        type="button"
        class="btn btn-outline-secondary"
        :disabled="directoryState.page === 0"
        @click="goTo(directoryState.page - 1)"
      >
        <i class="bi bi-chevron-left me-1"></i>Précédent
      </button>

      <span class="text-muted">
        Page {{ directoryState.page + 1 }} sur {{ totalPages.toLocaleString('fr-FR') }}
      </span>

      <button
        type="button"
        class="btn btn-outline-secondary"
        :disabled="directoryState.page >= totalPages - 1"
        @click="goTo(directoryState.page + 1)"
      >
        Suivant<i class="bi bi-chevron-right ms-1"></i>
      </button>
    </div>
  </div>
</template>
