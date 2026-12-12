import { ComingNext } from './components/ComingNext'
import { AskDemo, LanguageDemo, LeaderDemo, LessonDemo, OfflineDemo, QuizDemo } from './components/Demos'
import { Faq } from './components/Faq'
import { FinalCta } from './components/FinalCta'
import { Hero } from './components/Hero'
import { HowItWorks } from './components/HowItWorks'
import { Problem } from './components/Problem'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'

export default function App() {
  return (
    <>
      <a
        href="#main"
        className="sr-only rounded-ui bg-primary px-4 py-2 text-on-primary focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <Hero />
        <Problem />
        <LanguageDemo />
        <LessonDemo />
        <AskDemo />
        <QuizDemo />
        <LeaderDemo />
        <OfflineDemo />
        <HowItWorks />
        <ComingNext />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  )
}
