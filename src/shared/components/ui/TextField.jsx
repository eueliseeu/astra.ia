export default function TextField({ id, label, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        className="block h-10.5 w-full rounded-md bg-astro-input px-4 text-xs text-white outline-none transition placeholder:text-astro-placeholder focus:ring-2 focus:ring-astro-accent/60 disabled:opacity-60"
        {...props}
      />
    </div>
  )
}
