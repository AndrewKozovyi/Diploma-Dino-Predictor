import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { TranslatePipe } from '../../../core/i18n/translate.pipe';
import type { FormFieldSchema, FormSchema } from '../../../interfaces/shared/form-schema';

@Component({
  selector: 'app-schema-form',
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './schema-form.html',
  styleUrl: './schema-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchemaForm {
  readonly form = input.required<FormGroup>();
  readonly schema = input.required<FormSchema>();
  readonly submitDisabled = input(false);
  readonly save = output();

  private readonly submitted = signal(false);

  protected required(field: FormFieldSchema): boolean {
    return this.form().controls[field.name].hasValidator(Validators.required);
  }

  protected invalid(field: FormFieldSchema): boolean {
    const control = this.form().controls[field.name];
    const groupInvalid = field.groupError !== undefined && this.form().hasError(field.groupError);

    return (control.invalid || groupInvalid) && (control.touched || this.submitted());
  }

  protected messageKey(field: FormFieldSchema): string | undefined {
    return this.invalid(field) ? field.errorKey : field.hintKey;
  }

  protected submit(): void {
    this.submitted.set(true);
    this.form().markAllAsTouched();

    if (this.form().valid) {
      this.save.emit();
    }
  }
}
