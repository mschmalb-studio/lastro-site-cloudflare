# LASTRO Tattoo Studio — site

Site de página única do LASTRO Tattoo Studio. Também serve de modelo para outros
sites: o conteúdo vem do Sanity, e os textos e ajustes de cada projeto ficam
reunidos em `src/config/site.ts`.

- Site no ar: https://lastrotattoo.com
- Versão de teste (ramo `sandbox`): https://sandbox-lastro-site.lastrotattoo.workers.dev

## Tecnologia

- **TanStack Start (React)**: a página é montada no servidor, o que ajuda o Google
  e as prévias de link.
- **Sanity**: o conteúdo (projectId `bsufhbet`, dataset `production`). O projectId
  aparece só em `src/lib/sanity.ts`.
- **Cloudflare Workers**: a hospedagem (projeto `lastro-site`). Cada envio ao ramo
  `main` publica o site; o ramo `sandbox` publica a versão de teste.
- **Umami**: as estatísticas de visitas (código em `src/config/site.ts`).

## Onde mudar cada coisa

| O quê | Onde |
| --- | --- |
| Textos, fotos, tatuadores, F.A.Q., endereço, contatos | Sanity |
| Cores, fontes de texto e favicon padrão | Sanity, configurações de marca |
| Textos fixos do site (títulos gigantes, rótulos, menu, mensagens) | `src/config/site.ts` |
| Nomes dos itens do Banco de Recursos que o site procura | `src/config/site.ts` |
| Fonte de destaque (Anton) | `DISPLAY_FONT` em `src/config/site.ts` e `--font-display` em `src/styles.css` |
| Tamanhos, espaços e efeitos de cada bloco | "Painel de controle" de cada seção em `src/styles.css` |
| Ordem das seções | `src/routes/index.tsx` |

## Itens do Sanity que o site usa

- **Configurações de marca** (`brandSettings`): cores, fontes e favicon padrão.
- **Página inicial** (`homeSettings`): slogan do hero.
- **Empresa / Studio** (`companySettings`): história, endereço, horário, contatos,
  Instagram, links do Google.
- **Pessoas** (`person`): tatuadores e números de WhatsApp.
- **FAQ** (`faq`): perguntas e respostas.
- **Banco de Recursos** (`supportAsset`), procurados pelo título exato:
  - Texto de suporte Hero
  - Texto Localização e Estacionamento
  - Texto Avaliações
  - Verbete LASTRO
  - SEO Título para buscadores
  - SEO Descrição para Google
  - Imagem de compartilhamento Site
  - Icon LASTRO Star W (favicon)
  - Icon LASTRO Star B (ícone da tela inicial do iPhone)
  - Mosaico Studio 01 a 10 (fotos do bloco "Sob medida")

Se um item não existir, a parte correspondente do site simplesmente não aparece
(ou usa o valor padrão).

## Estrutura das pastas

```
src/
  components/   seções da página (Header, Hero, Artists, About, Location, Reviews, Faq, Footer...)
  config/       site.ts: textos e ajustes deste projeto
  hooks/        busca de dados no Sanity
  lib/          consultas ao Sanity e funções de apoio (WhatsApp, imagens, marca)
  routes/       páginas (__root.tsx = estrutura geral; index.tsx = página inicial)
  test/         testes automáticos
  styles.css    todo o visual do site
public/         favicon reserva, robots.txt e sitemap.xml
```

## Comandos

```
bun install      # instala as dependências
bun run dev      # abre o site no computador para testes
bun run test     # roda os testes automáticos
bun run build    # gera a versão final (a Cloudflare faz isso sozinha a cada envio)
```

## Fluxo de trabalho

1. As mudanças entram primeiro no ramo `sandbox` e são conferidas na versão de teste.
2. Depois de revisadas, vão para o `main` por um pull request, e o site no ar é atualizado.
