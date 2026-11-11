import { useState } from 'react'
import { Check } from 'lucide-react'
import { useAuth } from '@/features/auth/context/AuthContext'
import AppShell from '@/shared/components/layout/AppShell'
import Button from '@/shared/components/ui/Button'
import { PERSONALIZATION_MAX } from '../constants/limits'
import { getAuthFirstName } from '../utils/greeting'
import {
  USER_NAME_MAX,
  readPersonalization,
  readUserName,
  savePersonalization,
  saveUserName,
} from '../utils/userSettings'

const SUGGESTIONS = [
  { label: 'Passo a passo', text: 'Explique passo a passo, em etapas curtas.' },
  {
    label: 'Exemplos do dia a dia',
    text: 'Use exemplos do dia a dia para explicar.',
  },
  { label: 'Tom descontraído', text: 'Use um tom descontraído e amigável.' },
  { label: 'Direto ao ponto', text: 'Seja objetivo e direto, sem enrolação.' },
  { label: 'Sou iniciante', text: 'Considere que sou iniciante no assunto.' },
  {
    label: 'Me faça perguntas',
    text: 'Faça perguntas para eu checar se entendi.',
  },
]

export default function PersonalizationPage() {
  const { user } = useAuth()
  const uid = user?.uid

  const [initialValue] = useState(() => readPersonalization(uid))
  const [initialName] = useState(() => readUserName(uid))

  const [value, setValue] = useState(initialValue)
  const [savedValue, setSavedValue] = useState(initialValue)
  const [name, setName] = useState(initialName)
  const [savedName, setSavedName] = useState(initialName)
  const [saved, setSaved] = useState(false)

  const hasChanges =
    value.trim() !== savedValue || name.trim() !== savedName
  const isNearLimit = value.length >= PERSONALIZATION_MAX * 0.9

  const handleSave = () => {
    if (!hasChanges) return

    const trimmedValue = value.trim()
    const trimmedName = name.trim()

    savePersonalization(uid, trimmedValue)
    saveUserName(uid, trimmedName)

    setValue(trimmedValue)
    setSavedValue(trimmedValue)
    setName(trimmedName)
    setSavedName(trimmedName)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2000)
  }

  const toggleSuggestion = (text) => {
    setSaved(false)
    setValue((current) => {
      if (current.includes(text)) {
        return current.replace(text, '').replace(/ {2,}/g, ' ').trim()
      }

      const next = current.trim() ? `${current.trim()} ${text}` : text
      return next.length > PERSONALIZATION_MAX ? current : next
    })
  }

  return (
    <AppShell>
      <div className="h-full overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-xl flex-col justify-center gap-5 px-6 py-10">
          <div>
            <h1 className="font-serif text-2xl text-astro-greeting">Personalização</h1>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              Defina como a Astro.ia deve conduzir seus estudos. Isso será enviado em
              cada chat, sem sobrescrever as regras de segurança da tutora.
            </p>
          </div>

          <div>
            <label
              htmlFor="user-name"
              className="mb-2 block text-xs font-medium text-white/50"
            >
              Como a Astro.ia deve te chamar?
            </label>
            <input
              id="user-name"
              type="text"
              value={name}
              onChange={(event) => {
                setSaved(false)
                setName(event.target.value.slice(0, USER_NAME_MAX))
              }}
              maxLength={USER_NAME_MAX}
              placeholder={`Ex.: ${getAuthFirstName(user)}`}
              className="h-11 w-full rounded-xl border border-white/10 bg-[#1e1e1e] px-4 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-astro-accent/60 focus:ring-4 focus:ring-astro-accent/10"
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-white/50">
              Sugestões rápidas
            </p>

            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map(({ label, text }) => {
                const isActive = value.includes(text)

                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => toggleSuggestion(text)}
                    aria-pressed={isActive}
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                      isActive
                        ? 'border-astro-accent/60 bg-astro-accent/15 text-astro-greeting'
                        : 'border-white/10 text-white/65 hover:border-white/20 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {isActive}
                    {label}
                  </button>
                )
              })}
            </div>
          </div>

          <textarea
            value={value}
            onChange={(event) => {
              setSaved(false)
              setValue(event.target.value.slice(0, PERSONALIZATION_MAX))
            }}
            maxLength={PERSONALIZATION_MAX}
            rows={6}
            placeholder="Ex.: Me ensine matemática do ensino médio, passo a passo, com exemplos do dia a dia e tom descontraído."
            className="w-full resize-none rounded-2xl border border-white/10 bg-[#1e1e1e] px-4 py-3.5 text-sm leading-relaxed text-white outline-none transition placeholder:text-white/30 focus:border-astro-accent/60 focus:ring-4 focus:ring-astro-accent/10"
          />

          <div className="flex items-center justify-between gap-3">
            <span
              className={`text-xs tabular-nums ${
                isNearLimit ? 'text-red-300' : 'text-white/35'
              }`}
            >
              {value.length}/{PERSONALIZATION_MAX}
            </span>

            <div className="w-36">
              <Button type="button" onClick={handleSave} disabled={!hasChanges}>
                {saved && !hasChanges ? (
                  <>
                    <Check className="size-4" strokeWidth={2.25} />
                    Salvo
                  </>
                ) : (
                  'Salvar'
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
