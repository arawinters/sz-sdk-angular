import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="app-header">
      <a routerLink="/" class="app-title">Senzing Explorer</a>
    </header>
    <main class="app-content">
      <router-outlet />
    </main>
  `,
  styles: [`
    :host { display: flex; flex-direction: column; min-height: 100vh; }
    .app-header {
      background: #2b3e50;
      color: #fff;
      padding: 12px 24px;
      font-size: 18px;
      font-weight: 600;
    }
    .app-title { color: #fff; text-decoration: none; }
    .app-content { flex: 1; padding: 24px; max-width: 1200px; width: 100%; margin: 0 auto; box-sizing: border-box; }
  `],
})
export class AppComponent {}
