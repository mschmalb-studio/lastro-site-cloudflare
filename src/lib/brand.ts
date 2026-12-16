export type BrandImage = { url: string | null; alt: string | null };

export type BrandSettings = {
  logoMain: BrandImage | null;
  logoSecondary: BrandImage | null;
  iconMain: BrandImage | null;
  iconSecondary: BrandImage | null;
  favicon: string | null;
  colorPrimary: string | null;
  colorSecondary: string | null;
  colorAccent: string | null;
  fontHeading: string | null;
  fontSubheading: string | null;
  fontBody: string | null;
};

// Valores padrão, usados quando o Sanity não responde ou um campo está vazio.
// Os mesmos padrões estão no @theme de src/styles.css.
export const BRAND_DEFAULTS = {
  colorPrimary: "#111111",
  colorSecondary: "#F9F9F8",
  colorAccent: "#666666",
  font: "system-ui",
} as const;

// Só aceita cor no formato hex (#fff, #ffffff ou #ffffffff).
function safeColor(value: string | null | undefined, fallback: string) {
  return value && /^#[0-9a-f]{3,8}$/i.test(value.trim()) ? value.trim() : fallback;
}

// Só aceita nomes de fonte simples (letras, números, espaço e hífen), como no Google Fonts.
function safeFont(value: string | null | undefined) {
  const name = value?.trim();
  return name && /^[\p{L}\p{N} -]+$/u.test(name) ? name : BRAND_DEFAULTS.font;
}

export function resolveBrand(data: BrandSettings | null) {
  return {
    ...data,
    colorPrimary: safeColor(data?.colorPrimary, BRAND_DEFAULTS.colorPrimary),
    colorSecondary: safeColor(data?.colorSecondary, BRAND_DEFAULTS.colorSecondary),
    colorAccent: safeColor(data?.colorAccent, BRAND_DEFAULTS.colorAccent),
    fontHeading: safeFont(data?.fontHeading),
    fontSubheading: safeFont(data?.fontSubheading),
    fontBody: safeFont(data?.fontBody),
  };
}

export type ResolvedBrand = ReturnType<typeof resolveBrand>;

export function fontFamily(name: string) {
  return name === "system-ui" ? "system-ui, sans-serif" : `${JSON.stringify(name)}, system-ui, sans-serif`;
}

export function googleFontsUrl(names: string[]) {
  const families = [...new Set(names)].filter((name) => name !== "system-ui");
  if (!families.length) return null;
  return `https://fonts.googleapis.com/css2?${families
    .sort()
    .map((name) => `family=${encodeURIComponent(name).replace(/%20/g, "+")}:wght@400;600;800`)
    .join("&")}&display=swap`;
}

export function headingWeight(name: string) {
  // Reconhece famílias serifadas usuais pelo nome, sem alterar o nome recebido.
  return /serif|garamond|baskerville|bodoni|merriweather|lora|playfair|cormorant|georgia|times|literata|fraunces|crimson|vollkorn|bitter|prata|didot/i.test(name) ? 600 : 800;
}

// Variáveis CSS da marca. Usadas no <head> (já na primeira pintura da página)
// e pelo BrandProvider (quando os dados mudam com o site aberto).
export function brandCssVariables(brand: ResolvedBrand): Record<string, string> {
  return {
    "--color-primary": brand.colorPrimary,
    "--color-secondary": brand.colorSecondary,
    "--color-accent": brand.colorAccent,
    "--font-heading": fontFamily(brand.fontHeading),
    "--font-subheading": fontFamily(brand.fontSubheading),
    "--font-body": fontFamily(brand.fontBody),
    "--heading-weight": String(headingWeight(brand.fontHeading)),
  };
}

export function brandCssText(brand: ResolvedBrand) {
  const lines = Object.entries(brandCssVariables(brand)).map(([name, value]) => `${name}:${value};`);
  return `:root{${lines.join("")}}`;
}

// Imagens do Sanity: pede ao CDN do Sanity uma versão no tamanho certo,
// em formato leve (WebP/AVIF quando o navegador aceita). SVG fica como está.
export function sanityImageSrc(url: string, width: number) {
  if (!url.includes("cdn.sanity.io/images/") || /\.svg(\?|$)/i.test(url)) return url;
  return `${url}${url.includes("?") ? "&" : "?"}w=${width}&auto=format&q=80`;
}

export function sanityImageSrcSet(url: string, widths = [640, 960, 1280, 1920, 2560]) {
  if (!url.includes("cdn.sanity.io/images/") || /\.svg(\?|$)/i.test(url)) return undefined;
  return widths.map((width) => `${sanityImageSrc(url, width)} ${width}w`).join(", ");
}
