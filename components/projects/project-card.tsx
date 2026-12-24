'use client'

import Image from 'next/image'
import { ArrowUpRight, Film, ImageOff, Images, Play } from 'lucide-react'
import { GithubIcon } from '@/components/shared/brand-icons'
import { cn } from '@/lib/utils'
import type { Project } from '@/lib/portfolio-data'

interface ProjectMediaProps {
  project: Project
  onPlayVideo?: (project: Project) => void
  isSpotlight?: boolean
}

function ProjectMedia({ project, onPlayVideo, isSpotlight }: ProjectMediaProps) {
  const hasVideo = Boolean(project.video || project.youtube || project.vimeo)
  const screenshotCount = project.screenshots?.length ?? 0
  const thumb = project.image || '/images/placeholder.svg'

  if (!project.image && !hasVideo) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-card text-muted-foreground">
        <ImageOff size={22} />
        <span className="font-mono text-xs">Add image or video</span>
      </div>
    )
  }

  return (
    <div className="group/play relative h-full w-full overflow-hidden bg-black/30">
      <Image
        src={thumb}
        alt={`${project.title} preview`}
        fill
        sizes={
          isSpotlight
            ? '(max-width: 1024px) 100vw, 660px'
            : '(max-width: 768px) 100vw, 560px'
        }
        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />

      {/* Subtle gradient vignette for badge legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-black/25 transition-opacity group-hover:from-black/70"
      />

      {/* Play Demo Button Overlay (opens directly to Video tab) */}
      {hasVideo && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onPlayVideo?.(project)
          }}
          aria-label={`Play ${project.title} walkthrough video`}
          className="absolute inset-0 z-10 flex items-center justify-center cursor-pointer focus-visible:outline-none group/btn"
        >
          <span className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full btn-bw-primary text-white shadow-xl backdrop-blur-xs transition-transform duration-200 group-hover/btn:scale-110 group-focus-visible/btn:ring-2 group-focus-visible/btn:ring-white">
            <Play size={20} className="ml-0.5 text-white" fill="currentColor" />
          </span>
        </button>
      )}

      {/* Bottom-left Media Capability Badges */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-1.5">
        {hasVideo && (
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/70 px-2.5 py-1 font-mono text-[10px] font-medium text-white backdrop-blur-md">
            <Film size={11} />
            {project.videoLabel || 'Demo Video'}
          </span>
        )}
        {screenshotCount > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[10px] font-medium text-white/90 backdrop-blur-md">
            <Images size={11} />
            {screenshotCount} {screenshotCount === 1 ? 'Screen' : 'Screens'}
          </span>
        )}
      </div>
    </div>
  )
}

const statusStyles: Record<Project['status'], string> = {
  Completed: 'bg-black/70 text-white border border-white/20',
  'In Progress': 'bg-chart-2/20 text-chart-2 border border-chart-2/30',
  Planned: 'bg-muted/90 text-muted-foreground border border-border',
}

interface ProjectCardProps {
  project: Project
  variant?: 'default' | 'spotlight'
  onSelect?: (project: Project) => void
  onPlayVideo?: (project: Project) => void
}

export function ProjectCard({
  project,
  variant = 'default',
  onSelect,
  onPlayVideo,
}: ProjectCardProps) {
  const isSpotlight = variant === 'spotlight'
  const visibleTech = project.technologies.slice(0, isSpotlight ? 5 : 6)
  const remainingTechCount = Math.max(0, project.technologies.length - visibleTech.length)

  return (
    <article
      onClick={() => onSelect?.(project)}
      className={cn(
        'glass group flex h-full overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-foreground/30 hover:shadow-xl hover:shadow-black/20 cursor-pointer',
        isSpotlight ? 'flex-col lg:grid lg:grid-cols-12' : 'flex-col',
      )}
    >
      {/* 16:9 Media Frame */}
      <div
        className={cn(
          'relative aspect-video w-full overflow-hidden border-border',
          isSpotlight
            ? 'border-b lg:col-span-7 lg:aspect-auto lg:min-h-[280px] lg:border-b-0 lg:border-r'
            : 'border-b',
        )}
      >
        <ProjectMedia
          project={project}
          onPlayVideo={onPlayVideo}
          isSpotlight={isSpotlight}
        />

        {/* Top-left Spotlight / Category Tag */}
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-1.5">
          {isSpotlight && (
            <span className="rounded-full border border-emerald-400/40 bg-emerald-950/80 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300 backdrop-blur-md">
              Featured Spotlight
            </span>
          )}
          {project.year && (
            <span className="rounded-full border border-white/15 bg-black/65 px-2.5 py-1 font-mono text-[10px] font-medium text-white/90 backdrop-blur-md">
              {project.year}
            </span>
          )}
        </div>

        {/* Top-right Status Badge */}
        <span
          className={cn(
            'pointer-events-none absolute right-3 top-3 z-10 rounded-full px-2.5 py-1 font-mono text-[10px] font-medium backdrop-blur-md',
            statusStyles[project.status],
          )}
        >
          {project.status}
        </span>
      </div>

      {/* Card Body */}
      <div
        className={cn(
          'flex flex-1 flex-col p-4 sm:p-5',
          isSpotlight && 'lg:col-span-5 lg:justify-between',
        )}
      >
        <div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
            <span>{project.categories.join(' â€¢ ')}</span>
          </div>

          <h3
            className={cn(
              'mt-2 font-bold tracking-tight text-foreground transition-colors group-hover:text-foreground/85',
              isSpotlight ? 'text-xl sm:text-2xl' : 'text-lg',
            )}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onSelect?.(project)
              }}
              className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-sm cursor-pointer"
            >
              {project.title}
            </button>
          </h3>

          <p
            className={cn(
              'mt-2 text-sm leading-relaxed text-muted-foreground',
              isSpotlight ? 'line-clamp-2' : 'line-clamp-3',
            )}
          >
            {project.description}
          </p>

          <p className="mt-2.5 font-mono text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Role:</span> {project.role}
          </p>

          {/* Compact Engineering Highlight Metrics */}
          {project.metrics && project.metrics.length > 0 && (
            <div className="mt-3.5 grid grid-cols-2 gap-2">
              {project.metrics.slice(0, 2).map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl border border-border/70 bg-card/70 px-3 py-2"
                >
                  <div className="font-mono text-xs font-bold text-foreground">
                    {metric.value}
                  </div>
                  <div className="text-[11px] text-muted-foreground truncate">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tech Stack Tags */}
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {visibleTech.map((tech) => (
              <li
                key={tech}
                className="rounded-md border border-border bg-card/60 px-2 py-0.5 font-mono text-[11px] text-foreground/80"
              >
                {tech}
              </li>
            ))}
            {remainingTechCount > 0 && (
              <li className="rounded-md border border-border/60 bg-muted/60 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                +{remainingTechCount} more
              </li>
            )}
          </ul>
        </div>

        {/* Action Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onSelect?.(project)
            }}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-foreground transition-colors hover:text-foreground/75 cursor-pointer"
          >
            Explore Case Study <ArrowUpRight size={14} />
          </button>

          {project.githubUrl && (
            <div className="flex items-center gap-2">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-accent/60 px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
              >
                <GithubIcon size={13} /> Code
              </a>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
