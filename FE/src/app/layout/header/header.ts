import type { DialogRef } from '@angular/cdk/dialog';
import { Overlay } from '@angular/cdk/overlay';
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, type TemplateRef } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ThemeService } from '../../core/theme/theme.service';
import { SessionService } from '../../domain/user/data-access/session.service';
import { Avatar } from '../../shared/ui/avatar/avatar';
import { DialogService } from '../../shared/ui/dialog/dialog.service';
import { Icon } from '../../shared/ui/icon/icon';
import { Logo } from '../../shared/ui/logo/logo';
import { THEME_ICONS, ThemeSwitcher } from '../../shared/ui/theme-switcher/theme-switcher';
import { below } from '../../shared/utils/breakpoints';
import { mediaQuery } from '../../shared/utils/media-query';
import { LanguageSwitcher } from '../language-switcher/language-switcher';

const DRAWER_TITLE_ID = 'drawer-title';

@Component({
  selector: 'app-header',
  imports: [
    Avatar,
    Icon,
    LanguageSwitcher,
    Logo,
    NgTemplateOutlet,
    RouterLink,
    RouterLinkActive,
    ThemeSwitcher,
    TranslatePipe,
  ],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  private readonly dialog = inject(DialogService);
  private readonly overlay = inject(Overlay);
  private drawerRef: DialogRef | null = null;

  protected readonly session = inject(SessionService);
  protected readonly router = inject(Router);
  protected readonly theme = inject(ThemeService);
  protected readonly mobile = mediaQuery(below('sideMenu'));
  protected readonly themeIcon = computed(() => THEME_ICONS[this.theme.theme()]);
  protected readonly themeToggle = computed(() =>
    this.theme.theme() === 'dark'
      ? ({ theme: 'light', label: 'theme.toLight' } as const)
      : ({ theme: 'dark', label: 'theme.toDark' } as const),
  );
  protected readonly drawerClosing = signal(false);
  protected readonly drawerTitleId = DRAWER_TITLE_ID;

  constructor() {
    effect(() => {
      if (!this.mobile()) {
        this.drawerRef?.close();
      }
    });
  }

  protected openDrawer(template: TemplateRef<unknown>): void {
    this.drawerRef = this.dialog.open(template, {
      ariaLabelledBy: DRAWER_TITLE_ID,
      disableClose: true,
      height: '100%',
      positionStrategy: this.overlay.position().global().top('0').right('0'),
    });
    this.drawerRef.backdropClick.subscribe(() => this.closeDrawer());
    this.drawerRef.keydownEvents.subscribe((event) => {
      if (event.key === 'Escape') {
        this.closeDrawer();
      }
    });
    this.drawerRef.closed.subscribe(() => {
      this.drawerRef = null;
      this.drawerClosing.set(false);
    });
  }

  protected closeDrawer(): void {
    if (this.drawerRef) {
      this.drawerClosing.set(true);
    }
  }

  protected logOut(): void {
    this.closeDrawer();
    this.session.logout().subscribe({ error: () => undefined });
  }

  protected finishClosing(): void {
    if (this.drawerClosing()) {
      this.drawerRef?.close();
    }
  }
}
