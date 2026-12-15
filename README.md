# LASTRO Tattoo Studio - site

PROMPT 0: FUNDAÇÃO DO PROJETO (sem design de seções)

DADOS DESTE PROJETO
projectId:bsufhbet
dataset: production

Siga as instruções do workspace. Nesta etapa NÃO crie header, hero nem outras
seções. Apenas a base técnica.

1. Instale: @sanity/client, @portabletext/react (e React Query, se ainda
   não estiver no projeto).

2. Crie src/lib/sanity.ts com o client único, usando o projectId e o dataset
   acima. Este é o ÚNICO lugar do projeto onde o projectId aparece.

3. Crie src/lib/queries.ts com esta constante, exatamente assim:

   export const BRAND_QUERY = `*[_type == "brandSettings"][0]{
     logoMain{ "url": asset->url, alt },
     logoSecondary{ "url": asset->url, alt },
     iconMain{ "url": asset->url, alt },
     iconSecondary{ "url": asset->url, alt },
     "favicon": favicon.asset->url,
     "colorPrimary": colorPrimary.hex,
     "colorSecondary": colorSecondary.hex,
     "colorAccent": colorAccent.hex,
     fontHeading,
     fontSubheading,
     fontBody
   }`

4. Crie o hook src/hooks/useBrand.ts que executa essa query com React Query.

5. Crie um BrandProvider que envolva o app e:
   - aplique as 3 cores como variáveis CSS no :root;
   - carregue do Google Fonts as 3 fontes (pesos 400, 600 e 800) e as
     exponha como --font-heading, --font-subheading e --font-body;
   - defina o favicon da aba com o campo favicon;
   - use os valores padrão das instruções se algum campo vier null ou se a
     requisição falhar, sem quebrar o site.

6. Configure o Tailwind com as cores (primary, secondary, accent) e as
   famílias de fonte (heading, subheading, body) apontando para essas
   variáveis. Fundo da página = primary; texto = secondary.

7. Na rota "/", crie uma página de DIAGNÓSTICO TEMPORÁRIA que mostre:
   - 3 quadrados com as cores e o código hex de cada uma;
   - uma frase de exemplo em cada fonte, com o nome da fonte ao lado;
   - os 4 logos/ícones (ou "não cadastrado" se vier null);
   - uma mensagem clara de erro se a conexão com o Sanity falhar.
   Essa página será substituída depois pelo Header e pelo Hero.

Não altere mais nada.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/9b007af3-ce35-4a62-af36-74e80873a7dd).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
