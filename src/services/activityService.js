import api from './api'

export const NATURE_LABELS = {
  EXPERIENCE: 'Expérience professionnelle',
  FORMATION: 'Formation',
  PROJET: 'Projet',
  AUTRE: 'Autre',
}

export const getActivities = (personId) => {
  return api.get(`/persons/${personId}/activities`)
}

export const createActivity = (personId, activity) => {
  return api.post(`/persons/${personId}/activities`, activity)
}

export const updateActivity = (personId, activityId, activity) => {
  return api.put(`/persons/${personId}/activities/${activityId}`, activity)
}

export const deleteActivity = (personId, activityId) => {
  return api.delete(`/persons/${personId}/activities/${activityId}`)
}
