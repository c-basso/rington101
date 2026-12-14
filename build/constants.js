const fs = require('fs');
const path = require('path');

const SITE_URL = "https://rington101.com/";
const APP_ID = '6742054029';
/** App Store listing, the same for all locales: JSON-LD, llms.txt, site.webmanifest. */
const APP_STORE_URL = `https://apps.apple.com/app/id${APP_ID}`;
/**
 * The App Store link on the pages: a campaign link, so App Store Connect → Acquisition → Campaigns shows the
 * downloads that came from the site (`pt` = provider token of the developer account, `ct` = campaign name).
 * Every link is its own campaign, `<language>_<page>_<place>`: `en_home_hero`, `en_hub_header`, `de_home_final`,
 * `en_g_mp3_final` (a guide: `ct` in its JSON). The tool fills `{lang}`; `{page_key}` and the place are filled in the
 * templates (`{{header.download_url|fill:place=hero|attr}}`). Apple keeps at most 40 characters of `ct`.
 */
const APP_STORE_PROVIDER_TOKEN = '118672082';
const APP_STORE_CAMPAIGN_URL = `https://apps.apple.com/app/apple-store/id${APP_ID}?pt=${APP_STORE_PROVIDER_TOKEN}&ct={lang}_{page_key}_{place}&mt=8`;
const LLMS_TXT_PATH = 'llms.txt';
const LLMS_TXT_URL = `${SITE_URL}${LLMS_TXT_PATH}`;
const FOOTER_PRIVACY_URL = '/privacy.html';
const FOOTER_TERMS_URL = '/terms.html';

const DEFAULT_LANGUAGE = 'en';

const LANGUAGES = [
    DEFAULT_LANGUAGE,
    'de',
    'es',
    'fr',
    'it',
    'ko',
    'nl',
    'pl',
    'pt',
    'ro',
    'ru',
    'th',
    'tr',
    'uk',
    'vi',
];

/**
 * Guide (long-tail SEO) pages: one JSON per guide — build/guides/<slug>.json for the default language,
 * build/guides/<lang>/<slug>.json for the others — rendered with build/guide-template.html.
 */
const GUIDES_DIR = path.join(__dirname, 'guides');
const GUIDES_URL_PREFIX = `${SITE_URL}guides/`;

/** Language endonyms for the footer language list (names of languages, not UI copy). */
const LANGUAGE_NATIVE_NAMES = {
    en: 'English',
    de: 'Deutsch',
    es: 'Español',
    fr: 'Français',
    it: 'Italiano',
    ko: '한국어',
    nl: 'Nederlands',
    pl: 'Polski',
    pt: 'Português',
    ro: 'Română',
    ru: 'Русский',
    th: 'ไทย',
    tr: 'Türkçe',
    uk: 'Українська',
    vi: 'Tiếng Việt'
};

const HREFLANG_BY_CODE = {
    cn: 'zh-CN',
    jp: 'ja'
};

const URLS = LANGUAGES.map((code) => ({
    code,
    hreflang: HREFLANG_BY_CODE[code] || code,
    lang: code, // backward-compatible alias for existing build scripts
    url: code === DEFAULT_LANGUAGE ? SITE_URL : `${SITE_URL}${code}/`
}));

const ADDITIONAL_URLS = [
    LLMS_TXT_URL
];

// Expected JSON-LD types that should be present on each generated page.
// Keep this list in sync with the structured data scripts of the landing templates (build/partials/).
// Note: MobileApplication is a subtype of SoftwareApplication and is acceptable
const EXPECTED_JSON_LD_TYPES = [
    'MobileApplication', // or 'SoftwareApplication' - MobileApplication is more specific
    'Organization',
    'WebSite',
    'HowTo',
    'FAQPage',
    'WebPage',
    'BreadcrumbList'
];

const INDEX_NOW_KEY = 'AYFKfXdneKb39d9QrphuXiNrWjpfe1';

const AUTHOR = 'c-basso';
const THEME_COLOR = '#0b0b0f';

