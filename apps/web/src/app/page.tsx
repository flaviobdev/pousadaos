import { SiteHeader } from "@/components/landing/site-header";
import { HeroSection } from "@/components/landing/hero-section";
import { DoresSection } from "@/components/landing/dores-section";
import { GaleriaSection } from "@/components/landing/galeria-section";
import { PricingSection } from "@/components/landing/pricing-section";
import { FaqSection } from "@/components/landing/faq-section";
import { CtaFinalSection } from "@/components/landing/cta-final-section";
import { SiteFooter } from "@/components/landing/site-footer";
import { LandingSchema } from "@/components/landing/landing-schema";

// Landing page pública — sem autenticação, sem chamadas à API. O sistema logado vive em /app
// (ver src/proxy.ts). Conteúdo 100% estático nesta etapa.
//
// LandingSchema injeta o JSON-LD (Organization, SoftwareApplication, FAQPage) só aqui, não no
// layout raiz — senão o schema da landing vazaria pras páginas do /app.
export default function LandingPage() {
  return (
    <div className="flex min-h-full flex-col">
      <LandingSchema />
      <SiteHeader />
      <main>
        <HeroSection />
        <DoresSection />
        <GaleriaSection />
        <PricingSection />
        <FaqSection />
        <CtaFinalSection />
      </main>
      <SiteFooter />
    </div>
  );
}
