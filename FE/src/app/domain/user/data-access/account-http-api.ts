import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import type {
  AccountDeletion,
  CurrentUser,
  PasswordChange,
  ProfileUpdate,
  UserSummary,
} from '../../../interfaces/domain/user';
import { AccountApi } from './account-api';

const RESOURCE = 'Account';

@Injectable()
export class AccountHttpApi extends AccountApi {
  private readonly http = inject(HttpClient);

  getById(id: string): Observable<UserSummary> {
    return this.http.get<UserSummary>(`${RESOURCE}/${encodeURIComponent(id)}`);
  }

  updateProfile(body: ProfileUpdate): Observable<CurrentUser> {
    return this.http.put<CurrentUser>(RESOURCE, body);
  }

  changePassword(body: PasswordChange): Observable<CurrentUser> {
    return this.http.put<CurrentUser>(`${RESOURCE}/password`, body);
  }

  setAvatar(body: FormData): Observable<CurrentUser> {
    return this.http.put<CurrentUser>(`${RESOURCE}/avatar`, body);
  }

  removeAvatar(): Observable<CurrentUser> {
    return this.http.delete<CurrentUser>(`${RESOURCE}/avatar`);
  }

  delete(body: AccountDeletion): Observable<unknown> {
    return this.http.delete(RESOURCE, { body });
  }
}
