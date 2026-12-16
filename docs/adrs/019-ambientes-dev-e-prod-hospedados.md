# ADR-019: Ambientes dev e prod hospedados

- **Status:** Aceita
- **Data:** 2026-12-16
- **Decisão de:** Dani
- **Substitui em parte:** ADR-015 (ambientes) e ADR-017 (fluxo do deploy)

## Contexto

A ADR-015 previa só desenvolvimento local e produção, e a ADR-017 publicava direto em produção a cada push. A câmera do navegador exige HTTPS fora do `localhost`: para testar o nó web no celular, no notebook de outra pessoa ou no Pi, é preciso um site hospedado. Testar direto em produção arrisca a demo da banca.

## Opções consideradas

- **A) Só dev local** e deploy direto em produção.
- **B) Dev hospedado:** um site dev e um projeto Supabase dev; produção só recebe o que passou por dev.

## Decisão

**B, dev hospedado.**

| Ambiente | Site | Supabase |
|---|---|---|
| **local** | `pnpm dev` na máquina | Supabase local (CLI + Docker) |
| **dev** | HostGator, subpasta `/dev` do domínio temporário; subdomínio `dev.` quando houver domínio próprio | 2º projeto Supabase Free (dev) |
| **prod** | HostGator, raiz do domínio | projeto Supabase Free de produção (onde mora a demo da banca) |

- Push na `main`: a Action roda os testes e publica em **dev**.
- **Promoção para prod:** manual (`workflow_dispatch`) no GitHub Environment `production`, com aprovação obrigatória. Publica o mesmo commit que já está em dev.
- As migrações do banco seguem o mesmo caminho: dev primeiro, prod na promoção.

## Consequências

- O build recebe por variável de ambiente a URL e a chave `anon` do Supabase de cada ambiente, e o caminho base (`/dev/` ou `/`). Trocar a subpasta por subdomínio depois é só mudar essas variáveis.
- Cada ambiente tem os próprios Secrets no GitHub (Environments `dev` e `production`). Nenhum dado de prod vai para dev.
- O site dev não deve ser indexado (`noindex`) e só tem dados de teste.
- Os dois projetos Supabase Free pausam após 7 dias sem uso: o keep-alive (ADR-011) precisa cobrir os dois.
- Custo: dois projetos para manter iguais. As migrações versionadas no repositório evitam diferença entre eles.
