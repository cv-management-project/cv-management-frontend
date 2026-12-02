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
        </ul>

        <RouterLink class="btn btn-outline-light" to="/login"> Connexion </RouterLink>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.app-navbar {
  background-color: var(--color-primary);
}
</style>
