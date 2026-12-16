# Issues do MVP (rascunho)

Rascunho para virar issues no GitHub quando o repositório existir. As issues saem dos [casos de uso](../diagrams/casos-de-uso/casos-de-uso.html) e das [ADRs](../adrs/README.md).

- **Marcos** (em ordem; as datas são sugestão):
  - **M0 · Base e detector** (até 19/12): repositório, ferramentas, deploy em dev e o detector funcionando na câmera.
  - **M1 · Alerta ponta a ponta** (até 22/12): o ponto web envia, a central recebe e atende.
  - **M2 · Gestão e contas** (até 24/12): cadastro de empresa, admin, conta demo.
  - **M3 · Ponto no Raspberry Pi** (até 27/12): escopo definido ao terminar o web.
  - **M4 · Entrega** (até 28/12): site, pitch, produção, README.
- **Decisões:** issues com label `decisão` ficam no marco que precisa delas e são fechadas antes das issues que dependem delas. Decisões novas podem surgir a qualquer momento e entram como issue no marco certo.
- **Labels:** `infra`, `supabase`, `contracts`, `sfh-detector`, `web/node`, `web/central`, `web/admin`, `web/site`, `pi`, `segurança`, `docs`, `decisão`.
- **Tamanho:** P (até ~2 h), M (meio dia), G (um dia ou mais).

---

## M0 · Base e detector

### H-01 · ✅ Decidir as regras do gesto (ADR-008)
`decisão` · fechada em 16/12
- Algoritmo fixo na especificação; política de confirmação por empresa, em opções prontas: **Padrão** (1 sinal + punho 3 s) e **Repetições** (3 sinais, até 2 s entre um e outro; só repetições valem).
- Sinal com alerta aberto entra nele (`gesture_repeated`); posição da mão marcada nas imagens.

### H-02 · Criar o repositório público e o esqueleto do monorepo
`infra` · `segurança` · P · ADR-012, ADR-017
- [ ] Repositório público no GitHub, com `README.md` inicial.
- [ ] `.gitignore` com `.env*` (exceto `.env.example`), `node_modules/`, `dist/`, `__pycache__/`.
- [ ] `.env.example` sem valores.
- [ ] Secret scanning com push protection ligado.
- [ ] Pastas `apps/web`, `apps/supabase`, `apps/pi`, `packages/sfh-detector`, `packages/contracts`, `docs/`.

### H-03 · Configurar pnpm, TypeScript, Vitest e pytest
`infra` · P · depende de H-02 · ADR-017
- [ ] `pnpm-workspace.yaml` com `apps/*` e `packages/*`.
- [ ] `apps/web` com Vite multi-page (`index.html`, `central.html`, `node.html`), React + TypeScript.
- [ ] Vitest em `apps/web` e `packages/sfh-detector/ts`; pytest em `packages/sfh-detector/python`.

### H-04 · Criar a CI de testes
`infra` · P · depende de H-03
- [ ] GitHub Action roda Vitest e pytest em todo push e pull request.

### H-05 · Deploy por SSH em dev e promoção para prod
`infra` · `segurança` · M · depende de H-04 · ADR-017, ADR-019
- [ ] Push na `main`: testes, build de `apps/web` e rsync por SSH para a subpasta `/dev` do domínio temporário.
- [ ] Promoção para prod: `workflow_dispatch` no Environment `production`, com aprovação obrigatória, publicando na raiz.
- [ ] Caminho base e variáveis do Supabase por ambiente (Environments `dev` e `production` no GitHub).
- [ ] Chave SSH só do deploy em Secret; `known_hosts` fixado.
- [ ] Site dev com `noindex`.

### H-06 · Escrever a especificação do detector
`sfh-detector` · M · depende de H-01 · ADR-008, ADR-012
- [ ] `spec/gesture-rules.json` com o algoritmo e as opções prontas (`standard`, `repetitions`); `spec/gesture-rules.schema.json` com as faixas seguras.
- [ ] Casos de teste em `spec/conformance/` (sequências de landmarks com o resultado esperado: sinal, não sinal).

### H-07 · Implementar o detector em TypeScript
`sfh-detector` · G · depende de H-06 · ADR-012, ADR-013
- [ ] `@havn/sfh-detector`: recebe um `<video>` ou `MediaStream`, usa o MediaPipe HandLandmarker e emite `signal` quando o gesto é confirmado.
- [ ] `gesture-engine` puro (sem câmera), passando nos casos de `spec/conformance/`, com as duas opções prontas.
- [ ] Acompanha mais de uma mão por quadro, com contagem separada por mão, e informa a caixa da mão do sinal.
- [ ] Não envia nada por conta própria.

