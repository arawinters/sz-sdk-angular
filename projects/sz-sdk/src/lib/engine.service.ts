import { Injectable, inject } from '@angular/core';
import { Observable, from } from 'rxjs';
import { SZ_TRPC_CLIENT } from './provider';
import type { SzRouterOutput } from './types';

type Out = SzRouterOutput['engine'];

@Injectable({ providedIn: 'root' })
export class SzEngineService {
  private readonly client = inject(SZ_TRPC_CLIENT);

  // ── Record Operations ─────────────────────────────────────────

  addRecord(dataSourceCode: string, recordId: string, recordDefinition: string, flags?: bigint): Observable<Out['addRecord']> {
    return from(this.client.engine.addRecord(dataSourceCode, recordId, recordDefinition, flags));
  }

  deleteRecord(dataSourceCode: string, recordId: string, flags?: bigint): Observable<Out['deleteRecord']> {
    return from(this.client.engine.deleteRecord(dataSourceCode, recordId, flags));
  }

  getRecord(dataSourceCode: string, recordId: string, flags?: bigint): Observable<Out['getRecord']> {
    return from(this.client.engine.getRecord(dataSourceCode, recordId, flags));
  }

  getRecordPreview(recordDefinition: string, flags?: bigint): Observable<Out['getRecordPreview']> {
    return from(this.client.engine.getRecordPreview(recordDefinition, flags));
  }

  reevaluateRecord(dataSourceCode: string, recordId: string, flags?: bigint): Observable<Out['reevaluateRecord']> {
    return from(this.client.engine.reevaluateRecord(dataSourceCode, recordId, flags));
  }

  reevaluateEntity(entityId: number, flags?: bigint): Observable<Out['reevaluateEntity']> {
    return from(this.client.engine.reevaluateEntity(entityId, flags));
  }

  // ── Entity Retrieval ──────────────────────────────────────────

  getEntityById(entityId: number, flags?: bigint): Observable<Out['getEntityById']> {
    return from(this.client.engine.getEntityById(entityId, flags));
  }

  getEntityByRecord(dataSourceCode: string, recordId: string, flags?: bigint): Observable<Out['getEntityByRecord']> {
    return from(this.client.engine.getEntityByRecord(dataSourceCode, recordId, flags));
  }

  searchByAttributes(attributes: string, searchProfile?: string | null, flags?: bigint): Observable<Out['searchByAttributes']> {
    return from(this.client.engine.searchByAttributes(attributes, searchProfile, flags));
  }

  // ── Why / How Analysis ────────────────────────────────────────

  whySearch(attributes: string, entityId: number, searchProfile?: string | null, flags?: bigint): Observable<Out['whySearch']> {
    return from(this.client.engine.whySearch(attributes, entityId, searchProfile, flags));
  }

  whyEntities(entityId1: number, entityId2: number, flags?: bigint): Observable<Out['whyEntities']> {
    return from(this.client.engine.whyEntities(entityId1, entityId2, flags));
  }

  whyRecords(dsCode1: string, recId1: string, dsCode2: string, recId2: string, flags?: bigint): Observable<Out['whyRecords']> {
    return from(this.client.engine.whyRecords(dsCode1, recId1, dsCode2, recId2, flags));
  }

  whyRecordInEntity(dataSourceCode: string, recordId: string, flags?: bigint): Observable<Out['whyRecordInEntity']> {
    return from(this.client.engine.whyRecordInEntity(dataSourceCode, recordId, flags));
  }

  howEntity(entityId: number, flags?: bigint): Observable<Out['howEntity']> {
    return from(this.client.engine.howEntity(entityId, flags));
  }

  getVirtualEntity(recordKeys: Array<{ dataSourceCode: string; recordId: string }>, flags?: bigint): Observable<Out['getVirtualEntity']> {
    return from(this.client.engine.getVirtualEntity(recordKeys, flags));
  }

  // ── Interesting Entities ──────────────────────────────────────

  findInterestingEntitiesById(entityId: number, flags?: bigint): Observable<Out['findInterestingEntitiesById']> {
    return from(this.client.engine.findInterestingEntitiesById(entityId, flags));
  }

  findInterestingEntitiesByRecord(dataSourceCode: string, recordId: string, flags?: bigint): Observable<Out['findInterestingEntitiesByRecord']> {
    return from(this.client.engine.findInterestingEntitiesByRecord(dataSourceCode, recordId, flags));
  }

  // ── Pathfinding ───────────────────────────────────────────────

  findPath(startEntityId: number, endEntityId: number, maxDegrees: number, avoidEntityIds?: number[] | null, requiredDataSources?: string[] | null, flags?: bigint): Observable<Out['findPath']> {
    return from(this.client.engine.findPath(startEntityId, endEntityId, maxDegrees, avoidEntityIds, requiredDataSources, flags));
  }

  findNetwork(entityIds: number[], maxDegrees: number, buildOutDegree: number, maxEntities: number, flags?: bigint): Observable<Out['findNetwork']> {
    return from(this.client.engine.findNetwork(entityIds, maxDegrees, buildOutDegree, maxEntities, flags));
  }

  // ── Redo ──────────────────────────────────────────────────────

  getRedoRecord(): Observable<Out['getRedoRecord']> {
    return from(this.client.engine.getRedoRecord());
  }

  countRedoRecords(): Observable<Out['countRedoRecords']> {
    return from(this.client.engine.countRedoRecords());
  }

  processRedoRecord(redoRecord: string, flags?: bigint): Observable<Out['processRedoRecord']> {
    return from(this.client.engine.processRedoRecord(redoRecord, flags));
  }

  // ── Stats ─────────────────────────────────────────────────────

  primeEngine(): Observable<Out['primeEngine']> {
    return from(this.client.engine.primeEngine());
  }

  getStats(): Observable<Out['getStats']> {
    return from(this.client.engine.getStats());
  }

  // ── Export ────────────────────────────────────────────────────

  exportJsonEntityReport(flags?: bigint): Observable<Out['exportJsonEntityReport']> {
    return from(this.client.engine.exportJsonEntityReport(flags));
  }

  exportCsvEntityReport(csvColumnList: string, flags?: bigint): Observable<Out['exportCsvEntityReport']> {
    return from(this.client.engine.exportCsvEntityReport(csvColumnList, flags));
  }
}
