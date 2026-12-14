import { Header } from './Header'
import { Hero } from './Hero'
import { About, Contact, Experience, Footer, Projects, Skills } from './Sections'

export default function ModernView() {
  return (
    <div className="min-h-dvh bg-zinc-950">
      <Header />
      <main>
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
