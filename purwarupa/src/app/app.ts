import { Component } from '@angular/core';
import { DashboardComponent } from './presentation/dashboard/dashboard.component';

@Component({
  selector: 'app-root',
  imports: [DashboardComponent],
  template: `
    <main class="shell">
      <app-dashboard />
    </main>
  `,
  styles: `
    .shell {
      max-width: 1080px;
      margin: 0 auto;
      padding: 28px 20px 48px;
      font-family: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      color: #1b2430;
      min-height: 100vh;
      background: #f3f5f8;
    }
  `,
})
export class App {}
