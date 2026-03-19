/*
 * Public API Surface of @senzing/sdk-angular
 */

// Providers
export { provideSzSdkTrpc, SZ_TRPC_CLIENT, SZ_SDK_CONFIG } from './lib/provider';
export { provideSzSdkElectron } from './lib/provider-electron';

// Services
export { SzEngineService } from './lib/engine.service';
export { SzConfigManagerService } from './lib/config-manager.service';
export { SzDiagnosticService } from './lib/diagnostic.service';
export { SzProductService } from './lib/product.service';
export { SzEnvironmentService } from './lib/environment.service';

// Types
export type { SzSdkConfig, SzTrpcClient, SzRouterInput, SzRouterOutput } from './lib/types';
