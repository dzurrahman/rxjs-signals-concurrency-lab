import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, Subscription } from 'rxjs';
import { CONCURRENCY_MODES, ConcurrencyMode } from '../../domain/model/concurrency-mode';
import { CallKind, Emit, SettledCall, Transaction } from '../../domain/model/transaction';
import { MetricsPort } from '../../domain/ports/metrics.port';
import { TransactionGateway } from '../../domain/ports/transaction-gateway';
import { RunTransactionUseCase } from '../../application/use-cases/run-transaction.use-case';
import { operatorFor } from '../../application/pipeline/operator-for';
import { LabStore } from '../../application/state/lab.store';
import { LABELS, MESSAGES } from '../../core/messages';
import { MetricCardComponent } from '../components/metric-card';
import { TransactionTableComponent } from '../components/transaction-table';

@Component({
  selector: 'app-dashboard',
  imports: [FormsModule, MetricCardComponent, TransactionTableComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent {
  private readonly gateway = inject(TransactionGateway);
  private readonly metrics = inject(MetricsPort);
  private readonly runUseCase = inject(RunTransactionUseCase);
  readonly store = inject(LabStore);

  readonly modes = CONCURRENCY_MODES;
  readonly mode = signal<ConcurrencyMode>('uncontrolled');
  readonly latency = signal(250);
  readonly failure = signal(0);
  readonly amount = signal(50000);
  readonly query = signal('');
  readonly tick = signal(0);

  private readonly submit$ = new Subject<Emit<number>>();
  private readonly search$ = new Subject<Emit<string>>();
  private readonly sync$ = new Subject<Emit<string>>();
  private readonly parallel$ = new Subject<Emit<number>>();
  private subs: Subscription[] = [];

  constructor() {
    effect(() => {
      const mode = this.mode();
      this.gateway.latencyMs = this.latency();
      this.gateway.failureRate = this.failure() / 100;
      this.rewire(mode);
    });
    this.exposeHarness();
  }

  // ---------------------------------------------------------------- alur
  private rewire(mode: ConcurrencyMode): void {
    this.subs.forEach((s) => s.unsubscribe());
    this.subs = [
      this.wire(this.submit$, mode, 'submit', (v) => LABELS.paymentTag(v)),
      this.wire(this.search$, mode, 'search', (v) => LABELS.searchTag(v)),
      this.wire(this.sync$, mode, 'sync', (v) => v),
      this.wire(this.parallel$, mode, 'parallel', (v) => LABELS.taskTag(v)),
    ];
  }

  private wire<T>(
    source: Subject<Emit<T>>,
    mode: ConcurrencyMode,
    kind: CallKind,
    label: (value: T) => string,
  ): Subscription {
    return source
      .pipe(
        operatorFor<Emit<T>, SettledCall>(mode, (emit) =>
          this.runUseCase.run(emit, kind, label(emit.value)),
        ),
      )
      .subscribe((result) => {
        this.store.settle(result.id, result.status);
        this.tick.update((n) => n + 1);
        if (result.kind === 'search' && result.status === 'ok') {
          this.store.setResult(result.value);
        }
      });
  }

  // ---------------------------------------------------------------- aksi
  onSubmit(): void {
    this.metrics.recordClick();
    const id = this.store.add(LABELS.payment(this.amount()));
    this.submit$.next({ id, value: this.amount() });
  }

  onSearch(): void {
    const query = this.query().trim();
    if (!query) return;
    this.metrics.recordClick();
    this.store.setQuery(query);
    const id = this.store.add(LABELS.search(query));
    this.search$.next({ id, value: query });
  }

  onSync(): void {
    for (let i = 1; i <= 5; i++) {
      const label = LABELS.sync(i);
      this.store.pushSync(label);
      const id = this.store.add(label);
      this.sync$.next({ id, value: label });
    }
  }

  onParallel(): void {
    for (let i = 1; i <= 10; i++) {
      const id = this.store.add(LABELS.task(i));
      this.parallel$.next({ id, value: i });
    }
  }

  reset(): void {
    // lepas langganan lebih dulu agar tidak ada teardown yang mengubah
    // penghitung setelah gateway direset
    this.rewire(this.mode());
    this.gateway.reset();
    this.metrics.reset();
    this.store.reset();
    this.tick.update((n) => n + 1);
  }

  // ---------------------------------------------------------------- metrik
  clicks(): number { return this.metrics.clicks; }
  requests(): number { return this.gateway.stats().requests; }
  completed(): number { return this.gateway.stats().completed; }
  failed(): number { return this.gateway.stats().failed; }
  cancelled(): number { return this.gateway.stats().cancelled; }
  transactions(): Transaction[] { return this.store.items(); }

  // ---------------------------------------------------------------- harness
  private exposeHarness(): void {
    (window as any).__lab = {
      metrics: () => ({
        ...this.gateway.snapshot(),
        clicks: this.clicks(),
        pending: this.store.pending(),
        ok: this.store.ok(),
        failedItems: this.store.failed(),
        lastQuery: this.store.lastQuery(),
        lastResult: this.store.lastResult(),
        syncOrder: this.store.syncOrder(),
        mode: this.mode(),
      }),
      reset: () => this.reset(),
      setMode: (value: ConcurrencyMode) => this.mode.set(value),
      setLatency: (ms: number) => this.latency.set(ms),
      setFailure: (rate: number) => this.failure.set(rate),
      burst: async (selector: string, times: number, intervalMs: number) => {
        const element = document.querySelector(selector) as HTMLElement | null;
        if (!element) throw new Error(MESSAGES.error.elementNotFound(selector));
        for (let i = 0; i < times; i++) {
          element.click();
          await new Promise((resolve) => setTimeout(resolve, intervalMs));
        }
      },
    };
  }
}
