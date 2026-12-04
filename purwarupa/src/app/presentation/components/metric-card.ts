import { Component, input } from '@angular/core';

@Component({
  selector: 'app-metric-card',
  template: `
    <div class="card" [class]="tone()">
      <span>{{ label() }}</span>
      <strong>{{ value() }}</strong>
    </div>
  `,
  styles: `
    .card {
      background: #fff; border: 1px solid #dde3ea; border-radius: 8px;
      padding: 10px 12px; display: flex; flex-direction: column; gap: 4px;
    }
    span { font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #6b7787; }
    strong { font-size: 22px; font-variant-numeric: tabular-nums; }
    .ok strong { color: #1d7a4d; }
    .bad strong { color: #b03030; }
    .warn strong { color: #a8620a; }
  `,
})
export class MetricCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly tone = input<'neutral' | 'ok' | 'bad' | 'warn'>('neutral');
}
