import { Answers } from './components/Answers'
import { ComingNext } from './components/ComingNext'
import { Faq } from './components/Faq'
import { Leaders } from './components/Leaders'
import { FinalCta } from './components/FinalCta'
import { Hero } from './components/Hero'
import { HowItWorks } from './components/HowItWorks'
import { Problem } from './components/Problem'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'
import { Students } from './components/Students'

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
        <Students />
        <Answers />
        <Leaders />
        <HowItWorks />
        <ComingNext />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  )
}
