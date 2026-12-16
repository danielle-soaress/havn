# ADR-009: Funcionamento offline do ponto

- **Status:** Proposta
- **Data:** 2026-12-15
- **Decisão de:** em aberto

## Contexto

Ônibus perdem sinal com frequência. Um alerta detectado sem internet não pode se perder.

## Opções consideradas

- **A) Fila local** (no nó web, IndexedDB com o snapshot em Blob e o payload), reenviada quando a rede volta, com o mesmo `alert_id`.
- **B) Sem fila:** o alerta se perde se a internet cair.
- **C) Service Worker com Background Sync:** só no Chromium e mais complexo.

## Decisão

Em aberto: é um direcionamento pensado, mas ainda não refinado.

**Direcionamento: A.** É simples e cobre o caso. O Service Worker entra só para cache do modelo e do WASM (PWA), não para a fila. No Pi, a fila equivalente fica num arquivo local.

## Consequências

- Os limites do reenvio já foram decididos na ADR-016: até 24 h por padrão (`organization_settings.retry_window_hours`), espera crescente com teto de 60 s, fila com tamanho máximo.
- **Segurança:** a fila guarda imagens de pessoas no aparelho. No Pi, cifrar a fila no cartão SD.
- Depende do UUID gerado no ponto (ADR-004) para não duplicar alertas.