/** App Store rating: JSON-LD aggregateRating and llms.txt. Keep in step with `download.card.rating` in en.json. */
const SOFTWARE_APPLICATION_AGGREGATE_RATING = {
    '@type': 'AggregateRating',
    ratingValue: '4.5',
    ratingCount: '4',
    bestRating: '5',
    worstRating: '1'
};

/** JSON-LD shared by every language; the locale JSON adds or overrides the rest. */
const STRUCTURED_DATA = {
    software_application: {
        '@context': 'https://schema.org',
        '@type': 'MobileApplication',
        inLanguage: [...LANGUAGES],
        operatingSystem: 'iOS 18.6 or later',
        applicationCategory: 'MusicApplication',
        image: `${SITE_URL}img/icon-512.png`,
        screenshot: [
            `${SITE_URL}img/screenshots/01-share-from-photos.webp`,
            `${SITE_URL}img/screenshots/02-sound-library.webp`,
            `${SITE_URL}img/screenshots/03-trim-video.webp`,
            `${SITE_URL}img/screenshots/04-export-ringtone.webp`,
            `${SITE_URL}img/screenshots/05-boost-volume-save.webp`,
            `${SITE_URL}img/screenshots/06-projects.webp`
        ],
        softwareVersion: '1.2.0',
        datePublished: '2025-05-12',
        contentRating: '4+',
        featureList: [
            'Make a ringtone from any song in your library',
            'Create ringtones from video clips',
            'Trim and edit the perfect 20–30-second clip',
            'Set custom notification sounds and alarm tones',
            'Boost volume and improve quality',
            'Free ringtone sound library',
            'Works offline'
        ],
        offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
            category: 'Free',
            availability: 'https://schema.org/InStock',
            url: APP_STORE_URL
        },
        publisher: {
            '@type': 'Organization',
            name: AUTHOR,
            url: SITE_URL
        },
        sameAs: [APP_STORE_URL]
    },
    organization: {
        '@type': 'Organization',
        '@id': `${SITE_URL}#organization`,
        name: AUTHOR,
        url: SITE_URL,
        logo: `${SITE_URL}img/logo.webp`,
        sameAs: [APP_STORE_URL]
    },
    // HowTo built from the visible steps (`steps` in the locale JSON)
    howto: {
        tool: [
            { '@type': 'HowToTool', name: 'MP3 Ringtone Maker by RingTon101' },
            { '@type': 'HowToTool', name: 'GarageBand for iOS' }
        ]
    }
};

/** Site-wide meta, the same on every page: `meta.*` in the templates. */
const SHARED_SITE_META = {
    author: AUTHOR,
    app_store_id: String(APP_ID),
    theme_color: THEME_COLOR,
    apple_mobile_web_app_status_bar_style: 'black-translucent',
    app_store_origin: new URL(APP_STORE_URL).origin,
    og_image_width: '1200',
    og_image_height: '630',
    og_type: 'website',
    twitter_card: 'summary_large_image',
    twitter_image_width: '1200',
    twitter_image_height: '630',
    twitter_site: '@cbasso',
    twitter_creator: '@cbasso',
    // Footer language list on guide pages (home pages use `meta.language_links`)
    site_languages: URLS.map(({ code, hreflang, url }) => ({ hreflang, url, name: LANGUAGE_NATIVE_NAMES[code] || code })),
    // `{languages}` in the llms.txt facts of en.json
    languages: LANGUAGES.join(', ')
};

/*
 * Guide API read by the shared page generator (website-deploy: build, sitemap, validate).
 * A language has guides when it has guide JSON files (see GUIDES_DIR).
 */
const ROOT_DIR = path.join(__dirname, '..');

