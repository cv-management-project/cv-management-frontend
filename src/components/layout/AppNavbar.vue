<script setup>
import { useRoute, useRouter } from 'vue-router'
import { authState, isAuthenticated, logout } from '../../stores/auth'

const router = useRouter()
const route = useRoute()

const signOut = () => {
  logout()
  router.push('/persons')
}
</script>

<template>
  <nav class="navbar navbar-expand navbar-dark app-navbar">
    <div class="container">
      <RouterLink class="navbar-brand fw-bold" to="/">CV Management</RouterLink>

      <div class="navbar-collapse">
        <ul class="navbar-nav me-auto">
          <li class="nav-item">
            <RouterLink class="nav-link" exact-active-class="active" to="/">Accueil</RouterLink>
          </li>

          <li class="nav-item">
            <RouterLink class="nav-link" exact-active-class="active" to="/persons">
              Annuaire
            </RouterLink>
          </li>

          <li v-if="isAuthenticated" class="nav-item">
            <RouterLink class="nav-link" exact-active-class="active" to="/my-cv">Mon CV</RouterLink>
          </li>

          <li v-if="isAuthenticated" class="nav-item">
            <RouterLink class="nav-link" exact-active-class="active" to="/persons/new">
              Ajouter une personne
            </RouterLink>
          </li>
        </ul>

        <div v-if="isAuthenticated" class="d-flex align-items-center gap-3">
          <span class="navbar-text text-white text-truncate navbar-email" :title="authState.email">
            {{ authState.email }}
          </span>
          <button type="button" class="btn btn-outline-light" @click="signOut">Déconnexion</button>
        </div>

        <RouterLink v-else-if="route.name !== 'login'" class="btn btn-outline-light" to="/login">
          Connexion
        </RouterLink>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.app-navbar {
  background-color: var(--color-primary);
}

.navbar-email {
  max-width: 18rem;
}
</style>
