// Imagens do Sanity com recorte (crop) e ponto de foco (hotspot) definidos no painel.

export type SanityImage = {
  url: string | null;
  alt: string | null;
  hotspot?: { x: number; y: number } | null;
  crop?: { top: number; bottom: number; left: number; right: number } | null;
  dimensions?: { width: number; height: number } | null;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function isSanityRaster(url: string) {
  return url.includes("cdn.sanity.io/images/") && !/\.svg(\?|$)/i.test(url);
}

// Endereço da imagem: aplica o recorte do painel e limita a largura máxima.
// A largura é um teto ("fit=max"): a imagem nunca é ampliada além do original.
export function imageSrc(image: SanityImage, maxWidth: number): string | null {
  if (!image.url) return null;
  if (!isSanityRaster(image.url)) return image.url;
  const params = new URLSearchParams();
  const { crop, dimensions } = image;
  if (crop && dimensions && (crop.top || crop.bottom || crop.left || crop.right)) {
    const left = Math.round(crop.left * dimensions.width);
    const top = Math.round(crop.top * dimensions.height);
    const width = Math.round((1 - crop.left - crop.right) * dimensions.width);
    const height = Math.round((1 - crop.top - crop.bottom) * dimensions.height);
    if (width > 0 && height > 0) params.set("rect", `${left},${top},${width},${height}`);
  }
  params.set("w", String(maxWidth));
  params.set("fit", "max");
  params.set("auto", "format");
  params.set("q", "85");
  return `${image.url}?${params.toString()}`;
}

// Posição do enquadramento (object-position) a partir do ponto de foco do painel.
export function imagePosition(image: SanityImage): string {
  const { hotspot, crop } = image;
  if (!hotspot) return "50% 50%";
  const cropLeft = crop?.left ?? 0;
  const cropTop = crop?.top ?? 0;
  const visibleWidth = 1 - cropLeft - (crop?.right ?? 0);
  const visibleHeight = 1 - cropTop - (crop?.bottom ?? 0);
  const x = visibleWidth > 0 ? clamp((hotspot.x - cropLeft) / visibleWidth) : 0.5;
  const y = visibleHeight > 0 ? clamp((hotspot.y - cropTop) / visibleHeight) : 0.5;
  return `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%`;
}
