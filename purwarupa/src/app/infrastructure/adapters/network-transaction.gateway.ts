import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API, serverBase } from '../../core/endpoints';
import { MESSAGES } from '../../core/messages';
import { CallKind, CallRecord } from '../../domain/model/transaction';
import {
  GatewaySnapshot,
  GatewayStats,
  TransactionGateway,
} from '../../domain/ports/transaction-gateway';

/**
 * Adapter jaringan: setiap langganan menjadi satu permintaan HTTP ke server
 * transaksi. Pembatalan langganan membatalkan fetch (AbortController), tetapi
 * permintaan yang sudah diterima server tetap diproses — persis perilaku yang
 * ingin diukur pada eksperimen jaringan nyata.
 */
@Injectable()
export class NetworkTransactionGateway extends TransactionGateway {
  private readonly base: string;
  private _latency = 250;
  private _failure = 0;
  private _jitter = 0;

  private requests = 0;
  private completed = 0;
  private failed = 0;
  private cancelled = 0;
  private active = 0;
  private seq = 0;
  private log: CallRecord[] = [];

  constructor() {
    super();
    this.base = serverBase();
  }

  get latencyMs(): number { return this._latency; }
  set latencyMs(value: number) {
    this._latency = value;
    this.postConfig({ latencyMs: value });
  }

  get failureRate(): number { return this._failure; }
  set failureRate(value: number) {
    this._failure = value;
    this.postConfig({ failureRate: value });
  }

  get jitterMs(): number { return this._jitter; }
  set jitterMs(value: number) {
    this._jitter = value;
    this.postConfig({ jitterMs: value });
  }

  private postConfig(body: Record<string, number>): void {
    fetch(`${this.base}${API.config}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => undefined);
  }

  call<T>(kind: CallKind, label: string, factory: () => T): Observable<T> {
    return new Observable<T>((subscriber) => {
      const id = ++this.seq;
      const value = factory();
      const record: CallRecord = {
        id,
        kind,
        label,
        start: performance.now(),
        end: 0,
        status: 'pending',
      };
      this.log.push(record);
      this.requests++;
      this.active++;

      const controller = new AbortController();
      let settled = false;

      fetch(`${this.base}${API.transaction}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, kind, label, value }),
        signal: controller.signal,
      })
        .then((response) => response.json())
        .then((data: { status: string; value: unknown }) => {
          if (settled) return;
          settled = true;
          record.end = performance.now();
          this.active--;
          if (data.status === 'failed') {
            record.status = 'failed';
            this.failed++;
            subscriber.error(new Error(MESSAGES.error.network));
          } else {
            record.status = 'ok';
            this.completed++;
            subscriber.next((data.value ?? value) as T);
            subscriber.complete();
          }
        })
        .catch((error: unknown) => {
          if (settled) return;
          settled = true;
          record.end = performance.now();
          this.active--;
          if (controller.signal.aborted) {
            record.status = 'cancelled';
            this.cancelled++;
            return;
          }
          record.status = 'failed';
          this.failed++;
          subscriber.error(error);
        });

      return () => {
        if (settled) return;
        settled = true;
        record.end = performance.now();
        record.status = 'cancelled';
        this.cancelled++;
        this.active--;
        controller.abort();
      };
    });
  }

  stats(): GatewayStats {
    return {
      requests: this.requests,
      completed: this.completed,
      failed: this.failed,
      cancelled: this.cancelled,
      active: this.active,
    };
  }

  snapshot(): GatewaySnapshot {
    return { ...this.stats(), log: this.log.map((entry) => ({ ...entry })) };
  }

  reset(): void {
    this.requests = 0;
    this.completed = 0;
    this.failed = 0;
    this.cancelled = 0;
    this.active = 0;
    this.seq = 0;
    this.log = [];
    fetch(`${this.base}${API.reset}`, { method: 'POST' }).catch(() => undefined);
  }
}
