import { useRef } from 'react'
import { useAuth } from '@/features/auth/context/AuthContext'
import { BookOpen, Brain, CalendarDays } from 'lucide-react'
import ChatComposer from './ChatComposer'
import ChatGreeting from './ChatGreeting'
import ChatMessageList from './ChatMessageList'

const STARTER_PROMPTS = [
  {
    icon: BookOpen,
    title: 'Entender um assunto novo',
    prompt: 'Quero entender um assunto passo a passo.',
  },
  {
    icon: Brain,
    title: 'Revisar o que estou estudando',
    prompt: 'Me ajude a revisar um conteúdo com perguntas.',
  },
  {
    icon: CalendarDays,
    title: 'Organizar meu plano de estudos',
    prompt: 'Me ajude a montar um plano de estudos.',
  },
]

export default function ChatView({
  messages,
  draft,
  setDraft,
  personalization,
  setPersonalization,
  isSending,
  error,
  workingSeconds,
  hasStarted,
  sendMessage,
  likeMessage,
  dislikeMessage,
  sendFollowUp,
}) {
  const { user } = useAuth()
  const composerInputRef = useRef(null)

  const renderComposer = (isWelcome = false) => (
    <ChatComposer
      value={draft}
      onChange={setDraft}
      onSubmit={sendMessage}
      isSending={isSending}
      personalization={personalization}
      onPersonalizationChange={setPersonalization}
      inputRef={composerInputRef}
      isWelcome={isWelcome}
    />
  )

  const handleStarterPrompt = (prompt) => {
    setDraft(prompt)
    window.requestAnimationFrame(() => composerInputRef.current?.focus())
  }

  const errorMessage = error && (
    <p className="my-2 max-w-[40rem] text-xs text-red-400" role="alert">
      {error}
    </p>
  )

  if (!hasStarted) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center overflow-y-auto bg-astro-panel px-4 py-10 sm:px-6">
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
          <div className="mb-3">
            <ChatGreeting user={user} />
          </div>
          <p className="mb-7 text-center text-sm text-white/50">
            Aprenda, revise e explore no seu ritmo.
          </p>
          {renderComposer(true)}
          {errorMessage}
          <section className="mt-5 w-full max-w-[48rem]">
            <div className="flex flex-col gap-0.5">
              {STARTER_PROMPTS.map(
                ({ icon: Icon, title, prompt }) => (
                  <button
                    key={title}
                    type="button"
                    onClick={() => handleStarterPrompt(prompt)}
                    className="group flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm text-white/55 transition-colors hover:bg-white/[0.04] hover:text-white/90"
                  >
                    <Icon
                      className="size-4 shrink-0 text-white/45 transition-colors group-hover:text-astro-greeting"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{title}</span>
                  </button>
                ),
              )}
            </div>
          </section>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full w-full flex-col bg-astro-panel">
      <ChatMessageList
        messages={messages}
        isSending={isSending}
        workingSeconds={workingSeconds}
        onLike={likeMessage}
        onDislike={dislikeMessage}
        onFollowUp={sendFollowUp}
      />
      <div className="flex shrink-0 flex-col items-center px-4 pb-5 pt-2">
        {errorMessage}
        {renderComposer()}
      </div>
    </div>
  )
}
