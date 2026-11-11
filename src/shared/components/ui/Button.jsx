import Spinner from './Spinner'

export default function Button({
  children,
  isLoading = false,
  type = 'button',
  disabled,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className="flex h-10.5 w-full items-center justify-center gap-2 rounded-md bg-astro-accent text-sm font-semibold text-white transition-colors hover:bg-astro-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-astro-accent disabled:cursor-not-allowed disabled:opacity-50"
      {...props}
    >
      {isLoading ? <Spinner /> : children}
    </button>
  )
}
