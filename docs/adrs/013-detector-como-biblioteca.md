# ADR-013: Detector como biblioteca para outros apps

- **Status:** Proposta
- **Data:** 2026-12-15
- **Decisão de:** em aberto

## Contexto

O Havn pode oferecer a detecção do Signal for Help para outras aplicações incorporarem, inclusive de videochamada como Zoom e Google Meet. Esta ADR avalia só a viabilidade técnica; o que fazer com o alerta numa chamada é uma decisão de produto à parte.

Restrições das plataformas (pesquisado em 15/12/2026):

- **Zoom Apps SDK:** o Camera Mode só desenha sobre o vídeo; não entrega os quadros da câmera ao app.
- **Zoom RTMS (Realtime Media Streams):** disponível desde 25/06/2025. Entrega vídeo, áudio e transcrição por WebSocket ao servidor do app, cobrado em créditos do Developer Pack. O app aparece na lista de apps que acessam a reunião.
- **Google Meet Media API:** só existiu como Developer Preview e está sendo encerrada (data indicada: 15/01/2027). O Meet Add-ons SDK continua, mas não dá acesso ao vídeo.
- **Microsoft Teams:** bots de mídia em tempo real (.NET, hospedagem Windows). Não verificado.

Nas plataformas fechadas não dá para incorporar uma biblioteca no cliente: o acesso oficial ao vídeo é sempre pelo servidor, o que contraria o princípio "o vídeo nunca sai do aparelho".

## Opções consideradas

- **A) Biblioteca JS (npm)** com `detector` + `gesture-engine`: recebe um `MediaStream` ou `<video>` e emite um evento (`detector.on('signal', cb)`). Roda no aparelho. Serve para apps web com vídeo próprio (telemedicina, Jitsi, apps feitos com o Zoom Video SDK).
- **B) Câmera virtual (app de desktop):** fica entre a webcam e qualquer app de reunião, processa localmente e repassa o vídeo sem alteração. Exige instalar um programa nativo.
- **C) Extensão do Chrome** para as versões web do Meet e do Zoom: frágil (quebra quando o site muda), passa pela revisão da Chrome Web Store e pede permissões sensíveis.
- **D) Integrações oficiais** (Zoom RTMS, bots do Teams): processamento no servidor, custo por uso e consentimento de todos os participantes.

## Decisão

Em aberto: é um direcionamento pensado, mas ainda não refinado.

**Direcionamento: A, como evolução, não para a competição.** Reaproveita os módulos já planejados e mantém o processamento local. B é o caminho seguinte para alcançar qualquer app de reunião. Até 28/12 cabe só organizar o código como pacote (`packages/sfh-detector`, ADR-012) e citar a biblioteca no README e no pitch.

## Consequências

- **Privacidade e LGPD:** processar só a câmera de quem instalou é simples; processar o vídeo de outros participantes (D) exige consentimento de todos e envia vídeo a um servidor.
- **Responsabilidade:** a biblioteca só detecta e emite o evento; para onde vai o alerta é decisão do app que a usa.
- **Falsos positivos:** em videochamadas há muito gesto de mão de perto; `repetitions` e `hold_ms` provavelmente precisam de valores próprios.
- **Cadeia de distribuição:** publicar no npm com 2FA e proveniência, verificar a integridade do arquivo do modelo (SRI ou hash), poucas dependências.
- **Licenças:** MediaPipe é Apache 2.0; confirmar também a licença do arquivo do modelo `.task`.
