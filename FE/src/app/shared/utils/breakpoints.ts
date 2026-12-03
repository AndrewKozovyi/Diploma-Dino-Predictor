export const BREAKPOINTS = {
  sm: 600,
  sideMenu: 700,
} as const;

export const below = (breakpoint: keyof typeof BREAKPOINTS): string => `(width < ${BREAKPOINTS[breakpoint]}px)`;
