import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronUp, LogOut } from 'lucide-react'
import { ROUTES } from '@/config/routes'
import { useAuth } from '@/features/auth/context/AuthContext'
import { getAvatarUrl } from '@/shared/utils/avatar'

export default function SidebarUserMenu({ collapsed = false }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined

    const handlePointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  useEffect(() => {
    setIsOpen(false)
  }, [collapsed])

  if (!user) return null

  const displayName = user.name || user.email?.split('@')[0] || 'Usuário'
  const displayEmail = user.email || ''
  const avatarSeed = user.uid || user.email || displayName

  const handleLogout = async () => {
    setIsOpen(false)
    await logout()
    navigate(ROUTES.LOGIN, { replace: true })
  }

  return (
    <div ref={menuRef} className="relative mt-auto border-t border-white/5 pt-3">
      {isOpen && (
        <div
          className={`absolute bottom-full mb-2 overflow-hidden rounded-xl border border-white/10 bg-astro-sidebar-active shadow-xl shadow-black/40 ${
            collapsed ? 'left-0 w-52' : 'left-0 right-0'
          }`}
        >
          <div className="border-b border-white/10 px-3 py-2.5">
            <p className="truncate text-[12px] font-medium text-white">{displayName}</p>
            <p className="mt-0.5 truncate text-[11px] text-white/50">{displayEmail}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-[12px] text-white/90 transition-colors hover:bg-white/5"
          >
            <LogOut className="size-3.5 shrink-0" strokeWidth={1.75} />
            <span>Sair</span>
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        title={displayName}
        className={`flex w-full items-center rounded-xl py-1.5 text-left transition-colors hover:bg-astro-sidebar-hover ${
          collapsed ? 'justify-center px-1' : 'gap-2 px-2'
        }`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        <img
          src={getAvatarUrl(avatarSeed, 48)}
          alt=""
          className="size-6 shrink-0 rounded-full bg-astro-sidebar-active ring-1 ring-white/10"
        />
        {!collapsed && (
          <>
            <span className="min-w-0 flex-1 truncate text-[12px] text-white/90">
              {displayName}
            </span>
            <ChevronUp
              className={`size-3.5 shrink-0 text-white/40 transition-transform ${
                isOpen ? 'rotate-0' : 'rotate-180'
              }`}
              strokeWidth={1.75}
            />
          </>
        )}
      </button>
    </div>
  )
}
