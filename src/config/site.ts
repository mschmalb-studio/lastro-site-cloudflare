// Estrutura da landing page; as seções serão acrescentadas em etapas futuras.
export const NAV_ITEMS = [
  { label: "Tatuadores", href: "#tatuadores" },
  { label: "Sobre", href: "#sobre" }, 
  { label: "Localização", href: "#localizacao" },
  { label: "Avaliações", href: "#avaliacoes" },
  { label: "F.A.Q.", href: "#faq" },
] as const;

// Nome escrito no header, na fonte de destaque (no lugar do ícone do Sanity).
// Deixe vazio ("") para voltar a mostrar o ícone.
export const HEADER_WORDMARK = "LASTRO";

// Fonte de destaque dos títulos gigantes (nome no Google Fonts). Se trocar,
// troque também o nome em --font-display, no início do styles.css.
export const DISPLAY_FONT = "Anton";

// Nome lido pelos leitores de tela nos ícones do Instagram do studio.
export const INSTAGRAM_LABEL = "Instagram do LASTRO";

// Texto de boas-vindas do header. Ele aparece no topo da página, junto do
// "LASTRO" gigante do hero; quando o "LASTRO" do hero passa por baixo do header,
// a boas-vindas sobe e dá lugar ao nome. Deixe vazio ("") para mostrar só o nome.
export const HEADER_WELCOME = "BEM-VINDO/A AO";

// Rotação do ícone retangular original para a posição horizontal.
export const HEADER_ICON_ROTATION_DEG = -90;

// ---- Etiquetas das seções (as pequenas, em caixa alta) ----
// Deixe vazio ("") para esconder a etiqueta.
export const SECTION_LABELS = {
  intro: "01 — O studio",
  artists: "02 — Tatuadores",
  artistsAside: "Conheça quem faz", // aparece só no computador, à direita
  about: "03 — Sobre o LASTRO",
  location: "04 — Localização e estacionamento",
  faq: "05 — F.A.Q.",
} as const;

// Títulos gigantes das Avaliações e do F.A.Q. (cada item da lista é uma linha).
export const REVIEWS_DISPLAY_TITLE = "Avaliações";
export const FAQ_DISPLAY_TITLE = ["Perguntas", "frequentes"];

// ---- Localização (seção 4) ----
// Nomes gigantes dos bairros: "small" em cima, menor, e "big" embaixo, maior.
export const LOCATION_DISPLAY = {
  small: "Vila Buarque /",
  big: "Santa Cecília",
} as const;

// ---- Sobre o LASTRO (seção 3) ----
// Título gigante, na fonte de destaque.
export const ABOUT_DISPLAY_TITLE = "Sob medida";
// Fotos do mosaico: imagens do Banco de Recursos cujo título começa com este
// texto, na ordem dos títulos. O mosaico mostra até 6 (4 no celular); ao tocar
// numa foto, a ampliação mostra todas.
export const ABOUT_MOSAIC_PREFIX = "Mosaico Studio";
export const ABOUT_MOSAIC_MAX = 6;

// ---- Hero (exclusivo do LASTRO) ----
// Textos gigantes do hero, na fonte de destaque (Anton). "main" ocupa a largura
// toda; "lines" vêm logo abaixo, uma por linha. A seta para baixo fica no fim da
// última linha. Se "main" ficar vazio, o hero usa os títulos do Sanity.
export const HERO_DISPLAY = {
  main: "LASTRO",
  lines: ["TATTOO STUDIO", "SÃO PAULO"],
} as const;

// Textos pequenos do pé do hero. A 1ª coluna vem do Sanity (2ª linha do título)
// e a última mostra o e-mail e o Instagram cadastrados na empresa, no Sanity.
// Cada item da lista é uma linha.
export const HERO_INFO = {
  neighborhood: ["Vila Buarque /", "Santa Cecília"],
  hours: ["Segunda a Sábado", "das 10h às 20h"],
} as const;

// Título exato do item de texto do Banco de Recursos usado como verbete no footer.
export const VERBETE_TITLE = "Verbete LASTRO";

// Títulos pequenos das colunas do footer.
export const FOOTER_LABELS = {
  address: "Endereço",
  hours: "Horário",
  contact: "Contato",
  social: "Redes",      // só no computador: linha do Instagram na coluna de contato
  people: "WhatsApp",
} as const;

