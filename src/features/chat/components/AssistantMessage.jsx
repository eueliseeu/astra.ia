import { useCallback, useEffect, useRef, useState } from 'react'
import MessageActions from './MessageActions'
import TypewriterText from './TypewriterText'

const typedIds = new Set()
const typedMessageStorageKey = (messageId) => `astro.ia.typed-message.${messageId}`

function hasTyped(messageId) {
  if (typedIds.has(messageId)) return true

  try {
    return localStorage.getItem(typedMessageStorageKey(messageId)) === 'true'
  } catch (error) {
    console.error('[Chat] Não foi possível verificar o efeito de digitação:', error)
    return false
  }
}

function markAsTyped(messageId) {
  typedIds.add(messageId)

  try {
    localStorage.setItem(typedMessageStorageKey(messageId), 'true')
  } catch (error) {
    console.error('[Chat] Não foi possível salvar o efeito de digitação:', error)
  }
}

export default function AssistantMessage({
  message,
  onLike,
  onDislike,
  onFollowUp,
  isLatest,
  onTyping,
}) {
  const shouldAnimate = !hasTyped(message.id)
  const [isTyping, setIsTyping] = useState(shouldAnimate)
  const doneRef = useRef(false)

  useEffect(() => {
    if (!shouldAnimate) {
      setIsTyping(false)
    }
  }, [shouldAnimate])

  const handleDone = useCallback(() => {
    if (doneRef.current) return
    doneRef.current = true
    if (!typedIds.has(message.id)) markAsTyped(message.id)
    setIsTyping(false)
    onTyping?.()
  }, [message.id, onTyping])

  const handleTick = useCallback(() => {
    if (shouldAnimate && !typedIds.has(message.id)) markAsTyped(message.id)
    onTyping?.()
  }, [message.id, onTyping, shouldAnimate])

  return (
    <div className="flex flex-col items-start">
      <div className="min-w-0 max-w-[85%] rounded-2xl bg-[#1e1e1e] px-3.5 py-2.5 text-sm leading-relaxed text-white/90">
        <TypewriterText
          text={message.content || ''}
          animate={shouldAnimate}
          onDone={handleDone}
          onTick={handleTick}
        />
      </div>
      {!isTyping && (
        <>
          <MessageActions
            feedback={message.feedback}
            onLike={() => onLike(message.id)}
            onDislike={() => onDislike(message.id)}
          />
          {isLatest && message.followUpSuggestions?.length === 2 && (
            <div className="mt-2 flex max-w-[85%] flex-col gap-1.5">
              <span className="text-xs text-white/45">Continue explorando</span>
              {message.followUpSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => onFollowUp(suggestion)}
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-left text-xs text-white/70 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
          {isLatest && message.followUpStatus === 'error' && (
            <p className="mt-2 text-xs text-white/45" role="status">
              Não foi possível gerar sugestões de continuação.
            </p>
          )}
        </>
      )}
    </div>
  )
}
