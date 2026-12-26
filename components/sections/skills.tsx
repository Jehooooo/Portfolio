import { Reveal } from '@/components/shared/reveal'

interface SkillItem {
  name: string
  iconUrl: string
  darkInvert?: boolean
}

const row1Skills: SkillItem[] = [
  {
    name: 'HTML5',
    iconUrl: 'https://cdn.simpleicons.org/html5/E34F26',
  },
  {
    name: 'CSS3',
    iconUrl: '/icons/css3.svg',
  },
  {
    name: 'JavaScript',
    iconUrl: 'https://cdn.simpleicons.org/javascript/F7DF1E',
  },
  {
    name: 'React',
    iconUrl: 'https://cdn.simpleicons.org/react/61DAFB',
  },
  {
    name: 'Python',
    iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
  },
  {
    name: 'Java',
    iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg',
  },
  {
    name: 'Django',
    iconUrl: 'https://cdn.simpleicons.org/django/092E20',
  },
  {
    name: 'Flask',
    iconUrl: 'https://cdn.simpleicons.org/flask',
    darkInvert: true,
  },
  {
    name: 'PyTorch',
    iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pytorch/pytorch-original.svg',
  },
]

const row2Skills: SkillItem[] = [
  {
    name: 'MongoDB',
    iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg',
  },
  {
    name: 'MySQL',
    iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg',
  },
  {
    name: 'Git',
    iconUrl: 'https://cdn.simpleicons.org/git/F05032',
  },
  {
    name: 'GitHub',
    iconUrl: 'https://cdn.simpleicons.org/github',
    darkInvert: true,
  },
  {
    name: 'Vercel',
    iconUrl: 'https://cdn.simpleicons.org/vercel',
    darkInvert: true,
  },
  {
    name: 'VS Code',
    iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg',
  },
  {
    name: 'Antigravity',
    iconUrl: '/icons/antigravity.svg',
  },
  {
    name: 'PyCharm',
    iconUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pycharm/pycharm-original.svg',
  },
  {
    name: 'Photoshop',
    iconUrl: '/icons/photoshop.svg',
  },
  {
    name: 'Premiere Pro',
    iconUrl: '/icons/premierepro.svg',
  },
]

// Duplicate 4 times for a truly seamless, continuous infinite loop on all screen sizes
const marqueeRow1 = [...row1Skills, ...row1Skills, ...row1Skills, ...row1Skills]
const marqueeRow2 = [...row2Skills, ...row2Skills, ...row2Skills, ...row2Skills]

export function Skills() {
  return (
    <section
      id="skills"
      className="mx-auto max-w-5xl scroll-mt-24 px-4 py-6 sm:px-6 sm:py-8"
    >
      <style>{`
        @keyframes marqueeLeftDirect {
          0% { transform: translate3d(0%, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .marquee-track-left {
          display: flex !important;
          width: max-content !important;
          animation: marqueeLeftDirect 25s linear infinite !important;
          will-change: transform;
        }
        .marquee-track-left:hover {
          animation-play-state: paused !important;
        }

        @keyframes marqueeRightDirect {
          0% { transform: translate3d(-50%, 0, 0); }
          100% { transform: translate3d(0%, 0, 0); }
        }
        .marquee-track-right {
          display: flex !important;
          width: max-content !important;
          animation: marqueeRightDirect 25s linear infinite !important;
          will-change: transform;
        }
        .marquee-track-right:hover {
          animation-play-state: paused !important;
        }
      `}</style>

      {/* Header section */}
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground/80">
          TECH STACK
        </p>
      </div>

      {/* Two-Row Marquee Stack */}
      <Reveal delay={100} className="mt-4 space-y-2.5 overflow-hidden">
        {/* Upper Row (Moving right to left) */}
        <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
          <div className="marquee-track-left flex flex-nowrap w-max items-center py-1.5">
            {marqueeRow1.map((skill, index) => (
              <div
                key={`row1-${skill.name}-${index}`}
                title={skill.name}
                className="group relative mx-1.5 flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl border border-border bg-card shadow-sm transition-all duration-300 hover:scale-110 hover:-translate-y-1 hover:border-foreground/30 hover:shadow-md sm:h-16 sm:w-16"
              >
                <img
                  src={skill.iconUrl}
                  alt={skill.name}
                  width={32}
                  height={32}
                  className={`h-7 w-7 object-contain transition-transform duration-300 group-hover:scale-110 sm:h-8 sm:w-8 ${
                    skill.darkInvert ? 'dark:invert' : ''
                  }`}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Lower Row (Moving left to right) */}
        <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
          <div className="marquee-track-right flex flex-nowrap w-max items-center py-1.5">
            {marqueeRow2.map((skill, index) => (
              <div
                key={`row2-${skill.name}-${index}`}
                title={skill.name}
                className="group relative mx-1.5 flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl border border-border bg-card shadow-sm transition-all duration-300 hover:scale-110 hover:-translate-y-1 hover:border-foreground/30 hover:shadow-md sm:h-16 sm:w-16"
              >
                <img
                  src={skill.iconUrl}
                  alt={skill.name}
                  width={32}
                  height={32}
                  className={`h-7 w-7 object-contain transition-transform duration-300 group-hover:scale-110 sm:h-8 sm:w-8 ${
                    skill.darkInvert ? 'dark:invert' : ''
                  }`}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  )
}