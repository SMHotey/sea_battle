# AGENTS.md - Sea Battle PWA

## Quick Start

```bash
# Run both client and server (Windows - recommended)
start.bat

# Or manually:
npm run dev:server   # терминал 1 - Server: localhost:3001
npm run dev:client  # терминал 2 - Client: localhost:5173
```

# Build
npm run build       # Build all workspaces
npm run build:client # Client only

# Typecheck
npm run typecheck  # All workspaces
```

## Testing

```bash
# Unit tests
cd client && npm test      # Client tests (Vitest)
cd server && npm test    # Server tests (Vitest)

# E2E tests
npx playwright test     # Requires dev server running
```

## Architecture

- **client/** - React + Vite + Three.js (3D game board), Zustand state, Socket.io-client
- **server/** - Express + Socket.io, in-memory room storage (redisStub)
- **shared/** - TypeScript types only (imported by both)

## Important Notes

1. **No tests** - Test framework not configured
2. **Server CORS** - Allows `CLIENT_ORIGIN` env var or defaults to `http://localhost:5173`
3. **PWA enabled** - Client uses vite-plugin-pwa with Workbox
4. **Server uses tsx** - Run via `tsx watch` (`npm run dev:server`)
5. **Shared types** - Room, Player, Ship, Board, SocketEvents defined in `shared/src/types.ts`
6. **Socket transports** - Client uses both websocket and polling (fallback)

## Key Files

- Client entry: `client/src/main.tsx` → `App.tsx`
- Server entry: `server/src/index.ts`
- Socket handlers: `server/src/socket/index.ts`
- Game logic: `server/src/services/gameLogic.ts`
- Room manager: `server/src/services/roomManager.ts`
- Lobby UI: `client/src/components/Lobby.tsx`

## Styling

- Client uses Tailwind CSS with custom config
- Three.js for 3D rendering (React-Three-Fiber)
- Dark naval theme with wave animations in Lobby

## Known Issues Fixed

- Server type imports from shared resolve at runtime via `.js` extension
- Client socket uses `transports: ['websocket', 'polling']` for connection reliability
- CreateRoom callback properly validates response before resolving promise