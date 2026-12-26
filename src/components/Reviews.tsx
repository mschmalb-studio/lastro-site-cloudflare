import { PortableText } from "@portabletext/react";
import { REVIEWS_DEFAULT_TEXT, REVIEWS_DISPLAY_TITLE, REVIEWS_LABELS, REVIEWS_TEXT_TITLE } from "@/config/site";
import { useReviewsLinks, useSupportText } from "@/hooks/useHomeSections";

// Seção 5: Avaliações. Bloco laranja que leva às avaliações no Google.
// "Ver avaliações" usa o Link do Google Maps / Avaliações; "Deixar uma avaliação" usa o
// Link de Avaliações (Opcional), ambos da schema Empresa / Studio.
export function Reviews() {
  const { text } = useSupportText(REVIEWS_TEXT_TITLE);
  const { links } = useReviewsLinks();
  const hasText = Array.isArray(text) ? text.length > 0 : !!text;
  const seeHref = links?.googleMapsUrl?.trim() || null;
  const writeHref = links?.googleReviewsLink?.trim() || null;
  const hasLinks = !!(seeHref || writeHref);

  // Sem nenhum link, a seção não tem para onde levar e fica escondida.
  return <section id="avaliacoes" className="page-section reviews" data-empty={!hasLinks}>
    {hasLinks && <>
      <h2 className="reviews-title" aria-label={REVIEWS_LABELS.section}>{REVIEWS_DISPLAY_TITLE}</h2>
      <div className="reviews-side">
        <div className="reviews-text">
          {hasText && text ? <PortableText value={text} /> : <p>{REVIEWS_DEFAULT_TEXT}</p>}
        </div>
        <div className="reviews-actions">
          {seeHref && <a className="cta-button cta-dark" href={seeHref} target="_blank" rel="noopener noreferrer">
            {REVIEWS_LABELS.see}
          </a>}
          {writeHref && <a className="cta-button cta-outline" href={writeHref} target="_blank" rel="noopener noreferrer">
            {REVIEWS_LABELS.write}
          </a>}
        </div>
      </div>
    </>}
  </section>;
}
