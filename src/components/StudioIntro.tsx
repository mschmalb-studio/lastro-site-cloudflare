import { PortableText } from "@portabletext/react";
import { useSupportText } from "@/hooks/useHomeSections";
import { SECTION_LABELS } from "@/config/site";

// Seção 1: faixa escura logo abaixo do hero, com a frase de apoio
// ("Texto de suporte Hero" no Banco de Recursos).
export function StudioIntro() {
  const { text } = useSupportText();
  const hasText = Array.isArray(text) ? text.length > 0 : !!text;

  // A seção existe sempre (é o destino da seta do hero) e só aparece quando há texto.
  return <section className="page-section intro" aria-label="Apresentação do studio" data-empty={!hasText}>
    {hasText && text && <>
      {SECTION_LABELS.intro && <p className="intro-label">{SECTION_LABELS.intro}</p>}
      <div className="intro-text rich-text"><PortableText value={text} /></div>
    </>}
  </section>;
}
