import { useEffect, useState } from 'react'
import MarkdownMessage from './MarkdownMessage'

export default function TypewriterText({
  text,
  animate = true,
  charsPerTick = 3,
  tickMs = 18,
  onDone,
  onTick,
}) {
  const [visibleCount, setVisibleCount] = useState(animate ? 0 : text.length)

  useEffect(() => {
    if (!animate) {
      setVisibleCount(text.length)
      onDone?.()
      return undefined
    }

    setVisibleCount(0)
    let index = 0
    let cancelled = false

    const timer = window.setInterval(() => {
      if (cancelled) return
      index = Math.min(text.length, index + charsPerTick)
      setVisibleCount(index)
      onTick?.()
      if (index >= text.length) {
        window.clearInterval(timer)
        onDone?.()
      }
    }, tickMs)

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [text, animate, charsPerTick, tickMs, onDone, onTick])

  return (
    <div className="min-w-0 break-words">
      <MarkdownMessage text={text.slice(0, visibleCount)} />
      {animate && visibleCount < text.length && (
        <span className="ml-0.5 inline-block h-[1em] w-[2px] animate-pulse bg-white/50 align-middle" />
      )}
    </div>
  )
}
