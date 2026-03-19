import { Injectable, inject } from '@angular/core';
import { Observable, from } from 'rxjs';
import { SZ_TRPC_CLIENT } from './provider';
import type { SzRouterOutput } from './types';

type Out = SzRouterOutput['configManager'];

@Injectable({ providedIn: 'root' })
export class SzConfigManagerService {
  private readonly client = inject(SZ_TRPC_CLIENT);

  createConfig(): Observable<Out['createConfig']> {
    return from(this.client.configManager.createConfig());
  }

  createConfigFromId(configId: number): Observable<Out['createConfigFromId']> {
    return from(this.client.configManager.createConfigFromId(configId));
  }

  createConfigFromDefinition(configDefinition: string): Observable<Out['createConfigFromDefinition']> {
    return from(this.client.configManager.createConfigFromDefinition(configDefinition));
  }

  getConfigRegistry(): Observable<Out['getConfigRegistry']> {
    return from(this.client.configManager.getConfigRegistry());
  }

  getDefaultConfigId(): Observable<Out['getDefaultConfigId']> {
    return from(this.client.configManager.getDefaultConfigId());
  }

  registerConfig(configDefinition: string, configComment?: string | null): Observable<Out['registerConfig']> {
    return from(this.client.configManager.registerConfig(configDefinition, configComment));
  }

  replaceDefaultConfigId(currentDefaultConfigId: number, newDefaultConfigId: number): Observable<Out['replaceDefaultConfigId']> {
    return from(this.client.configManager.replaceDefaultConfigId(currentDefaultConfigId, newDefaultConfigId));
  }

  setDefaultConfig(configDefinition: string, configComment?: string | null): Observable<Out['setDefaultConfig']> {
    return from(this.client.configManager.setDefaultConfig(configDefinition, configComment));
  }

  setDefaultConfigId(configId: number): Observable<Out['setDefaultConfigId']> {
    return from(this.client.configManager.setDefaultConfigId(configId));
  }
}
