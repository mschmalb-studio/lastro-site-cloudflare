// Estrutura da landing page; as seções serão acrescentadas em etapas futuras.
export const NAV_ITEMS = [
  { label: "Sobre", href: "#sobre" },
  { label: "Tatuadores", href: "#tatuadores" },
  { label: "Localização", href: "#localizacao" },
  { label: "Avaliações", href: "#avaliacoes" },
  { label: "F.A.Q.", href: "#faq" },
] as const;

// Rotação do ícone retangular original para a posição horizontal.
export const HEADER_ICON_ROTATION_DEG = -90;

// Ciclo de pulsação da seta do hero, em milissegundos (compartilhado com a animação CSS).
export const HERO_ARROW_CYCLE_MS = 2400;

// Título exato do item de texto do Banco de Recursos usado como verbete no footer.
export const VERBETE_TITLE = "Verbete LASTRO";

// Títulos pequenos das colunas do footer.
export const FOOTER_LABELS = {
  address: "Endereço",
  hours: "Horário",
  contact: "Contato",
  people: "WhatsApp",
} as const;

// ---- Seções da página inicial ----
// Título exato do item de texto do Banco de Recursos exibido logo abaixo do hero.
export const SUPPORT_TEXT_TITLE = "Texto de suporte Hero";

// Títulos das seções e textos fixos de interface.
export const SECTION_TITLES = {
  artists: "Conheça os tatuadores",
  about: "Sobre o LASTRO",
} as const;

export const ARTIST_LABELS = {
  more: "Saiba mais",
  styles: "Estilos",
} as const;
