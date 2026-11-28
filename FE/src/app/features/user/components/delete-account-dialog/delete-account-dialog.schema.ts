import type { FormSchema } from '../../../../interfaces/shared/form-schema';

export const deleteAccountForm = (hasPassword: boolean): FormSchema => ({
  id: 'delete',
  fields: hasPassword
    ? [
        {
          name: 'password',
          labelKey: 'user.currentPassword',
          type: 'password',
          autocomplete: 'current-password',
          errorKey: 'auth.errors.required',
        },
      ]
    : [],
  submitKey: 'user.deleteConfirm',
  submitVariant: 'danger',
  actions: 'dialog',
});
