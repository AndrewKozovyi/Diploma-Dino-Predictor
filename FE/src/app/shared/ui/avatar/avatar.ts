import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';

@Component({
  selector: 'app-avatar',
  templateUrl: './avatar.html',
  styleUrl: './avatar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.--avatar-size.px]': 'size()',
  },
})
export class Avatar {
  readonly name = input.required<string>();
  readonly imageUrl = input<string | null>(null);
  readonly size = input(32);

  protected readonly initial = computed(() => Array.from(this.name())[0]?.toUpperCase() ?? '?');
  protected readonly image = linkedSignal(() => this.imageUrl());
}
