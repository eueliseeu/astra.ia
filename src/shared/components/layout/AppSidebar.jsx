import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Flame,
  Globe,
  MessageSquare,
  MoreHorizontal,
  PanelLeftClose,
  Pencil,
  Pin,
  PinOff,
  Plus,
  Trash2,
} from 'lucide-react'
import { ROUTES } from '@/config/routes'
import { useAuth } from '@/features/auth/context/AuthContext'
import { MAX_PINNED_CHATS, TITLE_MAX } from '@/features/chat/constants/limits'
import {
  deleteChat,
  renameChat,
  setChatPinned,
  subscribeToUserChats,
} from '@/features/chat/services/chatService'
import Logo from '@/shared/components/Logo'
import SidebarUserMenu from './SidebarUserMenu'

const NAV_ITEMS = [
  {
    id: 'novo',
    label: 'Novo',
    to: ROUTES.DASHBOARD,
    icon: Plus,
  },
  {
    id: 'personalizacao',
    label: 'Personalização',
    to: ROUTES.PERSONALIZATION,
    icon: Flame,
  },
  {
    id: 'global',
    label: 'Global',
    to: ROUTES.GLOBAL,
    icon: Globe,
  },
]

const MENU_WIDTH = 176
const MENU_MAX_HEIGHT = 170

function getTimeMs(timestamp) {
  if (timestamp?.toMillis) return timestamp.toMillis()
  if (timestamp?.seconds) return timestamp.seconds * 1000
  return 0
}

