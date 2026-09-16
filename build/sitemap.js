const fs = require('fs');
const path = require('path');

const { SITE_URL, URLS, DEFAULT_LANGUAGE, ADDITIONAL_URLS, V2_LANGUAGES } = require('./constants');
const { loadGuides, guidesIndexUrl } = require('./lib/guides');

function escapeXml(value) {
    if (value == null) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function sitemapUrlForRobots() {
    const base = SITE_URL.replace(/\/?$/, '');
    return `${base}/sitemap.xml`;
}

function isHtmlLikeUrl(url) {
    if (!url || typeof url !== 'string') return false;
    // Keep canonical page URLs in sitemap; skip plain-text/helper endpoints such as llms.txt.
    return !/\/[^/]+\.[a-z0-9]+$/i.test(url) || /\.html?$/i.test(url);
}

(function main() {
    const sitemapPath = path.join(__dirname, '..', 'sitemap.xml');
    const robotsPath = path.join(__dirname, '..', 'robots.txt');

    const lastmod = new Date().toISOString().slice(0, 10);
    const defaultUrl =
        URLS.find(({ lang }) => lang === DEFAULT_LANGUAGE)?.url ?? SITE_URL;

    const localizedLocs = new Set(URLS.map(({ url }) => url));

    const lines = [];
    lines.push('<?xml version="1.0" encoding="UTF-8"?>');
    lines.push('<urlset');
    lines.push('  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    lines.push('  xmlns:xhtml="http://www.w3.org/1999/xhtml">');
    lines.push('');

    for (const { url: loc } of URLS) {
        lines.push('  <url>');
        lines.push(`    <loc>${escapeXml(loc)}</loc>`);
        lines.push(`    <lastmod>${lastmod}</lastmod>`);
        for (const { lang, hreflang, url } of URLS) {
            lines.push(
                `    <xhtml:link rel="alternate" hreflang="${escapeXml(hreflang || lang)}" href="${escapeXml(url)}" />`
            );
        }
        lines.push(
            `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(defaultUrl)}" />`
        );
        lines.push('    <priority>1.0</priority>');
        lines.push('  </url>');
        lines.push('');
    }

    // Guide pages (currently default-language only; other v2 locales get /<lang>/guides/<slug>/).
    for (const lang of V2_LANGUAGES) {
        const guides = loadGuides(lang);
        if (guides.length === 0) continue;

        const indexLoc = guidesIndexUrl(lang);
        lines.push('  <url>');
        lines.push(`    <loc>${escapeXml(indexLoc)}</loc>`);
        lines.push(`    <lastmod>${lastmod}</lastmod>`);
        lines.push('    <changefreq>weekly</changefreq>');
        lines.push('    <priority>0.9</priority>');
        lines.push('  </url>');
        lines.push('');

        for (const guide of guides) {
            const loc = lang === DEFAULT_LANGUAGE
                ? guide.url
                : guide.url.replace(SITE_URL, `${SITE_URL}${lang}/`);
            lines.push('  <url>');
            lines.push(`    <loc>${escapeXml(loc)}</loc>`);
            lines.push(`    <lastmod>${escapeXml(guide.updated || lastmod)}</lastmod>`);
            lines.push('    <changefreq>monthly</changefreq>');
            lines.push('    <priority>0.8</priority>');
            lines.push('  </url>');
            lines.push('');
        }
    }

    for (const extra of ADDITIONAL_URLS || []) {
        if (!extra || localizedLocs.has(extra) || !isHtmlLikeUrl(extra)) continue;
        lines.push('  <url>');
        lines.push(`    <loc>${escapeXml(extra)}</loc>`);
        lines.push(`    <lastmod>${lastmod}</lastmod>`);
        lines.push('    <changefreq>monthly</changefreq>');
        lines.push('    <priority>0.5</priority>');
        lines.push('  </url>');
        lines.push('');
    }

    lines.push('</urlset>');

    fs.writeFileSync(sitemapPath, lines.join('\n') + '\n', 'utf8');
    console.log('✅ Successfully built sitemap.xml');
    console.log(`📁 Output saved to: ${sitemapPath}`);
    console.log();

    const sitemapAbsolute = sitemapUrlForRobots();
    const robots = [
        'User-agent: *',
        'Allow: /',
        '',
        `Sitemap: ${sitemapAbsolute}`,
        ''
    ].join('\n');

    fs.writeFileSync(robotsPath, robots, 'utf8');
    console.log('✅ Successfully built robots.txt');
    console.log(`📁 Output saved to: ${robotsPath}`);
    console.log();
})();
