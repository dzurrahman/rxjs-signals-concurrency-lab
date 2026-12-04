/** Port untuk pencatat metrik tingkat antarmuka. */
export abstract class MetricsPort {
  abstract clicks: number;
  abstract recordClick(): void;
  abstract reset(): void;
}
