# ADR-017: Ferramentas, repositório e deploy

- **Status:** Aceita · em parte substituída pela [ADR-019](019-ambientes-dev-e-prod-hospedados.md) (fluxo do deploy: dev primeiro, prod por promoção)
- **Data:** 2026-12-16
- **Decisão de:** Dani

## Contexto

O monorepo (ADR-012) tem código TypeScript e Python. O regulamento exige o código num repositório público no GitHub, com README, até 09/01/2027. O site fica na HostGator Plano P, que só serve arquivos estáticos. Publicar por FTP manual é lento e sujeito a erro.

## Opções consideradas

- **Pacotes do Node:** npm (já vem com o Node) ou pnpm (padrão de monorepos, entende `workspace:*`).
- **Testes:** Vitest ou Jest (TypeScript); pytest ou unittest (Python).
- **Deploy do site:** FTP manual ou GitHub Action.

## Decisão

- **Repositório:** GitHub, público.
- **Pacotes do Node:** pnpm, com workspaces (`pnpm-workspace.yaml` com `apps/*` e `packages/*`).
- **Testes:** Vitest no TypeScript (nativo do Vite, que o site já usa) e pytest no Python.
- **Deploy do site:** GitHub Action. FTP manual está descartado.

## Consequências

- **Fluxo do deploy:** a cada push na `main`, a Action instala as dependências, roda os testes (Vitest e pytest), gera o build de `apps/web` e envia o `dist/` para a HostGator. Se um teste falhar, não publica.
- **Protocolo do envio:** rsync por SSH (o Plano P libera acesso SSH), na porta indicada no painel da HostGator. FTP está descartado.
- **Chave do deploy:** um par de chaves SSH (ed25519) criado só para a Action, nunca a chave pessoal. A chave privada fica num GitHub Secret, e a pública é autorizada no painel da HostGator. A impressão digital do servidor fica fixada (`known_hosts` num Secret), para a Action não aceitar um servidor falso. Se a chave vazar, basta revogá-la no painel e gerar outra.
- **Segurança do repositório público:**
  - Credenciais da HostGator só em GitHub Secrets; o deploy envia só o `dist/` para a pasta do site.
  - `.env` no `.gitignore` desde o primeiro commit; um `.env.example` sem valores documenta as variáveis.
  - A chave `anon` do Supabase entra no build como variável de ambiente; a `service_role` nunca entra no repositório, no build do site nem na Action de deploy.
  - Ligar no GitHub o *secret scanning* com *push protection*, que barra um commit com chave exposta.
- A mesma pasta `.github/workflows/` recebe a Action de keep-alive do Supabase (ADR-011, ainda em aberto).
- Ainda em aberto: como as migrações do banco chegam ao projeto de produção (CLI manual ou Action).
