import { Injectable, inject } from '@angular/core';
import { Observable, from } from 'rxjs';
import { SZ_TRPC_CLIENT } from './provider';
import type { SzRouterInput, SzRouterOutput } from './types';

type In = SzRouterInput['engine'];
type Out = SzRouterOutput['engine'];

@Injectable({ providedIn: 'root' })
export class SzEngineService {
  private readonly client = inject(SZ_TRPC_CLIENT);

  // ── Record Operations ─────────────────────────────────────────

  addRecord(input: In['addRecord']): Observable<Out['addRecord']> {
    return from(this.client.engine.addRecord.mutate(input));
  }

  deleteRecord(input: In['deleteRecord']): Observable<Out['deleteRecord']> {
    return from(this.client.engine.deleteRecord.mutate(input));
  }

  getRecord(input: In['getRecord']): Observable<Out['getRecord']> {
    return from(this.client.engine.getRecord.query(input));
  }

  getRecordPreview(input: In['getRecordPreview']): Observable<Out['getRecordPreview']> {
    return from(this.client.engine.getRecordPreview.query(input));
  }

  reevaluateRecord(input: In['reevaluateRecord']): Observable<Out['reevaluateRecord']> {
    return from(this.client.engine.reevaluateRecord.mutate(input));
  }

  reevaluateEntity(input: In['reevaluateEntity']): Observable<Out['reevaluateEntity']> {
    return from(this.client.engine.reevaluateEntity.mutate(input));
  }

  // ── Entity Retrieval ──────────────────────────────────────────

  getEntityById(input: In['getEntityById']): Observable<Out['getEntityById']> {
    return from(this.client.engine.getEntityById.query(input));
  }

  getEntityByRecord(input: In['getEntityByRecord']): Observable<Out['getEntityByRecord']> {
    return from(this.client.engine.getEntityByRecord.query(input));
  }

  searchByAttributes(input: In['searchByAttributes']): Observable<Out['searchByAttributes']> {
    return from(this.client.engine.searchByAttributes.query(input));
  }

  // ── Why / How Analysis ────────────────────────────────────────

  whySearch(input: In['whySearch']): Observable<Out['whySearch']> {
    return from(this.client.engine.whySearch.query(input));
  }

  whyEntities(input: In['whyEntities']): Observable<Out['whyEntities']> {
    return from(this.client.engine.whyEntities.query(input));
  }

  whyRecords(input: In['whyRecords']): Observable<Out['whyRecords']> {
    return from(this.client.engine.whyRecords.query(input));
  }

  whyRecordInEntity(input: In['whyRecordInEntity']): Observable<Out['whyRecordInEntity']> {
    return from(this.client.engine.whyRecordInEntity.query(input));
  }

  howEntity(input: In['howEntity']): Observable<Out['howEntity']> {
    return from(this.client.engine.howEntity.query(input));
  }

  getVirtualEntity(input: In['getVirtualEntity']): Observable<Out['getVirtualEntity']> {
    return from(this.client.engine.getVirtualEntity.query(input));
  }

  // ── Interesting Entities ──────────────────────────────────────

  findInterestingEntitiesById(input: In['findInterestingEntitiesById']): Observable<Out['findInterestingEntitiesById']> {
    return from(this.client.engine.findInterestingEntitiesById.query(input));
  }

  findInterestingEntitiesByRecord(input: In['findInterestingEntitiesByRecord']): Observable<Out['findInterestingEntitiesByRecord']> {
    return from(this.client.engine.findInterestingEntitiesByRecord.query(input));
  }

  // ── Pathfinding ───────────────────────────────────────────────

  findPath(input: In['findPath']): Observable<Out['findPath']> {
    return from(this.client.engine.findPath.query(input));
  }

  findNetwork(input: In['findNetwork']): Observable<Out['findNetwork']> {
    return from(this.client.engine.findNetwork.query(input));
  }

  // ── Redo ──────────────────────────────────────────────────────

  getRedoRecord(): Observable<Out['getRedoRecord']> {
    return from(this.client.engine.getRedoRecord.query());
  }

  countRedoRecords(): Observable<Out['countRedoRecords']> {
    return from(this.client.engine.countRedoRecords.query());
  }

  processRedoRecord(input: In['processRedoRecord']): Observable<Out['processRedoRecord']> {
    return from(this.client.engine.processRedoRecord.mutate(input));
  }

  // ── Stats ─────────────────────────────────────────────────────

  primeEngine(): Observable<Out['primeEngine']> {
    return from(this.client.engine.primeEngine.mutate());
  }

  getStats(): Observable<Out['getStats']> {
    return from(this.client.engine.getStats.query());
  }

  // ── Export ────────────────────────────────────────────────────

  exportJsonEntityReport(input: In['exportJsonEntityReport']): Observable<Out['exportJsonEntityReport']> {
    return from(this.client.engine.exportJsonEntityReport.query(input));
  }

  exportCsvEntityReport(input: In['exportCsvEntityReport']): Observable<Out['exportCsvEntityReport']> {
    return from(this.client.engine.exportCsvEntityReport.query(input));
  }
}
