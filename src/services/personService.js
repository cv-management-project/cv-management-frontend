import api from './api'

export const getAllPersons = (page = 0, size = 20, q = '') => {
  return api.get('/persons', {
    params: { page, size, q: q || undefined },
  })
}
export const getPersonById = (id) => {
  return api.get(`/persons/${id}`)
}

export const createPerson = (person) => {
  return api.post('/persons', person)
}
