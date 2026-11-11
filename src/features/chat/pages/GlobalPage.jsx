import { useEffect, useMemo, useState } from 'react'
import { Globe } from 'lucide-react'
import { useAuth } from '@/features/auth/context/AuthContext'
import AppShell from '@/shared/components/layout/AppShell'
import { getAvatarUrl } from '@/shared/utils/avatar'
import { formatTimeAgo } from '@/shared/utils/time'
import {
  GLOBAL_SEARCH_MAX_VISIBLE,
  GLOBAL_SEARCH_TTL_MS,
} from '../constants/limits'
import { subscribeToGlobalSearches } from '../services/chatService'

function getCreatedAtMs(item) {
  const { createdAt } = item
  if (createdAt?.toMillis) return createdAt.toMillis()
  if (createdAt?.seconds) return createdAt.seconds * 1000
  return Date.now()
}

export default function GlobalPage() {
  const { user } = useAuth()
  const [searches, setSearches] = useState(null) 
  const [hasError, setHasError] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    return subscribeToGlobalSearches(
      (items) => {
        setHasError(false)
        setSearches(items)
      },
      () => {
        setHasError(true)
        setSearches([])
      },
    )
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000)
    return () => window.clearInterval(timer)
  }, [])

  const visibleSearches = useMemo(() => {
    if (!searches) return null

    const seenUsers = new Set()
    const result = []

    for (const item of searches) {
      if (seenUsers.has(item.userId)) continue

      const createdAtMs = getCreatedAtMs(item)
      if (now - createdAtMs >= GLOBAL_SEARCH_TTL_MS) continue

      seenUsers.add(item.userId)
      result.push({ ...item, createdAtMs })

      if (result.length >= GLOBAL_SEARCH_MAX_VISIBLE) break
    }

    return result
  }, [searches, now])

  return (
    <AppShell>
      <div className="h-full w-full overflow-y-auto pb-10 pl-6 pr-6 pt-24 md:pl-[150px]">
        <div className="w-full max-w-2xl">
          <div className="flex items-center gap-2.5">
            <Globe className="size-5 text-astro-greeting" strokeWidth={1.5} />
            <h1 className="font-serif text-2xl text-astro-greeting">
              Pesquisas Globais
            </h1>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-white/60">
            Veja o que as pessoas estão perguntando na Astro.ia agora.
          </p>

          <ul className="mt-6 flex flex-col gap-2">
            {visibleSearches === null && (
              <li className="px-1 py-2 text-sm text-white/35">Carregando...</li>
            )}

            {hasError && (
              <li
                className="rounded-2xl border border-red-400/20 bg-red-500/5 px-4 py-3 text-sm text-red-300"
                role="alert"
              >
                Não foi possível carregar as pesquisas. Verifique as regras do
                Firestore para a coleção globalSearches.
              </li>
            )}

            {visibleSearches?.length === 0 && !hasError && (
              <li className="px-1 py-2 text-sm text-white/35">
                Nenhuma pesquisa nos últimos 5 minutos. Envie uma mensagem no
                chat para ela aparecer aqui.
              </li>
            )}

            {visibleSearches?.map((item) => {
              const isMine = item.userId === user?.uid

              return (
                <li
                  key={item.id}
                  className="flex items-start gap-3 rounded-2xl border border-white/5 bg-[#1a1a1a] px-4 py-3"
                >
                  <img
                    src={getAvatarUrl(item.userId, 64)}
                    alt=""
                    className="size-8 shrink-0 rounded-full bg-astro-sidebar-active ring-1 ring-white/10"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-white/90">
                      {item.content}
                    </p>

                    <p className="mt-1.5 flex items-center gap-2 text-xs text-white/35">
                      <span>Solicitado {formatTimeAgo(item.createdAtMs, now)}</span>
                      {isMine && (
                        <span className="rounded-full bg-astro-accent/15 px-2 py-0.5 text-[10px] text-astro-greeting">
                          Você
                        </span>
                      )}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </AppShell>
  )
}
