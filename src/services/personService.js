import api from './api'

export const getAllPersons = (page = 0, size = 20) => {
  return api.get('/persons', {
    params: { page, size },
  })
}
export const getPersonById = (id) => {
  return api.get(`/persons/${id}`)
}

export const createPerson = (person) => {
  return api.post('/persons', person)
}

export const getPersonActivities = (personId) => {
  return api.get(`/persons/${personId}/activities`)
}
