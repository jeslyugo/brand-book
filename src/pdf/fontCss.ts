// The @font-face rules for each brand book font, as text, so the PDF page carries its own fonts.
// In the server build every font file is inlined into these rules (vite.config.ts), so the PDF
// never loads anything from the network and never falls back to another font.
import fraunces from '@fontsource-variable/fraunces/index.css?inline';
import inter from '@fontsource-variable/inter/index.css?inline';
import spaceGrotesk400 from '@fontsource/space-grotesk/400.css?inline';
import spaceGrotesk600 from '@fontsource/space-grotesk/600.css?inline';
import dmSerif from '@fontsource/dm-serif-display/index.css?inline';
import dmSans from '@fontsource-variable/dm-sans/index.css?inline';
import playfair from '@fontsource-variable/playfair-display/index.css?inline';
import sourceSans from '@fontsource-variable/source-sans-3/index.css?inline';
import syne700 from '@fontsource/syne/700.css?inline';
import manrope from '@fontsource-variable/manrope/index.css?inline';
import instrumentSerif from '@fontsource/instrument-serif/index.css?inline';
import instrumentSans from '@fontsource-variable/instrument-sans/index.css?inline';

/** Keyed by the family name in src/lib/fontPairs.ts. */
export const FONT_CSS: Record<string, string> = {
  'Fraunces Variable': fraunces,
  'Inter Variable': inter,
  'Space Grotesk': spaceGrotesk400 + spaceGrotesk600,
  'DM Serif Display': dmSerif,
  'DM Sans Variable': dmSans,
  'Playfair Display Variable': playfair,
  'Source Sans 3 Variable': sourceSans,
  Syne: syne700,
  'Manrope Variable': manrope,
  'Instrument Serif': instrumentSerif,
  'Instrument Sans Variable': instrumentSans,
};
