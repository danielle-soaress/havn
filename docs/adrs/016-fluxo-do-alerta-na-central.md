# ADR-016: Fluxo do alerta na central

- **Status:** Aceita · complementada pela [ADR-008](008-regras-do-gesto.md) (sinal repetido com alerta aberto)
- **Data:** 2026-12-16
- **Decisão de:** Dani

## Contexto

Quando um ponto detecta o sinal, a operadora precisa perceber o alerta na hora, ver as imagens e agir. Falhas de rede no ponto ou na central não podem fazer o alerta se perder nem se duplicar.

## Opções consideradas

- **Imagens:** vídeo ao vivo por WebRTC (descartado: servidor TURN pago, Pi 3B sem fôlego, prazo) ou snapshots.
- **Acionar a polícia:** ligação por API paga (ex.: Twilio) ou ligação feita pela operadora com os dados na tela.

## Decisão

**Fluxo:** o alerta chega com sinal sonoro e visual; a operadora vê as imagens do ponto e pode acionar a polícia, descartar ou encerrar.

- **Som e aviso:** o navegador bloqueia som automático até um clique. A central pede, ao entrar, para ativar o som e a Notification API, e explica por quê. Título da aba piscando como reforço.
- **Imagens:** cerca de 5 snapshots por alerta, sem vídeo ao vivo, na tabela `alert_snapshots (alert_id, seq, path, evidence_hash, captured_at)`. `submit_alert` leva o 1º snapshot; os seguintes entram por `add_alert_snapshot()`.
- **Snapshots nos dois modos:** a rajada logo após o disparo **e** imagem nova sob demanda, pedida pela operadora.
- **Ordem da rajada:** snapshot 1 = o momento exato do sinal, mais 2 de antes e 2 de depois, a cada ~2 s (−4 s, −2 s, sinal, +2 s, +4 s). O momento do sinal é quando o gesto é **confirmado**, o mesmo instante de `detected_at`.
- **GPS:** ponto em local `vehicle` manda latitude, longitude e precisão do momento do alerta, em colunas de `alerts`. Sem histórico de posição.
- **Acionar a polícia:** quem liga é a operadora. O botão mostra 190 (PM), 193 (Bombeiros) e 192 (SAMU) com os dados do local, abre `tel:190` no celular e registra o evento `police_called`.
- **Status:** `new → acknowledged → ended` ou `dismissed`. As ações viram eventos em `alert_events`: `gesture_detected`, `acknowledged`, `snapshots_viewed`, `snapshot_requested`, `police_called`, `note`, `integrity_checked`, `dismissed`, `ended`.
- **Limite do reenvio:** o ponto insiste por até **24 h** (padrão), configurável pelo admin em `organization_settings.retry_window_hours`. Depois disso desiste e guarda no aparelho o registro do alerta não enviado.
- **Alerta atrasado:** se chega mais de **5 min** depois de `detected_at` (padrão, `organization_settings.late_alert_minutes`), aparece marcado "atrasado (detectado às 14h02)" e sem o som de emergência.

## Consequências

- **Rajada (técnico):** o ponto mantém na RAM um buffer circular com os 2 últimos quadros, já em JPEG, sobrescritos a cada ~2 s; nada vai para o disco e, sem alerta, nada sai do aparelho. As 5 imagens chegam em ~4 a 5 s; a central ordena por `captured_at`. O SHA-256 de cada quadro é calculado na captura.
- **Reenvio (técnico):** espera crescente (2, 4, 8… s) com teto de 60 s e variação aleatória, só tenta com rede, fila com tamanho máximo, e `submit_alert` recusa acima de N alertas por minuto por ponto. Ponto `disabled` é recusado.
- **Atraso (técnico):** o atraso é `created_at` (chegada no servidor) menos `detected_at`; por isso o ponto precisa de NTP, e um `detected_at` no futuro é recusado.
- **Central desconectada:** ao reconectar o WSS, busca por REST os alertas `new` e `acknowledged` (ADR-006). Com a central fechada não há aviso; Web Push fica como evolução.
- **Privacidade:** "o vídeo nunca sai do aparelho" continua verdadeiro; saem só os snapshots de um alerta, e cada visualização fica registrada.
- O GPS exige um módulo GPS USB no Pi (ou integração com o rastreador do veículo); o nó web usa a Geolocation API, com permissão.
- Os diagramas de falha usam o UUID gerado no ponto (ADR-004). A forma da fila local ainda está em aberto (ADR-009).

**Pedido sob demanda** (fechado em 16/12 com base no diagrama de atendimento): a central chama `request_snapshot(alert_id)`, que grava `snapshot_requested` em `alert_events`; o ponto recebe por `postgres_changes` e responde com upload + `add_alert_snapshot()`. Fica auditado e as regras ficam no banco: só com o alerta `new` ou `acknowledged` e até `organization_settings.extra_snapshots_max` imagens extras (valor padrão ainda a definir). Fora disso seria vigilância remota.

Diagramas: [alerta](../diagrams/alerta/alerta.html) (disparo, atendimento e falhas).
