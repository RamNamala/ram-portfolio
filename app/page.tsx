import { Background } from "@/components/sections/background";
import { Certifications } from "@/components/sections/certifications";
import { Contact } from "@/components/sections/contact";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { Impact } from "@/components/sections/impact";
import { Projects } from "@/components/sections/projects";
import { Skills } from "@/components/sections/skills";

/** Home: sections in PROMPT.md §6 order. All server-rendered; motion comes in Phase 6. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Impact />
      <Experience />
      <Projects />
      <Skills />
      <Certifications />
      <Background />
      <Contact />
    </>
  );
}
