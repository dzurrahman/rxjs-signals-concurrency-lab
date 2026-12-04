import { OperatorFunction, concatMap, exhaustMap, mergeMap, switchMap } from 'rxjs';
import { ConcurrencyMode } from '../../domain/model/concurrency-mode';

/**
 * Satu-satunya tempat pemetaan mode ke operator. Semua alur memakai fungsi
 * ini agar perbandingan tetap setara.
 */
export function operatorFor<T, R>(
  mode: ConcurrencyMode,
  project: (value: T) => import('rxjs').Observable<R>,
): OperatorFunction<T, R> {
  switch (mode) {
    case 'exhaust':
      return exhaustMap(project);
    case 'switch':
      return switchMap(project);
    case 'concat':
      return concatMap(project);
    case 'merge':
    case 'uncontrolled':
    default:
      return mergeMap(project);
  }
}
