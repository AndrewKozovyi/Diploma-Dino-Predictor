import type { FormSchema } from '../../interfaces/shared/form-schema';

export const LOGIN_FORM: FormSchema = {
  id: 'login',
  fields: [
    {
      name: 'email',
      labelKey: 'auth.fields.email',
      type: 'email',
      autocomplete: 'username',
      errorKey: 'auth.errors.email',
    },
    {
      name: 'password',
      labelKey: 'auth.fields.password',
      type: 'password',
      autocomplete: 'current-password',
      errorKey: 'auth.errors.required',
    },
  ],
  submitKey: 'auth.login.submit',
  actions: 'stretch',
};

export const SIGNUP_FORM: FormSchema = {
  id: 'signup',
  fields: [
    {
      name: 'email',
      labelKey: 'auth.fields.email',
      type: 'email',
      autocomplete: 'email',
      errorKey: 'auth.errors.email',
    },
    {
      name: 'displayName',
      labelKey: 'auth.fields.displayNameOptional',
      type: 'text',
      autocomplete: 'nickname',
      errorKey: 'auth.errors.displayName',
      hintKey: 'auth.hints.signupDisplayName',
    },
    {
      name: 'password',
      labelKey: 'auth.fields.password',
      type: 'password',
      autocomplete: 'new-password',
      errorKey: 'auth.errors.password',
    },
  ],
  submitKey: 'auth.signup.submit',
  actions: 'stretch',
};
