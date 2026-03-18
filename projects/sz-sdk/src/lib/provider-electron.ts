/**
 * Angular DI provider for Electron IPC-based Senzing access.
 *
 * Drop-in replacement for provideSzSdk() — uses window.senzing (exposed
 * by the @senzing/electron preload script) instead of tRPC over HTTP.
 *
 * The Angular services are unchanged — this provider creates an object
 * that matches the tRPC client shape (client.{service}.{method}.query/mutate)
 * by delegating to window.senzing.{service}.{method}(objectArgs).
 *
 * @example
 * ```ts
 * import { provideSzSdkElectron } from '@senzing/sdk-angular';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [provideSzSdkElectron()],
 * };
 * ```
 */
import { makeEnvironmentProviders, type EnvironmentProviders } from '@angular/core';
import { SZ_TRPC_CLIENT } from './provider';

type MethodProxy = { query: (input?: any) => Promise<any>; mutate: (input?: any) => Promise<any> };
type ServiceProxy = Record<string, MethodProxy>;

/**
 * Creates a proxy that mimics the tRPC client shape:
 *   client.engine.getEntityById.query({ entityId: 1 })
 * → window.senzing.engine.getEntityById({ entityId: 1 })
 */
function createElectronClient(): any {
  const senzing = (window as any).senzing;
  if (!senzing) {
    throw new Error(
      'window.senzing not found. Ensure @senzing/electron preload script is loaded.'
    );
  }

  const services = ['engine', 'configManager', 'diagnostic', 'product', 'environment'] as const;
  const client: Record<string, ServiceProxy> = {};

  for (const service of services) {
    const senzingService = service === 'environment' ? senzing.lifecycle : senzing[service];
    if (!senzingService) continue;

    client[service] = new Proxy({} as ServiceProxy, {
      get(_target, method: string) {
        const fn = senzingService[method];
        if (typeof fn !== 'function') return undefined;
        // Return { query, mutate } — both do the same thing (call the IPC method)
        const call = (input?: any) => fn(input ?? undefined);
        return { query: call, mutate: call };
      },
    });
  }

  return client;
}

/**
 * Provides the Senzing SDK services via Electron IPC.
 *
 * Uses the same Angular services as provideSzSdk() — only the
 * transport changes from tRPC/HTTP to Electron IPC.
 */
export function provideSzSdkElectron(): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: SZ_TRPC_CLIENT,
      useFactory: () => createElectronClient(),
    },
  ]);
}
