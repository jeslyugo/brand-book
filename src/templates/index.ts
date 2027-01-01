// Every template the app offers, in order. Each template is one file (CLAUDE.md).
import { template1 } from './template1';
import { template2 } from './template2';
import { template3 } from './template3';
import type { Template } from './types';

export const TEMPLATES: Template[] = [template1, template2, template3];

/** The client's template, or template 1 if none is set. */
export function findTemplate(id: string | undefined): Template {
  return TEMPLATES.find((t) => t.id === id) ?? template1;
}
