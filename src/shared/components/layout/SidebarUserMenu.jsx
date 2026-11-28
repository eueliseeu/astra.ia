import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronUp, LogOut } from 'lucide-react'
import { ROUTES } from '@/config/routes'
import { useAuth } from '@/features/auth/context/AuthContext'
import {
  TOKEN_LIMIT,
  TOKEN_LIMIT_ENABLED,
  TOKEN_WINDOW_MS,
} from '@/features/chat/constants/tokenUsage'
import {
  normalizeTokenUsage,
  subscribeToTokenUsage,
} from '@/features/chat/services/tokenUsageService'
import { getAvatarUrl } from '@/shared/utils/avatar'

function formatResetTime(limitReachedAt, now) {
  if (!limitReachedAt) {
    return 'Renova 24h após atingir o limite'
  }

  const remainingMinutes = Math.ceil(
    Math.max(0, limitReachedAt + TOKEN_WINDOW_MS - now) / 60_000,
  )
  if (remainingMinutes === 0) return 'Limite renovado'

  const hours = Math.floor(remainingMinutes / 60)
  const minutes = remainingMinutes % 60
  return `Renova em ${hours}h ${minutes}min`
}

export default function SidebarUserMenu({ collapsed = false }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const [tokenUsage, setTokenUsage] = useState({
    usedTokens: 0,
    limitReachedAt: null,
  })
  const [now, setNow] = useState(() => Date.now())
  const menuRef = useRef(null)

  useEffect(() => {
    if (!TOKEN_LIMIT_ENABLED || !user?.uid) return undefined
    return subscribeToTokenUsage(user.uid, setTokenUsage)
  }, [user?.uid])

  useEffect(() => {
    if (!TOKEN_LIMIT_ENABLED || !isOpen) return undefined

    const timer = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(timer)
  }, [isOpen])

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
  const currentUsage = normalizeTokenUsage(tokenUsage, now)
  const usagePercent = Math.min(
    100,
    (currentUsage.usedTokens / TOKEN_LIMIT) * 100,
  )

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
          {TOKEN_LIMIT_ENABLED && (
            <div className="border-b border-white/10 px-3 py-3">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="text-white/65">Tokens do plano Free</span>
                <span className="tabular-nums text-white/80">
                  {currentUsage.usedTokens.toLocaleString('pt-BR')} /{' '}
                  {TOKEN_LIMIT.toLocaleString('pt-BR')}
                </span>
              </div>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"
                role="progressbar"
                aria-label="Uso de tokens do plano Free"
                aria-valuemin={0}
                aria-valuemax={TOKEN_LIMIT}
                aria-valuenow={currentUsage.usedTokens}
              >
                <div
                  className="h-full rounded-full bg-astro-greeting transition-[width]"
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
              <p className="mt-2 text-[10px] text-white/40">
                {formatResetTime(currentUsage.limitReachedAt, now)}
              </p>
            </div>
          )}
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
        onClick={() => {
          setNow(Date.now())
          setIsOpen((current) => !current)
        }}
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
            <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-white/65">
              {TOKEN_LIMIT_ENABLED ? 'Free' : 'Pro'}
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
