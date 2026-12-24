import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { SiteNav } from '@/components/layout/site-nav'
import { SiteFooter } from '@/components/layout/site-footer'
import { AiChat } from '@/components/widgets/ai-chat'
import { BuyMeACoffeeModal } from '@/components/widgets/buy-me-a-coffee-modal'
import { CertificationWall } from '@/components/certifications/certification-wall'
import { Reveal } from '@/components/shared/reveal'
import { certificateCategories, certifications } from '@/lib/portfolio-data'

export const metadata: Metadata = {
  title: 'Certifications',
  description:
    'Verified certifications earned by Jehosue Biscarra across AI, software engineering, and cybersecurity.',
  openGraph: {
    title: 'Certifications | Jehosue Biscarra',
    description:
      'Verified certifications across AI, software engineering, and cybersecurity â€” each inspectable and verifiable at its source.',
  },
}

export default function CertificationsPage() {
  return (
    <div className="relative min-h-screen w-full max-w-full overflow-x-hidden">
      <div className="page-glow" aria-hidden="true" />
      <div className="cert-page-dots" aria-hidden="true" />
      <SiteNav />

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft
              size={13}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            <span>Back to Portfolio</span>
          </Link>

          <span className="rounded-full border border-border bg-card/70 px-3 py-1 font-mono text-[11px] text-muted-foreground">
            {certifications.length} Credentials &middot; {certificateCategories.length} Domains
          </span>
        </div>

        <header className="mb-8">
          <Reveal>
            <h1 className="font-mono text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              certifications
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Credentials across AI, software engineering, and cybersecurity â€” click any plaque to inspect and verify at its source.
            </p>
          </Reveal>
        </header>

        <CertificationWall mode="wall" headingLevel="h2" />
      </main>

      <SiteFooter />
      <AiChat />
      <BuyMeACoffeeModal />
    </div>
  )
}
