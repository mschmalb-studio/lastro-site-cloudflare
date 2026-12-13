import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useBrand } from "@/hooks/useBrand";
import { fontFamily, googleFontsUrl, headingWeight } from "@/lib/brand";

const BrandContext = createContext<ReturnType<typeof useBrand> | null>(null);

export function BrandProvider({ children }: { children: ReactNode }) {
  const value = useBrand();
  const { brand } = value;

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--color-primary", brand.colorPrimary);
    root.style.setProperty("--color-secondary", brand.colorSecondary);
    root.style.setProperty("--color-accent", brand.colorAccent);
    root.style.setProperty("--font-heading", fontFamily(brand.fontHeading));
    root.style.setProperty("--font-subheading", fontFamily(brand.fontSubheading));
    root.style.setProperty("--font-body", fontFamily(brand.fontBody));
    root.style.setProperty("--heading-weight", String(headingWeight(brand.fontHeading)));

    // Um link gerenciado por recurso: atualizações não acumulam fontes ou favicons.
    const fontUrl = googleFontsUrl([brand.fontHeading, brand.fontSubheading, brand.fontBody]);
    let fonts = document.querySelector<HTMLLinkElement>("link[data-brand-fonts]");
    if (fontUrl) {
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
  }, [brand.colorPrimary, brand.colorSecondary, brand.colorAccent, brand.fontHeading, brand.fontSubheading, brand.fontBody, brand.favicon]);

  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>;
}

export function useBrandContext() {
  const value = useContext(BrandContext);
  if (!value) throw new Error("useBrandContext deve ser usado dentro de BrandProvider.");
  return value;
}