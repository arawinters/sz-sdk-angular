import { Injectable, inject } from '@angular/core';
import { Observable, from } from 'rxjs';
import { SZ_TRPC_CLIENT } from './provider';
import type { SzRouterInput, SzRouterOutput } from './types';

type In = SzRouterInput['configManager'];
type Out = SzRouterOutput['configManager'];

@Injectable({ providedIn: 'root' })
export class SzConfigManagerService {
  private readonly client = inject(SZ_TRPC_CLIENT);

  createConfig(): Observable<Out['createConfig']> {
    return from(this.client.configManager.createConfig.query());
  }

  createConfigFromId(input: In['createConfigFromId']): Observable<Out['createConfigFromId']> {
    return from(this.client.configManager.createConfigFromId.query(input));
  }

  createConfigFromDefinition(input: In['createConfigFromDefinition']): Observable<Out['createConfigFromDefinition']> {
    return from(this.client.configManager.createConfigFromDefinition.query(input));
  }

  getConfigRegistry(): Observable<Out['getConfigRegistry']> {
    return from(this.client.configManager.getConfigRegistry.query());
  }

  getDefaultConfigId(): Observable<Out['getDefaultConfigId']> {
    return from(this.client.configManager.getDefaultConfigId.query());
  }

  registerConfig(input: In['registerConfig']): Observable<Out['registerConfig']> {
    return from(this.client.configManager.registerConfig.mutate(input));
  }

  replaceDefaultConfigId(input: In['replaceDefaultConfigId']): Observable<Out['replaceDefaultConfigId']> {
    return from(this.client.configManager.replaceDefaultConfigId.mutate(input));
  }

  setDefaultConfig(input: In['setDefaultConfig']): Observable<Out['setDefaultConfig']> {
    return from(this.client.configManager.setDefaultConfig.mutate(input));
  }

  setDefaultConfigId(input: In['setDefaultConfigId']): Observable<Out['setDefaultConfigId']> {
    return from(this.client.configManager.setDefaultConfigId.mutate(input));
  }
}
