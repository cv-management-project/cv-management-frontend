const EMAIL_REQUIRED_MESSAGE = "L'email est obligatoire."

export const EMAIL_MESSAGE = 'Veuillez saisir un email valide, par exemple nom@exemple.com.'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const emailError = (value) => {
  const email = value.trim()
  if (!email) return EMAIL_REQUIRED_MESSAGE
  return EMAIL_PATTERN.test(email) ? null : EMAIL_MESSAGE
}
