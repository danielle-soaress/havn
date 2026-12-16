# ADR-005: Autenticação do ponto

- **Status:** Aceita
- **Data:** 2026-12-16
- **Decisão de:** Dani

## Contexto

Um ponto (Raspberry Pi ou nó web) fica logado o dia todo, muitas vezes em lugar público, como um ônibus. Se for roubado, a conta dele não pode dar acesso aos alertas nem às imagens de ninguém.

## Opções consideradas

- **A) O ponto faz login com a conta do dono do local**, a mesma da central.
- **B) Cada ponto tem a própria conta** no Supabase Auth, com papel `node`.
- **C) Ponto anônimo com chave ou token próprio**, sem Auth.

## Decisão

**B.** Cada ponto de vigilância (`points`, ADR-014) tem conta própria com papel `node`. `points.auth_user_id` liga o ponto à conta.

## Consequências

- O RLS deixa a conta do ponto só inserir alertas e subir snapshots do próprio ponto. Ela não lê a fila, as imagens nem os outros pontos.
- Um aparelho roubado é desligado com `points.status = disabled`, sem afetar os outros.
- Custo: uma conta por ponto. As contas são criadas pelo admin da empresa (ADR-015).
