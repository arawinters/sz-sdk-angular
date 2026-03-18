import { Routes } from '@angular/router';
import { SearchComponent } from './search/search.component';
import { EntityDetailComponent } from './entity-detail/entity-detail.component';

export const routes: Routes = [
  { path: '', component: SearchComponent },
  { path: 'entity/:entityId', component: EntityDetailComponent },
];
