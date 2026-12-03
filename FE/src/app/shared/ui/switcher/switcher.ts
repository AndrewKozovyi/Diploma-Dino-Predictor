import { ChangeDetectionStrategy, Component, computed, ElementRef, input, model, viewChildren } from '@angular/core';

import type { SwitcherOptions } from '../../../interfaces/shared/switcher-option';
import { Icon } from '../icon/icon';

const NEXT_KEYS = new Set(['ArrowRight', 'ArrowDown']);
const PREVIOUS_KEYS = new Set(['ArrowLeft', 'ArrowUp']);

@Component({
  selector: 'app-switcher',
  imports: [Icon],
  templateUrl: './switcher.html',
  styleUrl: './switcher.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Switcher<T> {
  readonly options = input.required<SwitcherOptions<T>>();
  readonly value = model.required<T>();
  readonly label = input.required<string>();

  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('option');

  protected readonly activeIndex = computed(() =>
    Math.max(
      0,
      this.options().findIndex((option) => option.value === this.value()),
    ),
  );

  protected choose(index: number): void {
    const count = this.options().length;

    this.select(count === 2 && index === this.activeIndex() ? 1 - index : index);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const step = NEXT_KEYS.has(event.key) ? 1 : PREVIOUS_KEYS.has(event.key) ? -1 : 0;

    if (step) {
      event.preventDefault();
      const count = this.options().length;
      this.select((this.activeIndex() + step + count) % count);
    }
  }

  private select(index: number): void {
    this.value.set(this.options()[index].value);
    this.buttons()[index].nativeElement.focus();
  }
}
