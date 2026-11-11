import { useAuth } from '@/features/auth/context/AuthContext'
import ChatComposer from './ChatComposer'
import ChatGreeting from './ChatGreeting'
import ChatMessageList from './ChatMessageList'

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
}) {
  const { user } = useAuth()

  const composer = (
    <ChatComposer
      value={draft}
      onChange={setDraft}
      onSubmit={sendMessage}
      isSending={isSending}
      personalization={personalization}
      onPersonalizationChange={setPersonalization}
    />
  )

  const errorMessage = error && (
    <p className="my-2 max-w-[40rem] text-xs text-red-400" role="alert">
      {error}
    </p>
  )

  if (!hasStarted) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-astro-panel px-4">
        <div className="mb-7">
          <ChatGreeting user={user} />
        </div>
        {composer}
        {errorMessage}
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
      />
      <div className="flex shrink-0 flex-col items-center px-4 pb-5 pt-2">
        {errorMessage}
        {composer}
      </div>
    </div>
  )
}
