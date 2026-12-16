# Decisões de arquitetura (ADRs)

Cada decisão de arquitetura do Havn fica num arquivo `XXX-descricao.md`, no modelo de [`000-modelo.md`](000-modelo.md): Status, Contexto, Opções consideradas, Decisão e Consequências.

- **Aceita:** decidida, refinada e aceita por mim (Dani).
- **Proposta:** são rascunhos que possuem um direcionamento técnico, mas que ainda não foram fechados 100%.
- Uma ADR aceita não é reescrita. Se a decisão mudar, crie uma ADR nova e marque a antiga como "Substituída por ADR-XXX".

| ADR | Decisão | Status |
|---|---|---|
| [001](001-organizacao-do-front-end.md) | Organização do front-end: multi-page com Vite | Aceita |
| [002](002-framework-de-ui.md) | Framework de UI: React + TypeScript | Aceita |
| [003](003-envio-do-alerta.md) | Como o ponto envia o alerta: função `submit_alert` | Aceita |
| [004](004-ordem-de-envio-snapshot-e-alerta.md) | Ordem de envio: upload primeiro, id gerado no ponto | Aceita |
| [005](005-autenticacao-do-ponto.md) | Autenticação do ponto: conta própria com papel `node` | Aceita |
| [006](006-tempo-real-na-central.md) | Tempo real na central: `postgres_changes` + busca ao reconectar | Aceita |
| [007](007-status-online-do-ponto.md) | Status online do ponto: Presence + `last_seen_at` | Aceita |
| [008](008-regras-do-gesto.md) | Regras do gesto: opções prontas por empresa, sinal repetido entra no alerta aberto | Aceita |
| [009](009-funcionamento-offline-do-ponto.md) | Funcionamento offline do ponto | Proposta |
| [010](010-integridade-da-evidencia.md) | Integridade da evidência: SHA-256 no ponto, verificação na central | Aceita |
| [011](011-retencao-de-dados-e-keep-alive.md) | Retenção de dados (LGPD) e Supabase acordado | Proposta |
| [012](012-estrutura-do-repositorio.md) | Estrutura do repositório: monorepo `apps/` + `packages/` | Aceita |
| [013](013-detector-como-biblioteca.md) | Detector como biblioteca para outros apps | Proposta |
| [014](014-hierarquia-de-organizacoes-locais-e-pontos.md) | Hierarquia de organizações, locais e pontos | Aceita (em parte substituída pela 018) |
| [015](015-contas-cadastro-e-ambientes.md) | Contas, cadastro e ambientes | Aceita (em parte substituída pela 018 e pela 019) |
| [016](016-fluxo-do-alerta-na-central.md) | Fluxo do alerta na central | Aceita (complementada pela 008) |
| [017](017-ferramentas-repositorio-e-deploy.md) | Ferramentas, repositório e deploy: GitHub, pnpm, Vitest, pytest, GitHub Action | Aceita (em parte substituída pela 019) |
| [018](018-papeis-aprovacao-de-empresas-e-contas-demo.md) | Papéis (`admin` e `operator`), aprovação de empresas e contas demo | Aceita |
| [019](019-ambientes-dev-e-prod-hospedados.md) | Ambientes dev e prod hospedados, com promoção manual para prod | Aceita |
