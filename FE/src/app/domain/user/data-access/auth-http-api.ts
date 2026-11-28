import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { SILENT_ERRORS } from '../../../core/http/error.interceptor';
import type { CurrentUser, LoginRequest, RegisterRequest } from '../../../interfaces/domain/user';
import { AuthApi } from './auth-api';

const RESOURCE = 'auth';

@Injectable()
export class AuthHttpApi extends AuthApi {
  private readonly http = inject(HttpClient);

  register(body: RegisterRequest): Observable<CurrentUser> {
    return this.http.post<CurrentUser>(`${RESOURCE}/register`, body);
  }

  login(body: LoginRequest): Observable<CurrentUser> {
    return this.http.post<CurrentUser>(`${RESOURCE}/login`, body);
  }

  refresh(): Observable<CurrentUser | null> {
    return this.http.post<CurrentUser | null>(`${RESOURCE}/refresh`, null, {
      context: new HttpContext().set(SILENT_ERRORS, true),
    });
  }

  logout(): Observable<unknown> {
    return this.http.post(`${RESOURCE}/logout`, null);
  }
}
