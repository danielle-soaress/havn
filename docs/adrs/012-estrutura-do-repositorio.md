# ADR-012: Estrutura do repositório

- **Status:** Aceita
- **Data:** 2026-12-16
- **Decisão de:** Dani

## Contexto

O Havn tem um site (React + TypeScript), um backend no Supabase e um nó Python no Raspberry Pi. O detector do sinal precisa existir em TypeScript e em Python, com o mesmo comportamento, e pode virar biblioteca depois (ADR-013). A competição pede um único repositório.

## Opções consideradas

- **A) Monorepo** com tudo junto.
- **B) Dois repositórios** (web e Pi). Descartado: o contrato do alerta e as regras do gesto ficariam duplicados.
- **Detector multiplataforma:** núcleo único compilado para WebAssembly (descartado: complexo demais para o prazo) ou especificação + duas implementações + testes em comum.

## Decisão

**A, monorepo com `apps/` e `packages/`**, a convenção de monorepos (Turborepo, Nx, pnpm). Regra: **app depende de pacote, nunca de outro app.**

```
havn/
├── README.md
├── apps/
│   ├── web/                ← React + TypeScript, Vite multi-page (index, central, node)
│   ├── supabase/           ← migrations/ (tabelas, RLS, funções), functions/ (create_member), tests/, seed.sql
│   └── pi/                 ← nó Python: havn_node/ (câmera, fila, envio, conexão, GPS), tests/, havn-node.service
├── packages/
│   ├── sfh-detector/
│   │   ├── spec/           ← gesture-rules.json, gesture-rules.schema.json, conformance/
│   │   ├── ts/             ← @havn/sfh-detector (detector + gesture-engine)
│   │   └── python/         ← havn-sfh-detector (mesma lógica)
│   └── contracts/          ← alert-contract.schema.json + database.types.ts (gerado)
├── docs/
│   ├── adrs/
│   └── diagrams/
└── .github/workflows/      ← keep-alive semanal (precisa ficar na raiz)
```

- **`sfh-detector`** (Signal for Help): só detecta e avisa, não envia nada. Fica fora do `web/` para poder virar biblioteca. É multiplataforma por especificação (`spec/`) + duas implementações (`ts/`, `python/`) que passam nos mesmos casos de `spec/conformance/`.
- **`apps/supabase/`:** a pasta guarda o backend (funções SQL, RLS, Edge Functions, testes), por isso fica ao lado do `web`, e não em `infra/`. Ela precisa se chamar `supabase`; os comandos usam `--workdir apps`, em scripts do `package.json` (`db:start`, `db:push`, `db:types`).
- **`packages/contracts/`:** contrato do alerta e tipos gerados do banco. `web`, `pi` e `supabase` combinam o formato sem um app depender do outro.
- **`apps/pi/`:** aplicação à parte que usa o `sfh-detector/python`, como o `web` usa o `ts/`.

## Consequências

- Ferramentas: workspace do pnpm (`"@havn/sfh-detector": "workspace:*"`, fechado na ADR-017) e `pip install -e` no Pi, para usar os pacotes locais sem publicar.
- Ordem de escrita: primeiro `sfh-detector/ts` + `spec/conformance`, depois o porte para `python/`, que precisa passar nos mesmos casos.
- Duas implementações exigem disciplina: toda mudança de regra entra primeiro em `spec/` e nos casos de teste.
- `infra/` só entra se surgir infraestrutura de verdade (por exemplo, um script que prepara o Pi do zero).
- Diagrama: [pacotes](../diagrams/pacotes/pacotes.html).
