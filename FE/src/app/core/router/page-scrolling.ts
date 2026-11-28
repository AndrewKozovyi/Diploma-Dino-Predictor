import { ViewportScroller } from '@angular/common';
import { EnvironmentProviders, inject, provideEnvironmentInitializer } from '@angular/core';
import { Router, Scroll } from '@angular/router';
import { filter } from 'rxjs';

const pathOf = (url: string): string => url.split(/[?#]/)[0];

export const providePageScrolling = (): EnvironmentProviders =>
  provideEnvironmentInitializer(() => {
    const scroller = inject(ViewportScroller);
    let path: string | null = null;

    inject(Router)
      .events.pipe(filter((event): event is Scroll => event instanceof Scroll))
      .subscribe(({ routerEvent, position, anchor }) => {
        const next = pathOf('urlAfterRedirects' in routerEvent ? routerEvent.urlAfterRedirects : routerEvent.url);
        const samePage = next === path;
        path = next;

        if (position) {
          scroller.scrollToPosition(position);
        } else if (anchor) {
          scroller.scrollToAnchor(anchor);
        } else if (!samePage) {
          scroller.scrollToPosition([0, 0]);
        }
      });
  });
