# ADR-015: Contas, cadastro e ambientes

- **Status:** Aceita · em parte substituída pela [ADR-018](018-papeis-aprovacao-de-empresas-e-contas-demo.md) (cadastro de empresa com aprovação e contas demo) e pela [ADR-019](019-ambientes-dev-e-prod-hospedados.md) (ambientes: dev hospedado)
- **Data:** 2026-12-16
- **Decisão de:** Dani

## Contexto

Empresas, operadoras e pontos precisam de contas. Criar a conta de outra pessoa exige a chave `service_role` do Supabase, que ignora o RLS e nunca pode estar no front, no Pi ou no repositório. A chave `anon` (*publishable*) fica no front e só faz o que o RLS permite.

## Opções consideradas

- Quem cadastra: autocadastro de todos, ou a empresa se cadastra e cadastra o resto.
- Onde roda a criação de contas: no front (impossível sem expor a `service_role`) ou numa função no servidor.
- Admin do Havn dentro do app (superadmin) ou fora dele.

## Decisão

- A **empresa se cadastra** (conta + `create_organization()`, que cria a organização e o vínculo `admin`).
- O **admin da empresa cadastra operadoras e pontos** manualmente, pela Edge Function `create_member`. Ela confere no JWT se quem chamou é `admin` daquela organização, cria a conta com a `service_role` no servidor e grava o vínculo em `memberships` ou o registro em `points`.
- Só o **admin da empresa** existe no app. O admin do Havn (rotinas, suporte) usa o painel do Supabase e scripts, fora do app.
- **Ambientes:** dev (Supabase local pela CLI + Docker) e prod (projeto na nuvem, onde mora a organização demo). As migrações do repositório valem igual para os dois.

## Consequências

- Um superadmin dentro do app seria o alvo mais valioso para um invasor; ficar fora do app elimina esse alvo.
- Cadastro aberto exige confirmação de e-mail ligada e o limite de cadastros do Supabase Auth conferido.
- `.env` fica no `.gitignore`; a `service_role` só existe como segredo da Edge Function.
- Homologação só quando houver cliente real.
- Evoluções: convites por e-mail (`invitations`), código de pareamento de ponto (`point_pairing_codes`).
