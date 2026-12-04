import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { MetricsPort } from './domain/ports/metrics.port';
import { TransactionGateway } from './domain/ports/transaction-gateway';
import { MockTransactionGateway } from './infrastructure/adapters/mock-transaction.gateway';
import { NetworkTransactionGateway } from './infrastructure/adapters/network-transaction.gateway';
import { isRemote } from './core/endpoints';
import { InMemoryMetrics } from './infrastructure/metrics/in-memory-metrics';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    {
      provide: TransactionGateway,
      useFactory: (): TransactionGateway =>
        isRemote() ? new NetworkTransactionGateway() : new MockTransactionGateway(),
    },
    { provide: MetricsPort, useClass: InMemoryMetrics },
  ],
};
