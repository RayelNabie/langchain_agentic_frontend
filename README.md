# AI Scrum Assistant — Frontend

Next.js frontend voor de AI Scrum-assistent. VS Code-achtige split-layout: Planka Kanban-bord als iframe links, AI-chat rechts.

## Stack

- **Framework**: Next.js 15 (App Router)
- **Taal**: TypeScript (strict)
- **Stijlen**: SCSS modules, donker VS Code-thema
- **Tests**: Vitest + React Testing Library, Playwright (E2E)

## Lokale omgeving

| Service  | URL                           |
|----------|-------------------------------|
| Frontend | http://localhost:3001         |
| Backend  | http://localhost:3000         |
| Planka   | http://localhost:3333         |
| Swagger  | http://localhost:3000/api-docs |

Backend en Planka draaien als Docker-containers (zie backend-repo).

## Aan de slag

### 1. Omgeving configureren

```bash
cp .env.local.example .env.local
```

`.env.local` invullen:

```env
PLANKA_BASE_URL=http://localhost:3333
PLANKA_ADMIN_EMAIL=
PLANKA_ADMIN_PASSWORD=
```

### 2. Opstarten

```bash
yarn install
yarn dev     # http://localhost:3001
```

## Projectstructuur

```
src/app/
├── page.tsx                       # Split-layout: iframe + chat
├── page.module.scss
├── layout.tsx
│
├── components/
│   ├── ChatInput.tsx              # Invoerveld
│   ├── ChatMessage.tsx            # Berichtweergave (user / assistant)
│   ├── ToolCallList.tsx           # Uitklapbare tool-aanroepen per bericht
│   └── SourceList.tsx             # Uitklapbare RAG-bronnen per bericht
│
├── hooks/
│   └── useChat.ts                 # SSE-streaming, boardId/listId/settings
│
├── lib/
│   ├── api.ts                     # Types + postChat() + postDocument()
│   └── parseSSE.ts                # Pure fn: "data: {...}" → SSEEvent | null
│
└── api/
    ├── chat/route.ts              # Proxy → localhost:3000/chat
    ├── documents/route.ts         # Proxy → localhost:3000/documents
    └── planka/config/route.ts     # Auto-discover boardId + lijsten
```

## Instellingen-panel

Het settings-panel in de sidebar bevat:

- **Board ID** — automatisch ingevuld via `/api/planka/config`
- **Kolom** — dropdown met beschikbare Planka-lijsten
- **Toggles** voor story-aanmaak:
  - Beschrijving verplicht
  - Acceptatiecriteria verplicht
  - Deadline verplicht
  - Auto-toewijzen (teamlid met minste taken)
- **Document upload** — `.txt` bestand uploaden als per-board RAG-context

State wordt opgeslagen in `localStorage`.

## Development

```bash
yarn dev          # ontwikkelserver
yarn build        # Next.js build + type check
yarn test         # Vitest unit tests
yarn test:e2e     # Playwright E2E tests
```
