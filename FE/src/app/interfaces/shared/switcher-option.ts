import type { IconName } from '../../shared/ui/icon/icon';
import type { SelectOption } from './select-option';

export interface SwitcherOption<T> extends SelectOption<T> {
  title?: string;
  icon?: IconName;
}

export type SwitcherOptions<T> = readonly SwitcherOption<T>[];
