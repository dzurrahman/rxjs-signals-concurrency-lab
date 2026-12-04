import { Observable } from 'rxjs';
import { CallKind, CallRecord } from '../model/transaction';

export interface GatewayStats {
  requests: number;
  completed: number;
  failed: number;
  cancelled: number;
  active: number;
}

export interface GatewaySnapshot extends GatewayStats {
  log: CallRecord[];
}

/**
 * Port keluar ke "server". Implementasi boleh berupa HTTP, WebSocket,
 * atau tiruan seperti pada penelitian ini.
 */
export abstract class TransactionGateway {
  abstract latencyMs: number;
  abstract failureRate: number;
  abstract call<T>(kind: CallKind, label: string, factory: () => T): Observable<T>;
  abstract stats(): GatewayStats;
  abstract snapshot(): GatewaySnapshot;
  abstract reset(): void;
}
