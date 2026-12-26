import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { appleTouchIconQueryOptions, useBrand } from "@/hooks/useBrand";
import { brandCssVariables, googleFontsUrl } from "@/lib/brand";

const BrandContext = createContext<ReturnType<typeof useBrand> | null>(null);

export function BrandProvider({ children }: { children: ReactNode }) {
  const value = useBrand();
  const { brand } = value;
  const { data: appleIcon } = useQuery(appleTouchIconQueryOptions);

  // Cor da barra do navegador no celular (= cor de destaque, a do header) e ícone
  // da tela inicial do iPhone, com o fundo preenchido pela mesma cor.
  useEffect(() => {
    const ensure = (selector: string, create: () => HTMLElement) =>
      document.head.querySelector<HTMLElement>(selector) ?? document.head.appendChild(create());
    const meta = ensure('meta[name="theme-color"]', () => {
      const element = document.createElement("meta");
      element.setAttribute("name", "theme-color");
      return element;
    });
    meta.setAttribute("content", brand.colorAccent);

    const existing = document.head.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]');
    if (!appleIcon) { existing?.remove(); return; }
    const link = existing ?? document.head.appendChild(Object.assign(document.createElement("link"), { rel: "apple-touch-icon" }));
    const params = new URLSearchParams({ w: "180", h: "180", fit: "fill", pad: "28", fm: "png", bg: brand.colorAccent.replace("#", "") });
    link.href = `${appleIcon}?${params.toString()}`;
  }, [brand.colorAccent, appleIcon]);

  useEffect(() => {
    // As cores e fontes já chegam no <head> (__root.tsx). Aqui elas só são
    // reaplicadas se os dados do Sanity mudarem com o site aberto.
    const root = document.documentElement;
    for (const [name, cssValue] of Object.entries(brandCssVariables(brand))) {
      root.style.setProperty(name, cssValue);
    }

    // Fontes: um único link gerenciado aqui. Se o <head> já carrega as mesmas
    // fontes, ele não é criado (evita baixar as fontes duas vezes).
    const fontUrl = googleFontsUrl([brand.fontHeading, brand.fontSubheading, brand.fontBody]);
    let fonts = document.querySelector<HTMLLinkElement>("link[data-brand-fonts]");
    const alreadyInHead = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]:not([data-brand-fonts])'))
      .some((link) => link.href === fontUrl);
    if (fontUrl && !alreadyInHead) {
      if (!fonts) {
        fonts = document.createElement("link");
        fonts.rel = "stylesheet";
        fonts.setAttribute("data-brand-fonts", "");
        document.head.append(fonts);
      }
      if (fonts.href !== fontUrl) fonts.href = fontUrl;
    } else {
      fonts?.remove();
    }

    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (favicon) {
      favicon.href = brand.favicon || "/favicon.ico";
      if (brand.favicon) favicon.removeAttribute("type");
      else favicon.type = "image/x-icon";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só reaplica quando um destes valores muda.
  }, [brand.colorPrimary, brand.colorSecondary, brand.colorAccent, brand.fontHeading, brand.fontSubheading, brand.fontBody, brand.favicon]);

  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>;
}

export function useBrandContext() {
  const value = useContext(BrandContext);
  if (!value) throw new Error("useBrandContext deve ser usado dentro de BrandProvider.");
  return value;
}
