import { Observable } from 'rxjs';

import type { CurrentUser, LoginRequest, RegisterRequest } from '../../../interfaces/domain/user';

export abstract class AuthApi {
  abstract register(body: RegisterRequest): Observable<CurrentUser>;
  abstract login(body: LoginRequest): Observable<CurrentUser>;
  abstract refresh(): Observable<CurrentUser | null>;
  abstract logout(): Observable<unknown>;
}
