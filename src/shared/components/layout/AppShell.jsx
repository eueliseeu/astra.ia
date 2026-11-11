import { PanelLeftOpen } from 'lucide-react'
import { useSidebarCollapsed } from '@/shared/hooks/useSidebarCollapsed'
import AppSidebar from './AppSidebar'

export default function AppShell({
  children,
  activeChatId,
  onSelectChat,
  onNewChat,
}) {
  const [collapsed, setCollapsed] = useSidebarCollapsed()

  return (
    <div className="relative flex h-dvh overflow-hidden bg-astro-panel">
      {collapsed ? (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="absolute left-4 top-4 z-10 flex size-9 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/5 hover:text-white"
          aria-label="Mostrar menu"
          title="Mostrar menu"
        >
          <PanelLeftOpen className="size-4" strokeWidth={1.75} />
        </button>
      ) : (
        <AppSidebar
          onCollapse={() => setCollapsed(true)}
          activeChatId={activeChatId}
          onSelectChat={onSelectChat}
          onNewChat={onNewChat}
        />
      )}
      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {children}
      </main>
    </div>
  )
}
