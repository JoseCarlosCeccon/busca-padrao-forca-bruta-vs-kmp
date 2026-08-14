import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDirectory = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  // Caminhos relativos funcionam localmente e sob o subdiretório do GitHub Pages.
  base: './',
  build: {
    rollupOptions: {
      input: {
        inicio: resolve(rootDirectory, 'index.html'),
        comparador: resolve(rootDirectory, 'comparador.html'),
        experimentos: resolve(rootDirectory, 'experimentos.html'),
        teoria: resolve(rootDirectory, 'teoria.html')
      }
    }
  }
});