### H-08 · Nó web: câmera e detecção (sem envio)
`web/node` · M · depende de H-05, H-07
- [ ] Escolha da câmera e tela de monitoramento discreta (sem som nem sinal visual no ponto).
- [ ] Detector ligado à câmera, com um modo de teste que mostra as poses, a contagem e quando o sinal é confirmado.
- [ ] Medir e registrar na especificação os valores de calibração (limiares, confiança, tempo entre poses) e o prazo de 2 s entre sinais.
- [ ] Publicado em dev e testado por HTTPS no celular e no notebook.

---

## M1 · Alerta ponta a ponta

### H-09 · Configurar o Supabase local, dev e prod
`supabase` · `infra` · M · depende de H-02 · ADR-015, ADR-019
- [ ] `apps/supabase` com a CLI; scripts `db:start`, `db:push`, `db:types` usando `--workdir apps`.
- [ ] Projetos Supabase dev e prod; chaves só em `.env` local e nos Environments do GitHub.
- [ ] Migrações aplicadas em dev pela Action; em prod só na promoção.
- [ ] Confirmação de e-mail ligada e limites de taxa do Auth conferidos.
- [ ] Keep-alive semanal nos dois projetos (direcionamento da ADR-011), para não pausarem.

### H-10 · Criar o pacote de contratos
`contracts` · M · depende de H-03 · ADR-003, ADR-004, ADR-010, ADR-016
- [ ] `alert-contract.schema.json`: `id` (UUID gerado no ponto), `trigger_type`, `detected_at`, `rules_version`, snapshot 1 (`path`, `evidence_hash`, `captured_at`), GPS opcional.
- [ ] Contrato do `add_alert_snapshot` (alerta, `seq`, `path`, `evidence_hash`, `captured_at`).
- [ ] `database.types.ts` gerado por `pnpm db:types`.
- [ ] Testes com exemplos certos e errados.

### H-11 · Decidir a fila offline do nó web (ADR-009)
`decisão` · bloqueia H-20
- Forma da fila (IndexedDB) e se o Service Worker entra só para guardar o modelo.

### H-12 · Migração: estrutura das empresas
`supabase` · G · depende de H-09 · ADR-014, ADR-018
- [ ] `organizations` (com `status` e `is_demo`), `organization_settings` (com `confirmation_preset`), `units` (`ltree`), `locations`, `points`, `profiles`, `memberships` (`role` só `admin` ou `operator`).
- [ ] `org_id` em toda tabela de dados; `archived_at` em `units` e `locations`.
- [ ] `CHECK` de faixa nas colunas de `organization_settings`.

### H-13 · Migração: alertas, imagens e eventos
`supabase` · M · depende de H-12 · ADR-016
- [ ] `alerts` (com GPS e datas), `alert_snapshots` (com `hand_box`), `alert_events` (com o tipo `gesture_repeated`).
- [ ] Bucket privado `snapshots`: só JPEG, tamanho máximo por arquivo, caminho `{org_id}/{point_id}/{alert_id}/{seq}.jpg`, sem sobrescrita.

### H-14 · RLS e testes de acesso
`supabase` · `segurança` · G · depende de H-12, H-13 · ADR-005, ADR-014, ADR-018
- [ ] Isolamento por `org_id` em todas as tabelas.
- [ ] `operator` vê só o que está abaixo dos seus agrupamentos; `admin` faz tudo do operador + gestão.
- [ ] Conta do ponto (`node`) só grava alertas e imagens do próprio ponto; não lê alertas nem outros pontos; não tem UPDATE em `points`.
- [ ] Empresa que não está `approved` não cria pontos nem operadores.
- [ ] Testes pgTAP em `apps/supabase/tests` para cada regra, incluindo tentativas que precisam falhar.

### H-15 · Funções `submit_alert` e `add_alert_snapshot`
`supabase` · `segurança` · M · depende de H-13, H-14 · ADR-003, ADR-004
- [ ] Confere o ponto pela sessão (`auth.uid()`) e se o arquivo existe; cria alerta `new` + `gesture_detected` + snapshot `seq 1` numa transação.
- [ ] Mesmo id reenviado é ignorado e responde ok.
- [ ] Ponto com alerta aberto: registra `gesture_repeated` nele e devolve o id desse alerta; as imagens continuam a numeração (`seq`).
- [ ] Teto de imagens por alerta; o limite por minuto conta só alertas novos.
- [ ] Recusa ponto `disabled`, `detected_at` no futuro (com tolerância pequena) e excesso de alertas por minuto.
- [ ] `security definer` com `search_path` fixo; testes.

