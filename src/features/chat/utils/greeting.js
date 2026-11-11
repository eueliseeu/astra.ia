import { readUserName } from './userSettings'

export function getGreetingLabel(date = new Date()) {
  const hour = date.getHours()
  if (hour >= 5 && hour < 12) return 'Bom dia'
  if (hour >= 12 && hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

export function getAuthFirstName(user) {
  if (!user) return 'estudante'
  if (user.name && !user.name.includes('@')) {
    return user.name.split(' ')[0]
  }
  const fromEmail = user.email?.split('@')[0]
  if (!fromEmail) return 'estudante'
  return fromEmail.charAt(0).toUpperCase() + fromEmail.slice(1)
}

export function getDisplayFirstName(user) {
  const custom = readUserName(user?.uid)
  if (custom) return custom
  return getAuthFirstName(user)
}
