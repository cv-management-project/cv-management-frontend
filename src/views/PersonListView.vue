<script setup>
import { ref, onMounted } from 'vue'
import { getAllPersons } from '../services/personService'

const persons = ref([])
const loading = ref(true)
const error = ref(null)

// Informations de pagination
const currentPage = ref(0)
const pageSize = ref(12)
const totalPages = ref(0)

const loadPersons = async () => {
  loading.value = true
  error.value = null

  try {
    const response = await getAllPersons(currentPage.value, pageSize.value)

    persons.value = response.data.content
    totalPages.value = response.data.page.totalPages
  } catch (err) {
    console.error(err)
    error.value = 'Impossible de récupérer la liste des personnes.'
  } finally {
    loading.value = false
  }
}
const previousPage = () => {
  if (currentPage.value > 0) {
    currentPage.value--
    loadPersons()
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value - 1) {
    currentPage.value++
    loadPersons()
  }
}
onMounted(() => {
  loadPersons()
})
</script>

<template>
  <div class="container py-5">
    <h1 class="mb-4">Annuaire des personnes</h1>

    <div v-if="loading" class="text-center py-5">Chargement des personnes...</div>

    <div v-else-if="error" class="alert alert-danger">
      {{ error }}
    </div>

    <div v-else-if="persons.length === 0" class="alert alert-info">
      Aucune personne n'est disponible pour le moment.
    </div>

    <div v-else class="row g-4">
      <div v-for="person in persons" :key="person.id" class="col-md-6 col-lg-4">
        <div class="card h-100">
          <div class="card-body">
            <h5 class="card-title">{{ person.firstName }} {{ person.lastName }}</h5>

            <p class="card-text">
              {{ person.email }}
            </p>
            <RouterLink :to="`/persons/${person.id}`" class="btn btn-primary mt-3">
              Voir le CV
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
    <div
      v-if="!loading && !error && totalPages > 1"
      class="d-flex justify-content-center align-items-center gap-3 mt-4"
    >
      <button class="btn btn-outline-primary" :disabled="currentPage === 0" @click="previousPage">
        Précédent
      </button>

      <span> Page {{ currentPage + 1 }} / {{ totalPages }} </span>

      <button
        class="btn btn-outline-primary"
        :disabled="currentPage >= totalPages - 1"
        @click="nextPage"
      >
        Suivant
      </button>
    </div>
  </div>
</template>