### H-16 · Função `point_heartbeat` e canais privados de Presence
`supabase` · `segurança` · P · depende de H-14 · ADR-007
- [ ] `point_heartbeat()` atualiza só `last_seen_at` do próprio ponto.
- [ ] Canais de Presence privados (Realtime Authorization).

### H-17 · Nó web: login do ponto
`web/node` · P · depende de H-08, H-14 · ADR-005
- [ ] Login com a conta do ponto; carrega as regras e as preferências e guarda a última versão.

### H-18 · Nó web: buffer, alerta e rajada
`web/node` · M · depende de H-10, H-15, H-17 · ADR-004, ADR-016
- [ ] Buffer circular na RAM com os 2 últimos quadros (~2 s), em JPEG, com SHA-256 na captura; nada vai para o disco.
- [ ] Gera o UUID do sinal, sobe o snapshot 1 e chama `submit_alert`; usa o id de alerta devolvido para enviar os 2 de antes e os 2 de depois (−4 s, −2 s, sinal, +2 s, +4 s).
- [ ] Envia a caixa da mão do sinal (`hand_box`).
- [ ] GPS pela Geolocation API quando o local é `vehicle`, com permissão.

### H-19 · Nó web: presença e status online
`web/node` · P · depende de H-16, H-17 · ADR-007
- [ ] Presence no canal privado + `point_heartbeat()` ao conectar e a cada 5 min.

### H-20 · Nó web: fila e reenvio
`web/node` · M · depende de H-11, H-18 · ADR-009, ADR-016
- [ ] Sem rede: guarda o alerta e reenvia com o mesmo id.
- [ ] Espera crescente (2, 4, 8… s, teto de 60 s, variação aleatória), só com rede, por até `retry_window_hours`.
- [ ] Fila com tamanho máximo; ao desistir, guarda o registro no aparelho.

### H-21 · Central: login e lista de alertas em tempo real
`web/central` · M · depende de H-14 · ADR-006
- [ ] Login do operador.
- [ ] Lista com `postgres_changes` (novos alertas, novas imagens, mudanças de status).
- [ ] Ao reconectar o WSS, busca por REST os alertas `new` e `acknowledged`.

### H-22 · Central: receber alerta com som e aviso
`web/central` · M · depende de H-21 · ADR-016
- [ ] Pede ao entrar para ativar som e Notification API, explicando por quê.
- [ ] Som, aviso do sistema e título da aba piscando, também a cada `gesture_repeated` ("sinal repetido às …").
- [ ] Alerta com mais de `late_alert_minutes` de atraso aparece "atrasado (detectado às …)" e sem som de emergência.

### H-23 · Central: detalhe do alerta e imagens
`web/central` · M · depende de H-21 · ADR-016
- [ ] Imagens por URL assinada de 60 s, ordenadas por `captured_at`, com o tempo relativo ao sinal.
- [ ] Marca nas imagens a posição da mão de cada sinal (`hand_box`).
- [ ] Registra `snapshots_viewed`; mostra o GPS quando houver.

### H-24 · Central: ações do operador
`web/central` · M · depende de H-23 · ADR-016
- [ ] Assumir, descartar, encerrar e anotar.
- [ ] Acionar a polícia: 190, 193 e 192 com os dados do local, `tel:` no celular, registra `police_called`.
- [ ] Cada ação grava em `alert_events` quem e quando.

### H-25 · Pedido de imagem nova
`supabase` · `web/central` · `web/node` · M · depende de H-18, H-24 · ADR-016
- [ ] `request_snapshot(alert_id)`: só com alerta `new` ou `acknowledged` e até `extra_snapshots_max`; grava `snapshot_requested`.
- [ ] O ponto recebe por `postgres_changes` (só eventos dos próprios alertas) e responde com upload + `add_alert_snapshot`.

### H-26 · Central: verificar integridade
`web/central` · P · depende de H-23 · ADR-010
- [ ] Baixa a imagem, recalcula o SHA-256, compara e registra `integrity_checked`.

### H-27 · Central: status dos pontos e filtros
`web/central` · M · depende de H-19, H-21 · ADR-007, ADR-014
- [ ] Online agora (Presence) e "visto por último".
- [ ] Filtro por agrupamento e por região (cidade, UF).

