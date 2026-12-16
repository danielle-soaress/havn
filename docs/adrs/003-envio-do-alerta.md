# ADR-003: Como o ponto envia o alerta

- **Status:** Aceita
- **Data:** 2026-12-16
- **Decisão de:** Dani (fechada com base nos diagramas do alerta)

## Contexto

O nó web e o nó Python do Raspberry Pi precisam enviar alertas ao Supabase pelo mesmo caminho. A validação do alerta não pode depender do cliente.

## Opções consideradas

- **A) Insert direto na tabela** `alerts` pelo supabase-js, protegido por RLS.
- **B) Função SQL `submit_alert(...)`** (RPC no Postgres, `security definer`), que valida o contrato e grava tudo numa transação só.
- **C) Edge Function** (Deno) `POST /submit-alert`.

## Decisão

**B, função SQL `submit_alert`**, chamada por RPC sobre HTTPS.

- Recebe `id` do alerta, caminho e hash do snapshot 1, `detected_at` e, em ponto de local `vehicle`, o GPS do momento.
- Numa única transação: cria o alerta com status `new`, o evento `gesture_detected` e o snapshot `seq 1` em `alert_snapshots`.
- Os snapshots seguintes entram pela função `add_alert_snapshot()`, pelo mesmo caminho.
- Recusa: ponto `disabled`, `detected_at` no futuro e mais de N alertas por minuto do mesmo ponto.

## Consequências

- Um único ponto de entrada para o nó web e para o Pi (o `supabase-py` chama RPC igual ao supabase-js).
- A validação mora no banco; a conta do ponto não recebe INSERT direto em `alerts`.
- O envio do alerta não usa Edge Function. A única Edge Function do projeto é a `create_member` (ADR-015).
- Funções `security definer` precisam fixar o `search_path` e conferir o ponto pela sessão (`auth.uid()`), nunca por um id enviado pelo cliente.
- Diagrama: [alerta, parte 1 · disparo](../diagrams/alerta/alerta.html).
