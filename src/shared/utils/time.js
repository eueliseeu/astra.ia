export function formatTimeAgo(timestampMs, now = Date.now()) {
  const seconds = Math.max(0, Math.floor((now - timestampMs) / 1000))

  if (seconds < 60) return 'agora mesmo'

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) {
    return `há ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`
  }

  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    return `há ${hours} ${hours === 1 ? 'hora' : 'horas'}`
  }

  const days = Math.floor(hours / 24)
  if (days < 7) {
    return `há ${days} ${days === 1 ? 'dia' : 'dias'}`
  }

  return `em ${new Date(timestampMs).toLocaleDateString('pt-BR')}`
}
