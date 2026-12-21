import { renderToStaticMarkup } from 'react-dom/server';
import { findPair } from '../lib/fontPairs';
import type { Client } from '../state';
import { resolveColours } from '../templates/resolve';
import { findTemplate } from '../templates';
import { FONT_CSS } from './fontCss';
import { composeBook } from '../templates/compose';
import { LogoFilterDefs } from '../lib/logoVersions';

/** One HTML document holding every page of the book at its real size, with its fonts inside. */
export function renderBookHtml(client: Client, baseHref?: string) {
  const template = findTemplate(client.templateId);
  const t = template.tokens;
  const fonts = findPair(client.pairId);
  const colours = resolveColours(client.colours, t);
  const pages = composeBook(template, client);
  const contents = pages.map((pg, i) => ({ title: pg.title, section: pg.section, number: i + 1 }));

  const body = renderToStaticMarkup(
    <>
      <LogoFilterDefs />
      {pages.map(({ key, title, section, Page, fields }, i) => (
        <div className="pdf-page" key={key}>
          <Page
            client={client}
            tokens={t}
            fonts={fonts}
            colours={colours}
            pageNumber={i + 1}
            pageCount={pages.length}
            title={title}
            section={section}
            contents={contents}
            fields={fields}
          />
        </div>
      ))}
    </>,
  );

  const fontCss = [...new Set([fonts.heading.family, fonts.body.family])].map((f) => FONT_CSS[f] ?? '').join('\n');
  const { width, height } = t.page;
  const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
${baseHref ? `<base href="${escape(baseHref)}">` : ''}
<title>${escape(client.name)} brand guidelines</title>
<style>
${fontCss}
@page { size: ${width}px ${height}px; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.pdf-page { width: ${width}px; height: ${height}px; overflow: hidden; position: relative; break-after: page; }
.pdf-page:last-child { break-after: auto; }
</style>
</head>
<body>${body}</body>
</html>`;
}
