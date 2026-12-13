# Fundação do projeto com Sanity

## Escopo
Preparar somente a base técnica e a página temporária de diagnóstico em `/`. Não criar header, hero, outras seções ou novas páginas. Não modificar conteúdo, schema ou documentos no Sanity.

## Conferências realizadas
- React Query já está instalado e seu provider já envolve as rotas.
- A rota `/` contém apenas o placeholder inicial.
- Não existem `src/lib/sanity.ts`, `src/lib/queries.ts` ou `src/hooks/useBrand.ts` na listagem atual.
- O conector Sanity está disponível e confirmou o projeto informado como **Lastro Tattoo CMS**.
- O schema `brandSettings` de `production` contém os campos da query fornecida.

## Etapas
1. Instalar somente `@sanity/client` e `@portabletext/react`, aproveitando o React Query existente.
2. Criar o client único em `src/lib/sanity.ts`, com o projectId fornecido exclusivamente nesse arquivo, dataset `production`, `apiVersion: "2024-01-01"`, `useCdn: true` e sem token.
3. Criar `src/lib/queries.ts` com `BRAND_QUERY` exatamente como enviada, sem alterar campos, formatação interna ou adicionar queries.
4. Criar `src/hooks/useBrand.ts` para executar essa query com React Query, compartilhar o resultado e disponibilizar dados, carregamento e erro sem derrubar a página.
5. Criar um `BrandProvider` dentro do provider de React Query existente e envolvendo o app, preservando o `Outlet`:
   - Aplicar as três cores no `:root`.
   - Carregar os nomes exatos das fontes do Google Fonts com pesos 400, 600 e 800, evitando links duplicados.
   - Expor `--font-heading`, `--font-subheading` e `--font-body`.
   - Usar o campo `favicon` para o ícone da aba, sem gerar um logo ou substituir esse campo por outro asset.
   - Aplicar defaults por campo quando nulo: `#111111`, `#F9F9F8`, `#666666` e `system-ui`. Uma falha de conexão mantém esses defaults; uma falha de fonte mantém a alternativa do sistema.
6. Ajustar somente os tokens necessários em `src/styles.css`, no Tailwind v4: cores `primary`, `secondary`, `accent` e fontes `heading`, `subheading`, `body`. O fundo será primary e o texto secondary, inclusive antes de chegar a resposta.
7. Substituir apenas o placeholder de `/` pelo diagnóstico temporário:
   - Três quadrados com as cores efetivamente aplicadas e seus códigos hex.
   - Uma frase de exemplo para cada família, acompanhada do nome da fonte, com os pesos das instruções.
   - Os quatro logos/ícones com URL direta, proporções preservadas e `alt=""` quando nulo; mostrar “não cadastrado” quando não houver imagem.
   - Estado discreto de carregamento e mensagem clara quando a conexão falhar. Diferenciar resposta sem documento de erro de conexão.
   - Organização simples, acessível e adequada ao celular, sem design de seções.
8. Conferir as origens CORS existentes pelo conector e adicionar somente as origens necessárias para leitura pública no navegador. Não habilitar credenciais. Informar a necessidade de permitir também a origem publicada quando ela existir.

## Detalhes técnicos
- Manter a estrutura TanStack Start e o QueryClient existente; integrar o carregamento inicial ao roteador sem transformar falhas do Sanity em erro global.
- Aplicar alterações do DOM (variáveis, fontes e favicon) de forma compatível com renderização no servidor; os valores padrão devem estar disponíveis no CSS inicial.
- Manter o projeto sem Lovable Cloud ou outra camada de servidor: esta etapa precisa apenas da leitura pública do Sanity.
- Preservar os demais estilos e arquivos; ajustar a integração na raiz e os metadados mínimos da página de diagnóstico, sem inventar conteúdo comercial.
- Registrar as regras de organização técnica no `AGENTS.md` durante a execução.

## Validação
- Conferir que o projectId aparece somente em `src/lib/sanity.ts` nos arquivos do projeto e que existe apenas um client Sanity.
- Testar defaults por campo, resposta nula e falha de conexão; confirmar que a query fornecida permanece intacta.
- Conferir no navegador o diagnóstico com dados reais, as variáveis de cores e fontes, imagens e favicon.
- Simular falha do Sanity e campos nulos para verificar a mensagem de erro e a continuidade da página.
- Conferir em celular e no viewport padrão, executar os testes pertinentes e resolver os erros da verificação de tipos antes de concluir.

## Resultado esperado
Uma única página temporária de diagnóstico em `/`, ligada ao Sanity e com identidade visual global preparada para os próximos blocos, sem header ou hero.
