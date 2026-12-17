import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import PersonListView from '../views/PersonListView.vue'
import LoginView from '../views/LoginView.vue'
import PersonDetailView from '../views/PersonDetailView.vue'
import MyCvView from '../views/MyCvView.vue'
import ChangePasswordView from '../views/ChangePasswordView.vue'
import NotFoundView from '../views/NotFoundView.vue'
import PersonCreateModal from '../components/PersonCreateModal.vue'

import { authState, hasValidSession } from '../stores/auth'

const router = createRouter({
  history: createWebHashHistory(),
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
      children: [
        {
          path: 'new',
          name: 'person-create',
          component: PersonCreateModal,
          meta: { requiresAuth: true },
        },
      ],
    },
    {
      path: '/persons/:id',
      name: 'person-detail',
      component: PersonDetailView,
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
    {
      path: '/change-password',
      name: 'change-password',
      component: ChangePasswordView,
      meta: { requiresAuth: true },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
    },
  ],
})

router.beforeEach((to) => {
  const connected = hasValidSession()

  if (to.meta.requiresAuth && !connected) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.requiresAuth && authState.mustChangePassword && to.name !== 'change-password') {
    return { name: 'change-password' }
  }

  if (to.name === 'change-password' && !authState.mustChangePassword) {
    return { name: 'my-cv' }
  }

  if (to.name === 'login' && connected) {
    return { name: 'my-cv' }
  }

  return true
})

export default router
