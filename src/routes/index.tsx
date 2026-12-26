import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/Hero";
import { StudioIntro } from "@/components/StudioIntro";
import { Artists } from "@/components/Artists";
import { About } from "@/components/About";
import { Location } from "@/components/Location";
import { Reviews } from "@/components/Reviews";
import { Faq } from "@/components/Faq";
import { toPlainText } from "@portabletext/react";
import { homeQueryOptions } from "@/hooks/useHome";
import { companyQueryOptions, peopleQueryOptions, verbeteQueryOptions } from "@/hooks/useFooter";
import {
  aboutQueryOptions,
  artistsQueryOptions,
  faqQueryOptions,
  locationQueryOptions,
  mosaicQueryOptions,
  reviewsQueryOptions,
  seoQueryOptions,
  supportTextQueryOptions,
  type SeoData,
} from "@/hooks/useHomeSections";
import { LOCATION_TEXT_TITLE, REVIEWS_TEXT_TITLE, SITE_URL, SUPPORT_TEXT_TITLE } from "@/config/site";

// Texto rico do Banco de Recursos -> texto simples, numa linha.
function plain(value: SeoData["title"]): string {
  if (!value) return "";
  return (Array.isArray(value) ? toPlainText(value) : "").replace(/\s+/g, " ").trim();
}

// Ficha de estúdio de tatuagem para o Google (dados estruturados schema.org).
function studioSchema(seo: SeoData | null, title: string, description: string, image: string | null) {
  const company = seo?.company;
  const sameAs = [company?.instagram, company?.googleMapsUrl].filter((link): link is string => !!link?.trim());
  const data = {
    "@context": "https://schema.org",
    "@type": "TattooParlor",
    name: company?.legalName?.trim() || title,
    description: description || undefined,
    url: SITE_URL,
    image: image ?? undefined,
    logo: seo?.logo ?? undefined,
    telephone: company?.generalPhone?.trim() || undefined,
    email: company?.generalEmail?.trim() || undefined,
    address: company?.address ? {
      "@type": "PostalAddress",
      streetAddress: company.address.trim(),
      addressLocality: company.cityStateZip?.trim() || undefined,
      addressCountry: "BR",
    } : undefined,
    hasMap: company?.googleMapsUrl?.trim() || undefined,
    sameAs: sameAs.length ? sameAs : undefined,
  };
  // "<" vira código para o texto nunca fechar a tag <script> por engano.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export const Route = createFileRoute("/")({
  // O servidor busca todo o conteúdo da página antes de enviá-la. Assim o Google e as
  // prévias de link (WhatsApp, Instagram) já recebem a página completa.
  loader: async ({ context }) => {
    const { queryClient } = context;
    const [home, seo] = await Promise.all([
      queryClient.ensureQueryData(homeQueryOptions),
      queryClient.ensureQueryData(seoQueryOptions),
      queryClient.ensureQueryData(supportTextQueryOptions(SUPPORT_TEXT_TITLE)),
      queryClient.ensureQueryData(supportTextQueryOptions(LOCATION_TEXT_TITLE)),
      queryClient.ensureQueryData(supportTextQueryOptions(REVIEWS_TEXT_TITLE)),
      queryClient.ensureQueryData(artistsQueryOptions),
      queryClient.ensureQueryData(aboutQueryOptions),
      queryClient.ensureQueryData(mosaicQueryOptions),
      queryClient.ensureQueryData(locationQueryOptions),
      queryClient.ensureQueryData(reviewsQueryOptions),
      queryClient.ensureQueryData(faqQueryOptions),
      queryClient.ensureQueryData(companyQueryOptions),
      queryClient.ensureQueryData(peopleQueryOptions),
      queryClient.ensureQueryData(verbeteQueryOptions),
    ]);
    return { home, seo };
  },
  head: ({ loaderData }) => {
    const seo = loaderData?.seo ?? null;
    const company = seo?.company;
    // Título: Banco de Recursos > Razão Social > linhas de título da Página Inicial.
    const homeTitle = [loaderData?.home?.data?.titleLine1, loaderData?.home?.data?.titleLine2].filter(Boolean).join(" ");
    const title = plain(seo?.title) || company?.legalName?.trim() || homeTitle || "Início";
    // Descrição: Banco de Recursos > Slogan da Empresa.
    const description = plain(seo?.description) || company?.tagline?.trim() || "";
    // Imagem: Banco de Recursos > imagem de fundo do hero.
    const image = seo?.shareImage || seo?.heroImage || null;
    const siteName = company?.legalName?.trim() || title;
    const url = `${SITE_URL}/`;

    return {
      meta: [
        { title },
        ...(description ? [{ name: "description", content: description }] : []),
        { property: "og:type", content: "website" },
        { property: "og:locale", content: "pt_BR" },
        { property: "og:site_name", content: siteName },
        { property: "og:url", content: url },
        { property: "og:title", content: title },
        ...(description ? [{ property: "og:description", content: description }] : []),
        ...(image ? [
          { property: "og:image", content: image },
          { name: "twitter:image", content: image },
        ] : []),
        { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
        { name: "twitter:title", content: title },
        ...(description ? [{ name: "twitter:description", content: description }] : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{ type: "application/ld+json", children: studioSchema(seo, title, description, image) }],
    };
  },
  pendingComponent: () => <main className="hero-loading" aria-busy="true" />,
  errorComponent: () => <main className="hero-loading"><p role="status" className="hero-message">Não foi possível carregar a página.</p></main>,
  component: Index,
});

function Index() {
  // Ordem das seções da página.
  return <main>
    <Hero />
    <StudioIntro />
    <Artists />
    <About />
    <Location />
    <Reviews />
    <Faq />
  </main>;
}
