import { ThumbsDown, ThumbsUp } from 'lucide-react'

export default function MessageActions({
  feedback,
  onLike,
  onDislike,
}) {
  return (
    <div className="mt-1.5 flex items-center gap-0.5">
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
