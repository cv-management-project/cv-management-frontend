<script setup>
import AppNavbar from './components/layout/AppNavbar.vue'
import AppFooter from './components/layout/AppFooter.vue'
</script>

<template>
  <AppNavbar />

  <main>
    <RouterView />
  </main>

  <AppFooter />
</template>
