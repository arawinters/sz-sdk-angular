import { Injectable, inject } from '@angular/core';
import { Observable, from } from 'rxjs';
import { SZ_TRPC_CLIENT } from './provider';
import type { SzRouterInput, SzRouterOutput } from './types';

type In = SzRouterInput['diagnostic'];
type Out = SzRouterOutput['diagnostic'];

@Injectable({ providedIn: 'root' })
export class SzDiagnosticService {
  private readonly client = inject(SZ_TRPC_CLIENT);

  checkRepositoryPerformance(input: In['checkRepositoryPerformance']): Observable<Out['checkRepositoryPerformance']> {
    return from(this.client.diagnostic.checkRepositoryPerformance.query(input));
  }

  getFeature(input: In['getFeature']): Observable<Out['getFeature']> {
    return from(this.client.diagnostic.getFeature.query(input));
  }

  getRepositoryInfo(): Observable<Out['getRepositoryInfo']> {
    return from(this.client.diagnostic.getRepositoryInfo.query());
  }

  purgeRepository(): Observable<Out['purgeRepository']> {
    return from(this.client.diagnostic.purgeRepository.mutate());
  }
}
