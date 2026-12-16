import { PortableText } from "@portabletext/react";
import { FOOTER_LABELS } from "@/config/site";
import { useFooter } from "@/hooks/useFooter";

// ---------- Ícones em SVG simples (não precisa instalar nada) ----------
function InstagramIcon() {
  return <svg className="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </svg>;
}

function WhatsAppIcon() {
  return <svg className="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    <g transform="translate(7.2 7.2) scale(0.4)">
      <path fill="currentColor" stroke="none" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </g>
  </svg>;
}

// ---------- Ajudas para o número de WhatsApp ----------
// Link curto do WhatsApp Business (wa.me/message/...): ele NÃO contém o número.
function isShortLink(value: string): boolean {
  return /wa\.me\/message\//i.test(value);
}

// Acrescenta "https://" a links cadastrados sem ele (ex.: wa.me/...).
function withProtocol(value: string): string {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

// Pega só os dígitos do número. Em link curto devolve vazio, porque não há número nele.
function whatsappDigits(value: string): string {
  const source = value.trim();
  if (isShortLink(source)) return "";
  if (/wa\.me|whatsapp\.com/i.test(source)) {
    try {
      const url = new URL(withProtocol(source));
      return (url.searchParams.get("phone") ?? url.pathname).replace(/\D/g, "");
    } catch {
      // Link mal formado: segue para a leitura simples abaixo.
    }
  }
  return source.replace(/\D/g, "");
}

// Mostra (DD) 9XXXX-XXXX. Se o formato não for reconhecido, mostra os dígitos como vieram.
function formatPhone(digits: string): string {
  const local = digits.startsWith("55") && (digits.length === 12 || digits.length === 13)
    ? digits.slice(2)
    : digits;
  if (local.length === 11) return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  if (local.length === 10) return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  return digits;
}

// Destino do clique: usa o link cadastrado; se for só um número, monta o link do WhatsApp.
function whatsappHref(value: string, digits: string): string | null {
  const source = value.trim();
  if (/^https?:\/\//i.test(source) || /wa\.me|whatsapp\.com/i.test(source)) return withProtocol(source);
  if (!digits) return null;
  return `https://wa.me/${digits.length <= 11 ? `55${digits}` : digits}`;
}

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
    const href = raw ? whatsappHref(raw, digits) : null;
    const name = person.name?.trim() || null;
    const display = digits ? formatPhone(digits) : null;
    return href && (name || display) ? [{ id: person._id, name, display, href }] : [];
  });

  const hasAddressCol = addressLines.length > 0 || !!hours;
  const hasContactCol = !!email || !!phone;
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

        {hasContactCol && <div className="footer-col">
          <div className="footer-group">
            <h2 className="footer-label">{FOOTER_LABELS.contact}</h2>
            {email && <a className="footer-text" href={`mailto:${email}`}>{email}</a>}
            {phone && phoneHref && <a className="footer-text" href={phoneHref}>{phone}</a>}
          </div>
        </div>}

        {hasPeopleCol && <div className="footer-col">
          <div className="footer-group">
            <h2 className="footer-label">{FOOTER_LABELS.people}</h2>
            <ul className="footer-list">
              {contacts.map((contact) => <li key={contact.id}>
                <a className="footer-person" href={contact.href} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  <span className="footer-person-text">
                    {contact.name && <span className="footer-person-name">{contact.name}</span>}
                    {contact.display && <span>{contact.display}</span>}
                  </span>
                </a>
              </li>)}
            </ul>
          </div>
        </div>}
      </div>}

      {instagram && <div className="footer-social">
        <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
          <InstagramIcon />
        </a>
      </div>}

      {legalName && <p className="footer-legal">© {new Date().getFullYear()} {legalName}</p>}
    </div>
  </footer>;
}
