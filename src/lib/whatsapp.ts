// Ajudas para o número de WhatsApp (usadas no footer e na janela dos tatuadores).
// Link curto do WhatsApp Business (wa.me/message/...): ele NÃO contém o número.
function isShortLink(value: string): boolean {
  return /wa\.me\/message\//i.test(value);
}

// Acrescenta "https://" a links cadastrados sem ele (ex.: wa.me/...).
function withProtocol(value: string): string {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

// Pega só os dígitos do número. Em link curto devolve vazio, porque não há número nele.
export function whatsappDigits(value: string): string {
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
export function formatPhone(digits: string): string {
  const local = digits.startsWith("55") && (digits.length === 12 || digits.length === 13)
    ? digits.slice(2)
    : digits;
  if (local.length === 11) return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  if (local.length === 10) return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  return digits;
}

// Destino do clique: usa o link cadastrado; se for só um número, monta o link do WhatsApp.
export function whatsappHref(value: string, digits: string): string | null {
  const source = value.trim();
  if (/^https?:\/\//i.test(source) || /wa\.me|whatsapp\.com/i.test(source)) return withProtocol(source);
  if (!digits) return null;
  return `https://wa.me/${digits.length <= 11 ? `55${digits}` : digits}`;
}

// Link do WhatsApp com mensagem pronta. Precisa do número: um link curto
// (wa.me/message/...) não aceita mensagem e é usado como está.
export function whatsappMessageHref(value: string, message: string): string | null {
  const digits = whatsappDigits(value);
  if (!digits) return whatsappHref(value, digits);
  const full = digits.length <= 11 ? `55${digits}` : digits;
  return `https://wa.me/${full}?text=${encodeURIComponent(message)}`;
}
