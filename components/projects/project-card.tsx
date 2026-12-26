'use client'

import { ArrowUpRight, Film, Images, Layers } from 'lucide-react'
import { LaurelSprig } from '@/components/certifications/cert-issuer-logos'
import { ProjectAppIcon } from '@/components/projects/project-icons'
import { cn } from '@/lib/utils'
import type { Project } from '@/lib/portfolio-data'

interface ProjectCardProps {
  project: Project
  onSelect?: (project: Project) => void
  onPlayVideo?: (project: Project) => void
}

export function ProjectCard({
  project,
  onSelect,
  onPlayVideo,
}: ProjectCardProps) {
  const hasVideo = Boolean(project.video || project.youtube || project.vimeo)
  const screenshotCount = project.screenshots?.length ?? 0
  const visibleTech = project.technologies.slice(0, 5)
  const remainingTechCount = Math.max(0, project.technologies.length - visibleTech.length)
  const topMetrics = project.metrics?.slice(0, 2) ?? []

  return (
    <article
      onClick={() => onSelect?.(project)}
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-border bg-card/80 p-5 sm:p-6 transition-all duration-200 cursor-pointer',
        'hover:border-foreground/30 hover:bg-card hover:shadow-lg hover:shadow-black/15',
        'dark:bg-[#0d0d10] dark:border-white/10 dark:hover:border-white/25 dark:hover:bg-[#111116]',
      )}
    >
      {/* Top Row: Squircle App Icon + Badges, Title, Concise Summary */}
      <div className="flex items-start gap-4 sm:gap-5">
        <ProjectAppIcon
          projectId={project.id}
          className="transition-transform duration-200 group-hover:scale-[1.03]"
        />

        <div className="min-w-0 flex-1">
          {/* Badges Row (Laurel pill for Featured Spotlight + crisp mono category/status pills) */}
          <div className="flex flex-wrap items-center gap-1.5">
            {project.featured && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-background shadow-xs">
                <LaurelSprig side="left" className="h-3 w-3 shrink-0" />
                <span>Featured Spotlight</span>
                <LaurelSprig side="right" className="h-3 w-3 shrink-0" />
              </span>
            )}

            {project.status === 'In Progress' && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-600 dark:text-amber-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
                In Progress
              </span>
            )}

            <span className="rounded-full border border-border bg-background/60 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground dark:border-white/12 dark:bg-white/[0.03]">
              {project.categories.join(' · ')}
            </span>

            {project.year && (
              <span className="rounded-full border border-border bg-background/60 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground dark:border-white/12 dark:bg-white/[0.03]">
                {project.year}
              </span>
            )}
          </div>

          {/* Project Title (accessible keyboard trigger) */}
          <h3 className="mt-2.5 text-lg font-bold tracking-tight text-foreground sm:text-xl">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onSelect?.(project)
              }}
              className="text-left rounded-sm transition-colors group-hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer"
            >
              {project.title}
            </button>
          </h3>

          {/* Concise One-to-Two Line Description */}
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground line-clamp-2">
            {project.description}
          </p>
        </div>
      </div>

      {/* Action Row: App-Store-Inspired Pill Buttons + Inline Summary Metadata */}
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onSelect?.(project)
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-foreground/20 bg-foreground px-3.5 py-2 text-xs font-semibold text-background transition-all duration-200 hover:opacity-90 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Layers size={14} aria-hidden="true" />
          <span>Full Case Study</span>
          <ArrowUpRight
            size={13}
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </button>

        {hasVideo && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onPlayVideo?.(project)
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-background/80 px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-foreground/35 hover:bg-accent cursor-pointer dark:border-white/15 dark:bg-white/[0.04] dark:hover:bg-white/[0.09] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Film size={14} aria-hidden="true" />
            <span>{project.videoLabel || 'Watch Demo'}</span>
          </button>
        )}

        <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-muted-foreground sm:ml-1">
          {screenshotCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Images size={12} aria-hidden="true" />
              {screenshotCount} {screenshotCount === 1 ? 'Screen' : 'Screens'}
            </span>
          )}
          {topMetrics.map((m) => (
            <span key={m.label} className="inline-flex items-center gap-1.5">
              <span className="text-muted-foreground/40">&middot;</span>
              <span className="text-foreground/80">{m.value}</span>
            </span>
          ))}
        </span>
      </div>

      {/* Bottom Hairline Footer Strip (mirrors "FEATURED IN ..." bar from reference) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-border/60 pt-3 font-mono text-[11px] dark:border-white/10">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground/65">
            Stack
          </span>
          {visibleTech.map((tech) => (
            <span key={tech} className="text-foreground/80">
              {tech}
            </span>
          ))}
          {remainingTechCount > 0 && (
            <span className="text-muted-foreground">+{remainingTechCount} more</span>
          )}
        </div>

        <span className="inline-flex items-center gap-1 text-muted-foreground transition-colors group-hover:text-foreground">
          <span className="hidden sm:inline">{project.role}</span>
          <ArrowUpRight size={12} aria-hidden="true" />
        </span>
      </div>
    </article>
  )
}
