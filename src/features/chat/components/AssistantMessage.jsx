import { useCallback, useEffect, useRef, useState } from 'react'
import MessageActions from './MessageActions'
import TypewriterText from './TypewriterText'

const typedIds = new Set()

export default function AssistantMessage({ message, onLike, onDislike, onTyping }) {
  const shouldAnimate = !typedIds.has(message.id)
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
    typedIds.add(message.id)
    setIsTyping(false)
    onTyping?.()
  }, [message.id, onTyping])

  const handleTick = useCallback(() => {
    onTyping?.()
  }, [onTyping])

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
        <MessageActions
          content={message.content}
          feedback={message.feedback}
          onLike={() => onLike(message.id)}
          onDislike={() => onDislike(message.id)}
        />
      )}
    </div>
  )
}
