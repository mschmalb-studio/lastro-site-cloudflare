import { PortableText } from "@portabletext/react";
import { Plus } from "lucide-react";
import { FAQ_NOTE, FAQ_TITLE } from "@/config/site";
import { useFaq } from "@/hooks/useHomeSections";

// Seção 6: F.A.Q. (schema FAQ / Ajuda), na ordem definida no painel.
// Cada pergunta abre e fecha a resposta com um clique (elemento <details> do navegador:
// funciona com teclado e leitores de tela sem nenhum código extra).
export function Faq() {
  const { items } = useFaq();
  const visible = items.filter((item) => !!item.question?.trim());

  return <section id="faq" className="page-section faq" data-empty={visible.length === 0}>
    {visible.length > 0 && <div className="page-container">
      <h2 className="section-title">{FAQ_TITLE}</h2>
      <div className="faq-list">
        {visible.map((item) => {
          const answer = item.answer;
          const hasAnswer = Array.isArray(answer) ? answer.length > 0 : !!answer;
          return <details key={item._id} className="faq-item">
            <summary className="faq-question">
              <span>{item.question}</span>
              <Plus className="faq-icon" size={22} strokeWidth={1.5} aria-hidden="true" />
            </summary>
            {hasAnswer && answer && <div className="faq-answer rich-text"><PortableText value={answer} /></div>}
          </details>;
               })}
      </div>
      <p className="faq-note">{FAQ_NOTE}</p>
    </div>}
  </section>;
}
