import { textOn } from '../lib/colour';
import type { BrandColour } from '../state';
import type { ResolvedColour, TemplateTokens } from './types';

/** Each brand colour with the template's light or dark text, whichever reads better on it. */
export function resolveColours(colours: BrandColour[], tokens: TemplateTokens): ResolvedColour[] {
  return colours.map((c) => {
    const on = textOn(c.hex, tokens.colour.light, tokens.colour.dark);
    return { name: c.name || 'Colour', hex: c.hex, text: on.colour, ratio: on.ratio };
  });
}
