import type { Metadata, Viewport } from "next";
import { Fraunces, Work_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["opsz", "SOFT", "WONK"],
});

const workSans = Work_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const TITULO_PADRAO = "PousadaOS — Gestão de pousadas simples e eficiente";
const DESCRICAO_PADRAO =
  "Sistema completo para pousadas pequenas: reservas, controle de sinal, WhatsApp integrado e preço automático de alta e baixa temporada. Teste grátis por 30 dias.";

export const metadata: Metadata = {
  metadataBase: new URL("https://pousadaos.com.br"),
  title: {
    default: TITULO_PADRAO,
    template: "%s | PousadaOS",
  },
  description: DESCRICAO_PADRAO,
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "PousadaOS",
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://pousadaos.com.br",
    siteName: "PousadaOS",
    title: TITULO_PADRAO,
    description: DESCRICAO_PADRAO,
    images: [
      {
        url: "/icons/icon-512.png",
        width: 512,
        height: 512,
        alt: "PousadaOS — Sistema de gestão para pousadas",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO_PADRAO,
    description: DESCRICAO_PADRAO,
    images: ["/icons/icon-512.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  alternates: {
    canonical: "https://pousadaos.com.br",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F4C4C",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${fraunces.variable} ${workSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">{children}</body>
    </html>
  );
}
