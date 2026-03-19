/**
 * Inferred input/output types from the SzRouter.
 *
 * tRPC infers all types from the Zod schemas (inputs) and handler
 * return types (outputs) defined in @senzing/trpc. No manual type
 * definitions needed — everything flows from the router.
 *
 * Usage:
 *   type Entity = SzRouterOutput['engine']['getEntityById'];
 *   type AddRecordInput = SzRouterInput['engine']['addRecord'];
 */
import type { inferRouterInputs, inferRouterOutputs } from '@trpc/server';
import type { SzRouter, SzTrpcClient } from '@senzing/trpc';

/** All procedure input types, keyed by `router.procedure` path. */
export type SzRouterInput = inferRouterInputs<SzRouter>;

/** All procedure output types, keyed by `router.procedure` path. */
export type SzRouterOutput = inferRouterOutputs<SzRouter>;

/** Re-export the wrapped tRPC client type with native-style positional args. */
export type { SzTrpcClient };

/** Configuration for providing the Senzing tRPC connection. */
export interface SzSdkConfig {
  /** Full URL to the tRPC endpoint, e.g. "http://localhost:3000/trpc" */
  url: string;
  /** Optional HTTP headers sent with every request. */
  headers?: Record<string, string> | (() => Record<string, string> | Promise<Record<string, string>>);
}
