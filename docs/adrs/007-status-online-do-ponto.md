# ADR-007: Status online do ponto

- **Status:** Aceita
- **Data:** 2026-12-16
- **Decisão de:** Dani

## Contexto

A central precisa saber se cada ponto está funcionando. Gravar no banco a cada poucos segundos, com vários pontos, gasta muitas escritas no plano Free do Supabase.

## Opções consideradas

- **A) UPDATE em `points.last_seen_at` a cada 30 s.**
- **B) Realtime Presence** para "online agora" e gravação de `last_seen_at` só de tempos em tempos.

## Decisão

**B, o híbrido.** Presence mostra quem está online agora, e `points.last_seen_at` é gravado ao conectar e a cada 5 min, para mostrar "visto por último" quando o ponto está offline.

## Consequências

- Numa queda limpa, a central sabe em segundos. Numa queda brusca (falta de energia, perda de sinal), leva dezenas de segundos, porque o Presence depende do heartbeat do WebSocket. Medir no teste.
- O cliente Python do Supabase suporta Presence (`track`, `untrack`, eventos `sync`, `join`, `leave`), então o Pi usa o mesmo mecanismo.
- **Segurança:** os canais de Presence são privados (Realtime Authorization). Sem isso, qualquer pessoa com a chave `anon` entra no canal e finge um ponto online.
- **Segurança:** o `last_seen_at` é gravado pela função `point_heartbeat()`, que só atualiza esse campo do próprio ponto. A conta do ponto não tem UPDATE na tabela `points`.
- Sem limpeza periódica: o campo é sobrescrito (uma linha por ponto). Uma tabela de histórico de conexões só entra se for preciso medir tempo offline.
