import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

import type {
  AccountDeletion,
  CurrentUser,
  PasswordChange,
  ProfileUpdate,
  UserSummary,
} from '../../../interfaces/domain/user';
import { AccountApi } from './account-api';
import { SessionService } from './session.service';

@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly api = inject(AccountApi);
  private readonly session = inject(SessionService);

  getById(id: string): Observable<UserSummary> {
    return this.api.getById(id);
  }

  updateProfile(body: ProfileUpdate): Observable<CurrentUser> {
    return this.api.updateProfile(body).pipe(tap((user) => this.session.set(user)));
  }

  changePassword(body: PasswordChange): Observable<CurrentUser> {
    return this.api.changePassword(body).pipe(tap((user) => this.session.set(user)));
  }

  setAvatar(image: File): Observable<CurrentUser> {
    const body = new FormData();
    body.append('image', image, image.name);

    return this.api.setAvatar(body).pipe(tap((user) => this.session.set(user)));
  }

  removeAvatar(): Observable<CurrentUser> {
    return this.api.removeAvatar().pipe(tap((user) => this.session.set(user)));
  }

  delete(body: AccountDeletion): Observable<unknown> {
    return this.api.delete(body);
  }
}
