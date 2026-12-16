# ADR-002: Framework de UI

- **Status:** Aceita
- **Data:** 2026-12-16
- **Decisão de:** Dani

## Contexto

O tempo de código até 28/12/2026 é curto, e tudo precisa ser explicável para a banca. A central tem listas, estados e atualizações em tempo real; o nó é quase só câmera e canvas.

## Opções consideradas

- **A) JavaScript puro (ES modules) + Vite:** menos dependências.
- **B) React + Vite:** ajuda na central (listas, estados, tempo real).
- **C) Misto:** nó em JS puro, central em React. Desaconselhado: duas formas de pensar no mesmo repositório.

## Decisão

**React + TypeScript** em `apps/web/`. A tipagem deixa o código mais organizado e pega erros de contrato antes de rodar.

## Consequências

- Tipos gerados do banco com `supabase gen types typescript`, guardados em `packages/contracts/`.
- O código terá bastante ajuda da IA, o que o regulamento permite (IA só para código).
- Mais dependências no build do que com JS puro.
