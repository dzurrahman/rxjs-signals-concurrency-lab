import { Injectable } from '@angular/core';
import { MetricsPort } from '../../domain/ports/metrics.port';

@Injectable()
export class InMemoryMetrics implements MetricsPort {
  clicks = 0;

  recordClick(): void {
    this.clicks++;
  }

  reset(): void {
    this.clicks = 0;
  }
}
