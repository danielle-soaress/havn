# ADR-006: Atualização em tempo real na central

- **Status:** Aceita
- **Data:** 2026-12-16
- **Decisão de:** Dani (fechada com base nos diagramas do alerta)

## Contexto

A central precisa ver o alerta chegar na hora, sem recarregar a página, e não pode perder alerta se a conexão cair.

## Opções consideradas

- **A) Realtime `postgres_changes`** nas tabelas do alerta. Respeita o RLS, e a central está logada.
- **B) Realtime Broadcast** disparado por trigger.
- **C) Polling** a cada 5 a 10 s.

## Decisão

**A, `postgres_changes`, com busca ao reconectar.**

- A central escuta, por WSS, os INSERTs em `alerts` e em `alert_snapshots` e as mudanças de status em `alerts` (por exemplo, outra operadora assumiu o alerta).
- Quando a conexão WSS cai e volta, a central busca por REST os alertas `new` e `acknowledged`, para não perder nada do período desconectado.

## Consequências

- É o caminho mais direto e mostra o alerta "chegando" na demo.
- O RLS vale também para o tempo real: cada operadora só recebe alertas do que pode ver (ADR-014).
- Com a central fechada não há aviso; Web Push fica como evolução.
- O mesmo mecanismo leva ao ponto o pedido de imagem nova (`snapshot_requested`, ADR-016).
- Diagramas: [alerta, partes 1, 2 e 3](../diagrams/alerta/alerta.html).
