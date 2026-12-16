# ADR-001: Organização do front-end

- **Status:** Aceita
- **Data:** 2026-12-16
- **Decisão de:** Dani

## Contexto

O site do Havn tem três partes: a página de apresentação, a central da operadora e o nó web (detecção pela câmera do navegador). A hospedagem é a HostGator Plano P, que só serve arquivos estáticos. O nó web já carrega cerca de 8 MB de modelo.

## Opções consideradas

- **A) Uma SPA única** com rotas (`/node`, `/central`, `/pitch`) e fallback no `.htaccess`.
- **B) Multi-page com Vite** (`index.html`, `node.html`, `central.html`), cada página com o próprio JS e módulos compartilhados.
- **C) Dois projetos separados**, com dois builds e dois deploys.

## Decisão

**B, multi-page com Vite.**

- O nó não baixa o código da central, e a central não baixa o do nó.
- Não precisa de roteador nem de regra de fallback no servidor.
- Um único build e um único deploy.

## Consequências

- Cada página é uma entrada do Vite; o código comum fica em módulos compartilhados.
- Um link futuro como `/track/:token` pode virar `track.html?t=...`, ainda sem fallback.
