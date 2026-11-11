export default function EmailSummary({ email, disabled, onChange }) {
  return (
    <div className="flex h-10.5 items-center justify-between rounded-md bg-astro-input px-4 text-xs">
      <span className="truncate text-white">{email}</span>
      <button
        type="button"
        onClick={onChange}
        disabled={disabled}
        className="ml-3 shrink-0 font-medium text-astro-accent transition-colors hover:text-astro-accent-hover disabled:opacity-50"
      >
        Alterar
      </button>
    </div>
  )
}
