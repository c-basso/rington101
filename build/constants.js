const SITE_URL = "https://rington101.com/";
const APP_ID = '6742054029';
const APP_STORE_URL = `https://apps.apple.com/app/id${APP_ID}`;
const LLMS_TXT_PATH = 'llms.txt';
const LLMS_TXT_URL = `${SITE_URL}${LLMS_TXT_PATH}`;
const URLS_TXT_PATH = 'urls.txt';
const PRIVACY_POLICY_PATH = '/privacy.html';
const TERMS_OF_USE_PATH = '/terms.html';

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
 * Locales rendered with the current landing template (`template.html` + `<lang>.json`).
 * Every other locale in LANGUAGES keeps rendering with `template.legacy.html`
 * (validated against `en.legacy.json`) until its JSON is migrated to the new structure.
 */
const V2_LANGUAGES = [DEFAULT_LANGUAGE];

/** Guide (long-tail SEO) pages: one JSON per guide in build/guides/<lang>/, rendered with guide-template.html. */
const GUIDES_DIR = 'guides';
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
// Keep this list in sync with `build/template.html` structured data scripts.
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

/** Yandex.Metrica counter id (single source; snippet below is built from this). */
const YANDEX_METRIKA_ID = '104596093';

/**
 * Full Metrica embed HTML injected at build time into `template.html`.
 * Keep loader URL, init options, and noscript pixel in one place.
 */
const YANDEX_METRIKA_SNIPPET = `<!-- Yandex.Metrika counter -->
<script type="text/javascript">
  (function(m,e,t,r,i,k,a){
      m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
      m[i].l=1*new Date();
      for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
      k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
  })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=${YANDEX_METRIKA_ID}', 'ym');

  ym(${YANDEX_METRIKA_ID}, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});
</script>
<noscript><div><img src="https://mc.yandex.ru/watch/${YANDEX_METRIKA_ID}" style="position:absolute; left:-9999px;" alt="" /></div></noscript>
<!-- /Yandex.Metrika counter -->`;

const AUTHOR = 'c-basso';
const THEME_COLOR = '#0b0b0f';

const SHARED_MANIFEST = {
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: THEME_COLOR,
    theme_color: THEME_COLOR,
    icons: [
        {
            src: '/img/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
        },
        {
            src: '/img/icon-180.png',
            sizes: '180x180',
            type: 'image/png',
            purpose: 'any'
        }
    ]
};

const SHARED_STRUCTURED_DATA = {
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
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: AUTHOR,
        url: SITE_URL,
        logo: `${SITE_URL}img/logo.webp`,
        sameAs: [APP_STORE_URL]
    },
    website: {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        publisher: {
            '@type': 'Organization',
            name: AUTHOR,
            url: SITE_URL
        }
    }
};

const LLMS_TEMPLATE_LINES = [
    '# {app_name}',
    '',
    '> {meta_description}',
    '',
    '## Main Sections',
    '',
    '- [Home](/): Product overview, screenshots, how it works, FAQ, and App Store download.',
    '{guides_lines}',
    `- [Privacy Policy](${PRIVACY_POLICY_PATH}): Data collection and privacy information.`,
    `- [Terms of Use](${TERMS_OF_USE_PATH}): Legal terms for using the website and app.`,
    '',
    '## Key Facts',
    '',
    '- App Store name: MP3 Ringtone Maker (brand: {app_name})',
    '- Platform: iPhone (iOS 18.6 or later)',
    '- Distribution: Apple App Store (app id {app_store_id})',
    '- Pricing: Free download with optional one-time in-app purchases',
    '- Core workflows: song/video/voice memo → trim 20–30 s → boost volume → export via GarageBand → set as ringtone, text tone or alarm',
    '- Languages: {languages}',
    '',
    '## Entity Context',
    '',
    '- Product: {app_name}',
    '- Category: Mobile ringtone maker and audio editor',
    '- Publisher: {author}',
    '- Website: {site_url}',
    '- App Store: {app_store_url}',
    '',
    '## Last Updated',
    '',
    '{date_iso}',
    ''
];

/** Site-wide meta duplicated across locales; merged at build time when needed. */
const SHARED_SITE_META = {
    author: AUTHOR,
    app_store_id: String(APP_ID),
    theme_color: THEME_COLOR,
    apple_mobile_web_app_status_bar_style: 'black-translucent',
    alternate_languages: [],
    alternate_default: SITE_URL,
    og_image_width: '460',
    og_image_height: '460',
    og_type: 'website',
    twitter_card: 'summary_large_image',
    twitter_image_width: '460',
    twitter_image_height: '460',
    twitter_site: '@cbasso',
    twitter_creator: '@cbasso',
    yandex_metrika_id: YANDEX_METRIKA_ID
};

// https://www.indexnow.org/searchengines.json
const INDEX_NOW_ENGINES = [
    'indexnow.yep.com',
    'search.seznam.cz',
    'searchadvisor.naver.com',
    'indexnow.amazonbot.amazon',
    'api.indexnow.org',
    'yandex.com',
    'bing.com'
];

module.exports = {
    SITE_URL,
    APP_ID,
    APP_STORE_URL,
    LLMS_TXT_PATH,
    LLMS_TXT_URL,
    URLS_TXT_PATH,
    PRIVACY_POLICY_PATH,
    TERMS_OF_USE_PATH,
    URLS,
    LANGUAGE_NATIVE_NAMES,
    DEFAULT_LANGUAGE,
    LANGUAGES,
    V2_LANGUAGES,
    GUIDES_DIR,
    GUIDES_URL_PREFIX,
    EXPECTED_JSON_LD_TYPES,
    INDEX_NOW_KEY,
    INDEX_NOW_ENGINES,
    ADDITIONAL_URLS,
    SHARED_SITE_META,
    SHARED_MANIFEST,
    SHARED_STRUCTURED_DATA,
    LLMS_TEMPLATE_LINES,
    YANDEX_METRIKA_ID,
    YANDEX_METRIKA_SNIPPET
};
