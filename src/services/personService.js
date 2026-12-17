import api from './api'

export const getAllPersons = (page = 0, size = 20, q = '', field = 'ALL') => {
  return api.get('/persons', {
    params: { page, size, q: q || undefined, field: q ? field : undefined },
  })
}
export const getPersonById = (id) => {
  return api.get(`/persons/${id}`)
}

export const createPerson = (person) => {
  return api.post('/persons', person)
}

export const updatePerson = (id, person) => {
  return api.put(`/persons/${id}`, person)
}
