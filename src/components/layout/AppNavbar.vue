<script setup>
import { useRouter } from 'vue-router'
import { authState, isAuthenticated, logout } from '../../stores/auth'

const router = useRouter()

const signOut = () => {
  logout()
  router.push('/')
}
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-dark app-navbar">
    <div class="container">
      <RouterLink class="navbar-brand fw-bold" to="/"> CV Management </RouterLink>

      <button
        class="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navbarContent"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" id="navbarContent">
        <ul class="navbar-nav me-auto">
          <li class="nav-item">
            <RouterLink class="nav-link" to="/">Accueil</RouterLink>
          </li>

          <li class="nav-item">
            <RouterLink class="nav-link" to="/persons">Annuaire</RouterLink>
          </li>

          <li v-if="isAuthenticated" class="nav-item">
            <RouterLink class="nav-link" to="/my-cv">Mon CV</RouterLink>
          </li>

          <li v-if="isAuthenticated" class="nav-item">
            <RouterLink class="nav-link" to="/persons/new">Créer une personne</RouterLink>
          </li>
        </ul>

        <div v-if="isAuthenticated" class="d-flex align-items-center gap-3">
          <span class="navbar-text text-white">{{ authState.email }}</span>
          <button type="button" class="btn btn-outline-light" @click="signOut">Déconnexion</button>
        </div>

        <RouterLink v-else class="btn btn-outline-light" to="/login"> Connexion </RouterLink>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.app-navbar {
  background-color: var(--color-primary);
}
</style>
