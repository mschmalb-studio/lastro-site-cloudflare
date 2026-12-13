import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { Suspense } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BrandProvider, useBrandContext } from "@/components/BrandProvider";
import { BRAND_ERROR, brandQueryOptions } from "@/hooks/useBrand";
import { resolveBrand, googleFontsUrl, headingWeight, type BrandSettings } from "@/lib/brand";
import { BRAND_QUERY } from "@/lib/queries";

const mocks = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@/lib/sanity", () => ({ sanityClient: { fetch: mocks.fetch } }));

const emptyBrand: BrandSettings = {
  logoMain: null, logoSecondary: null, iconMain: null, iconSecondary: null,
  favicon: null, colorPrimary: null, colorSecondary: null, colorAccent: null,
  fontHeading: null, fontSubheading: null, fontBody: null,
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  mocks.fetch.mockReset();
  document.documentElement.removeAttribute("style");
  document.head.querySelectorAll("link[data-brand-fonts], link[rel='icon']").forEach((link) => link.remove());
});

function Probe() {
  const { brand, error, isMissing } = useBrandContext();
  return <p>{error || (isMissing ? "não cadastrado" : brand.colorPrimary)}</p>;
}

function renderBrand() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const icon = document.createElement("link");
  icon.rel = "icon";
  icon.href = "/favicon.ico";
  document.head.append(icon);
  render(<QueryClientProvider client={client}>
    <Suspense fallback={<p>Carregando identidade visual…</p>}>
      <BrandProvider><Probe /></BrandProvider>
    </Suspense>
  </QueryClientProvider>);
  return client;
}

describe("Fundação da identidade visual", () => {
  it("preserva a query fornecida", () => {
    expect(BRAND_QUERY).toBe(`*[_type == "brandSettings"][0]{
     logoMain{ "url": asset->url, alt },
     logoSecondary{ "url": asset->url, alt },
     iconMain{ "url": asset->url, alt },
     iconSecondary{ "url": asset->url, alt },
     "favicon": favicon.asset->url,
     "colorPrimary": colorPrimary.hex,
     "colorSecondary": colorSecondary.hex,
     "colorAccent": colorAccent.hex,
     fontHeading,
     fontSubheading,
     fontBody
   }`);
  });

  it("usa os três defaults e system-ui quando não há documento", () => {
    expect(resolveBrand(null)).toMatchObject({
      colorPrimary: "#111111", colorSecondary: "#F9F9F8", colorAccent: "#666666",
      fontHeading: "system-ui", fontSubheading: "system-ui", fontBody: "system-ui",
    });
  });

  it("resolve defaults por campo sem descartar campos preenchidos", () => {
    expect(resolveBrand({ ...emptyBrand, colorPrimary: "#123456", fontBody: "Montserrat" })).toMatchObject({
      colorPrimary: "#123456", colorSecondary: "#F9F9F8", colorAccent: "#666666",
      fontHeading: "system-ui", fontSubheading: "system-ui", fontBody: "Montserrat",
    });
  });

  it("solicita pesos 400, 600 e 800 sem duplicar famílias ou enviar system-ui ao Google", () => {
    const url = googleFontsUrl(["Montserrat", "Montserrat", "Plus Jakarta Sans", "system-ui"]);
    expect(url).toBe("https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;800&family=Plus+Jakarta+Sans:wght@400;600;800&display=swap");
    expect(googleFontsUrl(["system-ui", "system-ui"])).toBeNull();
  });

  it("aplica peso 800 aos títulos sans e 600 aos títulos serifados", () => {
    expect(headingWeight("Plus Jakarta Sans")).toBe(800);
    expect(headingWeight("Noto Serif")).toBe(600);
    expect(headingWeight("Playfair Display")).toBe(600);
  });

  it("mantém a página e os defaults quando a leitura do Sanity falha", async () => {
    mocks.fetch.mockRejectedValue(new Error("Falha de conexão"));
    renderBrand();
    expect(await screen.findByText(BRAND_ERROR)).toBeVisible();
    expect(document.documentElement.style.getPropertyValue("--color-primary")).toBe("#111111");
    expect(document.documentElement.style.getPropertyValue("--color-secondary")).toBe("#F9F9F8");
    expect(document.documentElement.style.getPropertyValue("--color-accent")).toBe("#666666");
    expect(document.documentElement.style.getPropertyValue("--font-heading")).toContain("system-ui");
    expect(document.querySelector("link[data-brand-fonts]")).toBeNull();
  });

  it("distingue documento ausente de falha de conexão", async () => {
    mocks.fetch.mockResolvedValue(null);
    renderBrand();
    expect(await screen.findByText("não cadastrado")).toBeVisible();
    expect(screen.queryByText(BRAND_ERROR)).toBeNull();
  });

  it("aplica cores, fontes e favicon do CMS e atualiza sem duplicar links", async () => {
    mocks.fetch.mockResolvedValue({ ...emptyBrand,
      colorPrimary: "#123456", colorSecondary: "#fedcba", colorAccent: "#654321",
      fontHeading: "Plus Jakarta Sans", fontSubheading: "Montserrat", fontBody: "Montserrat",
      favicon: "https://example.com/icon.png",
    });
    const client = renderBrand();
    expect(await screen.findByText("#123456")).toBeVisible();
    const root = document.documentElement;
    expect(root.style.getPropertyValue("--color-primary")).toBe("#123456");
    expect(root.style.getPropertyValue("--color-secondary")).toBe("#fedcba");
    expect(root.style.getPropertyValue("--color-accent")).toBe("#654321");
    expect(root.style.getPropertyValue("--font-heading")).toContain("Plus Jakarta Sans");
    expect(root.style.getPropertyValue("--font-subheading")).toContain("Montserrat");
    expect(root.style.getPropertyValue("--font-body")).toContain("Montserrat");
    expect(document.querySelector("link[rel='icon']")).toHaveAttribute("href", "https://example.com/icon.png");
    await act(async () => {
      client.setQueryData(brandQueryOptions.queryKey, { data: { ...emptyBrand, fontBody: "Lora" }, error: null });
    });
    await waitFor(() => expect(root.style.getPropertyValue("--font-body")).toContain("Lora"));
    expect(document.querySelectorAll("link[data-brand-fonts]")).toHaveLength(1);
    expect(document.querySelectorAll("link[rel='icon']")).toHaveLength(1);
    expect(document.querySelector("link[rel='icon']")).toHaveAttribute("href", "/favicon.ico");
  });
});