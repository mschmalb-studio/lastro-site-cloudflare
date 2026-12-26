import { PortableText } from "@portabletext/react";
import { FOOTER_LABELS, HEADER_WORDMARK, INSTAGRAM_LABEL, budgetMessage } from "@/config/site";
import { useFooter } from "@/hooks/useFooter";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";
import { formatPhone, whatsappDigits, whatsappMessageHref } from "@/lib/whatsapp";
import { display, instagramHandle, splitName } from "@/lib/display";

export function Footer() {
  const { company, people, verbete } = useFooter();

  const verbeteText = verbete?.textContent ?? null;
  const hasVerbete = Array.isArray(verbeteText) ? verbeteText.length > 0 : !!verbeteText;

  const addressLines = [company?.address, company?.cityStateZip]
    .filter((line): line is string => !!line?.trim());
  const mapsUrl = company?.googleMapsUrl || null;
  const hours = company?.openingHours?.trim() || null;
  const email = company?.generalEmail?.trim() || null;
  const phone = company?.generalPhone?.trim() || null;
  const phoneHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;
  const instagram = company?.instagram || null;
  const legalName = company?.legalName?.trim() || null;

  const contacts = people.flatMap((person) => {
    const raw = person.whatsapp?.trim() ?? "";
    const digits = raw ? whatsappDigits(raw) : "";
    const name = person.name?.trim() || null;
    // Mesma mensagem pronta do botão "Peça um orçamento" da janela do tatuador.
    const href = raw ? whatsappMessageHref(raw, budgetMessage(splitName(name ?? "").first)) : null;
    const phoneText = digits ? formatPhone(digits) : null;
    return href && (name || phoneText) ? [{ id: person._id, name, phoneText, href }] : [];
  });

  const hasAddressCol = addressLines.length > 0 || !!hours;
  const hasContactCol = !!email || !!phone || !!instagram;
  const hasPeopleCol = contacts.length > 0;
  const hasAnything = hasVerbete || hasAddressCol || hasContactCol || hasPeopleCol || !!instagram || !!legalName;

  // Se nada carregou (ou o Sanity falhou), o footer simplesmente não aparece.
  if (!hasAnything) return null;

  const addressContent = addressLines.map((line, index) => <span className="footer-line" key={index}>{line}</span>);

  return <footer className="site-footer">
    <div className="footer-inner">
      {hasVerbete && verbeteText && <section className="footer-verbete" aria-label="Verbete">
        <PortableText value={verbeteText} />
      </section>}

      {(hasAddressCol || hasContactCol || hasPeopleCol) && <div className="footer-columns">
        {hasAddressCol && <div className="footer-col">
          {addressLines.length > 0 && <div className="footer-group">
            <h2 className="footer-label">{FOOTER_LABELS.address}</h2>
            {mapsUrl
              ? <a className="footer-text" href={mapsUrl} target="_blank" rel="noopener noreferrer">{addressContent}</a>
              : <p className="footer-text">{addressContent}</p>}
          </div>}
          {hours && <div className="footer-group">
            <h2 className="footer-label">{FOOTER_LABELS.hours}</h2>
            <p className="footer-text footer-hours">{hours}</p>
          </div>}
        </div>}

        {/* Contato: e-mail, telefone (se houver) e o Instagram do studio. */}
        {hasContactCol && <div className="footer-col footer-col-contact">
          <div className="footer-group">
            <h2 className="footer-label">{FOOTER_LABELS.contact}</h2>
            <div className="footer-contact-row">
              {email && <a className="footer-text" href={`mailto:${email}`}>{email}</a>}
              {phone && phoneHref && <a className="footer-text" href={phoneHref}>{phone}</a>}
              {/* Celular: só o ícone, ao lado do e-mail. */}
              {instagram && <a className="footer-text footer-instagram footer-instagram-mobile" href={instagram} target="_blank" rel="noopener noreferrer"
                aria-label={INSTAGRAM_LABEL} data-umami-event="Instagram do studio">
                <InstagramIcon />
              </a>}
            </div>
          </div>
          {/* Computador: linha "Redes" com ícone + @instagram, alinhada com "Horário". */}
          {instagram && <div className="footer-group footer-group-social">
            <h2 className="footer-label">{FOOTER_LABELS.social}</h2>
            <a className="footer-text footer-instagram" href={instagram} target="_blank" rel="noopener noreferrer"
              aria-label={INSTAGRAM_LABEL} data-umami-event="Instagram do studio">
              <InstagramIcon />
              <span className="footer-instagram-handle" aria-hidden="true">{instagramHandle(instagram)}</span>
            </a>
          </div>}
        </div>}

        {hasPeopleCol && <div className="footer-col footer-col-people">
          <div className="footer-group">
            <h2 className="footer-label">{FOOTER_LABELS.people}</h2>
            <ul className="footer-list">
              {contacts.map((contact) => <li key={contact.id}>
                <a className="footer-person" href={contact.href} target="_blank" rel="noopener noreferrer"
                  data-umami-event="WhatsApp do rodapé" data-umami-event-tatuador={contact.name ?? undefined}>
                  <WhatsAppIcon />
                  <span className="footer-person-text">
                    {contact.name && <span className="footer-person-name">{contact.name}</span>}
                    {contact.phoneText && <span>{contact.phoneText}</span>}
                  </span>
                </a>
              </li>)}
            </ul>
          </div>
        </div>}
      </div>}

      {/* Faixa final: "©" à esquerda (só no computador) e o nome inteiro em letras gigantes. */}
      <div className="footer-bottom">
        {legalName && <p className="footer-legal">© {new Date().getFullYear()} {legalName}</p>}
        {HEADER_WORDMARK && <div className="footer-wordmark" aria-hidden="true"><span>{display(HEADER_WORDMARK)}</span></div>}
      </div>
    </div>
  </footer>;
}
