const fs = require('fs');
const path = require('path');

const { GUIDES_DIR, GUIDES_URL_PREFIX, SITE_URL, DEFAULT_LANGUAGE } = require('../constants');

/**
 * Guide pages are long-tail SEO articles. Each guide is one JSON file in
 * build/guides/<lang>/<slug>.json (all copy lives in JSON, see AGENTS.md).
 * This module loads them and renders the JSON "blocks" into HTML.
 */

function guidesDirFor(lang) {
    return path.join(__dirname, '..', GUIDES_DIR, lang);
}

function guideUrl(slug) {
    return `${GUIDES_URL_PREFIX}${slug}/`;
}

/** Canonical URL of the all-guides hub (`/guides/` or `/<lang>/guides/`). */
function guidesIndexUrl(lang) {
    return lang === DEFAULT_LANGUAGE || !lang
        ? GUIDES_URL_PREFIX
        : `${SITE_URL}${lang}/guides/`;
}

/** Site-relative path of the all-guides hub. */
function guidesIndexPath(lang) {
    return lang === DEFAULT_LANGUAGE || !lang ? '/guides/' : `/${lang}/guides/`;
}

/** Site-relative path of one guide article. */
function guidePath(slug, lang) {
    return `${guidesIndexPath(lang)}${slug}/`;
}

function guideCard(guide, lang) {
    return {
        title: guide.card?.title || guide.h1,
        dek: guide.card?.dek || guide.meta?.description || '',
        href: guidePath(guide.slug, lang),
        url: guide.url,
        eyebrow: guide.eyebrow || '',
        num: String(guide.order ?? 0).padStart(2, '0')
    };
}

function loadGuides(lang) {
    const dir = guidesDirFor(lang);
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
        .filter((f) => f.endsWith('.json'))
        .map((f) => {
            const guide = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
            const slug = guide.slug || f.replace(/\.json$/, '');
            if (!/^[a-z0-9-]+$/.test(slug)) {
                throw new Error(`Guide slug must be lowercase kebab-case: ${slug}`);
            }
            return { ...guide, slug, url: guideUrl(slug), file: f };
        })
        .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.slug.localeCompare(b.slug));
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function stripHtml(value) {
    if (typeof value !== 'string') return value;
    return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Render one content block. `html` fields are trusted, locale-controlled fragments. */
function renderBlock(block, ctx) {
    switch (block.type) {
        case 'p':
            return `<p>${block.html}</p>`;
        case 'h3':
            return `<h3${block.id ? ` id="${escapeHtml(block.id)}"` : ''}>${escapeHtml(block.text)}</h3>`;
        case 'ul':
            return `<ul class="guide-list">${block.items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
        case 'steps':
            return `<ol class="steps">${block.items.map((s) => `
              <li class="step">
                <span class="step-num" aria-hidden="true"></span>
                <div class="step-body">
                  <h3 class="step-title">${escapeHtml(s.title)}</h3>
                  <p>${s.text}</p>
                </div>
              </li>`).join('')}</ol>`;
        case 'tip':
        case 'warn':
            return `<aside class="callout ${block.type}" role="note">${block.title ? `<strong>${escapeHtml(block.title)}</strong> ` : ''}${block.html}</aside>`;
        case 'img':
            return `<figure class="guide-figure">
              <img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt)}" width="${escapeHtml(block.width || 600)}" height="${escapeHtml(block.height || 1298)}" loading="lazy" decoding="async" />
              ${block.caption ? `<figcaption>${block.caption}</figcaption>` : ''}
            </figure>`;
        case 'table':
            return `<div class="table-wrap"><table class="compare-table">
              <thead><tr>${block.head.map((h) => `<th scope="col">${escapeHtml(h)}</th>`).join('')}</tr></thead>
              <tbody>${block.rows.map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${c}</th>` : `<td>${c}</td>`)).join('')}</tr>`).join('')}</tbody>
            </table></div>`;
        case 'cta':
            return `<div class="inline-cta">
              <div>
                <strong>${escapeHtml(block.title || ctx.cta.title)}</strong>
                <p>${block.text || ctx.cta.text}</p>
              </div>
              <a class="btn" href="${escapeHtml(ctx.download_url)}" rel="noopener noreferrer" target="_blank" aria-label="${escapeHtml(ctx.cta.aria)}">${escapeHtml(block.button || ctx.cta.button)}</a>
            </div>`;
        default:
            throw new Error(`Unknown guide block type: ${block.type}`);
    }
}

function renderGuideBody(guide, ctx) {
    return guide.sections.map((section) => `
      <section class="guide-section" id="${escapeHtml(section.id)}">
        <h2>${escapeHtml(section.h2)}</h2>
        ${section.blocks.map((b) => renderBlock(b, ctx)).join('\n')}
      </section>`).join('\n');
}

/** Collect every step (in order) for HowTo structured data. */
function collectHowToSteps(guide) {
    const steps = [];
    for (const section of guide.sections) {
        for (const block of section.blocks) {
            if (block.type === 'steps') {
                for (const s of block.items) {
                    steps.push({
                        '@type': 'HowToStep',
                        name: stripHtml(s.title),
                        text: stripHtml(s.text),
                        url: `${guide.url}#${section.id}`
                    });
                }
            }
        }
    }
    return steps;
}

module.exports = {
    loadGuides,
    guideUrl,
    guidesIndexUrl,
    guidesIndexPath,
    guidePath,
    guideCard,
    renderGuideBody,
    collectHowToSteps,
    stripHtml,
    escapeHtml
};
