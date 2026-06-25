# Caminho Mais Barato

SPA desenvolvida para o TD 02 de Teoria de Grafos. A aplicação encontra a
rota de menor custo entre capitais brasileiras usando Dijkstra com Min-Heap,
considerando combustível e pedágios.

## Executar localmente

```bash
bun install
bun run dev
```

Abra `http://localhost:5173`.

## Verificações

```bash
bun run typecheck
bun run test
bun run build
```

## Tecnologias

- React e TypeScript
- Vite
- Tailwind CSS
- TanStack Router
- Lucide React
- Vitest e Testing Library

O estado da viagem é derivado dos parâmetros da URL. Depois de selecionar
origem e destino, a rota é calculada imediatamente, sem botão de envio.
