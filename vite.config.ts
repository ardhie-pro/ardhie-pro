import {readFile} from 'node:fs/promises';
import {defineConfig} from 'vite';
import ts from 'typescript';
import {bundleJoglo} from './scripts/joglo-build.mjs';

export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [{
    name: 'collection-client',
    configureServer(server) {
      const sources = {
        '/collection/enhancements.js':'collection-enhancements.ts',
        '/collection/book.js':'lookbook.ts',
      };
      server.middlewares.use(async (request, response, next) => {
        const path = request.url?.split('?')[0];
        if (path === '/collection/joglo.js') {
          try {
            response.setHeader('Content-Type','text/javascript; charset=utf-8');
            response.end(await bundleJoglo());
          } catch (error) {
            next(error);
          }
          return;
        }
        const filename = sources[path as keyof typeof sources];
        if (!filename) return next();
        try {
          const source = await readFile(new URL('./src/' + filename,import.meta.url),'utf8');
          const {outputText} = ts.transpileModule(source, {compilerOptions: {target:ts.ScriptTarget.ES2022}});
          response.setHeader('Content-Type','text/javascript; charset=utf-8');
          response.end(outputText);
        } catch (error) {
          next(error);
        }
      });
    },
  }],
});
