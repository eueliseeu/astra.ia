export const PERSONALIZATION_KEY = 'astro-chat-personalization'
export const USER_NAME_KEY = 'astro-chat-user-name'
export const USER_NAME_MAX = 20

const keyFor = (baseKey, uid) => `${baseKey}:${uid}`

function readSetting(baseKey, uid) {
  if (!uid) return ''

  try {
    return localStorage.getItem(keyFor(baseKey, uid)) || ''
  } catch {
    return ''
  }
}

function writeSetting(baseKey, uid, value) {
  if (!uid) return

  try {
    if (value) {
      localStorage.setItem(keyFor(baseKey, uid), value)
    } else {
      localStorage.removeItem(keyFor(baseKey, uid))
    }
  } catch {
    undefined
  }
}

export function readPersonalization(uid) {
  return readSetting(PERSONALIZATION_KEY, uid)
}

export function savePersonalization(uid, value) {
  writeSetting(PERSONALIZATION_KEY, uid, value)
}

export function readUserName(uid) {
  return readSetting(USER_NAME_KEY, uid).trim()
}

export function saveUserName(uid, name) {
  writeSetting(USER_NAME_KEY, uid, name.trim().slice(0, USER_NAME_MAX))
}

try {
  localStorage.removeItem(PERSONALIZATION_KEY)
  localStorage.removeItem(USER_NAME_KEY)
} catch {
  undefined
}
