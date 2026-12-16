import { PortableText } from "@portabletext/react";
import { SECTION_TITLES } from "@/config/site";
import { useAbout } from "@/hooks/useHomeSections";
import { imagePosition, imageSrc } from "@/lib/image";

// Largura máxima pedida ao Sanity para a imagem do studio.
const ABOUT_IMAGE_WIDTH = 1600;

// Seção 3: Sobre o LASTRO (História / Bio e Foto do Ambiente da schema Empresa / Studio).
export function About() {
  const { about } = useAbout();
  const text = about?.aboutText ?? null;
  const hasText = Array.isArray(text) ? text.length > 0 : !!text;
  const image = about?.environmentImage ?? null;
  const src = image ? imageSrc(image, ABOUT_IMAGE_WIDTH) : null;
  const hasImage = !!(image && src);

  return <section id="sobre" className="page-section about" data-empty={!hasText && !hasImage}>
    {(hasText || hasImage) && <div className={`page-container about-layout${hasImage ? "" : " about-no-image"}`}>
      <h2 className="section-title about-title">{SECTION_TITLES.about}</h2>
      {hasImage && image && src && <figure className="about-image">
        <img src={src} alt={image.alt ?? ""} loading="lazy" decoding="async"
          style={{ objectPosition: imagePosition(image) }} />
      </figure>}
      {hasText && text && <div className="about-text rich-text"><PortableText value={text} /></div>}
    </div>}
  </section>;
}
