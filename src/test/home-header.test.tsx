import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Suspense, type ReactNode, type MouseEventHandler } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BrandProvider } from "@/components/BrandProvider";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { brandQueryOptions } from "@/hooks/useBrand";
import { HOME_ERROR, homeQueryOptions, type HomeSettings } from "@/hooks/useHome";
import { NAV_ITEMS } from "@/config/site";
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
  it("mostra o título sem logo e ignora linhas vazias e CTAs", () => {
    renderContent(<Hero />, { ...emptyHome, titleLine1: "Título do CMS", titleLine2: "",
      subtitleLine1: "Texto do CMS", subtitleLine2: null, ctaPrimaryText: "CTA ignorado" });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Título do CMS");
    expect(screen.getByText("Texto do CMS")).toBeVisible();
    expect(screen.queryByText("CTA ignorado")).toBeNull();
    expect(screen.queryAllByRole("heading")).toHaveLength(1);
  });
  it("não inventa título nem subtítulo quando os campos são nulos", () => {
    renderContent(<Hero />);
    expect(screen.queryByRole("heading")).toBeNull();
    expect(document.querySelector(".hero-subtitles")).toBeNull();
  });
  it("mantém o título acessível com logo e usa alt vazio quando nulo", () => {
    renderContent(<Hero />, { ...emptyHome, titleLine1: "Título do CMS", titleLine2: "Linha 2" },
      { logoMain: { url: "https://example.com/logo.png", alt: null } });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Título do CMS Linha 2");
    expect(document.querySelector(".hero-logo")).toHaveAttribute("alt", "");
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
  it("usa o ícone principal somente quando o secundário está ausente", () => {
    renderContent(<Header />, emptyHome, { iconSecondary: null, iconMain: { url: "https://example.com/main.png", alt: "Ícone principal" } });
    expect(screen.getByAltText("Ícone principal")).toHaveAttribute("src", "https://example.com/main.png");
  });
  it("não mostra botão de topo sem nenhum ícone", () => {
    renderContent(<Header />);
    expect(screen.queryByRole("button", { name: "Voltar ao topo" })).toBeNull();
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
