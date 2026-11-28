import { Observable } from 'rxjs';

import type {
  AccountDeletion,
  CurrentUser,
  PasswordChange,
  ProfileUpdate,
  UserSummary,
} from '../../../interfaces/domain/user';

export abstract class AccountApi {
  abstract getById(id: string): Observable<UserSummary>;
  abstract updateProfile(body: ProfileUpdate): Observable<CurrentUser>;
  abstract changePassword(body: PasswordChange): Observable<CurrentUser>;
  abstract setAvatar(body: FormData): Observable<CurrentUser>;
  abstract removeAvatar(): Observable<CurrentUser>;
  abstract delete(body: AccountDeletion): Observable<unknown>;
}