// ---- Seções da página inicial ----
// Título exato do item de texto do Banco de Recursos exibido logo abaixo do hero.
export const SUPPORT_TEXT_TITLE = "Texto de suporte Hero";

// Títulos das seções e textos fixos de interface.
export const SECTION_TITLES = {
  artists: "Conheça os tatuadores",
  about: "Sobre o LASTRO",
  location: "Localização e Estacionamento",
} as const;

export const ARTIST_LABELS = {
  more: "Saiba mais",
  styles: "Estilos",
  gallery: "Trabalhos",
  budget: "Peça um orçamento",
  instagram: "Instagram",
  about: "Sobre",
  modalTop: "Lastrotattoo", // etiqueta pequena no topo da janela "Saiba mais" ("" esconde)
} as const;

// Mensagem que já aparece escrita no WhatsApp ao clicar em "Peça um orçamento".
export function budgetMessage(firstName: string) {
  return `Olá${firstName ? `, ${firstName}` : ""}! Vim pelo site do LASTRO e gostaria de um orçamento.`;
}

// Começo do endereço próprio de cada perfil (ex.: /#tatuador-marcelo).
export const ARTIST_HASH_PREFIX = "tatuador-";

// ---- Localização ----
// Título exato do item de texto do Banco de Recursos exibido na seção de localização.
export const LOCATION_TEXT_TITLE = "Texto Localização e Estacionamento";

// Tipo do mapa: "mapa" (normal), "satelite" ou "hibrido" (satélite com nomes de ruas).
export const MAP_TYPE: "mapa" | "satelite" | "hibrido" = "mapa";

// Aproximação do mapa: números maiores = mais perto (entre 14 e 18 funciona bem).
// "mobile" = telas até 767px; "desktop" = de 768px para cima.
export const MAP_ZOOM = { mobile: 16, desktop: 17 };

// true = procura pelo nome do studio + endereço (mostra o nome no marcador, se o
// studio estiver cadastrado no Google). false = procura só pelo endereço.
export const MAP_SEARCH_WITH_NAME = true;

export const LOCATION_LABELS = {
  openMaps: "Abrir no Google Maps",
  mapTitle: "Mapa com a localização do studio",
} as const;


// ---- Avaliações ----
// Título exato do item de texto do Banco de Recursos com a frase da seção.
// Se ele não existir no painel, aparece a frase padrão abaixo.
export const REVIEWS_TEXT_TITLE = "Texto Avaliações";
export const REVIEWS_DEFAULT_TEXT = "Veja o que nossos clientes falam sobre o studio.";

export const REVIEWS_LABELS = {
  section: "Avaliações",
  see: "Ver avaliações no Google",
  write: "Deixar uma avaliação",
} as const;

// ---- F.A.Q. ----
export const FAQ_TITLE = "F.A.Q. - Perguntas frequentes";
export const FAQ_NOTE = "Tem alguma outra dúvida? Entre em contato com o seu tatuador.";


// ---- SEO e compartilhamento ----
// Endereço final do site (sem barra no fim). Troque aqui se o domínio mudar.
export const SITE_URL = "https://lastrotattoo.com";
 
// Títulos exatos dos itens do Banco de Recursos usados pelo Google e pelas prévias de link.
export const SEO_TITLE_TEXT_TITLE = "SEO Título para buscadores";
export const SEO_DESCRIPTION_TEXT_TITLE = "SEO Descrição para Google";
// Título exato da imagem do Banco de Recursos usada como favicon (ícone da aba).
// Deixe "" para usar o favicon das configurações de marca.
export const FAVICON_ASSET_TITLE = "Icon LASTRO Star W";

// Título exato da imagem do Banco de Recursos usada como ícone ao salvar o site
// na tela inicial do iPhone. O fundo é preenchido com a cor de destaque da marca.
// Deixe "" para não usar.
export const APPLE_TOUCH_ICON_ASSET_TITLE = "Icon LASTRO Star B";

export const SEO_SHARE_IMAGE_TITLE = "Imagem de compartilhamento Site";


// ---- Estatísticas de visitas (Umami) ----
// Código do site no painel da Umami (Website ID). Deixe "" para desligar a medição.
export const UMAMI_WEBSITE_ID = "55435da2-568c-4aa0-9493-3e5a358d1876";
// Só conta visitas nestes endereços (separados por vírgula). Sandbox e testes ficam de fora.
export const UMAMI_DOMAINS = "lastrotattoo.com";
 
