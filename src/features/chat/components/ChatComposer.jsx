import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Brain } from 'lucide-react'
import { MESSAGE_MAX, PERSONALIZATION_MAX } from '../constants/limits'

function resizeTextarea(textarea) {
  if (!textarea) return
  textarea.style.height = 'auto'
  textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`
}

export default function ChatComposer({
  value,
  onChange,
  onSubmit,
  isSending,
  personalization,
  onPersonalizationChange,
  inputRef,
  isWelcome = false,
}) {
  const [isPersonalizing, setIsPersonalizing] = useState(false)
  const internalInputRef = useRef(null)
  const textareaRef = inputRef || internalInputRef

  useEffect(() => {
    resizeTextarea(textareaRef.current)
  }, [textareaRef, value])

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      onSubmit()
    }
  }

  const handleInput = (event) => {
    onChange(event.target.value)
  }

  return (
    <div className={`w-full ${isWelcome ? 'max-w-[48rem]' : 'max-w-[40rem]'}`}>
      <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[#1e1e1e] shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
        {isPersonalizing && (
          <div className="border-b border-white/10 px-4 py-3">
            <textarea
              value={personalization}
              onChange={(event) => onPersonalizationChange(event.target.value)}
              maxLength={PERSONALIZATION_MAX}
              rows={2}
              placeholder="Como a IA deve conduzir este chat? Ex.: me ensine matemática, passo a passo e com tom descontraído"
              className="block w-full resize-none border-0 bg-transparent text-[13px] leading-relaxed text-white outline-none placeholder:text-white/30"
            />
          </div>
        )}

        <div className="flex items-center gap-2 px-4 py-2">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Pergunte à Astro..."
            rows={1}
            maxLength={MESSAGE_MAX}
            disabled={isSending}
            className="block max-h-40 min-h-10 min-w-0 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-sm leading-relaxed text-white outline-none placeholder:text-white/40 disabled:opacity-60"
          />

          <div className="flex shrink-0 items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-medium text-white/65">
              <Brain className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              Fast IA
            </span>
            <button
              type="button"
              onClick={onSubmit}
              disabled={isSending || !value.trim()}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-astro-greeting text-astro-bg transition-[filter,opacity] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-35"
              aria-label="Enviar"
            >
              <ArrowUp className="size-4" strokeWidth={2.25} />
            </button>
          </div>
        </div>
      </div>

    </div>
  )
}
