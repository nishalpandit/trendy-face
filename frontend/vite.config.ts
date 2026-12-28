import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backendUrl = (env.VITE_BACKEND_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');

  const proxyOptions = {
    target: backendUrl,
    changeOrigin: true,
    secure: true,
    timeout: 30000,
    proxyTimeout: 30000,
    cookieDomainRewrite: '',
    configure: (proxy: {
      on: (event: string, listener: (...args: unknown[]) => void) => void;
    }) => {
      proxy.on('error', (err: unknown, _req: unknown, res: unknown) => {
        const httpRes = res as {
          headersSent?: boolean;
          writableEnded?: boolean;
          writeHead?: (status: number, headers: Record<string, string>) => void;
          end?: (body: string) => void;
        };
        if (!httpRes || httpRes.headersSent || httpRes.writableEnded) return;
        const detail = err instanceof Error ? err.message : 'Proxy request failed.';
        httpRes.writeHead?.(502, { 'Content-Type': 'application/json' });
        httpRes.end?.(JSON.stringify({
          status: 'error',
          message: `Unable to reach backend (${backendUrl}): ${detail}`,
        }));
      });
    },
  };

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    server: {
      host: true,
      port: 5173,
      strictPort: true,
      proxy: {
        '/api': proxyOptions,
      },
    },
  };
});
