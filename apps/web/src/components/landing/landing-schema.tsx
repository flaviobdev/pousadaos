import Script from "next/script";
import { PRECO_ANUAL_TOTAL, PRECO_MENSAL } from "@/lib/pricing";
import { WHATSAPP_NUMERO } from "@/lib/whatsapp";
import { PERGUNTAS_FREQUENTES } from "./faq-section";

const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "PousadaOS",
  url: "https://pousadaos.com.br",
  logo: "https://pousadaos.com.br/icons/icon-512.png",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: `+${WHATSAPP_NUMERO}`,
    contactType: "customer support",
    areaServed: "BR",
    availableLanguage: "Portuguese",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Maceió",
    addressRegion: "AL",
    addressCountry: "BR",
  },
  sameAs: [],
};

const SOFTWARE_APPLICATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "PousadaOS",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description:
    "Sistema de gestão para pousadas pequenas: reservas, controle de sinal, WhatsApp integrado e preço automático de alta e baixa temporada.",
  offers: [
    {
      "@type": "Offer",
      name: "Plano Mensal",
      price: PRECO_MENSAL.toFixed(2),
      priceCurrency: "BRL",
      billingIncrement: "P1M",
    },
    {
      "@type": "Offer",
      name: "Plano Anual",
      price: PRECO_ANUAL_TOTAL.toFixed(2),
      priceCurrency: "BRL",
      billingIncrement: "P1Y",
    },
  ],
  url: "https://pousadaos.com.br",
  inLanguage: "pt-BR",
};

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: PERGUNTAS_FREQUENTES.map(({ pergunta, resposta }) => ({
    "@type": "Question",
    name: pergunta,
    acceptedAnswer: {
      "@type": "Answer",
      text: resposta,
    },
  })),
};

export function LandingSchema() {
  return (
    <>
      <Script
        id="schema-organization"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_SCHEMA) }}
      />
      <Script
        id="schema-software-application"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(SOFTWARE_APPLICATION_SCHEMA) }}
      />
      <Script
        id="schema-faq"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }}
      />
    </>
  );
}