export default function AppSidebar({
  onCollapse,
  activeChatId,
  onSelectChat,
  onNewChat,
  onNavigate,
  onExpand,
  collapsed = false,
  mobileOpen = false,
}) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [chats, setChats] = useState([])

  const [menu, setMenu] = useState(null) 
  const [editingId, setEditingId] = useState(null)
  const [editValue, setEditValue] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const finishedEditRef = useRef(false)

  useEffect(() => {
    if (!user?.uid) {
      setChats([])
      return undefined
    }
    return subscribeToUserChats(user.uid, setChats)
  }, [user?.uid])

  useEffect(() => {
    if (!menu) return undefined

    const handleClick = (event) => {
      if (!event.target.closest('[data-chat-menu]')) setMenu(null)
    }

    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [menu])

  const pinnedChats = chats
    .filter((chat) => chat.pinned)
    .sort((a, b) => getTimeMs(b.pinnedAt) - getTimeMs(a.pinnedAt))
  const recentChats = chats.filter((chat) => !chat.pinned)
  const pinLimitReached = pinnedChats.length >= MAX_PINNED_CHATS

  const menuChat = menu ? chats.find((chat) => chat.id === menu.chatId) : null

  const handleSelectChat = (chatId) => {
    if (onSelectChat) {
      onSelectChat(chatId)
    } else {
      navigate(ROUTES.DASHBOARD, { state: { chatId } })
    }
    onNavigate?.()
  }

  const openMenu = (event, chatId) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const top = Math.min(rect.bottom + 4, window.innerHeight - MENU_MAX_HEIGHT)

    setMenu((current) =>
      current?.chatId === chatId
        ? null
        : { chatId, top, left: rect.right - MENU_WIDTH },
    )
  }

  const startRename = (chat) => {
    finishedEditRef.current = false
    setMenu(null)
    setDeletingId(null)
    setEditingId(chat.id)
    setEditValue(chat.title || '')
  }

  const cancelRename = () => {
    finishedEditRef.current = true
    setEditingId(null)
  }

  const commitRename = async (chat) => {
    if (finishedEditRef.current) return
    finishedEditRef.current = true
    setEditingId(null)

    const nextTitle = editValue.trim()
    if (!nextTitle || nextTitle === chat.title) return

    try {
      await renameChat(chat.id, nextTitle)
    } catch (error) {
      console.error('[Firestore] renomear chat:', error)
    }
  }

  const startDelete = (chat) => {
    setMenu(null)
    setEditingId(null)
    setDeletingId(chat.id)
  }

  const confirmDelete = async (chat) => {
    setDeletingId(null)

    if (activeChatId === chat.id) onNewChat?.()

    try {
      await deleteChat(chat.id)
    } catch (error) {
      console.error('[Firestore] excluir chat:', error)
    }
  }

  const togglePin = async (chat) => {
    setMenu(null)

    if (!chat.pinned && pinLimitReached) return

    try {
      await setChatPinned(chat.id, !chat.pinned)
    } catch (error) {
      console.error('[Firestore] fixar chat:', error)
    }
  }

  const renderChat = (chat) => {
    const isActive = activeChatId === chat.id

    if (editingId === chat.id) {
      return (
        <li key={chat.id} className="px-1 py-0.5">
          <input
            autoFocus
            value={editValue}
            maxLength={TITLE_MAX}
            onChange={(event) => setEditValue(event.target.value)}
            onFocus={(event) => event.target.select()}
            onBlur={() => commitRename(chat)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') commitRename(chat)
              if (event.key === 'Escape') cancelRename()
            }}
            className="h-8 w-full rounded-lg border border-white/15 bg-astro-sidebar-hover px-2.5 text-[12px] text-white outline-none focus:border-astro-accent"
            aria-label="Novo nome da conversa"
          />
        </li>
      )
    }

    if (deletingId === chat.id) {
      return (
        <li
          key={chat.id}
          className="flex items-center justify-between gap-2 rounded-lg bg-astro-sidebar-hover px-2.5 py-1.5"
        >
          <span className="text-[12px] text-white/80">Excluir?</span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => confirmDelete(chat)}
              className="rounded-md bg-red-500/20 px-2 py-1 text-[11px] text-red-300 transition-colors hover:bg-red-500/30"
            >
              Sim
            </button>
            <button
              type="button"
              onClick={() => setDeletingId(null)}
              className="rounded-md px-2 py-1 text-[11px] text-white/70 transition-colors hover:bg-white/10"
            >
              Não
            </button>
          </div>
        </li>
      )
    }

    return (
      <li key={chat.id} className="group relative">
        <button
          type="button"
          onClick={() => handleSelectChat(chat.id)}
          className={`flex w-full items-center gap-2.5 rounded-lg py-2 pl-2.5 pr-8 text-left text-[12px] transition-colors ${
            isActive
              ? 'bg-astro-sidebar-active text-white'
              : 'text-white/70 hover:bg-astro-sidebar-hover hover:text-white'
          }`}
        >
          {chat.pinned ? (
            <Pin
              className="size-3.5 shrink-0 text-astro-greeting"
              strokeWidth={1.75}
            />
          ) : (
            <MessageSquare
              className="size-3.5 shrink-0 opacity-60"
              strokeWidth={1.75}
            />
          )}
          <span className="truncate">{chat.title || 'Sem título'}</span>
        </button>

        <button
          type="button"
          data-chat-menu
          onClick={(event) => openMenu(event, chat.id)}
          className={`absolute right-1 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-white/60 transition-opacity hover:bg-white/10 hover:text-white focus:opacity-100 ${
            isActive || menu?.chatId === chat.id
              ? 'opacity-100'
              : 'opacity-0 group-hover:opacity-100'
          }`}
          aria-label="Opções da conversa"
          title="Opções"
        >
          <MoreHorizontal className="size-4" strokeWidth={1.75} />
        </button>
      </li>
    )
  }

  const isNavItemActive = (id, to) =>
    id === 'novo' ? pathname === to && !activeChatId : pathname === to

  const sidebarLayoutClass = mobileOpen
    ? 'fixed inset-y-0 left-0 z-50 flex w-60 max-w-[85vw] px-3'
    : collapsed
      ? 'flex w-14 px-2'
      : 'hidden w-60 px-3 md:flex'

  return (
    <aside
      className={`${sidebarLayoutClass} h-dvh shrink-0 flex-col border-r border-white/5 bg-astro-sidebar py-5`}
    >
      <div
        className={`mb-6 flex items-center gap-2 ${
          collapsed ? 'justify-center' : 'justify-between px-2'
        }`}
      >
        {collapsed ? (
          <button
            type="button"
            onClick={onExpand}
            className="flex size-8 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-astro-sidebar-hover hover:text-white"
            aria-label="Expandir menu"
            title="Expandir menu"
          >
            <Logo collapsed />
          </button>
        ) : (
          <>
            <Logo />
            <button
              type="button"
              onClick={onCollapse}
              className="flex size-8 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-astro-sidebar-hover hover:text-white"
              aria-label="Recolher menu"
              title="Recolher menu"
            >
              <PanelLeftClose className="size-4" strokeWidth={1.75} />
            </button>
          </>
        )}
      </div>

      <nav
        className={`flex flex-col ${
          collapsed ? 'items-center gap-2' : 'gap-1'
        }`}
      >
        {NAV_ITEMS.map(({ id, label, to, icon: Icon }) => {
          const isActive = isNavItemActive(id, to)
          return (
            <Link
              key={id}
              to={to}
              onClick={() => {
                if (id === 'novo' && onNewChat) onNewChat()
                onNavigate?.()
              }}
              title={collapsed ? label : undefined}
              aria-label={collapsed ? label : undefined}
              className={`flex ${
                collapsed
                  ? 'size-9 items-center justify-center rounded-xl'
                  : 'h-9 items-center gap-2.5 rounded-lg px-3 text-[13px]'
              } transition-colors ${
                isActive
                  ? 'bg-astro-sidebar-active text-white'
                  : 'text-white/80 hover:bg-astro-sidebar-hover hover:text-white'
              }`}
            >
              <Icon className="size-4 shrink-0" strokeWidth={1.75} />
              {!collapsed && <span>{label}</span>}
            </Link>
          )
        })}
        {collapsed && (
          <button
            type="button"
            onClick={onExpand}
            className="flex size-9 items-center justify-center rounded-xl text-white/70 transition-colors hover:bg-astro-sidebar-hover hover:text-white"
            aria-label="Conversas recentes"
            title="Conversas recentes"
          >
            <MessageSquare className="size-4" strokeWidth={1.75} />
          </button>
        )}
      </nav>

      {!collapsed && (
        <div
          className="mt-8 min-h-0 flex-1 overflow-y-auto px-1"
          onScroll={() => setMenu(null)}
        >
          {pinnedChats.length > 0 && (
            <section className="mb-4">
              <div className="mb-2 flex items-center justify-between px-2">
                <span className="text-[11px] font-medium tracking-wide text-astro-muted">
                  Fixadas
                </span>
                <span className="text-[10px] tabular-nums text-white/30">
                  {pinnedChats.length}/{MAX_PINNED_CHATS}
                </span>
              </div>

              <ul className="flex flex-col gap-0.5">
                {pinnedChats.map(renderChat)}
              </ul>
            </section>
          )}

          <section>
            <div className="mb-2 px-2">
              <span className="text-[11px] font-medium tracking-wide text-astro-muted">
                Conversas Recentes
              </span>
            </div>

            <ul className="flex flex-col gap-0.5">
              {chats.length === 0 ? (
                <li className="px-2 py-2 text-[12px] text-white/30">
                  Nenhuma conversa ainda
                </li>
              ) : (
                recentChats.map(renderChat)
              )}
            </ul>
          </section>
        </div>
      )}

      <SidebarUserMenu collapsed={collapsed} />

      {menu && menuChat && (
        <div
          data-chat-menu
          style={{ top: menu.top, left: menu.left, width: MENU_WIDTH }}
          className="fixed z-50 rounded-xl border border-white/10 bg-[#1e1e1e] p-1 shadow-xl"
        >
          <button
            type="button"
            onClick={() => togglePin(menuChat)}
            disabled={!menuChat.pinned && pinLimitReached}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-white/80 transition-colors hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-white/80"
          >
            {menuChat.pinned ? (
              <PinOff className="size-3.5" strokeWidth={1.75} />
            ) : (
              <Pin className="size-3.5" strokeWidth={1.75} />
            )}
            {menuChat.pinned ? 'Desafixar' : 'Fixar'}
          </button>

          {!menuChat.pinned && pinLimitReached && (
            <p className="px-2.5 pb-1.5 text-[10px] leading-snug text-white/35">
              Limite de {MAX_PINNED_CHATS} fixadas. Desafixe uma para fixar
              outra.
            </p>
          )}

          <button
            type="button"
            onClick={() => startRename(menuChat)}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-white/80 transition-colors hover:bg-white/5 hover:text-white"
          >
            <Pencil className="size-3.5" strokeWidth={1.75} />
            Renomear
          </button>

          <button
            type="button"
            onClick={() => startDelete(menuChat)}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-red-400 transition-colors hover:bg-red-500/10"
          >
            <Trash2 className="size-3.5" strokeWidth={1.75} />
            Excluir
          </button>
        </div>
      )}
    </aside>
  )
}
