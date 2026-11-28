import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ChatView from '@/features/chat/components/ChatView'
import { useChat } from '@/features/chat/hooks/useChat'
import AppShell from '@/shared/components/layout/AppShell'

export default function DashboardPage() {
  const location = useLocation()
  const navigate = useNavigate()

  // Chat escolhido na sidebar quando o usuário estava em outra página
  const [initialChatId] = useState(() => location.state?.chatId ?? null)
  const chat = useChat(initialChatId)

  // Limpa o aviso da rota depois de usar, para um F5 não reabrir o mesmo chat
  useEffect(() => {
    if (location.state?.chatId) {
      navigate(location.pathname, { replace: true, state: null })
    }
  }, [location.pathname, location.state, navigate])

  return (
    <AppShell
      activeChatId={chat.chatId}
      headerTitle={
        chat.chatTitle || (chat.chatId ? 'Conversa' : 'Nova conversa')
      }
      onSelectChat={chat.openChat}
      onNewChat={chat.startNewChat}
    >
      <ChatView
        messages={chat.messages}
        draft={chat.draft}
        setDraft={chat.setDraft}
        personalization={chat.personalization}
        setPersonalization={chat.setPersonalization}
        isSending={chat.isSending}
        error={chat.error}
        workingSeconds={chat.workingSeconds}
        hasStarted={chat.hasStarted}
        sendMessage={chat.sendMessage}
        likeMessage={chat.likeMessage}
        dislikeMessage={chat.dislikeMessage}
        sendFollowUp={chat.sendMessage}
      />
    </AppShell>
  )
}
