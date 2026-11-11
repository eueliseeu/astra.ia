export function getAvatarUrl(seed, size = 64) {
  const value = encodeURIComponent(String(seed || 'user').trim() || 'user')
  return `https://api.dicebear.com/9.x/thumbs/svg?seed=${value}&size=${size}`
}
