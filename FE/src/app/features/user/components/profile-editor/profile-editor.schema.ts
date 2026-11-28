import type { FormSchema } from '../../../../interfaces/shared/form-schema';

export const PROFILE_FORM: FormSchema = {
  id: 'profile',
  fields: [
    {
      name: 'displayName',
      labelKey: 'auth.fields.displayName',
      type: 'text',
      autocomplete: 'nickname',
      errorKey: 'auth.errors.displayName',
      hintKey: 'auth.hints.displayName',
    },
    {
      name: 'email',
      labelKey: 'auth.fields.email',
      type: 'email',
      autocomplete: 'email',
      errorKey: 'auth.errors.email',
    },
  ],
  submitKey: 'user.save',
  actions: 'spread',
};
