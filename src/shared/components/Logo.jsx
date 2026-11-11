import { LayoutGrid } from 'lucide-react'

export default function Logo({ className = '', collapsed = false }) {
  return (
    <div className={`flex items-center gap-2.5 text-white ${className}`}>
      {!collapsed && (
        <span className="text-[26px] font-light tracking-tight">Astro.ia</span>
      )}
    </div>
  )
}
