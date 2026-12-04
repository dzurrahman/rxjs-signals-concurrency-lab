import { Component, input } from '@angular/core';
import { Transaction } from '../../domain/model/transaction';

@Component({
  selector: 'app-transaction-table',
  template: `
    <table>
      <thead>
        <tr><th>#</th><th>Referensi</th><th>Status</th><th>Durasi</th></tr>
      </thead>
      <tbody>
        @for (t of latest(); track t.id) {
          <tr>
            <td>{{ t.id }}</td>
            <td>{{ t.reference }}</td>
            <td><span class="badge" [class]="t.status">{{ t.status }}</span></td>
            <td>{{ t.endedAt ? (t.endedAt - t.startedAt).toFixed(0) + ' ms' : '—' }}</td>
          </tr>
        } @empty {
          <tr><td colspan="4" class="empty">Belum ada transaksi.</td></tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    table { width: 100%; border-collapse: collapse; font-size: 13px; font-variant-numeric: tabular-nums; }
    th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: .05em;
         color: #6b7787; border-bottom: 1px solid #dde3ea; padding: 6px 8px; }
    td { padding: 6px 8px; border-bottom: 1px solid #eef2f6; }
    .badge { font-size: 11px; padding: 2px 7px; border-radius: 999px; background: #eef2f6; color: #4a5565; }
    .badge.ok { background: #e3f4ea; color: #1d7a4d; }
    .badge.failed { background: #fbe6e6; color: #b03030; }
    .badge.cancelled { background: #fdf0dc; color: #a8620a; }
    .badge.pending { background: #e8eef7; color: #2f5d8a; }
    .empty { color: #8a94a3; font-style: italic; }
  `,
})
export class TransactionTableComponent {
  readonly items = input.required<Transaction[]>();
  latest(): Transaction[] {
    return this.items().slice(-12).reverse();
  }
}
