import type { CertificateIssuerKey } from '@/lib/portfolio-data'

type IssuerLogoProps = {
  issuerKey: CertificateIssuerKey
  size?: number
  className?: string
}

export function CertIssuerLogo({
  issuerKey,
  size = 22,
  className,
}: IssuerLogoProps) {
  switch (issuerKey) {
    case 'neo4j':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          {/* Neo4j connected graph nodes emblem */}
          <path
            d="M8.5 7.5L15.2 6.2M15.8 7.5L17.4 14.3M7.8 9.2L15.2 15.8M6.8 10.2L6.2 15.2"
            stroke="#018BFF"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.55"
          />
          <circle cx="7.4" cy="7.4" r="3.4" fill="#018BFF" />
          <circle cx="17.2" cy="5.8" r="2.3" fill="#00B5E2" />
          <circle cx="17.2" cy="16.4" r="3.1" fill="#0066CC" />
          <circle cx="6.2" cy="17.2" r="2.1" fill="#38BDF8" />
        </svg>
      )

    case 'mongodb':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          {/* MongoDB leaf mark */}
          <path
            d="M12.04 1.6c-.28.44-.63.9-.93 1.38C8.36 6.84 7 10.18 7 13.72c0 3.74 1.98 6.53 4.52 7.82.13.07.28.12.42.16.05.55.12 1.24.22 1.7h.55c.08-.48.16-1.15.22-1.7.15-.05.3-.1.44-.17 2.52-1.3 4.48-4.1 4.48-7.82 0-3.54-1.36-6.88-4.12-10.74-.3-.48-.64-.94-.92-1.38a.45.45 0 0 0-.77 0Z"
            fill="#00684A"
          />
          <path
            d="M12.42 2.24c2.55 3.66 3.85 6.84 3.85 11.48 0 3.24-1.58 5.66-3.85 6.9V2.24Z"
            fill="#00ED64"
            opacity="0.82"
          />
          <path
            d="M12.42 8.2v13.2"
            stroke="#001E2B"
            strokeWidth="0.9"
            strokeLinecap="round"
            opacity="0.45"
          />
        </svg>
      )

    case 'anthropic':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={className}
        >
          {/* Anthropic geometric A\ mark */}
          <path d="M13.83 4.5h2.7l5.22 15h-2.75l-5.17-15Zm-5.12 0h2.85l5.15 15h-2.75l-1.08-3.3H7.22l-1.08 3.3H3.45l5.26-15Zm-.68 9.25h4.14L10.1 7.42l-2.07 6.33Z" />
        </svg>
      )

    case 'mayerfeld':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 28 24"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          {/* Mayerfeld Consulting striped geometric MC emblem */}
          <path
            d="M2.5 5v14M5 7v12M7.5 9v10M2.5 5l6 6.2 6-6.2M5 7l3.5 3.6L12 7M14.5 5v14M12 7v12"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M25.5 6.3a6.4 6.4 0 1 0 0 11.4M25.5 8.8a3.9 3.9 0 1 0 0 6.4"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
          />
        </svg>
      )

    case 'freecodecamp':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 28 24"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          {/* freeCodeCamp (flame) emblem */}
          <path
            d="M6.6 5.2C4.2 7.5 3.4 10 3.4 12s.8 4.5 3.2 6.8M21.4 5.2c2.4 2.3 3.2 4.8 3.2 6.8s-.8 4.5-3.2 6.8"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M14.3 5.2c.6 2.1-.6 3.5-1.5 4.8-.9 1.3-1.4 2.4-1.4 3.8 0 1.8 1.2 3.2 2.9 3.2 1.8 0 3.1-1.4 3.1-3.4 0-1.6-.7-2.9-1.6-4.1.2 1.1-.3 2-1.1 2.4.5-1.9.8-4.2-.4-6.7Z"
            fill="currentColor"
          />
          <path
            d="M10.8 19.2h6.4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      )

    case 'cisco':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 28 24"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          {/* Cisco bridge bars emblem */}
          <g stroke="#049FD9" strokeWidth="2.1" strokeLinecap="round">
            <line x1="2.5" y1="12.5" x2="2.5" y2="15.5" />
            <line x1="5.4" y1="9.8" x2="5.4" y2="15.5" />
            <line x1="8.3" y1="6.5" x2="8.3" y2="17.5" />
            <line x1="11.2" y1="9.8" x2="11.2" y2="15.5" />
            <line x1="14" y1="12.5" x2="14" y2="15.5" />
            <line x1="16.8" y1="9.8" x2="16.8" y2="15.5" />
            <line x1="19.7" y1="6.5" x2="19.7" y2="17.5" />
            <line x1="22.6" y1="9.8" x2="22.6" y2="15.5" />
            <line x1="25.5" y1="12.5" x2="25.5" y2="15.5" />
          </g>
        </svg>
      )
  }
}

export function LaurelSprig({
  side,
  className,
}: {
  side: 'left' | 'right'
  className?: string
}) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={className}
      style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path
        d="M9.8 11.8C6.6 10.6 4.7 7.8 4.9 4.2"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
      />
      <path
        d="M5 4.4c1.3-.3 2.1.2 2.4 1.2-1.1.3-2-.1-2.4-1.2ZM4.8 7.1c1.3-.2 2.1.3 2.3 1.3-1.1.3-2-.2-2.3-1.3ZM5.9 9.5c1.2-.2 2 .3 2.2 1.2-1.1.3-1.9-.2-2.2-1.2Z"
        fill="currentColor"
      />
    </svg>
  )
}
