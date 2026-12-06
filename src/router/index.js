import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import PersonListView from '../views/PersonListView.vue'
import LoginView from '../views/LoginView.vue'
import PersonCreateView from '../views/PersonCreateView.vue'
import PersonDetailView from '../views/PersonDetailView.vue'
import MyCvView from '../views/MyCvView.vue'

import { hasValidSession } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/persons',
      name: 'persons',
      component: PersonListView,
    },
    {
      path: '/persons/:id',
      name: 'person-detail',
      component: PersonDetailView,
    },
    {
      path: '/persons/new',
      name: 'person-create',
      component: PersonCreateView,
      meta: { requiresAuth: true },
    },

    {
      path: '/my-cv',
      name: 'my-cv',
      component: MyCvView,
      meta: { requiresAuth: true },
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
  ],
})

router.beforeEach((to) => {
  const connected = hasValidSession()

  if (to.meta.requiresAuth && !connected) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.name === 'login' && connected) {
    return { name: 'my-cv' }
  }

  return true
})

export default router