/** Guide slugs of a language in display order (`priority` in the guide JSON, then slug). */
function getGuideSlugs(lang = DEFAULT_LANGUAGE) {
    const dir = lang === DEFAULT_LANGUAGE ? GUIDES_DIR : path.join(GUIDES_DIR, lang);
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
        .filter((file) => file.endsWith('.json'))
        .map((file) => {
            const guide = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
            return { slug: file.replace(/\.json$/, ''), priority: Number.isFinite(guide.priority) ? guide.priority : 100 };
        })
        .sort((a, b) => a.priority - b.priority || a.slug.localeCompare(b.slug))
        .map(({ slug }) => slug);
}

/** URL of the all-guides hub: `/guides/` or `/<lang>/guides/`. */
function guideHubUrl(lang = DEFAULT_LANGUAGE) {
    return lang === DEFAULT_LANGUAGE ? GUIDES_URL_PREFIX : `${SITE_URL}${lang}/guides/`;
}

function guideUrlForSlug(slug, lang = DEFAULT_LANGUAGE) {
    return `${guideHubUrl(lang)}${slug}/`;
}

function guideHubOutputPath(lang = DEFAULT_LANGUAGE) {
    return path.join(ROOT_DIR, lang === DEFAULT_LANGUAGE ? '' : lang, 'guides', 'index.html');
}

function guideOutputPathFor(slug, lang = DEFAULT_LANGUAGE) {
    return path.join(ROOT_DIR, lang === DEFAULT_LANGUAGE ? '' : lang, 'guides', slug, 'index.html');
}

const GUIDES_HUB_URL = guideHubUrl(DEFAULT_LANGUAGE);
const GUIDE_LANGUAGES = LANGUAGES.filter((lang) => getGuideSlugs(lang).length > 0);
const GUIDE_HUBS = GUIDE_LANGUAGES.map((lang) => ({ lang, url: guideHubUrl(lang), outputPath: guideHubOutputPath(lang) }));
const GUIDE_URLS = GUIDE_LANGUAGES.flatMap((lang) =>
    getGuideSlugs(lang).map((slug) => ({ slug, lang, url: guideUrlForSlug(slug, lang), outputPath: guideOutputPathFor(slug, lang) }))
);

const withHreflang = ({ lang, url }) => ({ lang, hreflang: HREFLANG_BY_CODE[lang] || lang, url });

/** Language versions of one guide (the page itself included). */
function getGuideAlternates(slug) {
    return GUIDE_URLS.filter((guide) => guide.slug === slug).map(withHreflang);
}

function getGuideHubAlternates() {
    return GUIDE_HUBS.map(withHreflang);
}

// JSON-LD every guide page / the guides hub must carry.
const EXPECTED_GUIDE_JSON_LD_TYPES = ['Article', 'HowTo', 'FAQPage', 'BreadcrumbList', 'MobileApplication'];
const EXPECTED_GUIDES_HUB_JSON_LD_TYPES = ['CollectionPage', 'ItemList', 'BreadcrumbList', 'MobileApplication'];

module.exports = {
    SITE_URL,
    APP_ID,
    APP_STORE_URL,
    APP_STORE_CAMPAIGN_URL,
    LLMS_TXT_PATH,
    LLMS_TXT_URL,
    FOOTER_PRIVACY_URL,
    FOOTER_TERMS_URL,
    URLS,
    LANGUAGE_NATIVE_NAMES,
    DEFAULT_LANGUAGE,
    LANGUAGES,
    GUIDES_DIR,
    GUIDES_URL_PREFIX,
    GUIDES_HUB_URL,
    GUIDE_LANGUAGES,
    GUIDE_HUBS,
    GUIDE_URLS,
    getGuideSlugs,
    guideHubUrl,
    guideUrlForSlug,
    guideHubOutputPath,
    guideOutputPathFor,
    getGuideAlternates,
    getGuideHubAlternates,
    EXPECTED_JSON_LD_TYPES,
    EXPECTED_GUIDE_JSON_LD_TYPES,
    EXPECTED_GUIDES_HUB_JSON_LD_TYPES,
    INDEX_NOW_KEY,
    ADDITIONAL_URLS,
    SHARED_SITE_META,
    STRUCTURED_DATA,
    SOFTWARE_APPLICATION_AGGREGATE_RATING
};
