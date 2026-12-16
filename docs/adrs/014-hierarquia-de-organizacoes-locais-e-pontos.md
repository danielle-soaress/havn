# ADR-014: Hierarquia de organizações, locais e pontos

- **Status:** Aceita · em parte substituída pela [ADR-018](018-papeis-aprovacao-de-empresas-e-contas-demo.md) (papel `viewer` removido)
- **Data:** 2026-12-16
- **Decisão de:** Dani

## Contexto

No Havn, organizações (empresas) têm locais, e dentro deles pontos de vigilância. Os locais precisam ser filtráveis por região. O modelo precisa servir para ônibus, metrô, locais físicos e postos remotos, e permitir agrupar locais (por exemplo: Metrô X → filiais Brasília e São Paulo → frotas → ônibus).

## Opções consideradas

- **A) Níveis fixos** (`organizations → branches → fleets → locations → points`): simples, mas rígido. Loja não tem frota, posto remoto não tem filial.
- **B) Árvore de agrupamentos genérica + locais + pontos.**
- **C) B + grupos que se cruzam** (`location_groups`: um local em "Frota Norte" e "Linha 3" ao mesmo tempo). Fica como evolução.

## Decisão

**B.**

| Entidade | Definição | Rótulo personalizável |
|---|---|---|
| **Organização** (`organizations`) | O cliente do Havn; limite do isolamento de dados | Sim (`display_labels.organization`, ex.: "Operadora") |
| **Agrupamento** (`units`) | Divisão interna; só organiza; contém agrupamentos e locais em qualquer profundidade (`parent_id`, árvore `ltree`); base de permissão e filtro | Sim: `units.kind` em texto livre ("Filial", "Frota", "Linha") |
| **Local** (`locations`) | Onde as pessoas estão e de onde vem o alerta; tipo fixo `vehicle`, `fixed_site` ou `remote` | O tipo é fixo; o nome exibido de cada tipo é personalizável |
| **Ponto de vigilância** (`points`) | Uma câmera + o aparelho que a processa; conta própria com papel `node` (ADR-005); pertence a um local | Não (só o `name` de cada ponto) |
| **Alerta** (`alerts`) | Um disparo de um ponto (snapshots, hash, status) | Não |
| **Vínculo** (`memberships`) | Papel de uma pessoa (`admin`, `operator`, `viewer`) numa organização ou agrupamento, valendo para tudo abaixo | Não |

**Campos do ponto:** `id`, `org_id`, `location_id`, `auth_user_id` (único), `name`, `node_type` (`web` ou `pi_python`), `status` (`active` ou `disabled`), `rules_override` (jsonb), `app_version`, `hardware_model` (opcional), `last_seen_at`, `created_at`.

**Preferências por empresa: `organization_settings`:** o que varia de empresa para empresa fica numa tabela só, editável pelo admin.

- Uma linha por organização, `org_id` como PK e FK, uma coluna tipada por preferência, com valor padrão e `CHECK` de faixa (ex.: `retry_window_hours int default 24 check (between 1 and 72)`).
- Colunas iniciais: `display_labels` (jsonb), `timezone`, `retention_days`, `retry_window_hours` (24), `extra_snapshots_max`, `late_alert_minutes` (5), `updated_at`, `updated_by`.
- `organizations` fica só com a identidade: `id`, `name`, `is_demo`, `created_at`.

**Complementos:**

- `organizations.is_demo` marca a organização da banca.
- `archived_at` em `units` e `locations` (soft delete); nome único só entre os ativos (índice parcial).
- `alert_snapshots`: um alerta tem cerca de 5 snapshots, cada um com o próprio hash (ADR-016).
- O alerta de um local `vehicle` leva o GPS do momento (ADR-016).
- Modo pessoal fora do MVP: saem `trusted_contacts`, `pin_hash`, `public_token` e `operation_mode`.

## Consequências

- **`org_id` em toda tabela de dados**, mesmo dedutível pela árvore: a regra base do RLS isola uma organização da outra mesmo se outra regra falhar. Snapshots no Storage em `{org_id}/{point_id}/{alert_id}...`.
- O RLS confere se o local está abaixo de algum agrupamento do usuário (consulta em árvore com `ltree`).
- `organization_settings`: só o `admin` altera; `operator`, `viewer` e `node` só leem. O ponto guarda a última versão e usa offline. `is_demo` e o limite de alertas por minuto ficam fora, com o Havn.
- A limpeza da demo confere `org_id` **e** `is_demo = true`, apaga também os arquivos no Storage e nunca é disparada pela conta da banca.
- **Privacidade:** não guardar IP, MAC, número de série, Wi-Fi, usuário SSH nem histórico de posição do ponto. O tipo `remote` provavelmente é a casa de alguém: não guardar endereço.
- Região: campos de cidade e UF no local para cortes que não seguem a árvore; tabela `regions` só se precisar.
- 1 aparelho = 1 ponto no MVP. Se um Pi tiver duas câmeras no futuro, conta (aparelho) e ponto se separam.
- Evoluções: `unit_kinds` (se o texto livre gerar duplicatas), `audit_log` com triggers logo após o MVP.
- Diagrama: [banco](../diagrams/banco/banco.html).
