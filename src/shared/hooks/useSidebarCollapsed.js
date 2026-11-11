import { useEffect, useState } from 'react'

const STORAGE_KEY = 'astro-sidebar-collapsed'

function readStoredValue() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

export function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(readStoredValue)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(collapsed))
    } catch {
      undefined
    }
  }, [collapsed])

  return [collapsed, setCollapsed]
}