---

## M2 · Gestão e contas

### H-28 · Definir os limites da conta demo e o serviço de e-mail (ADR-018)
`decisão` · bloqueia H-32
- Máximo de pontos e de alertas por dia por empresa demo, e por quantos dias ela vale.
- Valores padrão de `extra_snapshots_max` e do limite de alertas por minuto.
- Serviço de SMTP para o Supabase Auth (o e-mail padrão do Supabase é só para testes).

### H-29 · Cadastro de empresa com aprovação
`supabase` · `web/admin` · M · depende de H-14 · ADR-015, ADR-018
- [ ] Cadastro com CAPTCHA (Cloudflare Turnstile no Supabase Auth).
- [ ] `create_organization()` cria a empresa `pending` e o vínculo `admin`.
- [ ] Tela "aguardando aprovação".

### H-30 · Script de aprovação de empresas (super admin)
`supabase` · `segurança` · P · depende de H-29 · ADR-018
- [ ] Script local que lista empresas pendentes e aprova ou recusa; a `service_role` vem do ambiente, nunca do repositório.

### H-31 · Edge Function `create_member` e telas do admin
`supabase` · `web/admin` · `segurança` · G · depende de H-14 · ADR-015
- [ ] Confere no JWT se quem chamou é `admin` da empresa; cria a conta do operador ou do ponto com a `service_role` no servidor.
- [ ] Telas: cadastrar operadores, cadastrar pontos, desativar ponto.

### H-32 · Conta demo
`supabase` · `web/admin` · M · depende de H-28, H-29, H-31 · ADR-018
- [ ] Cadastro demo cria uma empresa demo própria (`is_demo`, já aprovada).
- [ ] Limites conferidos no banco (`submit_alert`, `create_member`).
- [ ] Expira sozinha; a limpeza confere `is_demo = true` e apaga também os arquivos.

### H-33 · Admin: agrupamentos e locais
`web/admin` · M · depende de H-12 · ADR-014
- [ ] Criar, editar e arquivar agrupamentos (árvore) e locais.

### H-34 · Admin: preferências da empresa
`web/admin` · P · depende de H-12 · ADR-014
- [ ] Editar `organization_settings`, inclusive a opção de confirmação do sinal; só `admin` altera.

---

## M3 · Ponto no Raspberry Pi

### H-35 · Definir o escopo do Pi
`decisão` · `pi` · bloqueia H-36, H-37
- Definido ao terminar o web: o que o nó do Pi precisa fazer até 28/12 (por exemplo, GPS USB, fila cifrada) e o hardware disponível.

### H-36 · Detector em Python
`sfh-detector` · `pi` · G · depende de H-06, H-35
- [ ] `havn-sfh-detector` passando nos mesmos casos de `spec/conformance/`.

### H-37 · Nó Python no Pi
`pi` · G · depende de H-10, H-15, H-35, H-36
- [ ] Câmera, buffer, envio, fila, Presence e pedido de imagem nova, no escopo de H-35.
- [ ] Serviço `systemd`; relógio sincronizado por NTP.
- [ ] Testado contra o Supabase dev.

---

## M4 · Entrega

### H-38 · Decidir a retenção dos dados (ADR-011)
`decisão` · bloqueia H-39
- Valor padrão de `retention_days`.

### H-39 · Rotina de retenção
`supabase` · P · depende de H-38 · ADR-011
- [ ] `pg_cron` apaga alertas encerrados, imagens e uploads órfãos após o prazo, inclusive os arquivos no Storage.

### H-40 · Site: apresentação e página do pitch
`web/site` · M · depende de H-03
- [ ] Página de apresentação e seção do pitch com o vídeo (até 5 min, público ou não listado).
- [ ] Acessibilidade básica (contraste, navegação por teclado, textos alternativos).

### H-41 · Promover para prod e conferir
`infra` · M · depende de H-05, H-09 e do restante do MVP · ADR-019
- [ ] Migrações e site promovidos para prod.
- [ ] Teste completo em prod: cadastro, conta demo, ponto web, alerta na central.
- [ ] Keep-alive ativo até 09/01/2027.

### H-42 · README e documentação final
`docs` · M
- [ ] README com o problema, a solução, como rodar, arquitetura (links para ADRs e diagramas) e como testar com a conta demo.
- [ ] Atualizar a seção 4 de `.agents/havn_arquitetura.md` e o DER de `.agents/havn_diagramas.md`, que estão desatualizados.
