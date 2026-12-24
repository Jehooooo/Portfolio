'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { navLinks, profile } from '@/lib/portfolio-data'
import { smoothScrollTo } from '@/lib/smooth-scroll'

export function SiteFooter() {
  const pathname = usePathname()
  const isHomePage = pathname === '/'

  return (
    <footer className="border-t border-border bg-card/30 backdrop-blur-xs">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-5 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <Link
            href={isHomePage ? '#home' : '/'}
            onClick={isHomePage ? smoothScrollTo : undefined}
            className="font-mono text-sm font-semibold text-foreground transition-opacity hover:opacity-80 cursor-pointer"
          >
            {profile.name}
          </Link>
        </div>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={isHomePage ? link.href : `/${link.href}`}
                  onClick={isHomePage ? smoothScrollTo : undefined}
                  className="text-sm text-muted-foreground transition-all duration-200 hover:text-foreground hover:-translate-y-0.5 inline-block cursor-pointer"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/certifications"
                className="text-sm text-muted-foreground transition-all duration-200 hover:text-foreground hover:-translate-y-0.5 inline-block cursor-pointer"
              >
                Certifications
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
