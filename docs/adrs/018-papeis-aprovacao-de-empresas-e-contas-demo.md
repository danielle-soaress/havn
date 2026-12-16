# ADR-018: Papéis, aprovação de empresas e contas demo

- **Status:** Aceita
- **Data:** 2026-12-16
- **Decisão de:** Dani
- **Substitui em parte:** ADR-014 (papel `viewer`) e ADR-015 (cadastro aberto da empresa)

## Contexto

O modelo anterior tinha três papéis (`admin`, `operator`, `viewer`) e cadastro aberto de empresas. O papel `viewer` não tinha função clara. Cadastro aberto num backend no plano Free expõe o projeto a abuso: contas falsas, uploads e alertas em massa até esgotar os limites. Ao mesmo tempo, quem visita o site (inclusive a banca) precisa conseguir testar o sistema.

## Opções consideradas

- **Papéis:** manter os três ou ficar só com `admin` e `operator`.
- **Super admin do Havn:** dentro do app (tela própria com MFA) ou fora (painel do Supabase e scripts).
- **Conta demo:** empresa demo própria por cadastro, empresa demo compartilhada ou login demo pronto, sem cadastro.
- **Auditoria (`audit_log`):** no MVP ou logo depois.

## Decisão

- **Dois papéis no app:** `admin` e `operator`. O `viewer` sai.
  - `operator` faz o trabalho da central: receber, assumir, ver imagens, pedir imagem nova, acionar a polícia, descartar, encerrar, anotar, verificar integridade, ver o status dos pontos e filtrar.
  - `admin` faz tudo o que o `operator` faz e também cadastra operadores e pontos, organiza agrupamentos e locais, edita as preferências da empresa e desativa pontos.
- **Super admin do Havn, fora do app:** uso interno, pelo painel do Supabase ou por scripts. É quem aprova as empresas. Nenhuma tela de super admin no site.
- **Cadastro de empresa com aprovação:** qualquer pessoa pode pedir o cadastro de uma empresa, mas ela fica pendente até o super admin aprovar.
- **Conta demo:** quem visita o site pode criar uma conta demo, com cadastro. Cada cadastro ganha uma **empresa demo própria**, isolada das outras, com limites de uso e apagada sozinha depois de alguns dias.
- **Auditoria:** fica para depois do MVP. No MVP, o histórico de cada alerta (`alert_events`) já mostra quem fez o quê.

## Consequências

- **Banco:**
  - `memberships.role` aceita só `admin` e `operator`. O RLS trata `admin` como `operator` mais as permissões de gestão.
  - `organizations` ganha `status` (`pending`, `approved` ou `rejected`). Enquanto não está `approved`, a empresa não cria pontos nem operadores e não recebe alertas.
  - A empresa demo nasce com `is_demo = true` e já aprovada.
- **Limites da demo:** máximo de pontos por empresa demo, máximo de alertas por dia e prazo de vida, com valores iniciais ainda a definir. Os limites ficam com o Havn, fora de `organization_settings`, como o `is_demo`. São conferidos no banco (`submit_alert` e `create_member`), não no front.
- **Proteção contra abuso** (direcionamento técnico):
  - CAPTCHA no cadastro e no login (Supabase Auth com Cloudflare Turnstile).
  - Confirmação de e-mail ligada e limites de taxa do Supabase Auth.
  - Bucket de snapshots aceitando só JPEG e com tamanho máximo por arquivo.
  - O plano Free não gera cobrança: se um limite estourar, o projeto fica restrito, sem conta a pagar. Por isso os limites da demo importam.
- **E-mail:** o serviço de e-mail padrão do Supabase é só para testes (limite muito baixo). Para visitantes receberem a confirmação, é preciso um SMTP próprio configurado no Supabase Auth.
- **Limpeza da demo:** a rotina confere `is_demo = true` antes de apagar e remove também os arquivos no Storage (ADR-011, ainda em aberto).
- Os casos de uso que dependem deste modelo estão no [diagrama de casos de uso](../diagrams/casos-de-uso/casos-de-uso.html).
