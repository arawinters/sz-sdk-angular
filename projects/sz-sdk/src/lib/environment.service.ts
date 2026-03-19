import { Injectable, inject } from '@angular/core';
import { Observable, from } from 'rxjs';
import { SZ_TRPC_CLIENT } from './provider';
import type { SzRouterOutput } from './types';

type Out = SzRouterOutput['environment'];

@Injectable({ providedIn: 'root' })
export class SzEnvironmentService {
  private readonly client = inject(SZ_TRPC_CLIENT);

  getActiveConfigId(): Observable<Out['getActiveConfigId']> {
    return from(this.client.environment.getActiveConfigId());
  }

  reinitialize(configId: number): Observable<Out['reinitialize']> {
    return from(this.client.environment.reinitialize(configId));
  }

  isDestroyed(): Observable<Out['isDestroyed']> {
    return from(this.client.environment.isDestroyed());
  }
}
