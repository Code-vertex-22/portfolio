import Header from "../site/Header";
import Footer from "../site/Footer";
import Hero from "../sections/Hero";
import About from "../sections/About";
import Skills from "../sections/Skills";
import Projects from "../sections/Projects";
import ResumeBand from "../sections/ResumeBand";
import Contact from "../sections/Contact";
import { usePortfolio } from "../context/PortfolioContext";
import { useSeo } from "../lib/seo";

export default function Home() {
  const { profile, skills, projects } = usePortfolio();
  useSeo(profile, "Ateeb Asif — Frontend Developer");

  return (
    <div className="relative overflow-x-clip">
      <a href="#main" className="skip-link">Skip to content</a>
      <Header profile={profile} />
      <main id="main">
        <Hero profile={profile} skills={skills} />
        <About profile={profile} skills={skills} />
        <Skills skills={skills} />
        <Projects projects={projects} />
        <ResumeBand profile={profile} />
        <Contact profile={profile} />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
