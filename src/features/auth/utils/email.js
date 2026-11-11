const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const normalizeEmail = (email) => String(email).trim().toLowerCase()

export const isValidEmail = (email) => EMAIL_PATTERN.test(email)
