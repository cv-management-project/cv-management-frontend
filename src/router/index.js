import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import PersonListView from '../views/PersonListView.vue'
import PersonDetailView from '../views/PersonDetailView.vue'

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
  ],
})

export default router
