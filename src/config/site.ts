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

// Tempos em milissegundos, compartilhados com as animações CSS.
export const HERO_ENTRY_DURATION_MS = 1200;
export const HERO_LOGO_DELAY_MS = 0;
export const HERO_TEXT_DELAY_MS = 400;
export const HERO_ARROW_CYCLE_MS = 2400;
