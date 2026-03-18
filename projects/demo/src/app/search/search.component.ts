import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { SzEngineService, SzProductService } from 'sz-sdk';
import { finalize } from 'rxjs';

interface SearchResult {
  entityId: number;
  entityName: string;
  matchKey: string;
  matchLevel: string;
  records: { dataSource: string; recordId: string }[];
  address: string;
  dob: string;
  phone: string;
  email: string;
  dataSources: string[];
  recordCount: number;
}

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <!-- Search Form -->
    <section class="search-form-card">
      <h2>Search for Entities</h2>
      <form [formGroup]="form" (ngSubmit)="onSearch()">
        <div class="form-grid">
          <div class="form-field">
            <label for="name">Name</label>
            <input id="name" formControlName="NAME_FULL" placeholder="e.g. Robert Smith">
          </div>
          <div class="form-field">
            <label for="dob">Date of Birth</label>
            <input id="dob" formControlName="DATE_OF_BIRTH" placeholder="e.g. 1985-02-15">
          </div>
          <div class="form-field">
            <label for="address">Address</label>
            <input id="address" formControlName="ADDR_FULL" placeholder="e.g. 123 Main St, Las Vegas, NV">
          </div>
          <div class="form-field">
            <label for="phone">Phone</label>
            <input id="phone" formControlName="PHONE_NUMBER" placeholder="e.g. 702-555-1212">
          </div>
          <div class="form-field">
            <label for="email">Email</label>
            <input id="email" formControlName="EMAIL_ADDRESS" placeholder="e.g. jane@example.com">
          </div>
          <div class="form-field">
            <label for="ssn">SSN</label>
            <input id="ssn" formControlName="SSN_NUMBER" placeholder="e.g. 111-22-3333">
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn-primary" [disabled]="searching">
            {{ searching ? 'Searching...' : 'Search' }}
          </button>
          <button type="button" class="btn-secondary" (click)="onClear()">Clear</button>
        </div>
      </form>
    </section>

    <!-- Connection Info -->
    <div class="connection-info" *ngIf="version">
      Connected to Senzing {{ version }}
    </div>

    <!-- Search Results -->
    <section class="results-section" *ngIf="hasSearched">
      <h3 *ngIf="!results.length && !searching">No results found</h3>

      <div *ngIf="matches.length" class="result-group">
        <h3 class="group-title matches">Matches ({{ matches.length }})</h3>
        <ng-container *ngFor="let r of matches">
          <ng-container *ngTemplateOutlet="resultCard; context: { $implicit: r, level: 'match' }" />
        </ng-container>
      </div>

      <div *ngIf="possibleMatches.length" class="result-group">
        <h3 class="group-title possible">Possible Matches ({{ possibleMatches.length }})</h3>
        <ng-container *ngFor="let r of possibleMatches">
          <ng-container *ngTemplateOutlet="resultCard; context: { $implicit: r, level: 'possible' }" />
        </ng-container>
      </div>

      <div *ngIf="relationships.length" class="result-group">
        <h3 class="group-title related">Possibly Related ({{ relationships.length }})</h3>
        <ng-container *ngFor="let r of relationships">
          <ng-container *ngTemplateOutlet="resultCard; context: { $implicit: r, level: 'related' }" />
        </ng-container>
      </div>

      <div *ngIf="nameOnly.length" class="result-group">
        <h3 class="group-title name-only">Name Only Matches ({{ nameOnly.length }})</h3>
        <ng-container *ngFor="let r of nameOnly">
          <ng-container *ngTemplateOutlet="resultCard; context: { $implicit: r, level: 'name-only' }" />
        </ng-container>
      </div>
    </section>

    <!-- Result card template -->
    <ng-template #resultCard let-r let-level="level">
      <div class="result-card" (click)="onResultClick(r)">
        <div class="result-header">
          <span class="entity-name">{{ r.entityName }}</span>
          <span class="entity-id">Entity {{ r.entityId }}</span>
        </div>
        <div class="result-details">
          <span class="detail" *ngIf="r.dob">{{ r.dob }}</span>
          <span class="detail" *ngIf="r.address">{{ r.address }}</span>
          <span class="detail" *ngIf="r.phone">{{ r.phone }}</span>
          <span class="detail" *ngIf="r.email">{{ r.email }}</span>
        </div>
        <div class="result-meta">
          <span class="match-pill" [ngClass]="level">{{ r.matchKey }}</span>
          <span class="data-sources">
            <span class="ds-badge" *ngFor="let ds of r.dataSources">{{ ds }}</span>
          </span>
        </div>
      </div>
    </ng-template>

    <!-- Error -->
    <div class="error-banner" *ngIf="error">{{ error }}</div>
  `,
  styleUrl: './search.component.scss',
})
export class SearchComponent {
  private fb = inject(FormBuilder);
  private engine = inject(SzEngineService);
  private product = inject(SzProductService);
  private router = inject(Router);

  form = this.fb.group({
    NAME_FULL: [''],
    DATE_OF_BIRTH: [''],
    ADDR_FULL: [''],
    PHONE_NUMBER: [''],
    EMAIL_ADDRESS: [''],
    SSN_NUMBER: [''],
  });

  results: SearchResult[] = [];
  searching = false;
  hasSearched = false;
  error = '';
  version = '';

  get matches() { return this.results.filter(r => r.matchLevel === 'RESOLVED'); }
  get possibleMatches() { return this.results.filter(r => r.matchLevel === 'POSSIBLY_SAME'); }
  get relationships() { return this.results.filter(r => r.matchLevel === 'POSSIBLY_RELATED'); }
  get nameOnly() { return this.results.filter(r => r.matchLevel === 'NAME_ONLY'); }

  ngOnInit() {
    this.product.getVersion().subscribe({
      next: (v: any) => this.version = v.VERSION,
    });
  }

  onSearch() {
    const raw = this.form.value;
    // Build attributes JSON, omitting empty fields
    const attrs: Record<string, string> = {};
    for (const [key, val] of Object.entries(raw)) {
      if (val && typeof val === 'string' && val.trim()) {
        attrs[key] = val.trim();
      }
    }
    if (!Object.keys(attrs).length) return;

    this.searching = true;
    this.error = '';
    this.engine.searchByAttributes({ attributes: JSON.stringify(attrs) })
      .pipe(finalize(() => this.searching = false))
      .subscribe({
        next: (data: any) => {
          this.hasSearched = true;
          this.results = (data.RESOLVED_ENTITIES ?? []).map((re: any) => {
            const ent = re.ENTITY?.RESOLVED_ENTITY ?? {};
            const features = ent.FEATURES ?? {};
            const feat = (type: string) =>
              features[type]?.[0]?.FEAT_DESC ?? '';
            const records = ent.RECORDS ?? [];
            const dsSet = new Set(records.map((r: any) => r.DATA_SOURCE));
            return {
              entityId: ent.ENTITY_ID,
              entityName: ent.ENTITY_NAME ?? '(unnamed)',
              matchKey: re.MATCH_INFO?.MATCH_KEY ?? '',
              matchLevel: re.MATCH_INFO?.MATCH_LEVEL_CODE ?? '',
              records: records.map((r: any) => ({
                dataSource: r.DATA_SOURCE,
                recordId: r.RECORD_ID,
              })),
              address: feat('ADDRESS'),
              dob: feat('DOB'),
              phone: feat('PHONE'),
              email: feat('EMAIL'),
              dataSources: [...dsSet],
              recordCount: records.length,
            };
          });
        },
        error: (err: any) => {
          this.hasSearched = true;
          this.error = err.message ?? 'Search failed';
        },
      });
  }

  onClear() {
    this.form.reset();
    this.results = [];
    this.hasSearched = false;
    this.error = '';
  }

  onResultClick(result: SearchResult) {
    this.router.navigate(['/entity', result.entityId]);
  }
}
