import type { ComponentType } from 'react';
import type { Client } from '../state';
import type { FontPair } from '../lib/fontPairs';

/** A template's design system. Pages read these, never fixed values. */
export type TemplateTokens = {
  page: { width: number; height: number };
  /** The page grid: every page lays out on these columns. */
  grid: { columns: number; gutter: number };
  colour: {
    light: string;
    dark: string;
    muted: string;
    line: string;
    /** A quiet ground for examples (logo tiles, mock-ups). */
    tint: string;
    /** Construction and clear-space guide lines. */
    guide: string;
  };
  space: { xs: number; sm: number; md: number; lg: number; xl: number; margin: number };
  /** One fixed size per part of the page: kicker, headline, standfirst, body, caption. */
  type: {
    display: number;
    headline: number;
    h2: number;
    h3: number;
    standfirst: number;
    body: number;
    caption: number;
    kicker: number;
  };
  lineHeight: { tight: number; snug: number; body: number };
  tracking: { kicker: string; display: string };
  /** Reading width for body text, in characters. */
  measure: number;
  /** Fixed logo rules. */
  logo: {
    /** Clear space on every side, as a share of the logo's height. */
    clearSpace: number;
    minPrintMm: number;
    minScreenPx: number;
  };
};

/** A brand colour with the text colour that reads best on it. */
export type ResolvedColour = { name: string; hex: string; text: string; ratio: number };

export type PageProps = {
  client: Client;
  tokens: TemplateTokens;
  fonts: FontPair;
  colours: ResolvedColour[];
  pageNumber: number;
  pageCount: number;
  title: string;
  section: string;
  /** Every page in the book, in order, for the contents. */
  contents: { title: string; section: string; number: number }[];
  /** An added page's text, by field key (src/templates/layouts.ts). Empty on fixed pages. */
  fields: Record<string, string>;
};

export type PageDef = { id: string; title: string; section: string; Page: ComponentType<PageProps> };

/**
 * A template: its tokens, its fixed pages, and its look for each ready-made layout
 * (by layout id, from src/templates/layouts.ts). A layout reads the same tokens, so it
 * takes on this template's look.
 */
export type Template = {
  id: string;
  name: string;
  tokens: TemplateTokens;
  pages: PageDef[];
  layouts: Record<string, ComponentType<PageProps>>;
};
