import { Validators } from '@angular/forms';

export const DISPLAY_NAME_MAX_LENGTH = 48;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
const DISPLAY_NAME_PATTERN = /^[^\p{Cc}]*\S[^\p{Cc}]*$/u;

export const optionalDisplayNameValidators = [
  Validators.maxLength(DISPLAY_NAME_MAX_LENGTH),
  Validators.pattern(DISPLAY_NAME_PATTERN),
];

export const displayNameValidators = [
  Validators.required,
  Validators.maxLength(DISPLAY_NAME_MAX_LENGTH),
  Validators.pattern(DISPLAY_NAME_PATTERN),
];
export const emailValidators = [Validators.required, Validators.email, Validators.maxLength(254)];
export const passwordValidators = [
  Validators.required,
  Validators.minLength(PASSWORD_MIN_LENGTH),
  Validators.maxLength(PASSWORD_MAX_LENGTH),
];
