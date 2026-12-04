import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MESSAGES } from '../../core/messages';
import { CallKind, CallRecord } from '../../domain/model/transaction';
import {
  GatewaySnapshot,
  GatewayStats,
  TransactionGateway,
} from '../../domain/ports/transaction-gateway';

/**
 * Adapter tiruan. Setiap langganan dihitung sebagai satu permintaan yang
 * benar-benar dikirim; pembatalan ditandai saat langganan dilepas.
 */
@Injectable()
export class MockTransactionGateway extends TransactionGateway {
  latencyMs = 250;
  failureRate = 0;

  private requests = 0;
  private completed = 0;
  private failed = 0;
  private cancelled = 0;
  private active = 0;
  private seq = 0;
  private log: CallRecord[] = [];

  call<T>(kind: CallKind, label: string, factory: () => T): Observable<T> {
    return new Observable<T>((subscriber) => {
      const id = ++this.seq;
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

      let settled = false;
      const timer = setTimeout(() => {
        settled = true;
        record.end = performance.now();
        if (Math.random() < this.failureRate) {
          record.status = 'failed';
          this.failed++;
          subscriber.error(new Error(MESSAGES.error.network));
        } else {
          record.status = 'ok';
          this.completed++;
          subscriber.next(factory());
          subscriber.complete();
        }
      }, this.latencyMs);

      return () => {
        this.active--;
        if (!settled) {
          record.status = 'cancelled';
          record.end = performance.now();
          this.cancelled++;
          clearTimeout(timer);
        }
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
  }
}
