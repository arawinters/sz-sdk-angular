import { Injectable, inject } from '@angular/core';
import { Observable, from } from 'rxjs';
import { SZ_TRPC_CLIENT } from './provider';
import type { SzRouterInput, SzRouterOutput } from './types';

type In = SzRouterInput['environment'];
type Out = SzRouterOutput['environment'];

@Injectable({ providedIn: 'root' })
export class SzEnvironmentService {
  private readonly client = inject(SZ_TRPC_CLIENT);

  getActiveConfigId(): Observable<Out['getActiveConfigId']> {
    return from(this.client.environment.getActiveConfigId.query());
  }

  reinitialize(input: In['reinitialize']): Observable<Out['reinitialize']> {
    return from(this.client.environment.reinitialize.mutate(input));
  }

  isDestroyed(): Observable<Out['isDestroyed']> {
    return from(this.client.environment.isDestroyed.query());
  }
}
