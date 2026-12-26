import { Code2 } from 'lucide-react'

type ProjectAppIconProps = {
  projectId?: string
  className?: string
}

export function ProjectAppIcon({ projectId, className = '' }: ProjectAppIconProps) {
  switch (projectId) {
    case 'bayanihan-hub':
      return (
        <div
          aria-hidden="true"
          className={`flex h-13 w-13 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-[14px] border border-emerald-400/25 bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-800 text-white shadow-md shadow-emerald-950/40 ${className}`}
        >
          {/* Community Bayanihan roof + heart emblem */}
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path
              d="M4.5 13.2L14 5.5l9.5 7.7"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M7.5 12.2v9a1.8 1.8 0 0 0 1.8 1.8h9.4a1.8 1.8 0 0 0 1.8-1.8v-9"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M14 19.6s-3.6-2.1-3.6-4.4a2.1 2.1 0 0 1 3.6-1.45 2.1 2.1 0 0 1 3.6 1.45c0 2.3-3.6 4.4-3.6 4.4Z"
              fill="currentColor"
            />
          </svg>
        </div>
      )

    case 'dmmmsu-disaster-system':
      return (
        <div
          aria-hidden="true"
          className={`flex h-13 w-13 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-[14px] border border-red-400/25 bg-gradient-to-br from-zinc-900 via-zinc-950 to-red-950 text-white shadow-md shadow-black/50 ${className}`}
        >
          {/* Emergency Incident Shield + Pulse Wave */}
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path
              d="M14 3.8L22.2 7v6.6c0 5.1-3.4 9.2-8.2 10.6-4.8-1.4-8.2-5.5-8.2-10.6V7L14 3.8Z"
              stroke="#f87171"
              strokeWidth="2"
              strokeLinejoin="round"
              fill="rgba(239, 68, 68, 0.14)"
            />
            <path
              d="M8.8 14.3h2.6l1.5-3.4 2.3 6.2 1.5-2.8h2.5"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )

    case 'smart-chicken-feeder':
      return (
        <div
          aria-hidden="true"
          className={`flex h-13 w-13 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-[14px] border border-amber-400/25 bg-gradient-to-br from-slate-900 via-emerald-950 to-zinc-950 text-amber-300 shadow-md shadow-black/50 ${className}`}
        >
          {/* Solar Sun + IoT Signal Arcs */}
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="4.3" fill="#fbbf24" />
            <path
              d="M14 4.5v2.3M14 21.2v2.3M4.5 14h2.3M21.2 14h2.3M7.3 7.3l1.6 1.6M19.1 19.1l1.6 1.6M20.7 7.3l-1.6 1.6M8.9 19.1l-1.6 1.6"
              stroke="#fbbf24"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle
              cx="14"
              cy="14"
              r="8.4"
              stroke="#34d399"
              strokeWidth="1.4"
              strokeDasharray="3.5 3.5"
              opacity="0.85"
            />
          </svg>
        </div>
      )

    case 'itneg-english-nmt-thesis':
      return (
        <div
          aria-hidden="true"
          className={`flex h-13 w-13 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-[14px] border border-sky-400/25 bg-gradient-to-br from-slate-900 via-sky-950 to-zinc-950 text-sky-300 shadow-md shadow-black/50 ${className}`}
        >
          {/* Neural Translation Bidirectional Nodes */}
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path
              d="M7.5 10.5h13m0 0-3-3m3 3-3 3"
              stroke="#38bdf8"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M20.5 17.5h-13m0 0 3-3m-3 3 3 3"
              stroke="#34d399"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="6.2" cy="10.5" r="1.5" fill="#7dd3fc" />
            <circle cx="21.8" cy="17.5" r="1.5" fill="#6ee7b7" />
          </svg>
        </div>
      )

    default:
      return (
        <div
          aria-hidden="true"
          className={`flex h-13 w-13 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-[14px] border border-border bg-card text-foreground shadow-sm ${className}`}
        >
          <Code2 size={24} />
        </div>
      )
  }
}
