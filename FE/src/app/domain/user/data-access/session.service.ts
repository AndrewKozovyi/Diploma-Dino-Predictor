import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, map, Observable, of, share, tap } from 'rxjs';

import type { CurrentUser, LoginRequest, RegisterRequest } from '../../../interfaces/domain/user';
import { AuthApi } from './auth-api';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly api = inject(AuthApi);
  private readonly userState = signal<CurrentUser | null>(null);
  private readonly resolvedState = signal(false);
  private refreshing: Observable<CurrentUser | null> | null = null;

  readonly user = this.userState.asReadonly();
  readonly resolved = this.resolvedState.asReadonly();
  readonly signedIn = computed(() => this.userState() !== null);

  refresh(): Observable<CurrentUser | null> {
    this.refreshing ??= this.api.refresh().pipe(
      catchError(() => of(null)),
      tap((user) => this.set(user)),
      finalize(() => (this.refreshing = null)),
      share(),
    );

    return this.refreshing;
  }

  register(body: RegisterRequest): Observable<CurrentUser> {
    return this.api.register(body).pipe(tap((user) => this.set(user)));
  }

  login(body: LoginRequest): Observable<CurrentUser> {
    return this.api.login(body).pipe(tap((user) => this.set(user)));
  }

  logout(): Observable<void> {
    return this.api.logout().pipe(
      finalize(() => this.set(null)),
      map(() => undefined),
    );
  }

  set(user: CurrentUser | null): void {
    this.userState.set(user);
    this.resolvedState.set(true);
  }
}
