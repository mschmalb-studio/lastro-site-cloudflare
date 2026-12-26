import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Suspense, useEffect, type ReactNode } from "react";
import { BrandProvider } from "@/components/BrandProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { appleTouchIconQueryOptions, brandQueryOptions } from "@/hooks/useBrand";
import { appleTouchIconHref, brandCssText, googleFontsUrl, resolveBrand } from "@/lib/brand";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { DISPLAY_FONT, UMAMI_DOMAINS, UMAMI_WEBSITE_ID } from "@/config/site";

// Páginas de "não encontrada" e de erro, em português e com as cores da marca.
function NotFoundComponent() {
  return (
    <main className="status-page">
      <p className="status-page-code">404</p>
      <h1 className="status-page-title">Página não encontrada</h1>
      <p className="status-page-text">O endereço que você procurou não existe ou mudou de lugar.</p>
      <Link to="/" className="status-page-button">Voltar ao início</Link>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main className="status-page">
      <h1 className="status-page-title">Não foi possível carregar a página</h1>
      <p className="status-page-text">Algo deu errado. Tente de novo ou volte ao início.</p>
      <div className="status-page-actions">
        <button
          type="button"
          className="status-page-button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
        >
          Tentar de novo
        </button>
        <a href="/" className="status-page-button">Voltar ao início</a>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: async ({ context }) => {
    const [brand, appleIcon] = await Promise.all([
      context.queryClient.ensureQueryData(brandQueryOptions),
      context.queryClient.ensureQueryData(appleTouchIconQueryOptions),
    ]);
    return { brand, appleIcon };
  },
  // Cores, fontes, favicon e ícones da marca já vão no <head> da página, antes de ela
  // aparecer. Assim não há "piscada" com as cores padrão enquanto o site carrega.
  head: ({ loaderData }) => {
    const brand = resolveBrand(loaderData?.brand.data ?? null);
    const appleIcon = loaderData?.appleIcon ?? null;
    const fontUrl = googleFontsUrl([brand.fontHeading, brand.fontSubheading, brand.fontBody]);
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        // Cor da barra do navegador no celular: a cor de destaque (a do header).
        { name: "theme-color", content: brand.colorAccent },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        // Fonte de destaque (DISPLAY_FONT em config/site.ts), usada só nos títulos gigantes.
        ...(DISPLAY_FONT ? [{
          rel: "stylesheet",
          href: `https://fonts.googleapis.com/css2?family=${encodeURIComponent(DISPLAY_FONT).replace(/%20/g, "+")}&display=swap`,
        }] : []),
        ...(fontUrl ? [
          { rel: "preconnect", href: "https://fonts.googleapis.com" },
          { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" as const },
          { rel: "stylesheet", href: fontUrl },
        ] : []),
        brand.favicon
          ? { rel: "icon", href: brand.favicon }
          : { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
        ...(appleIcon ? [{ rel: "apple-touch-icon", href: appleTouchIconHref(appleIcon, brand.colorAccent) }] : []),
      ],
      styles: [{ children: brandCssText(brand) }],
      // Estatísticas de visitas (Umami): só carrega se houver um código em site.ts.
      scripts: UMAMI_WEBSITE_ID ? [{
        src: "https://cloud.umami.is/script.js",
        defer: true,
        "data-website-id": UMAMI_WEBSITE_ID,
        "data-domains": UMAMI_DOMAINS,
      } as Record<string, string | boolean>] : [],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* A página é montada já no servidor (bom para o Google e para as prévias de link). */}
      <Suspense fallback={<div className="hero-loading" aria-busy="true" />}>
        <BrandProvider>
          <Header />
          {/* O Header é compartilhado; cada rota mantém seu próprio conteúdo. */}
          <Outlet />
          <Footer />
        </BrandProvider>
      </Suspense>
    </QueryClientProvider>
  );
}
