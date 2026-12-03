import { renderToStaticMarkup } from 'react-dom/server';
import App from './App';
import { site } from './content/site';
import { pages, notFoundPage, resolvePage } from './content/routes';

const organizationId = `${site.origin}/#przemyslaw-abramowicz`;
const absolute = path => `${site.origin}${path}`;

function schemaFor(page, canonical, title) {
    const publisher = { '@id': organizationId };
    return { '@context': 'https://schema.org', '@graph': [
        { '@type': 'WebSite', '@id': `${canonical}#website`, url: canonical, name: site.brand, inLanguage: 'pl', publisher },
        { '@type': 'Person', '@id': organizationId, name: site.name, url: canonical, jobTitle: site.jobTitle, sameAs: [site.linkedin, site.github] },
        { '@type': 'WebPage', '@id': `${canonical}#webpage`, url: canonical, name: title, description: page.description, inLanguage: 'pl',
            isPartOf: { '@id': `${canonical}#website` }, mainEntity: publisher },
    ] };
}

function metadata(page, noindex) {
    const title = `${page.title} | ${site.brand}`;
    const canonical = absolute(page.path);
    const validPage = page.kind !== 'notFound';
    const schema = validPage ? JSON.stringify(schemaFor(page, canonical, title)).replace(/</g, '\\u003c') : undefined;
    const ogImage = absolute('/img/og-portfolio.jpg?v=2');

    return renderToStaticMarkup(<>
        <title>{title}</title>
        <meta name="description" content={page.description} />
        {(noindex || !validPage) && <meta name="robots" content="noindex, follow" />}
        {validPage && <>
            <link rel="canonical" href={canonical} />
            <meta property="og:type" content="website" />
            <meta property="og:site_name" content={site.brand} />
            <meta property="og:locale" content="pl_PL" />
            <meta property="og:url" content={canonical} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={page.description} />
            <meta property="og:image" content={ogImage} />
            <meta property="og:image:type" content="image/jpeg" />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta property="og:image:alt" content="Przemysław Abramowicz. Strony, które robią wrażenie." />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:image" content={ogImage} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
        </>}
    </>);
}

export function renderDocument(template, path, noindex = false) {
    const page = resolvePage(path);
    return {
        status: page.kind === 'notFound' ? 404 : 200,
        html: template.replace('<!--page-head-->', () => metadata(page, noindex))
            .replace('<!--page-body-->', () => renderToStaticMarkup(<App page={page} />)),
    };
}

export const pagePaths = [...pages.map(page => page.path), notFoundPage.path];

export function sitemap() {
    const escapeXml = value => value.replace(/[<>&"']/g, char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char]);
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(({ path }) => `  <url><loc>${escapeXml(absolute(path))}</loc></url>`).join('\n')}\n</urlset>\n`;
}

export const robots = `User-agent: *\nAllow: /\nSitemap: ${absolute('/sitemap.xml')}\n`;
