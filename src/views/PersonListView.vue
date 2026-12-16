<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { getAllPersons } from '../services/personService'
import { isAuthenticated } from '../stores/auth'
import { directoryState } from '../stores/directory'

const pageSize = 12

const persons = ref([])
const totalElements = ref(0)
const totalPages = ref(0)
const searchInput = ref(directoryState.query)
const loading = ref(true)
const error = ref(null)

let searchTimer = null
let lastRequest = 0

const loadPersons = async () => {
  const request = ++lastRequest
  loading.value = true
  error.value = null

  try {
    const response = await getAllPersons(directoryState.page, pageSize, directoryState.query)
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
  } catch {
    if (request === lastRequest) {
      error.value = 'Impossible de récupérer la liste des personnes.'
      loading.value = false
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
  directoryState.page = 0
  loadPersons()
}

watch(searchInput, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(applySearch, 300)
})

onMounted(loadPersons)

onBeforeUnmount(() => {
  clearTimeout(searchTimer)
  lastRequest++
})
</script>

<template>
  <div class="container py-5">
    <div class="row align-items-center mb-4">
      <div class="col-3">
        <h1 class="h3 card-title mb-1">Annuaire</h1>
        <p class="text-muted mb-0" :class="{ invisible: loading && persons.length === 0 }">
          <template v-if="directoryState.query">
            {{ totalElements.toLocaleString('fr-FR') }} résultat(s) pour « {{ directoryState.query }} »
          </template>
          <template v-else>{{ totalElements.toLocaleString('fr-FR') }} personnes</template>
        </p>
      </div>

      <form class="col-6 d-flex gap-2" @submit.prevent="applySearch">
        <input
          v-model="searchInput"
          type="search"
          class="form-control form-control-lg"
          placeholder="Rechercher : nom, prénom ou titre d'activité"
        />
        <button
          v-if="directoryState.query"
          type="button"
          class="btn btn-outline-secondary"
          @click="searchInput = ''"
        >
          Effacer
        </button>
      </form>

      <div class="col-3 text-end">
        <RouterLink v-if="isAuthenticated" to="/persons/new" class="btn btn-primary">
          <i class="bi bi-plus-lg me-1"></i>Ajouter une personne
        </RouterLink>
      </div>
    </div>

    <div
      v-if="!isAuthenticated"
      class="alert alert-light border d-flex justify-content-between align-items-center mb-4"
    >
      <span>
        Les CV sont consultables librement. Vous avez un compte ? Connectez-vous pour modifier votre
        CV.
      </span>
      <RouterLink to="/login" class="btn btn-primary btn-sm ms-3">Se connecter</RouterLink>
    </div>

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
            <h2 class="h5 card-title mb-2">{{ person.firstName }} {{ person.lastName }}</h2>
            <p class="text-muted mb-4">{{ person.email }}</p>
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
