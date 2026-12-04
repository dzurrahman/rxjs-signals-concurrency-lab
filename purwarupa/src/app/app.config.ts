import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { MetricsPort } from './domain/ports/metrics.port';
import { TransactionGateway } from './domain/ports/transaction-gateway';
import { MockTransactionGateway } from './infrastructure/adapters/mock-transaction.gateway';
import { InMemoryMetrics } from './infrastructure/metrics/in-memory-metrics';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    { provide: TransactionGateway, useClass: MockTransactionGateway },
    { provide: MetricsPort, useClass: InMemoryMetrics },
  ],
};
