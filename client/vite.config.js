import http from 'node:http';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Disable HTTP keep-alive on Vite -> Express proxy to prevent stale-socket ECONNRESET during backend restarts
const noKeepAliveAgent = new http.Agent({ keepAlive: false });

const attachProxyDiagnostics = (proxy) => {
  proxy.on('error', (err) => {
    if (err?.code === 'ECONNRESET' || err?.code === 'ECONNREFUSED') return;
    console.error('[vite proxy error]', err.message);
  });
};

// Keep Vite's own HTTP server keepAliveTimeout above Express's 65s header so clients/proxies
// never reuse a socket after Vite's default 5s timeout closes it.
const keepAliveServerPlugin = () => ({
  name: 'atelier-keepalive-server',
  configureServer(server) {
    if (server.httpServer) {
      server.httpServer.keepAliveTimeout = 70000;
      server.httpServer.headersTimeout = 71000;
    }
  },
});

// Proxy API, WebSocket, and uploaded assets to Express backend
export default defineConfig({
  plugins: [react(), keepAliveServerPlugin()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        agent: noKeepAliveAgent,
        configure: attachProxyDiagnostics,
      },
      '/uploads': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        agent: noKeepAliveAgent,
        configure: attachProxyDiagnostics,
      },
      '/ws': {
        target: 'ws://127.0.0.1:5000',
        ws: true,
        changeOrigin: true,
        configure: attachProxyDiagnostics,
      },
    },
  },
});
