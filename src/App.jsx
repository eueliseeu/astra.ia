import { useEffect, useState } from 'react'
import { LockKeyhole } from 'lucide-react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import GuestRoute from '@/features/auth/components/GuestRoute'
import ProtectedRoute from '@/features/auth/components/ProtectedRoute'
import LoginPage from '@/features/auth/pages/LoginPage'
import GlobalPage from '@/features/chat/pages/GlobalPage'
import PersonalizationPage from '@/features/chat/pages/PersonalizationPage'
import DashboardPage from '@/features/dashboard/pages/DashboardPage'

const CONTENT_PROTECTION_ENABLED =
  import.meta.env.VITE_CONTENT_PROTECTION_ENABLED?.toLowerCase() !== 'false'

export default function App() {
  const [contextMenu, setContextMenu] = useState(null)

  useEffect(() => {
    if (!CONTENT_PROTECTION_ENABLED) return undefined

    document.documentElement.classList.add('content-protection-enabled')

    const isEditable = (target) =>
      target instanceof Element &&
      target.closest('input, textarea, [contenteditable="true"]')

    const handleContextMenu = (event) => {
      if (isEditable(event.target)) return

      event.preventDefault()
      setContextMenu({
        left: Math.max(8, Math.min(event.clientX, window.innerWidth - 280)),
        top: Math.max(8, Math.min(event.clientY, window.innerHeight - 64)),
      })
    }

    const handleCopy = (event) => {
      if (!isEditable(event.target)) event.preventDefault()
    }

    const handleKeyDown = (event) => {
      const key = event.key.toLowerCase()
      const hasModifier = event.ctrlKey || event.metaKey
      const blockedShortcut =
        event.key === 'F12' ||
        (hasModifier &&
          (['p', 'u', 's'].includes(key) ||
            (event.shiftKey && ['i', 'j', 'c'].includes(key))))

      if (blockedShortcut) {
        event.preventDefault()
        event.stopPropagation()
      }

      if (event.key === 'Escape') setContextMenu(null)
    }

    const closeContextMenu = () => setContextMenu(null)

    document.addEventListener('contextmenu', handleContextMenu, true)
    document.addEventListener('copy', handleCopy, true)
    document.addEventListener('keydown', handleKeyDown, true)
    document.addEventListener('click', closeContextMenu)

    return () => {
      document.documentElement.classList.remove('content-protection-enabled')
      document.removeEventListener('contextmenu', handleContextMenu, true)
      document.removeEventListener('copy', handleCopy, true)
      document.removeEventListener('keydown', handleKeyDown, true)
      document.removeEventListener('click', closeContextMenu)
    }
  }, [])

  return (
    <>
      <Routes>
        <Route
          path={ROUTES.HOME}
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />
        <Route
          path={ROUTES.LOGIN}
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />
        <Route
          path={ROUTES.DASHBOARD}
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.PERSONALIZATION}
          element={
            <ProtectedRoute>
              <PersonalizationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.GLOBAL}
          element={
            <ProtectedRoute>
              <GlobalPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
      {contextMenu && (
        <div
          role="status"
          className="fixed z-[100] flex w-72 items-center gap-2 rounded-lg border border-white/10 bg-[#242424] px-3 py-2 text-xs text-white/75 shadow-xl"
          style={{ left: contextMenu.left, top: contextMenu.top }}
        >
          <LockKeyhole className="size-3.5 text-white/50" aria-hidden="true" />
          Cópia e impressão pelo navegador estão desativadas
        </div>
      )}
    </>
  )
}
