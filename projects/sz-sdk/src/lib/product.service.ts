import { Injectable, inject } from '@angular/core';
import { Observable, from } from 'rxjs';
import { SZ_TRPC_CLIENT } from './provider';
import type { SzRouterOutput } from './types';

type Out = SzRouterOutput['product'];

@Injectable({ providedIn: 'root' })
export class SzProductService {
  private readonly client = inject(SZ_TRPC_CLIENT);

  getVersion(): Observable<Out['getVersion']> {
    return from(this.client.product.getVersion.query());
  }

  getLicense(): Observable<Out['getLicense']> {
    return from(this.client.product.getLicense.query());
  }
}
