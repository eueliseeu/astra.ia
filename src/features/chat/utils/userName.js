export const USER_NAME_KEY = 'astro-chat-user-name'
export const USER_NAME_MAX = 30

export function readStoredUserName() {
  try {
    return localStorage.getItem(USER_NAME_KEY)?.trim() || ''
  } catch {
    return ''
  }
}

export function saveUserName(name) {
  try {
    const trimmed = name.trim().slice(0, USER_NAME_MAX)

    if (trimmed) {
      localStorage.setItem(USER_NAME_KEY, trimmed)
    } else {
      localStorage.removeItem(USER_NAME_KEY)
    }
  } catch {
    undefined
  }
}
