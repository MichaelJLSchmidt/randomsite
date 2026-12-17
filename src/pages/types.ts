import type { RouteKey } from '../content';

export interface PageInstance {
  /** play the page opening once the transition layer is gone */
  open(): void;
  destroy(): void;
}

export interface PageDef {
  key: RouteKey;
  title: string;
  /** colour of the transition flood + body background */
  color: string;
  /** burger line colour on this page */
  toggleLine: string;
  render(): string;
  mount(root: HTMLElement, pageNav: HTMLElement): PageInstance;
}
