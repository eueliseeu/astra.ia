import { LoaderCircle } from 'lucide-react'

export default function WorkingIndicator({ seconds }) {
  return (
    <div className="flex items-center gap-2 text-[13px] text-white/45">
      <LoaderCircle className="size-3.5 animate-spin" strokeWidth={1.75} />
      <span>Trabalhando por {seconds}s</span>
    </div>
  )
}
