import { SiteNav } from '@/components/layout/site-nav'
import { Hero } from '@/components/sections/hero'
import { About } from '@/components/sections/about'
import { Projects } from '@/components/sections/projects'
import { Skills } from '@/components/sections/skills'
import { Credentials } from '@/components/sections/credentials'
import { Contact } from '@/components/sections/contact'
import { SiteFooter } from '@/components/layout/site-footer'
import { AiChat } from '@/components/widgets/ai-chat'
import { BuyMeACoffeeModal } from '@/components/widgets/buy-me-a-coffee-modal'

export default function Page() {
  return (
    <div className="relative min-h-screen w-full max-w-full overflow-x-hidden">
      <div className="page-glow" aria-hidden="true" />
      <SiteNav />
      <main>
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Credentials />
        <Contact />
      </main>
      <SiteFooter />
      <AiChat />
      <BuyMeACoffeeModal />
    </div>
  )
}
