import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useBrand } from "@/hooks/useBrand";
import { brandCssVariables, googleFontsUrl } from "@/lib/brand";

const BrandContext = createContext<ReturnType<typeof useBrand> | null>(null);

export function BrandProvider({ children }: { children: ReactNode }) {
  const value = useBrand();
  const { brand } = value;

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
