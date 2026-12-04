import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { CallKind, Emit, SettledCall } from '../../domain/model/transaction';
import { TransactionGateway } from '../../domain/ports/transaction-gateway';

/**
 * Use case: menjalankan satu pemicu menjadi satu permintaan, lalu
 * mengembalikan status akhirnya. Tidak tahu operator apa yang dipakai.
 */
@Injectable({ providedIn: 'root' })
export class RunTransactionUseCase {
  private readonly gateway = inject(TransactionGateway);

  run<T>(emit: Emit<T>, kind: CallKind, label: string): Observable<SettledCall> {
    return this.gateway.call(kind, label, () => emit.value).pipe(
      map((value) => ({
        id: emit.id,
        kind,
        status: 'ok' as const,
        value: String(value),
      })),
      catchError(() =>
        of({ id: emit.id, kind, status: 'failed' as const, value: '' }),
      ),
    );
  }
}
