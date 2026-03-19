/**
 * Angular DI provider for Electron IPC-based Senzing access.
 *
 * Drop-in replacement for provideSzSdkTrpc() — uses window.senzing (exposed
 * by the @senzing/electron preload script) instead of tRPC over HTTP.
 *
 * The Angular services call client.{service}.{method}(...positionalArgs),
 * which maps directly to window.senzing.{service}.{method}(...args).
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

/**
 * Creates a proxy that mimics the SzTrpcClient shape:
 *   client.engine.getEntityById(1)
 * → window.senzing.engine.getEntityById(1)
 */
function createElectronClient(): any {
  const senzing = (window as any).senzing;
  if (!senzing) {
    throw new Error(
      'window.senzing not found. Ensure @senzing/electron preload script is loaded.'
    );
  }

  const services = ['engine', 'configManager', 'diagnostic', 'product', 'environment'] as const;
  const client: Record<string, any> = {};

  for (const service of services) {
    const senzingService = service === 'environment' ? senzing.lifecycle : senzing[service];
    if (!senzingService) continue;

    client[service] = new Proxy({}, {
      get(_target, method: string) {
        const fn = senzingService[method];
        if (typeof fn !== 'function') return undefined;
        return (...args: any[]) => fn(...args);
      },
    });
  }

  return client;
}

/**
 * Provides the Senzing SDK services via Electron IPC.
 *
 * Uses the same Angular services as provideSzSdkTrpc() — only the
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
