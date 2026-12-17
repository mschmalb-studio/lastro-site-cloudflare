import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/Hero";
import { StudioIntro } from "@/components/StudioIntro";
import { Artists } from "@/components/Artists";
import { About } from "@/components/About";
import { Location } from "@/components/Location";
import { Reviews } from "@/components/Reviews";
import { Faq } from "@/components/Faq";
import { homeQueryOptions } from "@/hooks/useHome";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(homeQueryOptions),
  head: ({ loaderData }) => {
    const home = loaderData?.data;
    const title = [home?.titleLine1, home?.titleLine2].filter(Boolean).join(" ") || "Início";
    const description = [home?.subtitleLine1, home?.subtitleLine2].filter(Boolean).join(" · ");
    return { meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(home?.heroImage?.url ? [
        { property: "og:image", content: home.heroImage.url },
        { name: "twitter:image", content: home.heroImage.url },
      ] : []),
    ] };
  },
  pendingComponent: () => <main className="hero-loading" aria-busy="true" />,
  errorComponent: () => <main className="hero-loading"><p role="status" className="hero-message">Não foi possível carregar a página.</p></main>,
  component: Index,
});

function Index() {
  // Ordem das seções da página. As próximas (Localização, Avaliações, F.A.Q.) entram aqui.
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
