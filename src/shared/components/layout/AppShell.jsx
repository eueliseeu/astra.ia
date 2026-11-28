import { useEffect, useState } from 'react'
import { PanelLeftOpen } from 'lucide-react'
import { useSidebarCollapsed } from '@/shared/hooks/useSidebarCollapsed'
import AppSidebar from './AppSidebar'

export default function AppShell({
  children,
  activeChatId,
  onSelectChat,
  onNewChat,
  headerTitle,
}) {
  const [collapsed, setCollapsed] = useSidebarCollapsed()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const closeMenuOnDesktop = () => {
      if (window.matchMedia('(min-width: 768px)').matches) {
        setMobileMenuOpen(false)
      }
    }

    window.addEventListener('resize', closeMenuOnDesktop)
    return () => window.removeEventListener('resize', closeMenuOnDesktop)
  }, [])

  const handleSelectChat = (chatId) => {
    onSelectChat?.(chatId)
    setMobileMenuOpen(false)
  }

  const handleNewChat = () => {
    onNewChat?.()
    setMobileMenuOpen(false)
  }

  const expandSidebar = () => {
    setCollapsed(false)
    if (window.matchMedia('(max-width: 767px)').matches) {
      setMobileMenuOpen(true)
    }
  }

  const collapseSidebar = () => {
    setCollapsed(true)
    setMobileMenuOpen(false)
  }

  return (
    <div className="relative flex h-dvh overflow-hidden bg-astro-panel">
      {mobileMenuOpen && (
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          aria-label="Fechar menu"
        />
      )}
      <AppSidebar
        collapsed={collapsed && !mobileMenuOpen}
        mobileOpen={mobileMenuOpen}
        onCollapse={collapseSidebar}
        onExpand={expandSidebar}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onNavigate={() => setMobileMenuOpen(false)}
      />
      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {headerTitle ? (
          <header className="relative z-20 flex h-12 shrink-0 items-center gap-3 border-b border-white/5 bg-astro-panel/85 px-4 shadow-[0_8px_24px_rgba(0,0,0,0.32)] backdrop-blur-md after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-4 after:bg-gradient-to-b after:from-astro-panel/80 after:to-transparent after:content-['']">
            {!collapsed && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/5 hover:text-white md:hidden"
                aria-label="Abrir menu"
                title="Abrir menu"
              >
                <PanelLeftOpen className="size-4" strokeWidth={1.75} />
              </button>
            )}
            <h1 className="min-w-0 truncate text-[13px] font-medium text-white/90">
              {headerTitle}
            </h1>
          </header>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="absolute left-3 top-3 z-20 flex size-9 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/5 hover:text-white md:hidden"
              aria-label="Abrir menu"
              title="Abrir menu"
            >
              <PanelLeftOpen className="size-4" strokeWidth={1.75} />
            </button>
          )
        )}
        {headerTitle ? (
          <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
        ) : (
          children
        )}
      </main>
    </div>
  )
}
