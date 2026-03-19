/**
 * Angular DI provider for the Senzing tRPC client.
 *
 * Usage in app config:
 * ```ts
 * import { provideSzSdkTrpc } from '@senzing/sdk-angular';
 *
 * export const appConfig: ApplicationConfig = {
 *   providers: [
 *     provideSzSdkTrpc({ url: 'http://localhost:3000/trpc' }),
 *   ],
 * };
 * ```
 */
import { InjectionToken, makeEnvironmentProviders, type EnvironmentProviders } from '@angular/core';
import { createSzClient } from '@senzing/trpc/client';
import type { SzSdkConfig, SzTrpcClient } from './types';

/** Injection token for the Senzing tRPC client instance. */
export const SZ_TRPC_CLIENT = new InjectionToken<SzTrpcClient>('SZ_TRPC_CLIENT');

/** Injection token for the raw SDK configuration. */
export const SZ_SDK_CONFIG = new InjectionToken<SzSdkConfig>('SZ_SDK_CONFIG');

/**
 * Provides the Senzing SDK services to the Angular injector.
 *
 * Creates a single tRPC client instance shared across all services.
 * Call this once in your application's root providers.
 */
export function provideSzSdkTrpc(config: SzSdkConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: SZ_SDK_CONFIG, useValue: config },
    {
      provide: SZ_TRPC_CLIENT,
      useFactory: () => createSzClient({ url: config.url, headers: config.headers }),
    },
  ]);
}
