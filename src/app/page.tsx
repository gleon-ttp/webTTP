import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/hero/Hero";
import { Intro } from "@/components/sections/Intro";
import { Services } from "@/components/sections/Services";
import { Ecosystem } from "@/components/sections/Ecosystem";
import { Approach } from "@/components/sections/Approach";
import { About } from "@/components/sections/About";
import { FinalCta } from "@/components/sections/FinalCta";
import { Contact } from "@/components/sections/Contact";
import { site } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "TTP",
  slogan: site.statement,
  description: site.description,
  url: site.url,
  areaServed: "IT",
  knowsAbout: ["Sviluppo web", "Software su misura", "Automazione dei processi", "Integrazioni di intelligenza artificiale"],
};

export default function Home() {
  return (
    <>
      <Header />
      <main id="contenuto">
        <Hero />
        <Intro />
        <Services />
        <Ecosystem />
        <Approach />
        <About />
        <FinalCta />
        <Contact />
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
