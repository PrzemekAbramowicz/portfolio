import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const target = process.argv[2];
const mode = target === 'hostido' ? 'hostido' : 'production';
const base = target === 'pages' ? '/portfolio/' : '/';

await build({ base, mode });
await build({ configFile: false, base, mode, plugins: [react()], build: {
    ssr: 'src/render.jsx', outDir: 'dist-ssr', emptyOutDir: true, copyPublicDir: false, minify: false,
} });

const { renderDocument, pagePaths, sitemap, robots } = await import('../dist-ssr/render.js');
const template = await readFile('dist/index.html', 'utf8');

for (const path of pagePaths) {
    const file = path.endsWith('/') ? `dist${path}index.html` : `dist${path}`;
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, renderDocument(template, path, target === 'pages').html);
}

await Promise.all([
    writeFile('dist/sitemap.xml', sitemap()),
    writeFile('dist/robots.txt', robots),
    ...(mode === 'hostido' ? [copyFile('server/hostido/.htaccess', 'dist/.htaccess'), copyFile('server/hostido/contact.php', 'dist/contact.php')] : []),
]);

console.log(`Wygenerowano ${pagePaths.length - 1} podstron HTML i stronę błędu 404 (${target ?? 'static'}).`);
