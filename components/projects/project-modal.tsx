'use client'

import { useEffect, useId, useRef, useState, useCallback } from 'react'
import Image from 'next/image'
import {
  X,
  Layers,
  ListChecks,
  Shield,
  FileText,
  Workflow,
  Database,
  ArrowRight,
  Play,
  ChevronLeft,
  ChevronRight,
  Film,
  Images,
} from 'lucide-react'
import { GithubIcon } from '@/components/shared/brand-icons'
import type { Project, FeatureDetail } from '@/lib/portfolio-data'

export type ProjectModalTab = 'gallery' | 'video'

interface ProjectModalProps {
  project: Project | null
  initialTab?: ProjectModalTab
  onClose: () => void
}

function youtubeId(url: string) {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/,
  )
  return match?.[1] ?? null
}

function vimeoId(url: string) {
  const match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  return match?.[1] ?? null
}

export function ProjectModal({
  project,
  initialTab = 'gallery',
  onClose,
}: ProjectModalProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const carouselTrackRef = useRef<HTMLDivElement>(null)
  const scrollBodyRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const pendingSlideRef = useRef<number | null>(null)
  const settledSlideRef = useRef<number>(0)

  const [mediaTab, setMediaTab] = useState<ProjectModalTab>('gallery')
  const [playing, setPlaying] = useState(false)
  const [activeSlide, setActiveSlide] = useState(0)
  const [slideAnnouncement, setSlideAnnouncement] = useState('')
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  const screenshots = project?.screenshots ?? []
  const yt = project?.youtube ? youtubeId(project.youtube) : null
  const vm = project?.vimeo ? vimeoId(project.vimeo) : null
  const mainVideo = project?.video || project?.bottomVideo || null
  const hasVideo = Boolean(mainVideo || yt || vm)
  const hasGallery = screenshots.length > 0

  // Sync prefers-reduced-motion media query for safe video playback
  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Sync native <dialog> showModal() / close() lifecycle with project prop
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (project) {
      const targetTab: ProjectModalTab =
        initialTab === 'video' && hasVideo
          ? 'video'
          : hasGallery
            ? 'gallery'
            : hasVideo
              ? 'video'
              : 'gallery'

      setMediaTab(targetTab)
      setPlaying(targetTab === 'video' && !prefersReducedMotion)
      setActiveSlide(0)
      settledSlideRef.current = 0
      pendingSlideRef.current = null
      setSlideAnnouncement('')

      if (!dialog.open) {
        dialog.showModal()
      }
      if (scrollBodyRef.current) {
        scrollBodyRef.current.scrollTop = 0
      }
      if (carouselTrackRef.current) {
        carouselTrackRef.current.scrollTo({ left: 0, behavior: 'instant' as ScrollBehavior })
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [project, initialTab, hasVideo, hasGallery, prefersReducedMotion])

  // Pause video cleanly whenever switching back to gallery or closing
  useEffect(() => {
    if (mediaTab !== 'video' && videoRef.current) {
      videoRef.current.pause()
    }
  }, [mediaTab])

  // Feature-detected light-dismiss fallback for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || typeof HTMLDialogElement === 'undefined') return
    if ('closedBy' in HTMLDialogElement.prototype) return

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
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

  // Handle native dialog close (Esc, light-dismiss, close button)
  const handleNativeClose = useCallback(() => {
    const dialog = dialogRef.current
    if (dialog) {
      dialog.returnValue = ''
    }
    if (videoRef.current) {
      videoRef.current.pause()
    }
    setPlaying(false)
    onClose()
  }, [onClose])

  // Scroll the carousel track along its inline axis without scrolling the page
  const scrollToSlide = useCallback(
    (targetIdx: number) => {
      const track = carouselTrackRef.current
      if (!track || screenshots.length === 0) return
      const wrapped = ((targetIdx % screenshots.length) + screenshots.length) % screenshots.length
      const slideEl = track.children[wrapped] as HTMLElement | undefined
      if (!slideEl) return

      pendingSlideRef.current = wrapped
      setActiveSlide(wrapped)
      track.scrollTo({
        left: slideEl.offsetLeft,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      })
    },
    [screenshots.length, prefersReducedMotion],
  )

  // Track active slide on scroll + announce slide only after scroll settles
  useEffect(() => {
    const track = carouselTrackRef.current
    if (!track || mediaTab !== 'gallery' || screenshots.length <= 1) return

    let rafId = 0
    let settleTimer: ReturnType<typeof setTimeout> | null = null

    const nearestIndex = () => {
      const center = track.scrollLeft + track.clientWidth / 2
      let bestIdx = 0
      let bestDist = Infinity
      for (let i = 0; i < track.children.length; i++) {
        const child = track.children[i] as HTMLElement
        const childCenter = child.offsetLeft + child.offsetWidth / 2
        const dist = Math.abs(childCenter - center)
        if (dist < bestDist) {
          bestDist = dist
          bestIdx = i
        }
      }
      return bestIdx
    }

    const onSettle = () => {
      const idx = nearestIndex()
      pendingSlideRef.current = null
      setActiveSlide(idx)
      if (idx !== settledSlideRef.current) {
        settledSlideRef.current = idx
        const shot = screenshots[idx]
        if (shot) {
          setSlideAnnouncement(`Slide ${idx + 1} of ${screenshots.length}: ${shot.caption}`)
        }
      }
    }

    const onScroll = () => {
      if (pendingSlideRef.current === null) {
        if (rafId) cancelAnimationFrame(rafId)
        rafId = requestAnimationFrame(() => {
          const idx = nearestIndex()
          setActiveSlide((prev) => (prev === idx ? prev : idx))
        })
      }
      if (!('onscrollend' in window)) {
        if (settleTimer) clearTimeout(settleTimer)
        settleTimer = setTimeout(onSettle, 140)
      }
    }

    track.addEventListener('scroll', onScroll, { passive: true })
    if ('onscrollend' in window) {
      track.addEventListener('scrollend', onSettle)
    }

    return () => {
      track.removeEventListener('scroll', onScroll)
      if ('onscrollend' in window) {
        track.removeEventListener('scrollend', onSettle)
      }
      if (rafId) cancelAnimationFrame(rafId)
      if (settleTimer) clearTimeout(settleTimer)
    }
  }, [mediaTab, screenshots])

  // Compute dynamic section numbering cleanly for each project
  let sectionCounter = 0
  const nextNum = () => {
    sectionCounter += 1
    return sectionCounter
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleNativeClose}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="project-modal-dialog"
    >
      {project && (
        <div className="glass-strong flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-3xl border border-border shadow-2xl">
          {/* Sticky Header */}
          <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-background/95 px-5 py-3.5 sm:px-8 sm:py-4 backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="rounded-full border border-border bg-card px-3 py-1 font-mono text-xs font-semibold text-foreground/80">
                {project.status}
              </span>
              {project.year && (
                <span className="rounded-full border border-border/70 bg-muted/60 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                  {project.year}
                </span>
              )}
              <span className="font-mono text-xs text-muted-foreground">
                {project.categories.join(' â€¢ ')}
              </span>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 font-mono text-xs shadow-xs">
                <span className="font-bold uppercase tracking-wider text-muted-foreground">
                  ROLE:
                </span>
                <span className="font-semibold text-foreground">{project.role}</span>
              </div>

              <button
                type="button"
                autoFocus
                onClick={() => dialogRef.current?.close()}
                aria-label="Close project details"
                className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Scrollable Modal Body */}
          <div ref={scrollBodyRef} className="overflow-y-auto p-5 sm:p-8">
            {/* Title & Subtitle */}
            <div className="mb-5">
              <h1
                id={titleId}
                className="text-balance text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl"
              >
                {project.title}
              </h1>
              {project.subtitle && (
                <p className="mt-2 text-balance font-mono text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {project.subtitle}
                </p>
              )}
              <p className="mt-2 font-mono text-xs text-muted-foreground sm:hidden">
                <span className="font-semibold text-foreground">Role:</span> {project.role}
              </p>
            </div>

            {/* Dual-Mode Media Switcher (Screenshots Gallery â†” Walkthrough Demo Video) */}
            {(hasGallery || hasVideo) && (
              <div className="mb-8">
                {hasGallery && hasVideo && (
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div
                      role="group"
                      aria-label="Media view mode"
                      className="inline-flex rounded-xl border border-border bg-card p-1"
                    >
                      <button
                        type="button"
                        aria-pressed={mediaTab === 'gallery'}
                        onClick={() => setMediaTab('gallery')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                          mediaTab === 'gallery'
                            ? 'bg-foreground text-background font-semibold'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <Images size={13} />
                        <span>Screenshots ({screenshots.length})</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={mediaTab === 'video'}
                        onClick={() => setMediaTab('video')}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                          mediaTab === 'video'
                            ? 'bg-foreground text-background font-semibold'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <Film size={13} />
                        <span>{project.videoLabel || 'Demo Video'}</span>
                      </button>
                    </div>

                    {mediaTab === 'gallery' && screenshots[activeSlide]?.tag && (
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {activeSlide + 1} / {screenshots.length} &middot;{' '}
                        <span className="font-semibold text-foreground">
                          {screenshots[activeSlide].tag}
                        </span>
                      </span>
                    )}
                  </div>
                )}

                {/* VIDEO MODE */}
                {mediaTab === 'video' && hasVideo ? (
                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-black shadow-inner">
                    {mainVideo ? (
                      playing ? (
                        <video
                          ref={videoRef}
                          key={mainVideo}
                          controls
                          playsInline
                          autoPlay={!prefersReducedMotion}
                          preload="metadata"
                          width={1280}
                          height={720}
                          poster={project.image}
                          {...({ loading: 'lazy' } as Record<string, string>)}
                          className="h-full w-full object-contain bg-black"
                        >
                          <source src={mainVideo} type="video/mp4" />
                          Your browser does not support the video tag.
                        </video>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPlaying(true)}
                          aria-label={`Play ${project.title} demo video`}
                          className="group relative block h-full w-full cursor-pointer"
                        >
                          <Image
                            src={project.image || '/images/placeholder.svg'}
                            alt={project.title}
                            fill
                            sizes="(max-width: 1024px) 100vw, 960px"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                          />
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/40 transition-colors group-hover:bg-black/50">
                            <span className="flex h-16 w-16 items-center justify-center rounded-full btn-bw-primary text-white shadow-2xl transition-transform duration-200 group-hover:scale-110">
                              <Play size={26} className="ml-1 text-white" fill="currentColor" />
                            </span>
                            <span className="rounded-full border border-white/20 bg-black/75 px-3.5 py-1 font-mono text-xs text-white backdrop-blur-md">
                              {project.videoLabel || 'Watch Full System Demo'}
                            </span>
                          </div>
                        </button>
                      )
                    ) : yt || vm ? (
                      playing ? (
                        <iframe
                          src={
                            yt
                              ? `https://www.youtube.com/embed/${yt}?autoplay=1`
                              : `https://player.vimeo.com/video/${vm}?autoplay=1`
                          }
                          title={`${project.title} video`}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="h-full w-full"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPlaying(true)}
                          aria-label={`Play ${project.title} video`}
                          className="group relative block h-full w-full cursor-pointer"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={
                              project.image ||
                              (yt
                                ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`
                                : '/images/placeholder.svg')
                            }
                            alt={project.title}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                            <span className="flex h-16 w-16 items-center justify-center rounded-full btn-bw-primary text-white shadow-2xl">
                              <Play size={26} className="ml-1 text-white" fill="currentColor" />
                            </span>
                          </div>
                        </button>
                      )
                    ) : null}
                  </div>
                ) : hasGallery ? (
                  /* ACCESSIBLE SCROLL-SNAP SCREENSHOTS CAROUSEL */
                  <section
                    aria-roledescription="carousel"
                    aria-label={`${project.title} system screenshots`}
                    className="space-y-3"
                  >
                    <div className="relative overflow-hidden rounded-2xl border border-border bg-black/40 shadow-inner">
                      {/* Prev / Next Controls before track in DOM order */}
                      {screenshots.length > 1 && (
                        <div className="pointer-events-none absolute inset-y-0 inset-x-3 z-20 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => scrollToSlide(activeSlide - 1)}
                            aria-label="Previous screenshot"
                            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white shadow-lg backdrop-blur-md transition-transform hover:scale-105 hover:bg-black/85 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                          >
                            <ChevronLeft size={18} />
                          </button>
                          <button
                            type="button"
                            onClick={() => scrollToSlide(activeSlide + 1)}
                            aria-label="Next screenshot"
                            className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white shadow-lg backdrop-blur-md transition-transform hover:scale-105 hover:bg-black/85 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                          >
                            <ChevronRight size={18} />
                          </button>
                        </div>
                      )}

                      {/* Native Scroll-Snap Track */}
                      <div
                        ref={carouselTrackRef}
                        tabIndex={0}
                        role="group"
                        aria-label="Screenshots"
                        className="project-carousel-track focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {screenshots.map((shot, idx) => (
                          <div
                            key={shot.src}
                            role="group"
                            aria-roledescription="slide"
                            aria-label={`${idx + 1} of ${screenshots.length}`}
                            className="relative aspect-video w-full bg-black/60"
                          >
                            <Image
                              src={shot.src}
                              alt={shot.alt}
                              fill
                              sizes="(max-width: 1024px) 100vw, 960px"
                              className="object-cover"
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pb-3.5 pt-10 sm:px-6">
                              <div className="flex flex-wrap items-center gap-2">
                                {shot.tag && (
                                  <span className="rounded-md border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                                    {shot.tag}
                                  </span>
                                )}
                                <p className="text-xs leading-snug text-white/95 sm:text-sm">
                                  {shot.caption}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Visually hidden polite slide announcement */}
                    <p className="sr-only" role="status" aria-live="polite">
                      {slideAnnouncement}
                    </p>

                    {/* Accessible Thumbnail / Marker Navigation (24px+ touch targets & non-color active indicator) */}
                    {screenshots.length > 1 && (
                      <nav
                        aria-label="Choose a screenshot"
                        className="flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2 overflow-x-auto pb-1">
                          {screenshots.map((shot, idx) => {
                            const isCurrent = idx === activeSlide
                            return (
                              <button
                                key={`thumb-${shot.src}`}
                                type="button"
                                aria-label={`View screenshot ${idx + 1}: ${shot.tag || shot.alt}`}
                                aria-current={isCurrent ? 'true' : undefined}
                                onClick={() => scrollToSlide(idx)}
                                className={`group/thumb relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                                  isCurrent
                                    ? 'border-foreground scale-[1.03] shadow-md'
                                    : 'border-border/70 opacity-65 hover:opacity-100 hover:border-foreground/40'
                                }`}
                              >
                                <Image
                                  src={shot.src}
                                  alt=""
                                  fill
                                  sizes="80px"
                                  className="object-cover"
                                />
                              </button>
                            )
                          })}
                        </div>

                        {/* Accessible 24px+ indicator dots with non-color shape change */}
                        <div className="flex items-center gap-1">
                          {screenshots.map((shot, idx) => {
                            const isCurrent = idx === activeSlide
                            return (
                              <button
                                key={`dot-${shot.src}`}
                                type="button"
                                aria-label={`Go to screenshot ${idx + 1}`}
                                aria-current={isCurrent ? 'true' : undefined}
                                onClick={() => scrollToSlide(idx)}
                                className="flex h-6 min-w-6 items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                              >
                                <span
                                  className={`block h-2 rounded-full transition-all ${
                                    isCurrent
                                      ? 'w-5 bg-foreground ring-1 ring-foreground/40'
                                      : 'w-2 bg-muted-foreground/45 hover:bg-muted-foreground'
                                  }`}
                                />
                              </button>
                            )
                          })}
                        </div>
                      </nav>
                    )}
                  </section>
                ) : project.image ? (
                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border">
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 960px"
                      className="object-cover"
                    />
                  </div>
                ) : null}
              </div>
            )}

            {/* High-Impact Engineering Metrics Strip */}
            {project.metrics && project.metrics.length > 0 && (
              <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {project.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-border bg-card/70 px-4 py-3 text-center"
                  >
                    <div className="font-mono text-sm font-bold text-foreground sm:text-base">
                      {metric.value}
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Overview */}
            {project.overview && (
              <div className="mb-8 rounded-2xl border border-border bg-card/60 p-5 sm:p-6 backdrop-blur-md">
                <h2 className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-foreground/80">
                  <FileText size={16} /> System Overview
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {project.overview}
                </p>
              </div>
            )}

            {/* System Workflow Visual */}
            {project.workflow && project.workflow.length > 0 && (
              <div className="mb-8">
                <h2 className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-foreground/80">
                  <Workflow size={16} /> {nextNum()}. {project.workflowTitle || 'System Workflow'}
                </h2>
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                  {project.workflow.map((item, idx) => (
                    <div
                      key={`workflow-${item.step}-${idx}`}
                      className="relative flex flex-col rounded-2xl border border-border bg-card p-4 transition-all duration-200 hover:border-foreground/30"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-foreground/10 font-mono text-xs font-bold text-foreground">
                          {idx + 1}
                        </span>
                        <span className="rounded-md border border-border bg-card/80 px-2 py-0.5 font-mono text-[10px] font-medium text-foreground/80">
                          {item.status}
                        </span>
                      </div>
                      <h3 className="mb-1 text-xs font-semibold text-foreground">
                        {item.step}
                      </h3>
                      <p className="text-[11px] leading-relaxed text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Core System Architecture Breakdown */}
            {project.architecture && project.architecture.length > 0 && (
              <div className="mb-8">
                <h2 className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-foreground/80">
                  <Layers size={16} /> {nextNum()}. Core System Architecture Breakdown
                </h2>
                <div className="grid gap-4 md:grid-cols-3">
                  {project.architecture.map((arch, idx) => (
                    <div
                      key={`arch-${arch.layer}-${idx}`}
                      className="rounded-2xl border border-border bg-card p-5"
                    >
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-foreground/70">
                        {arch.layer}
                      </span>
                      <ul className="mt-3 space-y-2">
                        {arch.items.map((it, itIdx) => (
                          <li
                            key={`arch-item-${idx}-${itIdx}`}
                            className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/60" />
                            <span>{it}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Database / Schema Design */}
            {project.databaseSchema && project.databaseSchema.length > 0 && (
              <div className="mb-8">
                <h2 className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-foreground/80">
                  <Database size={16} /> {nextNum()}. Database &amp; Data Model Architecture
                </h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {project.databaseSchema.map((table, idx) => (
                    <div
                      key={`table-${table.tableName}-${idx}`}
                      className="rounded-xl border border-border bg-card p-4 font-mono text-xs"
                    >
                      <div className="mb-2 flex items-center justify-between border-b border-border pb-2 font-bold text-foreground">
                        <span>{table.tableName}</span>
                        <span className="text-[10px] font-normal text-muted-foreground">
                          Entity
                        </span>
                      </div>
                      <p className="mb-3 text-[11px] leading-tight text-muted-foreground">
                        {table.description}
                      </p>
                      <div className="space-y-1 text-[11px]">
                        <div className="font-medium text-foreground/90">Fields:</div>
                        <p className="break-words leading-relaxed text-muted-foreground">
                          {table.columns.join(', ')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key Functional Features */}
            {project.features && project.features.length > 0 && (
              <div className="mb-8">
                <h2 className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-foreground/80">
                  <ListChecks size={16} /> {nextNum()}. Key Functional Features &amp; Automation
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {project.features.map((feat: string | FeatureDetail, idx: number) => {
                    const isObj = typeof feat === 'object' && feat !== null
                    const title = isObj ? (feat as FeatureDetail).title : String(feat)
                    const key = `feature-${idx}-${title.slice(0, 20)}`

                    return (
                      <div
                        key={key}
                        className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/30"
                      >
                        <ArrowRight size={16} className="mt-0.5 shrink-0 text-foreground/60" />
                        <div className="flex-1 text-xs leading-relaxed text-muted-foreground">
                          {isObj ? (
                            <>
                              <span className="mb-1.5 block text-sm font-semibold text-foreground">
                                {(feat as FeatureDetail).title}
                              </span>
                              {(feat as FeatureDetail).details && (
                                <ul className="mt-1 space-y-1.5">
                                  {(feat as FeatureDetail).details.map((d: string, dIdx: number) => (
                                    <li
                                      key={`detail-${idx}-${dIdx}`}
                                      className="flex items-start gap-2 text-muted-foreground"
                                    >
                                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/40" />
                                      <span>{d}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </>
                          ) : (
                            <span className="font-medium text-foreground/90">{String(feat)}</span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Security & Reliability Guardrails */}
            {project.security && project.security.length > 0 && (
              <div className="mb-8 rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h2 className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-foreground/80">
                  <Shield size={16} /> {nextNum()}. Security &amp; Reliability Guardrails
                </h2>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {project.security.map((sec, idx) => (
                    <div
                      key={`sec-${idx}-${sec.slice(0, 20)}`}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/60" />
                      <span>{sec}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Categorized Tech Stack Breakdown */}
            {project.detailedTech && project.detailedTech.length > 0 && (
              <div className="mb-8">
                <h2 className="mb-4 font-mono text-xs font-semibold uppercase tracking-wider text-foreground/80">
                  Full Technology Stack Breakdown
                </h2>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {project.detailedTech.map((t, idx) => (
                    <div
                      key={`tech-${idx}-${t.category}-${t.tech}`}
                      className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-3.5 py-2.5 font-mono text-xs"
                    >
                      <span className="shrink-0 text-muted-foreground">{t.category}</span>
                      <span className="text-right font-semibold text-foreground">{t.tech}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Links Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-6">
              <p className="font-mono text-[11px] text-muted-foreground">
                Press <kbd className="rounded border border-border bg-card px-1.5 py-0.5 text-foreground">Esc</kbd> or click outside to close
              </p>

              <div className="flex flex-wrap gap-2.5">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-bw-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-md transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <GithubIcon size={14} /> GitHub Repository
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}
