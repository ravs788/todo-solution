import path from 'node:path';
import { defineConfig, loadEnv, transformWithOxc } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const root = import.meta.dirname;
  const environment = loadEnv(mode, root, 'REACT_APP_API_BASE_URL');
  // Preserve the existing public API setting; never expose the whole server environment.
  // Windows PowerShell cannot preserve an empty environment value reliably.
  const apiBase = process.env.TODO_SPA_SAME_ORIGIN === 'true'
    ? ''
    : process.env.REACT_APP_API_BASE_URL ?? environment.REACT_APP_API_BASE_URL ?? '';
  return {
    plugins: [
      {
        name: 'existing-jsx-in-js',
        enforce: 'pre',
        async transform(code, id) {
          const filename = id.split('?')[0];
          if (filename.startsWith(path.join(root, 'src') + path.sep) && filename.endsWith('.js')) {
            return transformWithOxc(code, filename, { lang: 'jsx', sourcemap: true, jsx: { runtime: 'automatic' } });
          }
        }
      },
      react()
    ],
    // The dependency scanner also needs to parse the existing .js JSX sources.
    optimizeDeps: { rolldownOptions: { moduleTypes: { '.js': 'jsx' } } },
    envPrefix: [],
    define: { 'process.env.REACT_APP_API_BASE_URL': JSON.stringify(apiBase) },
    server: {
      host: '127.0.0.1',
      port: Number(process.env.PORT || 3000),
      strictPort: true,
      allowedHosts: ['localhost', '127.0.0.1'],
      proxy: { '/api': { target: process.env.TODO_DEV_PROXY_TARGET || apiBase || 'http://localhost:8082', changeOrigin: true } }
    },
    build: {
      outDir: process.env.BUILD_PATH || 'build',
      emptyOutDir: !process.env.BUILD_PATH
    }
  };
});
