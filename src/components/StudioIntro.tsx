import { PortableText } from "@portabletext/react";
import { useSupportText } from "@/hooks/useHomeSections";

// Seção 1: frase de suporte logo abaixo do hero ("Texto de suporte Hero" no Banco de Recursos).
export function StudioIntro() {
  const { text } = useSupportText();
  const hasText = Array.isArray(text) ? text.length > 0 : !!text;

  // A seção existe sempre (é o destino da seta do hero) e só aparece quando há texto.
  return <section className="page-section intro" aria-label="Apresentação do studio" data-empty={!hasText}>
    {hasText && text && <div className="page-container">
      <div className="intro-text rich-text"><PortableText value={text} /></div>
    </div>}
  </section>;
}
