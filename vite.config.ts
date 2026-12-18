import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** On the laptop, answers /api/pdf the way the Vercel function does (api/pdf.js). */
function pdfDevRoute(): Plugin {
  return {
    name: 'brand-book-pdf-dev',
    configureServer(server) {
      server.middlewares.use('/api/pdf', async (req, res) => {
        const mod = (await server.ssrLoadModule('/src/pdf/handler.ts')) as typeof import('./src/pdf/handler');
        const address = server.httpServer?.address();
        const port = typeof address === 'object' && address ? address.port : 5173;
        await mod.handlePdf(req, res, `http://localhost:${port}/`);
      });
    },
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), pdfDevRoute()],
  // The project folder's name has a colon in it ("Claude Code: 2026"), and Vite's check of
  // which files the dev server may serve rejects every file under such a path, even when the
  // folder is on its allow list. So the check is off for the local dev server only; it listens
  // on localhost and isn't reachable from other machines. Builds and Vercel are unaffected.
  server: { fs: { strict: false } },
  // The server build (the PDF function) carries every font file inside it.
  build: isSsrBuild ? { assetsInlineLimit: () => true, copyPublicDir: false } : undefined,
}));
