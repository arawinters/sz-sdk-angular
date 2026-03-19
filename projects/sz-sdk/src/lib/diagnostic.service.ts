import { Injectable, inject } from '@angular/core';
import { Observable, from } from 'rxjs';
import { SZ_TRPC_CLIENT } from './provider';
import type { SzRouterOutput } from './types';

type Out = SzRouterOutput['diagnostic'];

@Injectable({ providedIn: 'root' })
export class SzDiagnosticService {
  private readonly client = inject(SZ_TRPC_CLIENT);

  checkRepositoryPerformance(secondsToRun: number): Observable<Out['checkRepositoryPerformance']> {
    return from(this.client.diagnostic.checkRepositoryPerformance(secondsToRun));
  }

  getFeature(featureId: number): Observable<Out['getFeature']> {
    return from(this.client.diagnostic.getFeature(featureId));
  }

  getRepositoryInfo(): Observable<Out['getRepositoryInfo']> {
    return from(this.client.diagnostic.getRepositoryInfo());
  }

  purgeRepository(): Observable<Out['purgeRepository']> {
    return from(this.client.diagnostic.purgeRepository());
  }
}
