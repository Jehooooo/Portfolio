'use client'

import { useState, useEffect, useMemo } from 'react'
import { ProjectCard } from '@/components/projects/project-card'
import { ProjectModal, type ProjectModalTab } from '@/components/projects/project-modal'
import { Reveal } from '@/components/shared/reveal'
import { projects, type Project, type ProjectCategory } from '@/lib/portfolio-data'

type FilterOption = 'All' | 'Full-Stack Web' | 'IoT & Mobile' | 'AI Systems'

const FILTER_OPTIONS: FilterOption[] = [
  'All',
  'Full-Stack Web',
  'IoT & Mobile',
  'AI Systems',
]

export function Projects() {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [initialMediaTab, setInitialMediaTab] = useState<ProjectModalTab>('gallery')

  const filterCounts = useMemo(() => {
    const counts: Record<FilterOption, number> = {
      All: projects.length,
      'Full-Stack Web': 0,
      'IoT & Mobile': 0,
      'AI Systems': 0,
    }
    for (const p of projects) {
      for (const opt of FILTER_OPTIONS) {
        if (opt !== 'All' && p.categories.includes(opt as ProjectCategory)) {
          counts[opt] += 1
        }
      }
    }
    return counts
  }, [])

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return projects
    return projects.filter((p) => p.categories.includes(activeFilter as ProjectCategory))
  }, [activeFilter])

  const openProjectModal = (project: Project, tab: ProjectModalTab = 'gallery') => {
    setInitialMediaTab(tab)
    setSelectedProject(project)
  }

  useEffect(() => {
    const handleOpenProject = (e: Event) => {
      const customEvent = e as CustomEvent<{ id?: string; tab?: ProjectModalTab }>
      const targetId = customEvent.detail?.id || 'bayanihan-hub'
      const found = projects.find((p) => p.id === targetId) || projects[0]
      if (found) {
        setInitialMediaTab(customEvent.detail?.tab ?? 'gallery')
        setSelectedProject(found)
        document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })
      }
    }

    window.addEventListener('open-project', handleOpenProject)
    return () => window.removeEventListener('open-project', handleOpenProject)
  }, [])

  const showSpotlight = activeFilter === 'All' && filteredProjects.length > 2
  const spotlightProject = showSpotlight
    ? (filteredProjects.find((p) => p.featured) ?? filteredProjects[0])
    : null
  const gridProjects = spotlightProject
    ? filteredProjects.filter((p) => p !== spotlightProject)
    : filteredProjects

  return (
    <section
      id="projects"
      className="mx-auto max-w-5xl scroll-mt-24 px-4 py-7 sm:px-6 sm:py-9"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground/80">
            Work &amp; Case Studies
          </p>
          <h2 className="mt-1.5 text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
            Featured Projects
          </h2>
          <p className="mt-1.5 text-pretty text-sm leading-relaxed text-muted-foreground">
            End-to-end systems shipped across full-stack web apps, solar IoT firmware, and AI systems.
          </p>
        </div>
      </div>

      {/* Single-Row Scrollable Category Filter Bar */}
      <div
        role="group"
        aria-label="Filter projects by domain"
        className="project-filter-bar mt-4 flex items-center gap-2 overflow-x-auto border-b border-border/70 pb-2.5"
      >
        {FILTER_OPTIONS.map((option) => {
          const isActive = activeFilter === option
          const count = filterCounts[option]
          if (option !== 'All' && count === 0) return null

          return (
            <button
              key={option}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveFilter(option)}
              className={`relative shrink-0 inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                isActive
                  ? 'bg-foreground/10 text-foreground font-semibold border border-foreground/30'
                  : 'border border-transparent text-muted-foreground hover:bg-card hover:text-foreground'
              }`}
            >
              <span>{option}</span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                  isActive
                    ? 'bg-foreground text-background font-bold'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {count}
              </span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 -bottom-[11px] h-0.5 rounded-full bg-foreground"
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Flagship Spotlight Card (Full-Width Horizontal Showcase when viewing All) */}
      {spotlightProject && (
        <Reveal delay={0} as="div" className="mt-5">
          <ProjectCard
            project={spotlightProject}
            variant="spotlight"
            onSelect={(p) => openProjectModal(p, 'gallery')}
            onPlayVideo={(p) => openProjectModal(p, 'video')}
          />
        </Reveal>
      )}

      {/* Symmetrical 2-Column Case Study Grid (trailing odd item spans full width with zero orphan gap) */}
      <div
        className={`mt-4 grid gap-4 ${
          gridProjects.length === 1 ? 'max-w-3xl' : 'md:grid-cols-2'
        }`}
      >
        {gridProjects.map((project, i) => {
          const isTrailingFullWidth =
            gridProjects.length > 2 &&
            gridProjects.length % 2 === 1 &&
            i === gridProjects.length - 1

          return (
            <Reveal
              key={project.id ?? project.title}
              delay={(i + 1) * 70}
              as="div"
              className={isTrailingFullWidth ? 'md:col-span-2' : undefined}
            >
              <ProjectCard
                project={project}
                variant={isTrailingFullWidth ? 'spotlight' : 'default'}
                onSelect={(p) => openProjectModal(p, 'gallery')}
                onPlayVideo={(p) => openProjectModal(p, 'video')}
              />
            </Reveal>
          )
        })}
      </div>

      {/* Interactive Native <dialog> Project Case Study Modal */}
      <ProjectModal
        project={selectedProject}
        initialTab={initialMediaTab}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  )
}
