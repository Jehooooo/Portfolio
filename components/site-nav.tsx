'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { navLinks, profile } from '@/lib/portfolio-data'
import { smoothScrollTo } from '@/lib/smooth-scroll'
import { ThemeToggle } from '@/components/theme-toggle'

const SECTION_IDS = navLinks.map((l) => l.href.slice(1))

interface HorizontalBlobState {
  initialized: boolean
  left: number
  right: number
  vLeft: number
  vRight: number
  tailLeft: number
  tailRight: number
  vTailLeft: number
  vTailRight: number
  y: number
  height: number
  targetLeft: number
  targetRight: number
  targetY: number
  targetHeight: number
  jellyPos: number
  jellyVel: number
  prevSpan: number
  direction: number
}

interface VerticalBlobState {
  initialized: boolean
  top: number
  bottom: number
  vTop: number
  vBottom: number
  tailTop: number
  tailBottom: number
  vTailTop: number
  vTailBottom: number
  x: number
  width: number
  targetTop: number
  targetBottom: number
  targetX: number
  targetWidth: number
  jellyPos: number
  jellyVel: number
  prevSpan: number
  direction: number
}

function applyBoxTransform(
  el: HTMLElement | null,
  x: number,
  y: number,
  width: number,
  height: number,
  rTL: number,
  rTR: number,
  rBR: number,
  rBL: number
) {
  if (!el) return
  const safeW = Math.max(4, width)
  const safeH = Math.max(4, height)
  const sx = safeW / 100
  const sy = safeH / 100
  el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale3d(${sx.toFixed(4)}, ${sy.toFixed(4)}, 1)`
  el.style.borderRadius = `${(rTL / sx).toFixed(2)}px ${(rTR / sx).toFixed(2)}px ${(rBR / sx).toFixed(2)}px ${(rBL / sx).toFixed(2)}px / ${(rTL / sy).toFixed(2)}px ${(rTR / sy).toFixed(2)}px ${(rBR / sy).toFixed(2)}px ${(rBL / sy).toFixed(2)}px`
}

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const [indicatorReady, setIndicatorReady] = useState(false)
  const isClickNavigatingRef = useRef(false)
  const clickNavTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Desktop horizontal indicator refs
  const desktopListRef = useRef<HTMLUListElement | null>(null)
  const desktopLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({})
  const desktopMainBlobRef = useRef<HTMLDivElement | null>(null)
  const desktopTrailBlobRef = useRef<HTMLDivElement | null>(null)
  const desktopRimBlobRef = useRef<HTMLDivElement | null>(null)
  const desktopRafRef = useRef<number | null>(null)
  const desktopLastTimeRef = useRef<number | null>(null)
  const desktopPhysicsRef = useRef<HorizontalBlobState>({
    initialized: false,
    left: 0,
    right: 72,
    vLeft: 0,
    vRight: 0,
    tailLeft: 10,
    tailRight: 62,
    vTailLeft: 0,
    vTailRight: 0,
    y: 0,
    height: 36,
    targetLeft: 0,
    targetRight: 72,
    targetY: 0,
    targetHeight: 36,
    jellyPos: 0,
    jellyVel: 0,
    prevSpan: 72,
    direction: 1,
  })

  // Mobile vertical indicator refs
  const mobileListRef = useRef<HTMLUListElement | null>(null)
  const mobileLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({})
  const mobileMainBlobRef = useRef<HTMLDivElement | null>(null)
  const mobileTrailBlobRef = useRef<HTMLDivElement | null>(null)
  const mobileRimBlobRef = useRef<HTMLDivElement | null>(null)
  const mobileRafRef = useRef<number | null>(null)
  const mobileLastTimeRef = useRef<number | null>(null)
  const mobilePhysicsRef = useRef<VerticalBlobState>({
    initialized: false,
    top: 0,
    bottom: 48,
    vTop: 0,
    vBottom: 0,
    tailTop: 8,
    tailBottom: 40,
    vTailTop: 0,
    vTailBottom: 0,
    x: 12,
    width: 280,
    targetTop: 0,
    targetBottom: 48,
    targetX: 12,
    targetWidth: 280,
    jellyPos: 0,
    jellyVel: 0,
    prevSpan: 48,
    direction: 1,
  })

  const prefersReducedMotion = useCallback(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  // Render current desktop horizontal blob state to DOM
  const renderDesktopBlob = useCallback((s: HorizontalBlobState) => {
    const targetWidth = Math.max(24, s.targetRight - s.targetLeft)
    const span = Math.max(24, s.right - s.left)
    const stretchRatio = span / targetWidth

    // Volume-conserving jelly counter-oscillation on arrival
    const jellySettleWeight = Math.max(0, 1 - Math.max(0, stretchRatio - 1) * 1.3)
    const jellyBounce = s.jellyPos * jellySettleWeight

    const renderWidth = Math.max(24, span * (1 - jellyBounce * 0.6))
    const renderLeft = (s.left + s.right) * 0.5 - renderWidth * 0.5

    const scaleY = Math.min(1.16, Math.max(0.72, 1 + s.jellyPos))
    const renderHeight = Math.max(18, s.targetHeight * scaleY)
    const renderTop = s.targetY + (s.targetHeight - renderHeight) * 0.5

    // Organic asymmetric liquid corners while stretching, settling to 10px pill corners at rest
    const baseRadius = 10
    const motionFactor = Math.min(1, Math.max(0, (stretchRatio - 1.02) * 1.6))
    const leadRadius = baseRadius + motionFactor * ( renderHeight * 0.48 - baseRadius )
    const trailRadius = baseRadius + motionFactor * ( renderHeight * 0.42 - baseRadius )
    const rLeft = s.direction >= 0 ? trailRadius : leadRadius
    const rRight = s.direction >= 0 ? leadRadius : trailRadius

    applyBoxTransform(
      desktopMainBlobRef.current,
      renderLeft,
      renderTop,
      renderWidth,
      renderHeight,
      rLeft,
      rRight,
      rRight,
      rLeft
    )

    applyBoxTransform(
      desktopRimBlobRef.current,
      renderLeft,
      renderTop,
      renderWidth,
      renderHeight,
      rLeft,
      rRight,
      rRight,
      rLeft
    )

    // Trailing slime droplet inside the gooey metaball filter
    const tailSpan = Math.max(18, s.tailRight - s.tailLeft)
    const tailDistance = Math.abs(
      (s.left + s.right) * 0.5 - (s.tailLeft + s.tailRight) * 0.5
    )
    const tailStretch = Math.min(1, tailDistance / Math.max(1, targetWidth))
    const tailHeight = Math.max(
      14,
      s.targetHeight * (0.86 - tailStretch * 0.24) * scaleY
    )
    const tailTop = s.targetY + (s.targetHeight - tailHeight) * 0.5
    const tailRadius = tailHeight * 0.48

    applyBoxTransform(
      desktopTrailBlobRef.current,
      s.tailLeft,
      tailTop,
      tailSpan,
      tailHeight,
      tailRadius,
      tailRadius,
      tailRadius,
      tailRadius
    )
  }, [])

  // Step desktop horizontal spring physics
  const stepDesktopPhysics = useCallback(
    (now: number) => {
      const s = desktopPhysicsRef.current
      const lastTime = desktopLastTimeRef.current ?? now
      const rawDt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.032)
      desktopLastTimeRef.current = now

      const subSteps = 2
      const dt = rawDt / subSteps
      const targetWidth = Math.max(24, s.targetRight - s.targetLeft)

      for (let i = 0; i < subSteps; i++) {
        // Leading edge uses fast responsive spring; trailing edge uses viscous slimy spring
        const kLead = 310
        const dLead = 22
        const kTrail = 140
        const dTrail = 15.5

        const kLeft = s.direction < 0 ? kLead : kTrail
        const dLeft = s.direction < 0 ? dLead : dTrail
        const kRight = s.direction >= 0 ? kLead : kTrail
        const dRight = s.direction >= 0 ? dLead : dTrail

        let aLeft = (s.targetLeft - s.left) * kLeft - s.vLeft * dLeft
        let aRight = (s.targetRight - s.right) * kRight - s.vRight * dRight

        // Surface tension pulls the trailing edge harder when stretched
        const currentSpan = Math.max(24, s.right - s.left)
        const excessStretch = Math.max(0, currentSpan - targetWidth * 1.1)
        const tensionForce = excessStretch * 95

        if (s.direction >= 0) {
          aLeft += tensionForce
        } else {
          aRight -= tensionForce
        }

        s.vLeft += aLeft * dt
        s.vRight += aRight * dt
        s.left += s.vLeft * dt
        s.right += s.vRight * dt

        // Soft cap maximum slime elongation so it stays a cohesive liquid slug
        const maxSpan = targetWidth * 2.25
        if (s.right - s.left > maxSpan) {
          if (s.direction >= 0) {
            s.left = s.right - maxSpan
            s.vLeft = Math.max(s.vLeft, s.vRight * 0.85)
          } else {
            s.right = s.left + maxSpan
            s.vRight = Math.min(s.vRight, s.vLeft * 0.85)
          }
        }

        // Prevent edge inversion during rapid mid-air reversals
        const minSpan = Math.min(targetWidth * 0.75, 36)
        if (s.right - s.left < minSpan) {
          const mid = (s.left + s.right) * 0.5
          s.left = mid - minSpan * 0.5
          s.right = mid + minSpan * 0.5
        }

        // Secondary trailing slime droplet springs
        const inset = targetWidth * 0.14
        const targetTailL = s.targetLeft + inset
        const targetTailR = s.targetRight - inset
        const kDropLead = 210
        const dDropLead = 18
        const kDropTrail = 108
        const dDropTrail = 14

        const kTL = s.direction < 0 ? kDropLead : kDropTrail
        const dTL = s.direction < 0 ? dDropLead : dDropTrail
        const kTR = s.direction >= 0 ? kDropLead : kDropTrail
        const dTR = s.direction >= 0 ? dDropLead : dDropTrail

        const aTL = (targetTailL - s.tailLeft) * kTL - s.vTailLeft * dTL
        const aTR = (targetTailR - s.tailRight) * kTR - s.vTailRight * dTR

        s.vTailLeft += aTL * dt
        s.vTailRight += aTR * dt
        s.tailLeft += s.vTailLeft * dt
        s.tailRight += s.vTailRight * dt

        // Keep droplet tethered near the trailing neck of the main blob
        const maxDropLag = targetWidth * 1.45
        if (s.direction >= 0 && s.left - s.tailLeft > maxDropLag) {
          s.tailLeft = s.left - maxDropLag
        } else if (s.direction < 0 && s.tailRight - s.right > maxDropLag) {
          s.tailRight = s.right + maxDropLag
        }
        if (s.tailRight - s.tailLeft < 18) {
          const tMid = (s.tailLeft + s.tailRight) * 0.5
          s.tailLeft = tMid - 9
          s.tailRight = tMid + 9
        }

        // Squash-and-stretch + elastic jelly settle oscillator
        const newSpan = Math.max(24, s.right - s.left)
        const spanRate = (newSpan - s.prevSpan) / dt
        s.prevSpan = newSpan

        const stretchRatio = newSpan / targetWidth
        const targetJelly = -Math.min(0.24, Math.max(0, stretchRatio - 1) * 0.28)

        // When the trailing tail snaps into the target pill, inject a jelly compression impulse
        const compressionImpulse =
          spanRate < -45 ? Math.min(2.6, -spanRate * 0.0022) : 0

        const aJelly =
          (targetJelly - s.jellyPos) * 390 -
          s.jellyVel * 13.5 +
          compressionImpulse * 65

        s.jellyVel += aJelly * dt
        s.jellyPos = Math.min(0.18, Math.max(-0.26, s.jellyPos + s.jellyVel * dt))
      }

      renderDesktopBlob(s)

      const settled =
        Math.abs(s.targetLeft - s.left) < 0.2 &&
        Math.abs(s.targetRight - s.right) < 0.2 &&
        Math.abs(s.vLeft) < 1 &&
        Math.abs(s.vRight) < 1 &&
        Math.abs(s.jellyPos) < 0.003 &&
        Math.abs(s.jellyVel) < 0.02 &&
        Math.abs(s.targetLeft + targetWidth * 0.14 - s.tailLeft) < 0.5 &&
        Math.abs(s.targetRight - targetWidth * 0.14 - s.tailRight) < 0.5

      if (settled) {
        s.left = s.targetLeft
        s.right = s.targetRight
        s.vLeft = 0
        s.vRight = 0
        s.tailLeft = s.targetLeft + targetWidth * 0.14
        s.tailRight = s.targetRight - targetWidth * 0.14
        s.vTailLeft = 0
        s.vTailRight = 0
        s.jellyPos = 0
        s.jellyVel = 0
        s.prevSpan = targetWidth
        renderDesktopBlob(s)
        desktopRafRef.current = null
        desktopLastTimeRef.current = null
      } else {
        desktopRafRef.current = window.requestAnimationFrame(stepDesktopPhysics)
      }
    },
    [renderDesktopBlob]
  )

  // Render current mobile vertical blob state to DOM
  const renderMobileBlob = useCallback((s: VerticalBlobState) => {
    const targetHeight = Math.max(28, s.targetBottom - s.targetTop)
    const span = Math.max(28, s.bottom - s.top)
    const stretchRatio = span / targetHeight

    const jellySettleWeight = Math.max(0, 1 - Math.max(0, stretchRatio - 1) * 1.3)
    const jellyBounce = s.jellyPos * jellySettleWeight

    const renderHeight = Math.max(28, span * (1 - jellyBounce * 0.5))
    const renderTop = (s.top + s.bottom) * 0.5 - renderHeight * 0.5

    const scaleX = Math.min(1.04, Math.max(0.88, 1 + s.jellyPos * 0.45))
    const renderWidth = Math.max(40, s.targetWidth * scaleX)
    const renderLeft = s.targetX + (s.targetWidth - renderWidth) * 0.5

    const radius = 10
    applyBoxTransform(
      mobileMainBlobRef.current,
      renderLeft,
      renderTop,
      renderWidth,
      renderHeight,
      radius,
      radius,
      radius,
      radius
    )
    applyBoxTransform(
      mobileRimBlobRef.current,
      renderLeft,
      renderTop,
      renderWidth,
      renderHeight,
      radius,
      radius,
      radius,
      radius
    )

    const tailSpan = Math.max(20, s.tailBottom - s.tailTop)
    const tailWidth = renderWidth * 0.92
    const tailLeft = s.targetX + (s.targetWidth - tailWidth) * 0.5
    applyBoxTransform(
      mobileTrailBlobRef.current,
      tailLeft,
      s.tailTop,
      tailWidth,
      tailSpan,
      radius,
      radius,
      radius,
      radius
    )
  }, [])

  // Step mobile vertical spring physics
  const stepMobilePhysics = useCallback(
    (now: number) => {
      const s = mobilePhysicsRef.current
      const lastTime = mobileLastTimeRef.current ?? now
      const rawDt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.032)
      mobileLastTimeRef.current = now

      const subSteps = 2
      const dt = rawDt / subSteps
      const targetHeight = Math.max(28, s.targetBottom - s.targetTop)

      for (let i = 0; i < subSteps; i++) {
        const kLead = 300
        const dLead = 22
        const kTrail = 145
        const dTrail = 16

        const kTop = s.direction < 0 ? kLead : kTrail
        const dTop = s.direction < 0 ? dLead : dTrail
        const kBottom = s.direction >= 0 ? kLead : kTrail
        const dBottom = s.direction >= 0 ? dLead : dTrail

        let aTop = (s.targetTop - s.top) * kTop - s.vTop * dTop
        let aBottom = (s.targetBottom - s.bottom) * kBottom - s.vBottom * dBottom

        const currentSpan = Math.max(28, s.bottom - s.top)
        const excessStretch = Math.max(0, currentSpan - targetHeight * 1.1)
        const tensionForce = excessStretch * 90

        if (s.direction >= 0) {
          aTop += tensionForce
        } else {
          aBottom -= tensionForce
        }

        s.vTop += aTop * dt
        s.vBottom += aBottom * dt
        s.top += s.vTop * dt
        s.bottom += s.vBottom * dt

        const maxSpan = targetHeight * 2.15
        if (s.bottom - s.top > maxSpan) {
          if (s.direction >= 0) {
            s.top = s.bottom - maxSpan
            s.vTop = Math.max(s.vTop, s.vBottom * 0.85)
          } else {
            s.bottom = s.top + maxSpan
            s.vBottom = Math.min(s.vBottom, s.vTop * 0.85)
          }
        }

        const minSpan = Math.min(targetHeight * 0.75, 32)
        if (s.bottom - s.top < minSpan) {
          const mid = (s.top + s.bottom) * 0.5
          s.top = mid - minSpan * 0.5
          s.bottom = mid + minSpan * 0.5
        }

        const inset = targetHeight * 0.14
        const targetTailT = s.targetTop + inset
        const targetTailB = s.targetBottom - inset
        const aTT = (targetTailT - s.tailTop) * 120 - s.vTailTop * 15
        const aTB = (targetTailB - s.tailBottom) * 120 - s.vTailBottom * 15

        s.vTailTop += aTT * dt
        s.vTailBottom += aTB * dt
        s.tailTop += s.vTailTop * dt
        s.tailBottom += s.vTailBottom * dt

        const newSpan = Math.max(28, s.bottom - s.top)
        const spanRate = (newSpan - s.prevSpan) / dt
        s.prevSpan = newSpan

        const stretchRatio = newSpan / targetHeight
        const targetJelly = -Math.min(0.18, Math.max(0, stretchRatio - 1) * 0.22)
        const compressionImpulse =
          spanRate < -40 ? Math.min(2.2, -spanRate * 0.002) : 0

        const aJelly =
          (targetJelly - s.jellyPos) * 380 -
          s.jellyVel * 14 +
          compressionImpulse * 55

        s.jellyVel += aJelly * dt
        s.jellyPos = Math.min(0.14, Math.max(-0.2, s.jellyPos + s.jellyVel * dt))
      }

      renderMobileBlob(s)

      const settled =
        Math.abs(s.targetTop - s.top) < 0.2 &&
        Math.abs(s.targetBottom - s.bottom) < 0.2 &&
        Math.abs(s.vTop) < 1 &&
        Math.abs(s.vBottom) < 1 &&
        Math.abs(s.jellyPos) < 0.003 &&
        Math.abs(s.jellyVel) < 0.02

      if (settled) {
        s.top = s.targetTop
        s.bottom = s.targetBottom
        s.vTop = 0
        s.vBottom = 0
        s.tailTop = s.targetTop + targetHeight * 0.14
        s.tailBottom = s.targetBottom - targetHeight * 0.14
        s.vTailTop = 0
        s.vTailBottom = 0
        s.jellyPos = 0
        s.jellyVel = 0
        s.prevSpan = targetHeight
        renderMobileBlob(s)
        mobileRafRef.current = null
        mobileLastTimeRef.current = null
      } else {
        mobileRafRef.current = window.requestAnimationFrame(stepMobilePhysics)
      }
    },
    [renderMobileBlob]
  )

  // Sync target indicator bounds whenever activeSection or layout changes
  const syncIndicators = useCallback(
    (sectionId: string, immediate = false) => {
      const reduced = immediate || prefersReducedMotion()

      // 1. Desktop horizontal indicator
      const desktopList = desktopListRef.current
      const desktopLink = desktopLinkRefs.current[sectionId]
      if (desktopList && desktopLink && desktopLink.offsetWidth > 0) {
        const targetLeft = desktopLink.offsetLeft
        const targetRight = targetLeft + desktopLink.offsetWidth
        const targetY = desktopLink.offsetTop
        const targetHeight = desktopLink.offsetHeight
        const targetWidth = Math.max(24, targetRight - targetLeft)

        const s = desktopPhysicsRef.current
        const currentCenter = (s.left + s.right) * 0.5
        const targetCenter = (targetLeft + targetRight) * 0.5

        if (Math.abs(targetCenter - currentCenter) > 0.5) {
          s.direction = targetCenter >= currentCenter ? 1 : -1
        }

        s.targetLeft = targetLeft
        s.targetRight = targetRight
        s.targetY = targetY
        s.targetHeight = targetHeight

        if (!s.initialized || reduced) {
          s.initialized = true
          s.left = targetLeft
          s.right = targetRight
          s.vLeft = 0
          s.vRight = 0
          s.tailLeft = targetLeft + targetWidth * 0.14
          s.tailRight = targetRight - targetWidth * 0.14
          s.vTailLeft = 0
          s.vTailRight = 0
          s.y = targetY
          s.height = targetHeight
          s.jellyPos = 0
          s.jellyVel = 0
          s.prevSpan = targetWidth
          if (desktopRafRef.current !== null) {
            window.cancelAnimationFrame(desktopRafRef.current)
            desktopRafRef.current = null
            desktopLastTimeRef.current = null
          }
          renderDesktopBlob(s)
        } else if (desktopRafRef.current === null) {
          desktopLastTimeRef.current = performance.now()
          desktopRafRef.current = window.requestAnimationFrame(stepDesktopPhysics)
        }
      }

      // 2. Mobile vertical indicator
      const mobileList = mobileListRef.current
      const mobileLink = mobileLinkRefs.current[sectionId]
      if (mobileList && mobileLink && mobileLink.offsetHeight > 0) {
        const targetTop = mobileLink.offsetTop
        const targetBottom = targetTop + mobileLink.offsetHeight
        const targetX = mobileLink.offsetLeft
        const targetWidth = mobileLink.offsetWidth
        const targetHeight = Math.max(28, targetBottom - targetTop)

        const ms = mobilePhysicsRef.current
        const currentCenter = (ms.top + ms.bottom) * 0.5
        const targetCenter = (targetTop + targetBottom) * 0.5

        if (Math.abs(targetCenter - currentCenter) > 0.5) {
          ms.direction = targetCenter >= currentCenter ? 1 : -1
        }

        ms.targetTop = targetTop
        ms.targetBottom = targetBottom
        ms.targetX = targetX
        ms.targetWidth = targetWidth

        if (!ms.initialized || reduced) {
          ms.initialized = true
          ms.top = targetTop
          ms.bottom = targetBottom
          ms.vTop = 0
          ms.vBottom = 0
          ms.tailTop = targetTop + targetHeight * 0.14
          ms.tailBottom = targetBottom - targetHeight * 0.14
          ms.vTailTop = 0
          ms.vTailBottom = 0
          ms.x = targetX
          ms.width = targetWidth
          ms.jellyPos = 0
          ms.jellyVel = 0
          ms.prevSpan = targetHeight
          if (mobileRafRef.current !== null) {
            window.cancelAnimationFrame(mobileRafRef.current)
            mobileRafRef.current = null
            mobileLastTimeRef.current = null
          }
          renderMobileBlob(ms)
        } else if (mobileRafRef.current === null) {
          mobileLastTimeRef.current = performance.now()
          mobileRafRef.current = window.requestAnimationFrame(stepMobilePhysics)
        }
      }
    },
    [prefersReducedMotion, renderDesktopBlob, renderMobileBlob, stepDesktopPhysics, stepMobilePhysics]
  )

  // Determine active section based on current scroll position and section bounds
  const updateActiveSection = useCallback(() => {
    if (isClickNavigatingRef.current) return
    if (typeof window === 'undefined') return

    const scrollY = window.scrollY
    const windowHeight = window.innerHeight
    const documentHeight = document.documentElement.scrollHeight

    // Scrolled header background styling
    setScrolled(scrollY > 12)

    // 1. Edge Case: Top of page
    if (scrollY < 80) {
      setActiveSection('home')
      return
    }

    // 2. Edge Case: Bottom of page (ensures Contact highlights when scrolled all the way down)
    if (windowHeight + scrollY >= documentHeight - 60) {
      setActiveSection('contact')
      return
    }

    // 3. Focal zone detection:
    // Sections have varying heights (Skills is ~450px, Projects is ~1000px, About is ~1000px).
    // The reading focal line is at ~35% of the viewport height (just below fixed header).
    const focalY = windowHeight * 0.35

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id)
      if (!el) continue
      const rect = el.getBoundingClientRect()
      if (rect.top <= focalY && rect.bottom > focalY) {
        setActiveSection(id)
        return
      }
    }

    // 4. Fallback: whichever section has the greatest visible area in the viewport
    let maxVisibleHeight = 0
    let mostVisibleSection = 'home'

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id)
      if (!el) continue
      const rect = el.getBoundingClientRect()
      const visibleTop = Math.max(0, rect.top)
      const visibleBottom = Math.min(windowHeight, rect.bottom)
      const visibleHeight = Math.max(0, visibleBottom - visibleTop)

      if (visibleHeight > maxVisibleHeight) {
        maxVisibleHeight = visibleHeight
        mostVisibleSection = id
      }
    }

    if (maxVisibleHeight > 0) {
      setActiveSection(mostVisibleSection)
    }
  }, [])

  // Trigger slimy indicator transition when activeSection changes
  useEffect(() => {
    syncIndicators(activeSection, !indicatorReady)
    if (!indicatorReady) {
      setIndicatorReady(true)
    }
  }, [activeSection, indicatorReady, syncIndicators])

  // Keep indicator aligned on resize / font load / mobile drawer toggle
  useEffect(() => {
    if (typeof window === 'undefined') return

    const handleLayoutSync = () => {
      const isAnimating =
        desktopRafRef.current !== null || mobileRafRef.current !== null
      syncIndicators(activeSection, !isAnimating)
    }

    let resizeObserver: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleLayoutSync)
      if (desktopListRef.current) resizeObserver.observe(desktopListRef.current)
      if (mobileListRef.current) resizeObserver.observe(mobileListRef.current)
    }

    window.addEventListener('resize', handleLayoutSync, { passive: true })
    return () => {
      if (resizeObserver) resizeObserver.disconnect()
      window.removeEventListener('resize', handleLayoutSync)
    }
  }, [activeSection, open, syncIndicators])

  // Cleanup animation frames on unmount
  useEffect(() => {
    return () => {
      if (desktopRafRef.current !== null) {
        window.cancelAnimationFrame(desktopRafRef.current)
      }
      if (mobileRafRef.current !== null) {
        window.cancelAnimationFrame(mobileRafRef.current)
      }
    }
  }, [])

  // Setup IntersectionObserver + Scroll Listener for high accuracy
  useEffect(() => {
    // Initial check on mount
    updateActiveSection()

    // Sync from URL hash if initial load had a valid hash (e.g. #projects)
    if (typeof window !== 'undefined' && window.location.hash) {
      const hashId = window.location.hash.slice(1)
      if (SECTION_IDS.includes(hashId)) {
        setActiveSection(hashId)
      }
    }

    // IntersectionObserver to observe sections entering/leaving viewport
    let observer: IntersectionObserver | null = null
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        () => {
          if (!isClickNavigatingRef.current) {
            updateActiveSection()
          }
        },
        {
          root: null,
          rootMargin: '-10% 0px -40% 0px',
          threshold: [0, 0.25, 0.5, 0.75, 1],
        }
      )

      SECTION_IDS.forEach((id) => {
        const el = document.getElementById(id)
        if (el) observer?.observe(el)
      })
    }

    // Throttled scroll listener via requestAnimationFrame
    let rafId: number | null = null
    const handleScroll = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(() => {
        updateActiveSection()
        rafId = null
      })
    }

    // Listen to hashchange events to keep active state synchronized
    const handleHashChange = () => {
      const hashId = window.location.hash.slice(1)
      if (SECTION_IDS.includes(hashId)) {
        setActiveSection(hashId)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll, { passive: true })
    window.addEventListener('hashchange', handleHashChange)

    return () => {
      if (observer) observer.disconnect()
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
      window.removeEventListener('hashchange', handleHashChange)
      if (clickNavTimeoutRef.current) clearTimeout(clickNavTimeoutRef.current)
    }
  }, [updateActiveSection])

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Handle link click: immediate highlight update + smooth scroll + hash sync
  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    // 1. Immediately highlight the clicked section
    setActiveSection(sectionId)

    // 2. Suppress automatic scroll spy override during smooth scroll animation
    isClickNavigatingRef.current = true
    if (clickNavTimeoutRef.current) clearTimeout(clickNavTimeoutRef.current)
    clickNavTimeoutRef.current = setTimeout(() => {
      isClickNavigatingRef.current = false
      updateActiveSection()
    }, 850)

    // 3. Keep URL hash synchronized without causing abrupt browser jump
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState(null, '', `#${sectionId}`)
    }

    // 4. Close mobile menu if open
    setOpen(false)

    // 5. Execute smooth animated scroll
    smoothScrollTo(e)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-6 sm:pt-4">
      {/* SVG Gooey Metaball Filter for Liquid / Slimy Navigation Indicator */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <filter
            id="slimy-nav-goo"
            x="-25%"
            y="-60%"
            width="150%"
            height="220%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="4.2"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"
              result="goo"
            />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
      </svg>

      <nav
        aria-label="Primary"
        className={cn(
          'mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-4 py-2.5 sm:py-3 transition-all duration-300 sm:px-5',
          scrolled ? 'glass-strong shadow-lg shadow-black/20' : 'glass',
        )}
      >
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, 'home')}
          className="font-mono text-sm font-semibold tracking-tight text-foreground transition-opacity hover:opacity-80 truncate max-w-[140px] sm:max-w-none"
        >
          {profile.name}
        </a>

        <ul
          ref={desktopListRef}
          className="relative hidden items-center gap-1 md:flex"
        >
          {/* Animated Slimy Liquid Pill Indicator */}
          <li
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-0 list-none overflow-visible transition-opacity duration-150',
              indicatorReady ? 'opacity-100' : 'opacity-0'
            )}
          >
            <div className="nav-slimy-goo-layer absolute inset-0 overflow-visible">
              <div ref={desktopTrailBlobRef} className="nav-slimy-blob" />
              <div ref={desktopMainBlobRef} className="nav-slimy-blob" />
            </div>
            <div ref={desktopRimBlobRef} className="nav-slimy-rim" />
          </li>

          {navLinks.map((link) => {
            const sectionId = link.href.slice(1)
            const isActive = activeSection === sectionId

            return (
              <li key={link.href}>
                <a
                  ref={(el) => {
                    desktopLinkRefs.current[sectionId] = el
                  }}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => handleNavClick(e, sectionId)}
                  className={cn(
                    'relative z-10 block rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-200',
                    isActive
                      ? cn(
                          'text-foreground font-semibold',
                          !indicatorReady && 'bg-foreground/10 shadow-xs'
                        )
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {link.label}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a
            href="#contact"
            onClick={(e) => handleNavClick(e, 'contact')}
            className="hidden btn-bw-primary rounded-xl px-4 py-2 text-xs font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5 sm:inline-block"
          >
            Let&apos;s Work Together
          </a>
          <button
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent md:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        className={cn(
          'md:hidden',
          open ? 'pointer-events-auto' : 'pointer-events-none',
        )}
      >
        <div
          className={cn(
            'mx-auto mt-2 max-w-6xl origin-top overflow-hidden rounded-2xl transition-all duration-300',
            open
              ? 'glass-strong max-h-[26rem] opacity-100 shadow-lg shadow-black/20'
              : 'max-h-0 opacity-0',
          )}
        >
          <ul
            ref={mobileListRef}
            className="relative flex flex-col gap-1 p-3"
          >
            {/* Mobile Vertical Slimy Indicator */}
            <li
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-0 list-none overflow-visible transition-opacity duration-150',
                indicatorReady ? 'opacity-100' : 'opacity-0'
              )}
            >
              <div className="nav-slimy-goo-layer absolute inset-0 overflow-visible">
                <div ref={mobileTrailBlobRef} className="nav-slimy-blob" />
                <div ref={mobileMainBlobRef} className="nav-slimy-blob" />
              </div>
              <div ref={mobileRimBlobRef} className="nav-slimy-rim" />
            </li>

            {navLinks.map((link) => {
              const sectionId = link.href.slice(1)
              const isActive = activeSection === sectionId

              return (
                <li key={link.href}>
                  <a
                    ref={(el) => {
                      mobileLinkRefs.current[sectionId] = el
                    }}
                    href={link.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => handleNavClick(e, sectionId)}
                    className={cn(
                      'relative z-10 block rounded-lg px-4 py-3 text-base transition-colors duration-200',
                      isActive
                        ? cn(
                            'text-foreground font-semibold',
                            !indicatorReady && 'bg-foreground/10'
                          )
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              )
            })}
            <li>
              <a
                href="#contact"
                onClick={(e) => handleNavClick(e, 'contact')}
                className="relative z-10 mt-1 block rounded-xl btn-bw-primary px-4 py-3 text-center text-base font-semibold text-white"
              >
                Let&apos;s Work Together
              </a>
            </li>
          </ul>
        </div>
      </div>
    </header>
  )
}
