```vue
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getPersonById, getPersonActivities } from '../services/personService'

const route = useRoute()

const person = ref(null)
const activities = ref([])
const loading = ref(true)
const error = ref(null)

const initials = computed(() => {
  if (!person.value) return ''

  return `${person.value.firstName?.charAt(0) || ''}${person.value.lastName?.charAt(0) || ''}`
})

const sortedActivities = computed(() => {
  return [...activities.value].sort((a, b) => b.year - a.year)
})

const loadPerson = async () => {
  try {
    const response = await getPersonById(route.params.id)
    person.value = response.data

    const activitiesResponse = await getPersonActivities(route.params.id)
    activities.value = activitiesResponse.data
  } catch (err) {
    console.error(err)
    error.value = 'Impossible de récupérer le CV.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadPerson()
})
</script>

<template>
  <div class="cv-page">
    <!-- Loading -->
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>
      <p class="mt-3">Chargement du CV...</p>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="container py-5">
      <div class="alert alert-danger">
        {{ error }}
      </div>
      <RouterLink to="/persons" class="btn btn-outline-primary"> Retour à l'annuaire </RouterLink>
    </div>

    <!-- CV -->
    <div v-else-if="person" class="container py-5">
      <div class="cv-container shadow">
        <!-- LEFT SIDEBAR -->
        <aside class="cv-sidebar">
          <div class="profile-section">
            <div class="profile-avatar">
              {{ initials }}
            </div>

            <h1 class="profile-name">{{ person.firstName }} {{ person.lastName }}</h1>

            <p class="profile-label">Curriculum Vitae</p>
          </div>

          <div class="sidebar-section">
            <h2 class="sidebar-title">CONTACT</h2>

            <div class="contact-item">
              <span class="contact-label">Email</span>
              <a :href="`mailto:${person.email}`">
                {{ person.email }}
              </a>
            </div>

            <div v-if="person.website" class="contact-item">
              <span class="contact-label">Site web</span>
              <a :href="person.website" target="_blank" rel="noopener noreferrer">
                {{ person.website }}
              </a>
            </div>
          </div>

          <div class="sidebar-section">
            <h2 class="sidebar-title">INFORMATIONS</h2>

            <div class="contact-item">
              <span class="contact-label">Date de naissance</span>
              <span>{{ person.birthDate || 'Non renseignée' }}</span>
            </div>
          </div>

          <RouterLink to="/persons" class="back-link"> ← Retour à l'annuaire </RouterLink>
        </aside>

        <!-- RIGHT CONTENT -->
        <main class="cv-content">
          <section class="content-section">
            <div class="section-heading">
              <span class="section-icon">▤</span>
              <h2>Mon parcours</h2>
            </div>

            <div v-if="activities.length === 0" class="empty-state">
              Aucune activité disponible pour le moment.
            </div>

            <div v-else class="timeline">
              <article
                v-for="activity in sortedActivities"
                :key="activity.id"
                class="timeline-item"
              >
                <div class="timeline-marker"></div>

                <div class="activity-header">
                  <div>
                    <span class="activity-year">
                      {{ activity.year }}
                    </span>

                    <h3 class="activity-title">
                      {{ activity.title }}
                    </h3>
                  </div>

                  <span class="activity-badge">
                    {{ activity.nature }}
                  </span>
                </div>

                <p v-if="activity.description" class="activity-description">
                  {{ activity.description }}
                </p>

                <a
                  v-if="activity.website"
                  :href="activity.website"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="activity-link"
                >
                  En savoir plus →
                </a>
              </article>
            </div>
          </section>

          <footer class="cv-footer">CV généré avec CV Management</footer>
        </main>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cv-page {
  min-height: 100vh;
  background-color: #f1f4f8;
}

.cv-container {
  display: grid;
  grid-template-columns: 300px 1fr;
  max-width: 1050px;
  margin: 0 auto;
  background-color: white;
  border-radius: 12px;
  overflow: hidden;
  min-height: 700px;
}

/* SIDEBAR */

.cv-sidebar {
  background-color: #1e3a5f;
  color: white;
  padding: 40px 30px;
  display: flex;
  flex-direction: column;
}

.profile-section {
  text-align: center;
  margin-bottom: 45px;
}

.profile-avatar {
  width: 110px;
  height: 110px;
  margin: 0 auto 20px;
  border-radius: 50%;
  background-color: white;
  color: #1e3a5f;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  font-weight: bold;
  border: 4px solid rgba(255, 255, 255, 0.3);
}

.profile-name {
  font-size: 25px;
  font-weight: 700;
  margin-bottom: 8px;
  overflow-wrap: anywhere;
}

.profile-label {
  color: #cbd5e1;
  font-size: 14px;
}

.sidebar-section {
  margin-bottom: 35px;
}

.sidebar-title {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 2px;
  padding-bottom: 12px;
  margin-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.25);
}

.contact-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 20px;
  font-size: 14px;
  overflow-wrap: anywhere;
}

.contact-label {
  color: #a9c2df;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.contact-item a {
  color: white;
  text-decoration: none;
}

.contact-item a:hover {
  text-decoration: underline;
}

.back-link {
  display: inline-block;
  margin-top: auto;
  padding-top: 25px;
  color: white;
  text-decoration: none;
  font-size: 14px;
}

.back-link:hover {
  color: #bfdbfe;
}

/* MAIN CONTENT */

.cv-content {
  padding: 50px 45px 25px;
  display: flex;
  flex-direction: column;
}

.content-section {
  flex: 1;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 40px;
  padding-bottom: 15px;
  border-bottom: 2px solid #e2e8f0;
}

.section-heading h2 {
  margin: 0;
  color: #1e3a5f;
  font-size: 25px;
  font-weight: 700;
}

.section-icon {
  color: #3b82f6;
  font-size: 28px;
}

/* TIMELINE */

.timeline {
  position: relative;
  padding-left: 25px;
  border-left: 2px solid #dbeafe;
  margin-left: 8px;
}

.timeline-item {
  position: relative;
  padding-bottom: 35px;
}

.timeline-marker {
  position: absolute;
  left: -33px;
  top: 5px;
  width: 14px;
  height: 14px;
  background-color: #3b82f6;
  border: 3px solid white;
  border-radius: 50%;
  box-shadow: 0 0 0 2px #3b82f6;
}

.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 15px;
  flex-wrap: wrap;
}

.activity-year {
  color: #3b82f6;
  font-size: 13px;
  font-weight: 700;
}

.activity-title {
  color: #1e293b;
  font-size: 18px;
  font-weight: 700;
  margin: 8px 0 12px;
}

.activity-badge {
  background-color: #eff6ff;
  color: #1e40af;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
}

.activity-description {
  color: #64748b;
  font-size: 14px;
  line-height: 1.7;
  margin-top: 5px;
}

.activity-link {
  display: inline-block;
  color: #2563eb;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  margin-top: 5px;
}

.activity-link:hover {
  text-decoration: underline;
}

.empty-state {
  color: #64748b;
  background-color: #f8fafc;
  border-radius: 8px;
  padding: 25px;
  text-align: center;
}

.cv-footer {
  border-top: 1px solid #e2e8f0;
  margin-top: 35px;
  padding-top: 20px;
  text-align: center;
  color: #94a3b8;
  font-size: 12px;
}

/* RESPONSIVE */

@media (max-width: 768px) {
  .cv-container {
    grid-template-columns: 1fr;
  }

  .cv-sidebar {
    padding: 35px 25px;
  }

  .profile-section {
    margin-bottom: 30px;
  }

  .cv-content {
    padding: 35px 25px;
  }

  .activity-header {
    flex-direction: column;
  }
}
</style>
```
