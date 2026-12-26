import { useState } from "react";
import { PortableText } from "@portabletext/react";
import { ABOUT_DISPLAY_TITLE, ABOUT_MOSAIC_MAX, SECTION_LABELS } from "@/config/site";
import { useAbout, useAboutMosaic } from "@/hooks/useHomeSections";
import { imagePosition, imageSrc } from "@/lib/image";
import { Lightbox } from "@/components/ArtistModal";
import { InstagramLink } from "@/components/icons";
import { companyQueryOptions } from "@/hooks/useFooter";
import { useQuery } from "@tanstack/react-query";

// Largura máxima pedida ao Sanity para cada foto do mosaico.
const MOSAIC_IMAGE_WIDTH = 900;

// Seção 3: Sobre o LASTRO. Texto = "História / Bio" da Empresa / Studio;
// fotos = imagens "Mosaico Studio" do Banco de Recursos.
export function About() {
  const { about } = useAbout();
  const { images } = useAboutMosaic();
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);
  const { data: company } = useQuery(companyQueryOptions);
  const instagram = company?.instagram || null;
  const text = about?.aboutText ?? null;
  const hasText = Array.isArray(text) ? text.length > 0 : !!text;
  const tiles = images.slice(0, ABOUT_MOSAIC_MAX);
  const hasContent = hasText || tiles.length > 0;

  return <section id="sobre" className="page-section about" data-empty={!hasContent}>
    {hasContent && <>
      {SECTION_LABELS.about && <div className="section-heading"><p className="section-label">{SECTION_LABELS.about}</p></div>}
      <h2 className="about-title">{ABOUT_DISPLAY_TITLE}</h2>
      <div className={`about-body${tiles.length > 0 ? "" : " about-no-mosaic"}`}>
        {(hasText || instagram) && <div className="about-side">
          {hasText && text && <div className="about-text rich-text"><PortableText value={text} /></div>}
          {/* Instagram: no computador, no canto de baixo à esquerda do bloco. */}
          {instagram && <InstagramLink href={instagram} className="about-instagram-desktop" event="Instagram do studio" />}
        </div>}
        {tiles.length > 0 && <ul className="about-mosaic">
          {tiles.map((image, index) => {
            const src = imageSrc(image, MOSAIC_IMAGE_WIDTH);
            return src && <li key={image._key ?? index}>
              <button type="button" className="gallery-thumb" onClick={() => setPhotoIndex(index)}
                aria-label={`Ampliar foto ${index + 1} de ${images.length}`}>
                <img src={src} alt={image.alt ?? ""} loading="lazy" decoding="async"
                  style={{ objectPosition: imagePosition(image) }} />
              </button>
            </li>;
          })}
        </ul>}
        {/* No celular, centralizado abaixo das fotos. */}
        {instagram && <InstagramLink href={instagram} className="about-instagram-mobile" event="Instagram do studio" />}
      </div>
      <Lightbox images={images} index={photoIndex} onChange={setPhotoIndex} onClose={() => setPhotoIndex(null)} grayscale />
    </>}
  </section>;
}
