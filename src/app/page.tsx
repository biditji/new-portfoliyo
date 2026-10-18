import Hero from "@/components/sections/Hero";
import Intro from "@/components/sections/Intro";
import Work from "@/components/sections/Work";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import Skills from "@/components/sections/Skills";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";

/**
 * Rhythm of the page: calm → tension → explosion → reveal → calm → tension →
 * transition. Opening (hero → circle → manifesto) · manifesto (calm, then a
 * rectangle pushes into the work) · work reel · about (calm) · experience ·
 * skills (kinetic) · contact (climax) · footer.
 */
export default function Home() {
  return (
    <>
      <main id="main" tabIndex={-1}>
        <Hero />
        <Intro />
        <Work />
        <About />
        <Experience />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
