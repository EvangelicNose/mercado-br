# Mercado BR

Painel de cotações da bolsa brasileira: ações mais negociadas, busca, página de detalhe com gráfico histórico, favoritos e tema claro/escuro.

Aplicação simples para demonstrar consumo de APIs, tratativa de carregamentos, loading e stale data.

> 🔗 **Demo:** https://mercado-br-two.vercel.app/
>

## Funcionalidades

- Lista das ações mais negociadas da B3, com horário da última atualização ("Atualizado em …")
- Atualização automática a cada 60 s, com indicador "Atualizando…"; pausa com a aba oculta e, ao voltar, atualiza na hora se o intervalo já tiver passado
- Busca por código ou nome com debounce; o termo fica na URL (`/?q=itau`), então dá para compartilhar o link
- Página por ativo (`/ativo/PETR4`) com gráfico de 5 dias, 1 mês, 3 meses ou 1 ano, indicadores e faixa de 52 semanas
- Favoritos salvos no navegador, com preço na página inicial atualizado junto com a lista e sincronizados entre abas
- Tema claro/escuro sem "piscar" no carregamento
- Skeletons de carregamento, estados vazios, página 404 e tela de erro com "tentar novamente"
- Acessível: navegação por teclado, link "pular para o conteúdo", rótulos para leitores de tela e respeito a `prefers-reduced-motion`

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Cache Components e Partial Prerendering)
- React 19 + TypeScript
- Tailwind CSS 4
- [Recharts](https://recharts.org) para os gráficos
- [next-themes](https://github.com/pacocoursey/next-themes) para o tema
- Dados: [brapi.dev](https://brapi.dev)

## Decisões técnicas

**Server Components por padrão.** As páginas buscam dados no servidor e enviam HTML pronto. Só são Client Components as partes que precisam do navegador: busca, gráfico, favoritos e botão de tema.

**Cache com `"use cache"` + `cacheLife("minutes")`.** As funções em `src/lib/brapi.ts` guardam as respostas da API por alguns minutos. Isso deixa a navegação rápida e evita estourar o limite do plano gratuito.

**Partial Prerendering.** O "esqueleto" de cada página (cabeçalho, títulos, skeletons) é gerado no build e servido na hora; os dados entram por streaming dentro de `<Suspense>`. Os ativos liberados sem chave são prerenderizados com `generateStaticParams`.

**Token só no servidor.** O navegador nunca fala com a brapi. Os favoritos buscam preços pelo Route Handler `/api/quotes`, que repassa a chamada a partir do servidor (padrão *backend for frontend*).

**Estado na URL.** A busca (`?q=`) e o período do gráfico (`?periodo=`) ficam na URL em vez de no estado do React. Assim o link é compartilhável e o "voltar" do navegador funciona.

**Favoritos com `useSyncExternalStore`.** O hook lê o `localStorage` como uma fonte externa, sem dar erro de hidratação, e escuta o evento `storage` para sincronizar abas.

## Como rodar

```bash
npm install
cp .env.example .env.local   # opcional: coloque sua BRAPI_TOKEN
npm run dev
```

Abra http://localhost:3000.

Sem token, a brapi libera a lista e a busca de ativos e as cotações detalhadas de PETR4, VALE3, ITUB4 e MGLU3. Para ver qualquer ativo, crie uma chave grátis em [brapi.dev/dashboard](https://brapi.dev/dashboard).

## Estrutura

```
src/
  app/
    layout.tsx                → layout raiz (cabeçalho, tema, "pular para o conteúdo")
    page.tsx                  → página inicial (lista + busca + favoritos + "Atualizado em")
    ativo/[ticker]/page.tsx   → detalhe do ativo
    ativo/[ticker]/error.tsx  → erro com "tentar novamente"
    api/quotes/route.ts       → proxy para os favoritos
    not-found.tsx             → página 404
  components/
    asset-table.tsx           → tabela de ativos + skeleton
    auto-refresh.tsx          → refresh automático a cada 60 s com indicador "Atualizando…"
    favorites.tsx             → favoritos com preço atualizado
    favorite-button.tsx       → botão de favoritar
    price-chart.tsx           → gráfico histórico (Recharts)
    search-bar.tsx            → busca com debounce, sincronizada com a URL
    theme-provider.tsx        → provedor do next-themes
    theme-toggle.tsx          → botão de tema claro/escuro
    ui.tsx                    → peças comuns (variação, logo, skeleton)
  lib/
    brapi.ts                  → acesso à API, tipado e com cache
    favorites.ts              → hook de favoritos (localStorage)
    format.ts                 → formatação pt-BR (moeda, %, datas)
    use-auto-refresh.ts       → timer de 60 s que pausa com a aba oculta
```

Não é recomendação de investimento.
