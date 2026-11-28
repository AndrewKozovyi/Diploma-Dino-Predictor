import type { DialogRef } from '@angular/cdk/dialog';
import { Location } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  linkedSignal,
  untracked,
} from '@angular/core';
import { rxResource, takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

import { I18nService } from '../../../../core/i18n/i18n.service';
import { LocalFormatService } from '../../../../core/i18n/local-format.service';
import { TranslatePipe } from '../../../../core/i18n/translate.pipe';
import type { Sort } from '../../../../interfaces/core/sort';
import type { PredictionSummary } from '../../../../interfaces/domain/prediction';
import type { Page } from '../../../../interfaces/shared/page';
import type { SelectOption } from '../../../../interfaces/shared/select-option';
import { DataGrid } from '../../../../shared/ui/data-grid/data-grid';
import { DateInput } from '../../../../shared/ui/date-input/date-input';
import { DialogService } from '../../../../shared/ui/dialog/dialog.service';
import { DinoLoader } from '../../../../shared/ui/dino-loader/dino-loader';
import { EmptyState } from '../../../../shared/ui/empty-state/empty-state';
import { Select } from '../../../../shared/ui/select/select';
import { DinoTypesService } from '../../../dino-type/data-access/dino-types.service';
import { PredictionsService } from '../../data-access/predictions.service';
import { PredictionDetailsDialog } from '../prediction-details-dialog/prediction-details-dialog';
import { predictionsGrid } from './prediction-history.schema';

const PAGE_SIZES: readonly number[] = [10, 25, 50];
const DEFAULT_PAGE_SIZE = 25;
const MIN_ROWS = 10;
const DEFAULT_SORT: Sort = { key: 'CreatedAt', direction: 'desc' };
const SEARCH_DEBOUNCE_MS = 300;

type HistoryParam = 'type' | 'user' | 'from' | 'to' | 'page' | 'size' | 'sort' | 'order' | 'prediction';
type FilterParam = 'type' | 'user' | 'from' | 'to';

const toPage = (value: string | undefined): number => Math.max(1, Math.trunc(Number(value)) || 1);
const toPageSize = (value: string | undefined): number =>
  PAGE_SIZES.includes(Number(value)) ? Number(value) : DEFAULT_PAGE_SIZE;

@Component({
  selector: 'app-prediction-history',
  imports: [DataGrid, DateInput, DinoLoader, EmptyState, RouterLink, Select, TranslatePipe],
  templateUrl: './prediction-history.html',
  styleUrl: './prediction-history.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PredictionHistory {
  readonly label = input.required<string>();
  readonly userId = input<string>();
  readonly own = input(false, { transform: booleanAttribute });

  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly i18n = inject(I18nService);
  private readonly predictions = inject(PredictionsService);
  private readonly dinoTypes = inject(DinoTypesService);
  private readonly dialog = inject(DialogService);
  private readonly format = inject(LocalFormatService);
  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap, { requireSync: true });
  private readonly search = new Subject<string>();
  private openedHere = false;
  private details: { id: string; ref: DialogRef<unknown, PredictionDetailsDialog> } | null = null;

  private readonly param = (name: HistoryParam): string | undefined => this.params().get(name) ?? undefined;
  protected readonly type = computed(() => this.param('type'));
  protected readonly userName = computed(() => (this.userId() ? undefined : this.param('user')));
  protected readonly from = computed(() => this.param('from'));
  protected readonly to = computed(() => this.param('to'));
  protected readonly page = computed(() => toPage(this.param('page')));
  protected readonly size = computed(() => toPageSize(this.param('size')));
  private readonly prediction = computed(() => this.param('prediction'));

  protected readonly minRows = MIN_ROWS;
  protected readonly pageSizes = PAGE_SIZES;
  protected readonly grid = computed(() => predictionsGrid(this.format, { sortable: true, withUser: !this.userId() }));
  protected readonly searchText = linkedSignal(() => this.userName() ?? '');
  protected readonly currentSort = computed<Sort>(() => {
    const key = this.param('sort');
    const sortable = this.grid().columns.some((column) => column.sortKey === key);

    return sortable
      ? { key: key ?? DEFAULT_SORT.key, direction: this.param('order') === 'asc' ? 'asc' : 'desc' }
      : DEFAULT_SORT;
  });
  protected readonly filtered = computed(() => Boolean(this.type() || this.userName() || this.from() || this.to()));

  protected readonly results = rxResource({
    params: () => ({
      language: this.i18n.language(),
      query: {
        top: this.size(),
        skip: (this.page() - 1) * this.size(),
        dinoTypeCode: this.type(),
        userId: this.userId(),
        userName: this.userName(),
        from: this.from(),
        to: this.to(),
        sort: this.isDefaultSort(this.currentSort()) ? undefined : this.currentSort(),
      },
    }),
    stream: ({ params }) => this.predictions.getAll(params.query),
  });
  private readonly shown = linkedSignal<
    { value: Page<PredictionSummary> | undefined; loading: boolean },
    Page<PredictionSummary> | undefined
  >({
    source: () => ({
      value: this.results.hasValue() ? this.results.value() : undefined,
      loading: this.results.isLoading(),
    }),
    computation: (source, previous) => source.value ?? (source.loading ? previous?.value : undefined),
  });
  protected readonly items = computed(() => this.shown()?.items ?? []);
  protected readonly count = computed(() => this.shown()?.count ?? 0);
  protected readonly hasResult = computed(() => this.shown() !== undefined);

  private readonly types = rxResource({
    params: () => this.i18n.language(),
    stream: () => this.dinoTypes.getAll(),
  });
  protected readonly typeOptions = computed<SelectOption<string | null>[]>(() => [
    { value: null, label: this.i18n.t('history.filters.allTypes') },
    ...(this.types.hasValue() ? this.types.value() : []).map((type) => ({ value: type.code, label: type.name })),
  ]);

  protected readonly trackById = (prediction: PredictionSummary): string => prediction.id;

  constructor() {
    effect(() => {
      const id = this.prediction();

      untracked(() => this.syncDetails(id));
    });
    inject(DestroyRef).onDestroy(() => this.syncDetails(undefined));
    effect(() => {
      const lastPage = Math.max(1, Math.ceil(this.count() / this.size()));

      if (this.results.hasValue() && this.page() > lastPage) {
        untracked(() => this.navigate({ page: lastPage === 1 ? null : lastPage }, true));
      }
    });
    this.search
      .pipe(debounceTime(SEARCH_DEBOUNCE_MS), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((text) => this.navigate({ user: text.trim() || null, page: null }, true));
  }

  protected searchUser(text: string): void {
    this.searchText.set(text);
    this.search.next(text);
  }

  protected openDetails(prediction: PredictionSummary): void {
    this.openedHere = true;
    this.navigate({ prediction: prediction.id });
  }

  protected filter(param: FilterParam, value: string | null): void {
    this.navigate({ [param]: value, page: null });
  }

  protected goToPage(page: number): void {
    this.navigate({ page: page === 1 ? null : page });
  }

  protected setPageSize(size: number): void {
    this.navigate({ size: size === DEFAULT_PAGE_SIZE ? null : size, page: null });
  }

  protected setSort(sort: Sort | null): void {
    const custom = sort && !this.isDefaultSort(sort);

    this.navigate({ sort: custom ? sort.key : null, order: custom ? sort.direction : null, page: null });
  }

  protected reset(): void {
    this.search.next('');
    this.navigate({ type: null, user: null, from: null, to: null, page: null });
  }

  private closeDetails(): void {
    if (this.openedHere) {
      this.openedHere = false;
      this.location.back();
    } else {
      this.navigate({ prediction: null }, true);
    }
  }

  private syncDetails(id: string | undefined): void {
    if (this.details?.id === id) {
      return;
    }

    const current = this.details;
    this.details = null;
    current?.ref.close();

    if (id) {
      const ref = this.dialog.open(PredictionDetailsDialog, {
        data: { predictionId: id, withUser: !this.userId() },
        closeOnNavigation: false,
      });
      this.details = { id, ref };
      ref.closed.subscribe(() => {
        if (this.details?.ref === ref) {
          this.details = null;
          this.closeDetails();
        }
      });
    }
  }

  private isDefaultSort(sort: Sort): boolean {
    return sort.key === DEFAULT_SORT.key && sort.direction === DEFAULT_SORT.direction;
  }

  private navigate(params: Partial<Record<HistoryParam, string | number | null>>, replaceUrl = false): void {
    void this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge', replaceUrl });
  }
}
