import { Sun } from 'lucide-react'
import { getDisplayFirstName, getGreetingLabel } from '../utils/greeting'

export default function ChatGreeting({ user }) {
  const greeting = getGreetingLabel()
  const name = getDisplayFirstName(user)

  return (
    <div className="flex items-center justify-center gap-2">
      <Sun className="size-5 shrink-0 text-astro-greeting" strokeWidth={1.5} />
      <h1 className="font-serif text-2xl font-normal tracking-tight text-astro-greeting sm:text-[28px]">
        {greeting}, {name}
      </h1>
    </div>
  )
}