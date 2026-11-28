import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';

import type { ProblemDetails } from '../../../interfaces/core/problem-details';
import { SessionService } from './session.service';

const SESSION_EXPIRED = 'auth.sessionExpired';
const AUTH_PATH = '/auth/';

const isSessionExpired = (error: unknown): boolean =>
  error instanceof HttpErrorResponse &&
  error.status === 401 &&
  (error.error as ProblemDetails | null)?.code === SESSION_EXPIRED;

export const sessionInterceptor: HttpInterceptorFn = (request, next) => {
  if (request.url.includes(AUTH_PATH)) {
    return next(request);
  }

  const session = inject(SessionService);

  return next(request).pipe(
    catchError((error: unknown) =>
      isSessionExpired(error)
        ? session.refresh().pipe(switchMap((user) => (user ? next(request) : throwError(() => error))))
        : throwError(() => error),
    ),
  );
};
