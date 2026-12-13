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

// Os mesmos padrões são definidos no CSS para a primeira renderização.
export function resolveBrand(data: BrandSettings | null) {
  return {
    ...data,
    colorPrimary: data?.colorPrimary || "#111111",
    colorSecondary: data?.colorSecondary || "#F9F9F8",
    colorAccent: data?.colorAccent || "#666666",
    fontHeading: data?.fontHeading || "system-ui",
    fontSubheading: data?.fontSubheading || "system-ui",
    fontBody: data?.fontBody || "system-ui",
  };
}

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