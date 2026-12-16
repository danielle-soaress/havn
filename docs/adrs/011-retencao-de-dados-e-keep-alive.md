# ADR-011: Retenção de dados (LGPD) e Supabase acordado

- **Status:** Proposta
- **Data:** 2026-12-15
- **Decisão de:** em aberto

## Contexto

Imagens de pessoas são dados pessoais (LGPD) e não devem ficar guardadas para sempre. Além disso, o Supabase Free pausa o projeto após 7 dias sem uso, e o sistema precisa ficar no ar até 09/01/2027.

## Opções consideradas

- **Retenção:** rotina `pg_cron` que apaga snapshots e alertas encerrados após X dias.
- **Keep-alive:** GitHub Action semanal que faz uma consulta leve ao projeto.

## Decisão

Em aberto: é um direcionamento pensado, mas ainda não refinado.

**Direcionamento:** `pg_cron` com o prazo em `organization_settings.retention_days` (ADR-014), com valor padrão ainda a definir (por exemplo, 30 dias), mais a GitHub Action semanal.

## Consequências

- A rotina também limpa uploads órfãos (ADR-004) e apaga os arquivos no Storage, não só as linhas.
- A limpeza da organização demo confere `org_id` e `is_demo = true` (ADR-014).
- A Action fica em `.github/workflows/`, na raiz do repositório (ADR-012).
