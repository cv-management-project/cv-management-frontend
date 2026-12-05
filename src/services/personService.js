import api from './api'

export const getAllPersons = (page = 0, size = 20) => {
  return api.get('/persons', {
    params: { page, size },
  })
}

export const createPerson = (person) => {
  return api.post('/persons', person)
}
