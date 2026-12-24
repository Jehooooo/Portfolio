'use client'

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { ExternalLink, ShieldCheck, X } from 'lucide-react'
import { Reveal } from '@/components/shared/reveal'
import { CertIssuerLogo, LaurelSprig } from '@/components/certifications/cert-issuer-logos'
import {
  certificateCategories,
  certifications,
  type Certificate,
  type CertificateCategory,
} from '@/lib/portfolio-data'

const SCATTER_PRESETS = [
  { rot: '-3.5deg', ty: '6px' },
  { rot: '2.8deg', ty: '-4px' },
  { rot: '-2deg', ty: '3px' },
  { rot: '3.6deg', ty: '-6px' },
  { rot: '-2.8deg', ty: '4px' },
  { rot: '2.4deg', ty: '-3px' },
] as const

type CertificationWallProps = {
  /** 'wall' renders all grouped scattered plaques (/certifications); 'featured' renders 1 tight straight row (homepage) */
  mode?: 'wall' | 'featured'
  /** Number of featured items shown when mode === 'featured' */
  featuredCount?: number
  /** 'h2' for dedicated /certifications page; 'h3' inside a homepage section */
  headingLevel?: 'h2' | 'h3'
}

export function CertificationWall({
  mode = 'wall',
  featuredCount = 4,
  headingLevel = 'h2',
}: CertificationWallProps) {
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // Sync native <dialog> showModal() / close() lifecycle with selectedCert
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (selectedCert) {
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [selectedCert])

  // Feature-detected light-dismiss fallback for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || typeof HTMLDialogElement === 'undefined') return
    if ('closedBy' in HTMLDialogElement.prototype) return

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect()
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
    }

    let pressedOutside = false
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e)
    }
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close()
      }
      pressedOutside = false
    }

    dialog.addEventListener('pointerdown', onPointerDown)
    dialog.addEventListener('pointerup', onPointerUp)
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown)
      dialog.removeEventListener('pointerup', onPointerUp)
    }
  }, [])

  const handleNativeClose = useCallback(() => {
    const dialog = dialogRef.current
    if (dialog) {
      dialog.returnValue = ''
    }
    setSelectedCert(null)
  }, [])

  const renderPlaque = (
    cert: Certificate,
    variant: 'scattered' | 'straight',
    presetIndex = 0,
  ) => {
    const preset = SCATTER_PRESETS[presetIndex % SCATTER_PRESETS.length]
    const plaqueStyle =
      variant === 'scattered'
        ? ({ '--cert-rot': preset.rot, '--cert-ty': preset.ty } as CSSProperties)
        : undefined

    return (
      <button
        key={cert.id}
        type="button"
        onClick={() => setSelectedCert(cert)}
        style={plaqueStyle}
        aria-label={`Inspect ${cert.title} by ${cert.issuer}`}
        className={
          variant === 'scattered'
            ? 'cert-plaque cert-plaque--scattered group -my-1 sm:-m-1.5 flex min-h-[176px] sm:min-h-[182px] flex-col items-center rounded-xl px-3.5 py-5 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
            : 'cert-plaque cert-plaque--straight group flex min-h-[172px] flex-col items-center rounded-xl px-3.5 py-5 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
        }
      >
        {/* Framed Issuer Logo */}
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-background/95 p-1.5 text-foreground shadow-2xs">
          <CertIssuerLogo issuerKey={cert.issuerKey} size={22} />
        </span>

        {/* Certificate Title */}
        <span className="relative mt-2.5 text-[13px] font-semibold leading-snug text-foreground text-balance">
          {cert.shortTitle ?? cert.title}
        </span>

        {/* Issuer Name */}
        <span className="relative mt-1 font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
          {cert.issuer}
        </span>

        {/* Laurel-flanked VERIFY Footer Cue */}
        <span
          aria-hidden="true"
          className="relative mt-auto flex items-center gap-1.5 pt-3 text-muted-foreground/45 transition-colors duration-200 group-hover:text-foreground group-focus-visible:text-foreground"
        >
          <LaurelSprig side="left" />
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground transition-colors duration-200 group-hover:text-foreground group-focus-visible:text-foreground">
            VERIFY
          </span>
          <LaurelSprig side="right" />
        </span>
      </button>
    )
  }

  const grouped: { category: CertificateCategory; items: Certificate[] }[] =
    certificateCategories
      .map((category) => ({
        category,
        items: certifications.filter((c) => c.category === category),
      }))
      .filter((group) => group.items.length > 0)

  const CategoryHeading = headingLevel

  return (
    <>
      {mode === 'featured' ? (
        <Reveal>
          <div className="grid grid-cols-1 gap-2 px-1.5 py-2 sm:grid-cols-2 sm:gap-0 lg:grid-cols-4">
            {certifications
              .slice(0, featuredCount)
              .map((cert, idx) => renderPlaque(cert, 'scattered', idx))}
          </div>
        </Reveal>
      ) : (
        <div className="space-y-9">
          {grouped.map((group, groupIdx) => (
            <Reveal key={group.category} delay={groupIdx * 60}>
              <section aria-labelledby={`cert-cat-${group.category.toLowerCase()}`}>
                <CategoryHeading
                  id={`cert-cat-${group.category.toLowerCase()}`}
                  className="mb-5 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground"
                >
                  {group.category}
                </CategoryHeading>

                <div className="grid grid-cols-1 gap-2 px-1.5 py-2 sm:grid-cols-2 sm:gap-0 lg:grid-cols-4">
                  {group.items.map((cert, itemIdx) =>
                    renderPlaque(cert, 'scattered', groupIdx * 3 + itemIdx),
                  )}
                </div>
              </section>
            </Reveal>
          ))}
        </div>
      )}

      {/* Native <dialog> Certificate Detail & Verification Viewer */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={handleNativeClose}
        {...({ closedby: 'any' } as Record<string, string>)}
        className="cert-modal-dialog"
      >
        {selectedCert && (
          <div className="glass-strong relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-2xl border border-border shadow-2xl sm:rounded-3xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-border/70 p-4 sm:px-6 sm:py-5">
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background/90 text-foreground shadow-2xs">
                  <CertIssuerLogo issuerKey={selectedCert.issuerKey} size={24} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      {selectedCert.category}
                    </span>
                    {selectedCert.issuedDate && (
                      <span className="font-mono text-[11px] text-muted-foreground">
                        Issued {selectedCert.issuedDate}
                      </span>
                    )}
                  </div>
                  <h1
                    id={titleId}
                    className="mt-1 text-base font-bold leading-snug text-foreground sm:text-lg"
                  >
                    {selectedCert.title}
                  </h1>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {selectedCert.issuer}
                  </p>
                </div>
              </div>

              <button
                type="button"
                autoFocus
                onClick={() => dialogRef.current?.close()}
                className="shrink-0 rounded-xl border border-border p-2 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                aria-label="Close certificate preview"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content / Document Preview */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {selectedCert.description && (
                <p className="rounded-xl border border-border/70 bg-card/60 p-3.5 text-xs leading-relaxed text-foreground/90 sm:text-sm">
                  {selectedCert.description}
                </p>
              )}

              {selectedCert.credentialId && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-card/40 px-3.5 py-2 font-mono text-[11px] text-muted-foreground">
                  <ShieldCheck size={14} className="shrink-0 text-foreground/75" aria-hidden="true" />
                  <span className="uppercase tracking-wider text-muted-foreground/80">
                    Credential ID:
                  </span>
                  <span className="break-all font-medium text-foreground/90">
                    {selectedCert.credentialId}
                  </span>
                </div>
              )}

              <div className="relative flex min-h-[340px] w-full items-center justify-center overflow-hidden rounded-2xl border border-border bg-black/50 p-2 sm:min-h-[460px]">
                {selectedCert.fileType === 'image' ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={selectedCert.fileUrl}
                    alt={selectedCert.title}
                    className="max-h-[60vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
                  />
                ) : (
                  <iframe
                    src={selectedCert.fileUrl}
                    className="h-[55vh] w-full rounded-xl border border-border/60 bg-white"
                    title={selectedCert.title}
                  />
                )}
              </div>
            </div>

            {/* Modal Footer Actions (no download button) */}
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border/70 p-4 sm:px-6">
              <a
                href={selectedCert.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card/70 px-4 py-2.5 text-xs font-semibold text-foreground/90 transition-colors hover:bg-foreground/10 hover:text-foreground"
              >
                <ExternalLink size={14} aria-hidden="true" />
                Open Full Document
              </a>

              {selectedCert.verifyUrl && (
                <a
                  href={selectedCert.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-bw-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-md"
                >
                  <ShieldCheck size={14} aria-hidden="true" />
                  Verify at Source
                </a>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
