export interface UserSummary {
  id: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface CurrentUser {
  id: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  hasPassword: boolean;
  hasGoogle: boolean;
}

export interface RegisterRequest {
  email: string;
  displayName: string;
  password: string;
}

export interface PasswordLoginRequest {
  loginType: 'password';
  email: string;
  password: string;
}

export interface GoogleLoginRequest {
  loginType: 'google';
  credential: string;
}

export type LoginRequest = PasswordLoginRequest | GoogleLoginRequest;

export interface ProfileUpdate {
  displayName: string;
  email: string;
}

export interface PasswordChange {
  currentPassword: string | null;
  newPassword: string;
}

export interface AccountDeletion {
  password: string | null;
}
