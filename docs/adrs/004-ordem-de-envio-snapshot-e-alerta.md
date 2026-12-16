# ADR-004: Ordem de envio do snapshot e do alerta

- **Status:** Aceita
- **Data:** 2026-12-16
- **Decisão de:** Dani (fechada com base nos diagramas do alerta)

## Contexto

Cada alerta leva imagens (snapshots) no Storage e uma linha no banco. Se uma das duas partes falhar, a central não pode receber um alerta incompleto, e o reenvio não pode duplicar o alerta.

## Opções consideradas

- **A) Upload primeiro, depois a RPC.** O ponto gera o id do alerta (UUID), sobe a imagem e chama `submit_alert` com o caminho e o hash.
- **B) RPC primeiro, upload depois**, e um UPDATE com o caminho.

## Decisão

**A, upload primeiro e id gerado no ponto.**

- O ponto gera o UUID do alerta no momento da detecção.
- Sobe o snapshot 1 no bucket privado e só então chama `submit_alert`.
- Reenviar o mesmo id não cria outro alerta: o repetido é ignorado e a resposta é "ok".

## Consequências

- A central nunca recebe um alerta sem imagem.
- O reenvio da fila local é idempotente (ADR-016, diagrama de falhas).
- Caminho no Storage: `{org_id}/{point_id}/{alert_id}/{seq}.jpg`. A política do bucket só deixa o ponto gravar na própria pasta e não deixa sobrescrever um arquivo já enviado.
- Um upload sem alerta (a RPC falhou e o ponto desistiu) fica órfão no Storage. A limpeza depende da rotina de retenção, que ainda está em aberto (ADR-011).
- Diagramas: [alerta, partes 1 e 3](../diagrams/alerta/alerta.html).
