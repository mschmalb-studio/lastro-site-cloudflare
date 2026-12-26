import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Suspense, type ReactNode, type MouseEventHandler } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BrandProvider } from "@/components/BrandProvider";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { brandQueryOptions } from "@/hooks/useBrand";
import { HOME_ERROR, homeQueryOptions, type HomeSettings } from "@/hooks/useHome";
import { HEADER_WORDMARK, HERO_DISPLAY, NAV_ITEMS } from "@/config/site";
import { HOME_QUERY } from "@/lib/queries";
import type { BrandSettings } from "@/lib/brand";

const mocks = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@/lib/sanity", () => ({ sanityClient: { fetch: mocks.fetch } }));
vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...await importOriginal<typeof import("@tanstack/react-router")>(),
  useLocation: () => "/",
  Link: ({ hash, children, onClick, ...props }: {
    hash: string; children: ReactNode; onClick: MouseEventHandler<HTMLAnchorElement>;
    to: string; className?: string; "aria-current"?: "location";
  }) => <a {...props} href={`/#${hash}`} onClick={onClick}>{children}</a>,
}));

const emptyHome: HomeSettings = {
  titleLine1: null, titleLine2: null, subtitleLine1: null, subtitleLine2: null,
  heroImage: null, heroVideoUrl: null, heroVideoFile: null, ambientAudioUrl: null,
  ctaPrimaryText: null, ctaPrimaryLink: null, ctaSecondaryText: null, ctaSecondaryLink: null,
};

function renderContent(children: ReactNode, home: HomeSettings | null = emptyHome,
  brand: Record<string, unknown> | null = null) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(brandQueryOptions.queryKey, { data: brand as BrandSettings | null, error: null });
  client.setQueryData(homeQueryOptions.queryKey, { data: home, error: null });
  render(<QueryClientProvider client={client}><Suspense fallback={null}>
    <BrandProvider>{children}</BrandProvider>
  </Suspense></QueryClientProvider>);
  return client;
}

afterEach(() => {
  cleanup();
  mocks.fetch.mockReset();
  vi.restoreAllMocks();
  document.body.style.overflow = "";
  document.documentElement.style.overflow = "";
});

describe("Conteúdo inicial do Sanity", () => {
  it("preserva exatamente a consulta fornecida", () => {
    expect(HOME_QUERY).toBe(`*[_type == "homeSettings"][0]{
  titleLine1,
  titleLine2,
  subtitleLine1,
  subtitleLine2,
  heroImage{ "url": asset->url, alt },
  heroVideoUrl,
  "heroVideoFile": heroVideoFile.asset->url,
  ambientAudioUrl,
  ctaPrimaryText,
  ctaPrimaryLink,
  ctaSecondaryText,
  ctaSecondaryLink
}`);
  });
  it("retorna falha recuperável sem interromper a página", async () => {
    mocks.fetch.mockRejectedValue(new Error("indisponível"));
    const client = new QueryClient();
    expect(await client.fetchQuery(homeQueryOptions)).toEqual({ data: null, error: HOME_ERROR });
  });
  it("não confunde documento ausente com erro", async () => {
    mocks.fetch.mockResolvedValue(null);
    const client = new QueryClient();
    expect(await client.fetchQuery(homeQueryOptions)).toEqual({ data: null, error: null });
  });
  it("mostra o título fixo do hero (config/site.ts) com rótulo acessível e ignora CTAs", () => {
    renderContent(<Hero />, { ...emptyHome, titleLine1: "Título do CMS", ctaPrimaryText: "CTA ignorado" });
    const label = [HERO_DISPLAY.main, ...HERO_DISPLAY.lines].join(" ");
    expect(screen.getByRole("heading", { level: 1 })).toHaveAttribute("aria-label", label);
    expect(screen.queryByText("CTA ignorado")).toBeNull();
    expect(screen.queryAllByRole("heading")).toHaveLength(1);
  });
  it("usa o slogan do Sanity (titleLine2) no pé do hero", () => {
    renderContent(<Hero />, { ...emptyHome, titleLine2: "Slogan do CMS" });
    expect(screen.getByText("Slogan do CMS")).toBeVisible();
  });
  it("avisa quando a página inicial não está cadastrada no Sanity", () => {
    renderContent(<Hero />, null);
    expect(screen.getByRole("status")).toHaveTextContent("Conteúdo não cadastrado no Sanity.");
  });
  it("a seta sem próxima seção não desloca a página", () => {
    const scroll = vi.fn();
    HTMLElement.prototype.scrollIntoView = scroll;
    renderContent(<main><Hero /></main>);
    fireEvent.click(screen.getByRole("button", { name: "Rolar para baixo" }));
    expect(scroll).not.toHaveBeenCalled();
  });
  it("a seta usa o próximo elemento e respeita a redução de movimento", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    const scroll = vi.fn();
    HTMLElement.prototype.scrollIntoView = scroll;
    renderContent(<main><Hero /><section aria-label="Próximo conteúdo" /></main>);
    fireEvent.click(screen.getByRole("button", { name: "Rolar para baixo" }));
    expect(scroll).toHaveBeenCalledWith({ behavior: "instant" });
  });
});

describe("Menu do Header", () => {
  it("mostra o nome em texto no lugar do ícone e já exibe o nome sem o hero na página", () => {
    renderContent(<Header />);
    const top = screen.getByRole("button", { name: "Voltar ao topo" });
    expect(top).toHaveTextContent(HEADER_WORDMARK);
    expect(top.querySelector(".header-wordmark")).toHaveClass("is-past");
  });
  it("fecha com Esc e restaura a rolagem anterior", () => {
    document.body.style.overflow = "auto";
    renderContent(<Header />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    expect(screen.getByRole("button", { name: "Fechar menu" })).toHaveAttribute("aria-expanded", "true");
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveAttribute("aria-expanded", "false");
    expect(document.body.style.overflow).toBe("auto");
  });
  it("fecha ao escolher seção inexistente sem mudar o endereço", () => {
    renderContent(<Header />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    const mobile = screen.getByRole("navigation", { name: "Navegação móvel" });
    const item = mobile.querySelector("a");
    expect(NAV_ITEMS).toHaveLength(5);
    expect(item).not.toBeNull();
    fireEvent.click(item!);
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveAttribute("aria-expanded", "false");
    expect(window.location.hash).toBe("");
  });
});
