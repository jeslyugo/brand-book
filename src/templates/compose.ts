// The book's pages, in order: the template's fixed pages plus any added from ready-made
// layouts. The preview and the PDF both use this, so they always match. Page numbers
// come from each page's place in this list.
import type { ComponentType } from 'react';
import type { AddedPage, Client } from '../state';
import { findLayout, type LayoutSpec } from './layouts';
import type { PageProps, Template } from './types';

export type BookPage = {
  /** A fixed page's id, or an added page's uid. */
  key: string;
  title: string;
  section: string;
  Page: ComponentType<PageProps>;
  fields: Record<string, string>;
  /** Set on added pages. */
  added?: { page: AddedPage; spec: LayoutSpec };
};

export function composeBook(template: Template, client: Client): BookPage[] {
  const fixed = template.pages;
  const fixedIds = new Set(fixed.map((p) => p.id));
  const added = (client.added ?? []).filter((a) => findLayout(a.layoutId) && template.layouts[a.layoutId]);
  const addedIds = new Set(added.map((a) => a.uid));

  // Start from the saved order, keeping only pages that exist, once each.
  const keys: string[] = [];
  for (const k of client.order ?? []) if ((fixedIds.has(k) || addedIds.has(k)) && !keys.includes(k)) keys.push(k);

  // Fixed pages missing from the order go back after the fixed page before them.
  fixed.forEach((p, i) => {
    if (keys.includes(p.id)) return;
    const prev = fixed.slice(0, i).reverse().find((q) => keys.includes(q.id));
    keys.splice(prev ? keys.indexOf(prev.id) + 1 : 0, 0, p.id);
  });
  // Added pages missing from the order go before the back cover.
  const last = fixed[fixed.length - 1]?.id;
  for (const a of added) if (!keys.includes(a.uid)) keys.splice(last ? keys.indexOf(last) : keys.length, 0, a.uid);

  return keys.map((k) => {
    const f = fixed.find((p) => p.id === k);
    if (f) return { key: f.id, title: f.title, section: f.section, Page: f.Page, fields: {} };
    const page = added.find((a) => a.uid === k)!;
    const spec = findLayout(page.layoutId)!;
    return {
      key: page.uid,
      title: spec.title ? spec.title(page.fields) : spec.name,
      section: spec.section,
      Page: template.layouts[page.layoutId],
      fields: page.fields,
      added: { page, spec },
    };
  });
}

/** Where a new page goes: after the current one, but never after the back cover. */
export function insertAfter(book: BookPage[], currentKey: string, newKey: string): string[] {
  const keys = book.map((b) => b.key);
  let at = keys.indexOf(currentKey) + 1;
  if (at <= 0) at = keys.length;
  if (at === keys.length) at = Math.max(1, keys.length - 1);
  keys.splice(at, 0, newKey);
  return keys;
}
