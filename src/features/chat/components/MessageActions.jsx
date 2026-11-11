import { useState } from 'react'
import { Check, Copy, ThumbsDown, ThumbsUp } from 'lucide-react'

export default function MessageActions({
  content,
  feedback,
  onLike,
  onDislike,
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      undefined
    }
  }

  return (
    <div className="mt-1.5 flex items-center gap-0.5">
      <button
        type="button"
        onClick={handleCopy}
        className="flex size-7 items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-white/5 hover:text-white/80"
        aria-label={copied ? 'Copiado' : 'Copiar'}
        title={copied ? 'Copiado' : 'Copiar'}
      >
        {copied ? (
          <Check className="size-3.5 text-white" strokeWidth={1.75} />
        ) : (
          <Copy className="size-3.5" strokeWidth={1.75} />
        )}
      </button>

      <button
        type="button"
        onClick={onLike}
        className={`flex size-7 items-center justify-center rounded-lg transition-colors hover:bg-white/5 ${
          feedback === 'like'
            ? 'text-white'
            : 'text-white/40 hover:text-white/80'
        }`}
        aria-label="Curtir"
        title="Curtir"
        aria-pressed={feedback === 'like'}
      >
        <ThumbsUp
          className="size-3.5"
          strokeWidth={1.75}
          fill={feedback === 'like' ? 'currentColor' : 'none'}
        />
      </button>

      <button
        type="button"
        onClick={onDislike}
        className={`flex size-7 items-center justify-center rounded-lg transition-colors hover:bg-white/5 ${
          feedback === 'dislike'
            ? 'text-white'
            : 'text-white/40 hover:text-white/80'
        }`}
        aria-label="Não curtir"
        title="Não curtir"
        aria-pressed={feedback === 'dislike'}
      >
        <ThumbsDown
          className="size-3.5"
          strokeWidth={1.75}
          fill={feedback === 'dislike' ? 'currentColor' : 'none'}
        />
      </button>
    </div>
  )
}
