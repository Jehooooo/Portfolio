import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/shared/reveal'
import { CertificationWall } from '@/components/certifications/certification-wall'
import { certifications, softSkills } from '@/lib/portfolio-data'

export function Credentials() {
  return (
    <section
      id="certifications"
      className="mx-auto max-w-5xl scroll-mt-24 px-4 py-7 sm:px-6 sm:py-9"
    >
      {/* Compact Header matching bryllim.com homepage rhythm */}
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground/80">
            CERTIFICATIONS
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Featured Credentials
          </h2>
        </div>

        <Link
          href="/certifications"
          className="group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <span>All {certifications.length} Certifications</span>
          <ArrowRight
            size={13}
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      {/* Single compact 4-card featured row (full 8-card scattered wall lives on /certifications) */}
      <CertificationWall mode="featured" featuredCount={4} />

      {/* Compact inline Soft Skills strip */}
      <Reveal delay={60}>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-5">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground/80">
            SOFT SKILLS
          </p>
          <ul className="flex flex-wrap gap-2">
            {softSkills.map((skill) => (
              <li
                key={skill}
                className="glass rounded-full px-3 py-1 text-xs text-foreground transition-all duration-200 hover:border-foreground/30"
              >
                {skill}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  )
}
