import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SzEngineService } from 'sz-sdk';
import { switchMap, finalize } from 'rxjs';
import { EntityGraphComponent } from '../entity-graph/entity-graph.component';

// Flags: ENTITY_DEFAULT_FLAGS | INCLUDE_RECORD_JSON_DATA |
//        INCLUDE_RELATED_ENTITY_NAME | INCLUDE_RELATED_MATCHING_INFO |
//        INCLUDE_RELATED_RECORD_SUMMARY
const DETAIL_FLAGS = BigInt(3734464 | 65536 | 524288 | 1048576 | 2097152);

interface EntityRecord {
  dataSource: string;
  recordId: string;
  matchKey: string;
  fields: { key: string; value: string }[];
}

interface RelatedEntity {
  entityId: number;
  entityName: string;
  matchKey: string;
  matchLevel: string;
  recordSummary: { dataSource: string; recordCount: number }[];
}

@Component({
  selector: 'app-entity-detail',
  standalone: true,
  imports: [CommonModule, EntityGraphComponent],
  template: `
    <div class="loading" *ngIf="loading">Loading entity...</div>
    <div class="error-banner" *ngIf="error">{{ error }}</div>

    <div *ngIf="entity" class="entity-detail">
      <!-- Header -->
      <section class="entity-header">
        <div class="header-top">
          <button class="btn-back" (click)="onBack()">&larr; Back to search</button>
        </div>
        <h1 class="entity-name">{{ entityName }}</h1>
        <div class="header-meta">
          <span class="entity-id-badge">Entity ID: {{ entityId }}</span>
          <span class="record-count">{{ records.length }} record{{ records.length === 1 ? '' : 's' }}</span>
        </div>

        <!-- Relationship Counts -->
        <div class="relationship-counts" *ngIf="possibleMatches.length || possiblyRelated.length || disclosed.length">
          <span class="rel-count possible" *ngIf="possibleMatches.length">
            {{ possibleMatches.length }} possible match{{ possibleMatches.length === 1 ? '' : 'es' }}
          </span>
          <span class="rel-count related" *ngIf="possiblyRelated.length">
            {{ possiblyRelated.length }} possibly related
          </span>
          <span class="rel-count disclosed" *ngIf="disclosed.length">
            {{ disclosed.length }} disclosed
          </span>
        </div>

        <!-- Feature Summary -->
        <div class="feature-summary" *ngIf="features.length">
          <div class="feature-row" *ngFor="let f of features">
            <span class="feature-type">{{ f.type }}</span>
            <span class="feature-values">
              <span *ngFor="let v of f.values" class="feature-value">{{ v }}</span>
            </span>
          </div>
        </div>
      </section>

      <!-- Network Graph -->
      <section class="graph-section">
        <h2 class="section-title" (click)="graphExpanded = !graphExpanded">
          <span class="toggle">{{ graphExpanded ? '&#9660;' : '&#9654;' }}</span>
          Network
        </h2>
        <app-entity-graph *ngIf="graphExpanded" [entityId]="entityId" />
      </section>

      <!-- Records -->
      <section class="records-section">
        <h2 class="section-title" (click)="recordsExpanded = !recordsExpanded">
          <span class="toggle">{{ recordsExpanded ? '&#9660;' : '&#9654;' }}</span>
          Records ({{ records.length }})
        </h2>
        <div *ngIf="recordsExpanded" class="records-list">
          <div class="record-card" *ngFor="let rec of records">
            <div class="record-header">
              <span class="record-source">{{ rec.dataSource }}</span>
              <span class="record-id">{{ rec.recordId }}</span>
              <span class="record-match-key" *ngIf="rec.matchKey">{{ rec.matchKey }}</span>
            </div>
            <div class="record-fields" *ngIf="rec.fields.length">
              <div class="field-row" *ngFor="let f of rec.fields">
                <span class="field-key">{{ f.key }}</span>
                <span class="field-value">{{ f.value }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Possible Matches -->
      <section class="related-section" *ngIf="possibleMatches.length">
        <h2 class="section-title possible" (click)="possibleExpanded = !possibleExpanded">
          <span class="toggle">{{ possibleExpanded ? '&#9660;' : '&#9654;' }}</span>
          Possible Matches ({{ possibleMatches.length }})
        </h2>
        <div *ngIf="possibleExpanded" class="related-list">
          <ng-container *ngFor="let rel of possibleMatches">
            <ng-container *ngTemplateOutlet="relatedCard; context: { $implicit: rel }" />
          </ng-container>
        </div>
      </section>

      <!-- Possibly Related -->
      <section class="related-section" *ngIf="possiblyRelated.length">
        <h2 class="section-title related" (click)="relatedExpanded = !relatedExpanded">
          <span class="toggle">{{ relatedExpanded ? '&#9660;' : '&#9654;' }}</span>
          Possibly Related ({{ possiblyRelated.length }})
        </h2>
        <div *ngIf="relatedExpanded" class="related-list">
          <ng-container *ngFor="let rel of possiblyRelated">
            <ng-container *ngTemplateOutlet="relatedCard; context: { $implicit: rel }" />
          </ng-container>
        </div>
      </section>

      <!-- Disclosed Relationships -->
      <section class="related-section" *ngIf="disclosed.length">
        <h2 class="section-title disclosed" (click)="disclosedExpanded = !disclosedExpanded">
          <span class="toggle">{{ disclosedExpanded ? '&#9660;' : '&#9654;' }}</span>
          Disclosed Relationships ({{ disclosed.length }})
        </h2>
        <div *ngIf="disclosedExpanded" class="related-list">
          <ng-container *ngFor="let rel of disclosed">
            <ng-container *ngTemplateOutlet="relatedCard; context: { $implicit: rel }" />
          </ng-container>
        </div>
      </section>

      <!-- Shared related entity card template -->
      <ng-template #relatedCard let-rel>
        <div class="related-card" (click)="onRelatedClick(rel)">
          <div class="related-header">
            <span class="entity-name">{{ rel.entityName }}</span>
            <span class="entity-id">Entity {{ rel.entityId }}</span>
          </div>
          <div class="related-meta">
            <span class="match-pill" [ngClass]="rel.matchLevel | lowercase">
              {{ rel.matchKey }}
            </span>
            <span class="ds-badge" *ngFor="let s of rel.recordSummary">
              {{ s.dataSource }} ({{ s.recordCount }})
            </span>
          </div>
        </div>
      </ng-template>

      <!-- Why Analysis -->
      <section class="why-section" *ngIf="records.length > 1">
        <h2 class="section-title" (click)="whyExpanded = !whyExpanded">
          <span class="toggle">{{ whyExpanded ? '&#9660;' : '&#9654;' }}</span>
          Why Analysis
        </h2>
        <div *ngIf="whyExpanded">
          <div class="why-controls">
            <button class="btn-primary" (click)="loadWhy()" [disabled]="whyLoading">
              {{ whyLoading ? 'Analyzing...' : 'Analyze Why Records Resolved' }}
            </button>
          </div>
          <pre class="why-json" *ngIf="whyData">{{ whyData | json }}</pre>
        </div>
      </section>
    </div>
  `,
  styleUrl: './entity-detail.component.scss',
})
export class EntityDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private engine = inject(SzEngineService);

  entity: any = null;
  entityId = 0;
  entityName = '';
  records: EntityRecord[] = [];
  relatedEntities: RelatedEntity[] = [];
  features: { type: string; values: string[] }[] = [];

  get possibleMatches() { return this.relatedEntities.filter(r => r.matchLevel === 'POSSIBLY_SAME'); }
  get possiblyRelated() { return this.relatedEntities.filter(r => r.matchLevel === 'POSSIBLY_RELATED'); }
  get disclosed() { return this.relatedEntities.filter(r => r.matchLevel === 'DISCLOSED_RELATION'); }

  loading = false;
  error = '';

  graphExpanded = true;
  recordsExpanded = true;
  possibleExpanded = true;
  relatedExpanded = true;
  disclosedExpanded = true;
  whyExpanded = false;
  whyLoading = false;
  whyData: any = null;

  ngOnInit() {
    this.route.paramMap.pipe(
      switchMap(params => {
        this.entityId = Number(params.get('entityId'));
        this.loading = true;
        this.error = '';
        return this.engine.getEntityById({
          entityId: this.entityId,
          flags: DETAIL_FLAGS,
        }).pipe(finalize(() => this.loading = false));
      }),
    ).subscribe({
      next: (data: any) => this.parseEntity(data),
      error: (err: any) => this.error = err.message ?? 'Failed to load entity',
    });
  }

  private parseEntity(data: any) {
    this.entity = data;
    const resolved = data.RESOLVED_ENTITY ?? {};
    this.entityName = resolved.ENTITY_NAME ?? '(unnamed)';

    // Parse records with JSON_DATA
    this.records = (resolved.RECORDS ?? []).map((r: any) => {
      const fields: { key: string; value: string }[] = [];
      const raw = r.JSON_DATA
        ? (typeof r.JSON_DATA === 'string' ? JSON.parse(r.JSON_DATA) : r.JSON_DATA)
        : {};
      for (const [key, val] of Object.entries(raw)) {
        if (key === 'DATA_SOURCE' || key === 'RECORD_ID') continue;
        if (val && typeof val !== 'object') {
          fields.push({ key, value: String(val) });
        }
      }
      return {
        dataSource: r.DATA_SOURCE,
        recordId: r.RECORD_ID,
        matchKey: r.MATCH_KEY ?? '',
        fields,
      };
    });

    // Parse features
    const featureMap = resolved.FEATURES ?? {};
    this.features = Object.entries(featureMap)
      .filter(([type]) => !type.endsWith('_KEY'))
      .map(([type, values]: [string, any]) => ({
        type,
        values: (Array.isArray(values) ? values : []).map(
          (v: any) => v.FEAT_DESC ?? v.LIB_FEAT_ID ?? ''
        ).filter(Boolean),
      }))
      .filter(f => f.values.length > 0);

    // Parse related entities and compute counts
    const related = data.RELATED_ENTITIES ?? [];
    this.relatedEntities = related.map((rel: any) => ({
      entityId: rel.ENTITY_ID,
      entityName: rel.ENTITY_NAME ?? '(unnamed)',
      matchKey: rel.MATCH_KEY ?? '',
      matchLevel: rel.MATCH_LEVEL_CODE ?? rel.MATCH_LEVEL ?? '',
      recordSummary: (rel.RECORD_SUMMARY ?? []).map((s: any) => ({
        dataSource: s.DATA_SOURCE,
        recordCount: s.RECORD_COUNT,
      })),
    }));

  }

  formatMatchLevel(level: string): string {
    switch (level) {
      case 'POSSIBLY_SAME': return 'Possible Match';
      case 'POSSIBLY_RELATED': return 'Possibly Related';
      case 'DISCLOSED_RELATION': return 'Disclosed';
      default: return level;
    }
  }

  loadWhy() {
    if (this.records.length < 2) return;
    this.whyLoading = true;
    const r1 = this.records[0];
    const r2 = this.records[1];
    this.engine.whyRecords({
      dsCode1: r1.dataSource,
      recId1: r1.recordId,
      dsCode2: r2.dataSource,
      recId2: r2.recordId,
    }).pipe(finalize(() => this.whyLoading = false))
      .subscribe({
        next: (data: any) => this.whyData = data,
        error: (err: any) => this.error = err.message ?? 'Why analysis failed',
      });
  }

  onBack() {
    this.router.navigate(['/']);
  }

  onRelatedClick(rel: RelatedEntity) {
    this.router.navigate(['/entity', rel.entityId]);
  }
}
