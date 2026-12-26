import { PortableText } from "@portabletext/react";
import { FAQ_DISPLAY_TITLE, FAQ_NOTE, FAQ_TITLE, SECTION_LABELS } from "@/config/site";
import { useFaq, type FaqItem } from "@/hooks/useHomeSections";

function Question({ item }: { item: FaqItem }) {
  const answer = item.answer;
  const hasAnswer = Array.isArray(answer) ? answer.length > 0 : !!answer;
  // <details> é o abre-e-fecha do próprio navegador: funciona com teclado e
  // leitores de tela sem nenhum código extra.
  return <details className="faq-item">
    <summary className="faq-question">
      <span>{item.question}</span>
      <span className="faq-sign" aria-hidden="true" />
    </summary>
    {hasAnswer && answer && <div className="faq-answer rich-text"><PortableText value={answer} /></div>}
  </details>;
}

// Seção 6: F.A.Q. (schema FAQ / Ajuda), na ordem definida no painel.
// No computador, a primeira metade das perguntas fica na coluna da esquerda
// e a segunda metade na da direita; no celular, uma coluna só, na ordem.
export function Faq() {
  const { items } = useFaq();
  const visible = items.filter((item) => !!item.question?.trim());
  const half = Math.ceil(visible.length / 2);
  const columns = [visible.slice(0, half), visible.slice(half)].filter((column) => column.length > 0);

  return <section id="faq" className="page-section faq" data-empty={visible.length === 0}>
    {visible.length > 0 && <>
      {SECTION_LABELS.faq && <div className="section-heading"><p className="section-label">{SECTION_LABELS.faq}</p></div>}
      <h2 className="faq-title" aria-label={FAQ_TITLE}>
        {FAQ_DISPLAY_TITLE.map((line) => <span key={line} aria-hidden="true">{line}</span>)}
      </h2>
      <div className="faq-columns">
        {columns.map((column, index) => <div key={index} className="faq-list">
          {column.map((item) => <Question key={item._id} item={item} />)}
        </div>)}
      </div>
      <p className="faq-note">{FAQ_NOTE}</p>
    </>}
  </section>;
}
