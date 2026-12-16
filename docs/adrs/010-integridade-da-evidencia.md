# ADR-010: Integridade da evidência

- **Status:** Aceita
- **Data:** 2026-12-16
- **Decisão de:** Dani (fechada com base nos diagramas do alerta)

## Contexto

As imagens de um alerta podem servir como evidência. É preciso mostrar que não foram alteradas depois da captura.

## Opções consideradas

- **A) SHA-256 calculado no ponto** e salvo com cada snapshot. A central baixa a imagem, recalcula e compara.
- **B) A mais o hash recalculado no servidor** no momento do envio (Edge Function ou extensão).

## Decisão

**A na competição; B fica como evolução.**

- O ponto calcula o SHA-256 de cada quadro no momento da captura e envia junto (`alert_snapshots.evidence_hash`).
- A central oferece "Verificar integridade": baixa a imagem, recalcula o hash e compara. Cada verificação vira o evento `integrity_checked`.

## Consequências

- Demonstra o conceito de cadeia de custódia sem servidor extra.
- O `created_at` do servidor complementa o `detected_at` do ponto.
- Limitação: o hash prova que a imagem não mudou depois do envio, não que o ponto é confiável. Para isso valem a conta própria do ponto (ADR-005) e o bloqueio de sobrescrita no Storage (ADR-004).
