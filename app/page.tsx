import type { Metadata } from "next";
import { Background } from "@/components/sections/background";
import { Certifications } from "@/components/sections/certifications";
import { Contact } from "@/components/sections/contact";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { Impact } from "@/components/sections/impact";
import { Projects } from "@/components/sections/projects";
import { Skills } from "@/components/sections/skills";
import { JsonLd } from "@/components/site/json-ld";
import { personJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

/** Home: sections in PROMPT.md §6 order, server-rendered; motion is layered on in client islands. */
export default function HomePage() {
  return (
    <>
      <JsonLd data={personJsonLd()} />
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
