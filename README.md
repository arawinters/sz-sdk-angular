# sz-sdk-angular

Angular library and demo app for Senzing entity resolution.

Provides injectable Angular services that wrap the Senzing SDK, with two interchangeable transport backends:

- **tRPC over HTTP** — for web apps talking to a remote Senzing server
- **Electron IPC** — for native desktop apps with Senzing running locally

The same Angular components work in both modes with a one-line provider swap.

## Packages

### `@senzing/sdk-angular` (library)

Located in `projects/sz-sdk/`. Provides:

| Export | Description |
| --- | --- |
| `SzEngineService` | Entity resolution: search, add/delete records, why/how analysis, pathfinding, network, export |
| `SzConfigManagerService` | Configuration management: create, register, activate configs |
| `SzDiagnosticService` | System diagnostics: repository info, performance benchmarks |
| `SzProductService` | Product info: version, license |
| `SzEnvironmentService` | Lifecycle: active config ID, reinitialize, destroy status |
| `provideSzSdkTrpc()` | Provider for tRPC/HTTP mode |
| `provideSzSdkElectron()` | Provider for Electron IPC mode |

All input/output types are inferred from the tRPC router — zero manual type definitions. Services return `Observable`s for native Angular reactive patterns.

### Demo App

Located in `projects/demo/`. A working example with:

- Search form with results grouped by match level (matches, possible, related, name-only)
- Entity detail with features, record data, and relationship sections by type
- D3 force-directed network graph visualization
- Navigation between related entities

## Prerequisites

- Node.js 18+
- Senzing runtime installed (for the server or Electron main process)
- `@senzing/trpc` built (see [sz-napi](https://github.com/brianmacy/sz-napi))

## Quick Start

### tRPC Mode (Web)

Start the tRPC server (from the [sz-napi](https://github.com/brianmacy/sz-napi) repo):

```bash
cd /path/to/sz-napi/examples/trpc-server
npm install
LD_LIBRARY_PATH=/opt/senzing/er/lib npx tsx index.ts
```

Then serve the Angular app:

```bash
npm install
ng serve demo
# Open http://localhost:4200
```

### Electron Mode (Native)

Build the Angular app and launch Electron:

```bash
npm install
npm run electron
```

This builds the demo, initializes a local SQLite database, loads the [Senzing truthset](https://github.com/Senzing/code-snippets-v4/tree/main/resources/data/truthset) from GitHub, and opens the app in an Electron window. No separate server needed.

## Switching Between tRPC and Electron

The transport is controlled by a single provider in `projects/demo/src/app/app.config.ts`:

```typescript
import { provideSzSdkTrpc, provideSzSdkElectron } from 'sz-sdk';

// tRPC over HTTP (web deployment)
provideSzSdkTrpc({ url: 'http://localhost:3000/trpc' })

// Electron IPC (native desktop)
provideSzSdkElectron()
```

The demo app auto-detects the environment:

```typescript
const isElectron = typeof window !== 'undefined' && !!(window as any).senzing;

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    isElectron
      ? provideSzSdkElectron()
      : provideSzSdkTrpc({ url: 'http://localhost:3000/trpc' }),
  ],
};
```

All services, components, templates, and styles remain identical in both modes. The only difference is how the SDK calls reach Senzing:

```
tRPC mode:     Angular services -> HTTP -> tRPC server -> @senzing/sdk
Electron mode: Angular services -> IPC  -> worker thread -> @senzing/sdk
```

## How It Works

### tRPC Mode

`provideSzSdkTrpc({ url })` creates a tRPC client (with superjson for bigint serialization) and provides it via the `SZ_TRPC_CLIENT` injection token. The client uses native-style positional args — services call `client.engine.getEntityById(entityId)` which the wrapper converts to a tRPC query over HTTP.

### Electron Mode

`provideSzSdkElectron()` creates a proxy that delegates to `window.senzing.engine.getEntityById(entityId)` — exposed by the `@senzing/electron` preload script via `contextBridge`. The IPC call goes to a worker thread in the main process that owns the `SzEnvironment`.

Both modes use the same positional-arg call signatures matching the native `@senzing/sdk`, so the Angular services don't need to know which transport is active.

### Electron Sandbox Gotcha

Electron's sandboxed preload environment restricts `require()` — it cannot resolve npm package names or use the `node:` module prefix. This means a preload script like `require("@senzing/electron/preload")` or even `require("node:path")` will fail with `module not found`.

The workaround is to either:

1. **Disable sandbox** on the BrowserWindow (`sandbox: false` in `webPreferences`). This allows normal Node.js `require()` in the preload. The renderer is still isolated via `contextIsolation: true`.

2. **Bundle the preload** with a tool like esbuild/webpack into a single file with no `require()` calls. This is the standard production approach.

The demo uses option 1 for simplicity. The preload script resolves the `@senzing/electron` preload by absolute path:

```javascript
const path = require("path");
require(path.join(__dirname, "..", "node_modules", "@senzing", "electron", "dist", "preload", "index.js"));
```

## Project Structure

```
sz-sdk-angular/
  projects/
    sz-sdk/                    # @senzing/sdk-angular library
      src/lib/
        provider.ts            # provideSzSdkTrpc() — tRPC/HTTP provider
        provider-electron.ts   # provideSzSdkElectron() — Electron IPC provider
        engine.service.ts      # SzEngineService (29 methods)
        config-manager.service.ts
        diagnostic.service.ts
        product.service.ts
        environment.service.ts
        types.ts               # Inferred types from SzRouter
    demo/                      # Demo application
      src/app/
        search/                # Search form + results
        entity-detail/         # Entity detail + relationships
        entity-graph/          # D3 network graph
  electron/
    main.js                    # Electron main process
    preload.js                 # Loads @senzing/electron preload
```

## License

[Apache-2.0](LICENSE)
