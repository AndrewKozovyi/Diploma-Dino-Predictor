import type { FormFieldSchema, FormSchema } from '../../../../interfaces/shared/form-schema';

const CURRENT_PASSWORD: FormFieldSchema = {
  name: 'currentPassword',
  labelKey: 'user.currentPassword',
  type: 'password',
  autocomplete: 'current-password',
  errorKey: 'auth.errors.required',
};

const NEW_PASSWORDS: FormFieldSchema[] = [
  {
    name: 'newPassword',
    labelKey: 'user.newPassword',
    type: 'password',
    autocomplete: 'new-password',
    errorKey: 'auth.errors.password',
    hintKey: 'auth.errors.password',
  },
  {
    name: 'repeatPassword',
    labelKey: 'user.repeatPassword',
    type: 'password',
    autocomplete: 'new-password',
    errorKey: 'user.passwordMismatch',
    groupError: 'mismatch',
  },
];

export const passwordForm = (hasPassword: boolean): FormSchema => ({
  id: 'password',
  fields: hasPassword ? [CURRENT_PASSWORD, ...NEW_PASSWORDS] : NEW_PASSWORDS,
  submitKey: 'user.save',
  actions: 'dialog',
});
