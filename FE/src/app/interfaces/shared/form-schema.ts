export type FormFieldType = 'text' | 'email' | 'password';

export type FormActionsLayout = 'stretch' | 'spread' | 'dialog';

export interface FormFieldSchema {
  name: string;
  labelKey: string;
  type: FormFieldType;
  autocomplete: string;
  errorKey: string;
  hintKey?: string;
  groupError?: string;
}

export interface FormSchema {
  id: string;
  fields: readonly FormFieldSchema[];
  submitKey: string;
  submitVariant?: 'primary' | 'danger';
  actions: FormActionsLayout;
}
