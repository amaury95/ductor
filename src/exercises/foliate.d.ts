/*
 * foliate-js ships plain JavaScript modules without types. These cover the parts of its
 * `<foliate-view>` element that the `book` exercise uses.
 */
declare module "foliate-js/view.js" {
  export type FoliateTocItem = {
    label?: string;
    href?: string;
    subitems?: FoliateTocItem[] | null;
  };

  /** Where the reader is, sent with every `relocate` event. */
  export type FoliateLocation = {
    /** Progress through the whole book, 0–1. */
    fraction?: number;
    /** A position counted in fixed amounts of text, the same on every screen. */
    location?: { current: number; next: number; total: number };
    tocItem?: FoliateTocItem | null;
    /** The exact place as an EPUB CFI, which `init` and `goTo` accept. */
    cfi?: string;
  };

  export class View extends HTMLElement {
    book?: { toc?: FoliateTocItem[] | null; dir?: string };
    renderer?: HTMLElement & {
      setStyles?: (css: string) => void;
      next: () => Promise<void>;
    };
    lastLocation?: FoliateLocation | null;
    open(book: Blob | string): Promise<void>;
    close(): void;
    init(options: {
      lastLocation?: string;
      showTextStart?: boolean;
    }): Promise<void>;
    goTo(target: string | number): Promise<unknown>;
    goToFraction(fraction: number): Promise<void>;
    goLeft(): Promise<void>;
    goRight(): Promise<void>;
  }
}
