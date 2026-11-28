import { useCallback, useEffect, useRef } from 'react'
import AssistantMessage from './AssistantMessage'
import WorkingIndicator from './WorkingIndicator'

export default function ChatMessageList({
  messages,
  isSending,
  workingSeconds,
  onLike,
  onDislike,
  onFollowUp,
}) {
  const containerRef = useRef(null)
  const latestMessage = messages[messages.length - 1]

  const scrollToBottom = useCallback((behavior = 'smooth') => {
    const container = containerRef.current
    if (!container) return

    container.scrollTo({
      top: container.scrollHeight,
      behavior,
    })
  }, [])

  useEffect(() => {
    scrollToBottom(messages.length <= 2 ? 'auto' : 'smooth')
  }, [messages.length, isSending, workingSeconds, scrollToBottom])

  useEffect(() => {
    scrollToBottom('auto')
  }, [messages, scrollToBottom])

  const handleTyping = useCallback(() => {
    scrollToBottom('auto')
  }, [scrollToBottom])

  return (
    <div
      ref={containerRef}
      className="scrollbar-none mx-auto flex w-full max-w-[40rem] flex-1 flex-col gap-5 overflow-y-auto px-4 py-8"
    >
      {messages.map((message) => {
        if (message.role === 'user') {
          return (
            <div key={message.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl bg-astro-sidebar-active px-3.5 py-2.5 text-sm leading-relaxed text-white">
                {message.content}
              </div>
            </div>
          )
        }

        if (message.role === 'assistant') {
          return (
            <AssistantMessage
              key={message.id}
              message={message}
              onLike={onLike}
              onDislike={onDislike}
              onFollowUp={onFollowUp}
              isLatest={message.id === latestMessage?.id}
              onTyping={handleTyping}
            />
          )
        }

        return null
      })}

      {isSending && (
        <div className="flex justify-start px-1">
          <WorkingIndicator seconds={workingSeconds} />
        </div>
      )}

      <div className="h-px w-full shrink-0" />
    </div>
  )
}
