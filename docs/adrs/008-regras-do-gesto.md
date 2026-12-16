# ADR-008: Regras do gesto e confirmação do sinal

- **Status:** Aceita
- **Data:** 2026-12-16
- **Decisão de:** Dani
- **Complementa:** ADR-016 (sinal repetido com alerta aberto)

## Contexto

O detector precisa confirmar o Signal for Help sem disparar à toa e sem ignorar quem pede ajuda. O nível de exigência depende do lugar (ônibus cheio, loja, posto remoto), mas mudar a confirmação mexe na confiabilidade do sistema. As regras precisam ser as mesmas no nó web e no Pi.

O sinal tem duas poses: (1) mão aberta com o polegar dobrado sobre a palma; (2) dedos fechando sobre o polegar. Pose 1 seguida da pose 2 conta como **1 sinal**.

## Opções consideradas

- **Onde ficam as regras:** só arquivo no repositório; só no banco; arquivo padrão + ajuste por ponto (`points.rules_override`); arquivo padrão + escolha por empresa.
- **Configuração:** números livres ou opções prontas.
- **Modo "Repetições":** só os sinais repetidos valem (A) ou repetições e punho valem juntos (B).
- **Sinal novo com alerta aberto:** cooldown que ignora sinais, alerta novo a cada sinal ou agrupar no alerta aberto.
- **Pessoas diferentes:** marcar a posição da mão (1), distância mínima na imagem (2) ou associar mão e corpo com outro modelo (3).

## Decisão

- **Dois níveis de regra:**
  - **Algoritmo, fixo:** geometria das poses, confiança mínima e tempo entre a pose 1 e a pose 2. Fica na especificação (`packages/sfh-detector/spec/`), coberto pelos testes de conformidade. Nunca é configurável.
  - **Política de confirmação, configurável por empresa:** escolhida entre **opções prontas** com valores testados, definidas no mesmo arquivo de regras.
- **Opções prontas:**
  - **Padrão:** 1 sinal + punho mantido por **3 s**.
  - **Repetições:** **3 sinais**, com no máximo **2 s** do fim de um sinal até o início do próximo; se o prazo estoura, a contagem volta a zero. Nesta opção **só as repetições valem** (jeito A): 1 sinal + punho não dispara.
- **Faixas seguras:** os valores das opções ficam dentro de faixas conferidas pelo schema (por exemplo, repetições de 2 a 5 e punho de 2 a 5 s). Só o `admin` escolhe a opção da empresa.
- **Registro:** cada alerta guarda a versão das regras e a opção que o disparou (`rules_version`).
- **Nenhum sinal ignorado; uma ocorrência, um alerta:** enquanto o ponto tem um alerta aberto (`new` ou `acknowledged`), um sinal novo **não cria outro alerta**. Ele entra no alerta aberto como evento `gesture_repeated`, com uma nova rajada de imagens, e a central avisa de novo. Depois que o alerta é encerrado ou descartado, o próximo sinal abre um alerta novo.
- **Pessoas diferentes (caminho 1):** cada sinal guarda a **posição da mão no quadro**, e a central marca essa posição nas imagens. Se duas pessoas fizerem o sinal, aparecem duas marcas, e quem atende avalia. O sistema não identifica nem conta pessoas.

## Consequências

- **Banco:**
  - `organization_settings.confirmation_preset` (`standard` ou `repetitions`, padrão `standard`).
  - `alert_snapshots.hand_box`: a caixa da mão que fez o sinal, em coordenadas de 0 a 1 do quadro, quando houver. A mesma caixa vai no `payload` do evento do sinal.
  - Novo tipo de evento: `gesture_repeated`.
- **`submit_alert`:** se o ponto já tem um alerta aberto, registra `gesture_repeated` nele e devolve o id desse alerta; as imagens do novo sinal entram nesse alerta, continuando a numeração (`seq`). A pasta no Storage usa o id que o ponto gerou para o sinal.
- **Abuso:** todo sinal vira evento, mas as imagens têm um teto por alerta. O limite de alertas por minuto conta só alertas novos.
- **Detector:** acompanha mais de uma mão por quadro, com a contagem de sinais separada por mão. Mais mãos pesam no Pi 3B: medir.
- **Fica para depois:** ajuste por ponto (`points.rules_override`, sem coluna no MVP), contagem automática de pessoas (caminhos 2 e 3) e tela de calibração.
- Os valores de calibração técnica (limiares de geometria, confiança, tempo entre poses) são medidos no modo de teste do nó web (issue H-08) e registrados na especificação.
