<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getAllPersons } from '../services/personService'
import { isAuthenticated } from '../stores/auth'
import { directoryState } from '../stores/directory'

const router = useRouter()

const searchInput = ref('')
const totalPersons = ref(null)

const tasks = [
  {
    to: '/persons',
    icon: 'bi-file-earmark-person',
    title: 'Consulter un CV',
    text: "Parcourez l'annuaire et ouvrez la fiche d'une personne : expériences, formations et projets.",
    restricted: false,
  },
  {
    to: '/my-cv',
    icon: 'bi-pencil-square',
    title: 'Mettre à jour mon CV',
    text: 'Ajoutez, modifiez ou supprimez les activités qui composent votre CV.',
    restricted: true,
  },
  {
    to: '/persons/new',
    icon: 'bi-person-plus',
    title: 'Ajouter une personne',
    text: "Inscrivez un nouveau membre dans l'annuaire par cooptation.",
    restricted: true,
  },
]

const search = () => {
  directoryState.query = searchInput.value.trim()
  directoryState.page = 0
  router.push('/persons')
}

onMounted(async () => {
  try {
    const response = await getAllPersons(0, 1)
    totalPersons.value = response.data.page.totalElements
  } catch {
    totalPersons.value = null
  }
})
</script>

<template>
  <div class="d-flex flex-column flex-grow-1">
    <section class="home-hero text-white flex-grow-1 d-flex align-items-center">
      <div class="container py-5 text-center">
        <p class="hero-muted mb-2" :class="{ invisible: totalPersons === null }">
          <i class="bi bi-people me-1"></i>
          {{ totalPersons?.toLocaleString('fr-FR') }} CV consultables librement
        </p>
        <h1 class="display-5 fw-semibold mb-3">Trouvez le CV d'un membre</h1>
        <p class="fs-5 hero-muted mb-4">
          Recherchez par nom, prénom ou intitulé d'activité. La consultation est libre, sans
          inscription.
        </p>

        <form class="home-search mx-auto" role="search" @submit.prevent="search">
          <label for="home-search-input" class="visually-hidden">Rechercher dans l'annuaire</label>
          <div class="input-group input-group-lg text-start">
            <span class="input-group-text bg-white border-0">
              <i class="bi bi-search text-muted"></i>
            </span>
            <input
              id="home-search-input"
              v-model="searchInput"
              type="search"
              class="form-control border-0 ps-0"
              placeholder="Ex. Martin, Camille, Développeur Java…"
              autocomplete="off"
            />
            <button type="submit" class="btn btn-primary px-4">Rechercher</button>
          </div>
        </form>

        <RouterLink to="/persons" class="btn btn-light btn-lg hero-browse mt-4 px-4">
          Parcourir tout l'annuaire <i class="bi bi-arrow-right ms-1"></i>
        </RouterLink>
      </div>
    </section>

    <section class="container py-4">
      <div class="d-flex justify-content-between align-items-baseline mb-3">
        <h2 class="h5 card-title mb-0">Ce que vous pouvez faire</h2>
        <p v-if="!isAuthenticated" class="small text-muted mb-0">
          Déjà membre ?
          <RouterLink to="/login">Se connecter</RouterLink>
        </p>
      </div>

      <div class="row g-4">
        <div v-for="task in tasks" :key="task.to" class="col-4">
          <RouterLink :to="task.to" class="card card-link task-card shadow-sm h-100">
            <div class="card-body d-flex gap-3 p-4">
              <span class="feature-icon"><i class="bi" :class="task.icon"></i></span>
              <div class="d-flex flex-column">
                <p class="fw-semibold mb-1">{{ task.title }}</p>
                <p class="small text-muted mb-3">{{ task.text }}</p>
                <p v-if="task.restricted" class="small text-muted mt-auto mb-0">
                  <i class="bi bi-lock me-1"></i>Réservé aux membres
                </p>
                <p v-else class="small text-success mt-auto mb-0">
                  <i class="bi bi-unlock me-1"></i>Accès libre
                </p>
              </div>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-hero {
  background-color: var(--color-primary);
}

.hero-muted {
  color: rgba(255, 255, 255, 0.75);
}

.home-search {
  max-width: 44rem;
}

.hero-browse {
  color: var(--color-primary);
  font-weight: 600;
}

.home-search .input-group {
  border-radius: var(--bs-border-radius-lg);
  overflow: hidden;
  box-shadow: 0 0 0 0.25rem rgba(255, 255, 255, 0.15);
}

.home-search .form-control:focus {
  box-shadow: none;
}

.task-card {
  transition: box-shadow 0.15s ease-in-out;
}

.task-card:hover {
  box-shadow: var(--bs-box-shadow) !important;
}

.feature-icon {
  flex-shrink: 0;
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  background-color: rgba(30, 58, 95, 0.08);
  color: var(--color-primary);
  font-size: 1.1rem;
}
</style>
