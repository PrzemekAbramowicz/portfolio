import { readFile } from 'node:fs/promises';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { site } from './src/content/site.js';

const contactRoute = '^/contact\\.php(?:\\?|$)';
const contactProxy = {
    [contactRoute]: {
        target: site.origin,
        changeOrigin: true,
        headers: { origin: site.origin },
        proxyTimeout: 12000,
        configure(proxy) {
            proxy.on('proxyReq', request => {
                request.removeHeader('cookie');
                request.removeHeader('authorization');
                request.removeHeader('referer');
            });
        },
    },
};

function guardLocalContact(server) {
    server.middlewares.use((request, response, next) => {
        if (request.url.split('?')[0] !== '/contact.php') return next();

        const localHost = /^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/i;
        const localAddresses = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];
        const host = request.headers.host ?? '';
        const protocol = request.socket.encrypted ? 'https' : 'http';
        const localRequest = localAddresses.includes(request.socket.remoteAddress) && localHost.test(host) &&
            request.headers.origin === `${protocol}://${host}`;

        if (request.method === 'POST' && localRequest) return next();
        const status = request.method === 'POST' ? 403 : 405;
        if (status === 405) response.setHeader('Allow', 'POST');
        response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        response.end('{"ok":false}');
    });
}

function renderDevPage(server) {
    server.middlewares.use(async (request, response, next) => {
        const path = new URL(request.url, 'http://localhost').pathname;
        if (!request.headers.accept?.includes('text/html') || (/\.[^/]+$/.test(path) && path !== '/404.html')) return next();
        try {
            const [{ renderDocument }, template] = await Promise.all([
                server.ssrLoadModule('/src/render.jsx'),
                readFile(new URL('./index.html', import.meta.url), 'utf8'),
            ]);
            const transformed = await server.transformIndexHtml(path, template);
            const { status, html } = renderDocument(transformed, path, true);
            response.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
            response.end(html);
        } catch (error) {
            server.ssrFixStacktrace(error);
            next(error);
        }
    });
}

export default defineConfig({
    appType: 'mpa',
    server: { proxy: contactProxy },
    preview: { proxy: contactProxy },
    plugins: [
        react(),
        { name: 'local-contact', configureServer: guardLocalContact, configurePreviewServer: guardLocalContact },
        { name: 'render-service-pages', configureServer: renderDevPage },
    ],
});
