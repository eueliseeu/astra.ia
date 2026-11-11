import { useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { MESSAGE_MAX, PERSONALIZATION_MAX } from '../constants/limits'

export default function ChatComposer({
  value,
  onChange,
  onSubmit,
  isSending,
  personalization,
  onPersonalizationChange,
}) {
  const [isPersonalizing, setIsPersonalizing] = useState(false)
  const hasPersonalization = personalization.trim().length > 0

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      onSubmit()
    }
  }

  const handleInput = (event) => {
    onChange(event.target.value)
    const el = event.target
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }

  return (
    <div className="w-full max-w-[40rem]">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1e1e1e] shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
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

        <textarea
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Como posso ajudar você hoje?"
          rows={1}
          maxLength={MESSAGE_MAX}
          disabled={isSending}
          className="block max-h-40 min-h-[48px] w-full resize-none border-0 bg-transparent px-4 pt-3.5 pb-2 text-sm leading-relaxed text-white outline-none placeholder:text-white/35 disabled:opacity-60"
        />

        <div className="flex items-center justify-between gap-2 px-3 pb-3">
          <div className="flex items-center gap-1.5">
            <span className="rounded-full bg-white/8 px-2.5 py-1 text-[11px] font-medium text-white/55">
              Fast IA
            </span>

          </div>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isSending || !value.trim()}
            className="flex size-7 items-center justify-center rounded-full bg-white text-black transition-opacity disabled:cursor-not-allowed disabled:opacity-25"
            aria-label="Enviar"
          >
            <ArrowUp className="size-3.5" strokeWidth={2.25} />
          </button>
        </div>
      </div>

      <span className="mt-3 block text-center text-xs text-white/50">
        A IA feita para te auxiliar nos seus estudo, não espere somente respostas.
      </span>
    </div>
  )
}
