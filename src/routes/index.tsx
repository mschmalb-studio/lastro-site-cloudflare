import { createFileRoute, Link } from "@tanstack/react-router";
import { Hero } from "@/components/Hero";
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
  notFoundComponent: () => <main className="hero-loading"><Link to="/">Voltar ao topo</Link></main>,
  component: Index,
});

function Index() {
  return <main><Hero /></main>;
}
