const fs = require('fs');
const path = require('path');
const { readImageDimensions } = require('./lib/imageDimensions');

const {
    URLS,
    SITE_URL,
    DEFAULT_LANGUAGE,
    LANGUAGES,
    APP_ID,
    APP_STORE_URL,
    LLMS_TXT_PATH,
    PRIVACY_POLICY_PATH,
    TERMS_OF_USE_PATH,
    ADDITIONAL_URLS,
    SHARED_SITE_META,
    SHARED_MANIFEST,
    SHARED_STRUCTURED_DATA,
    LLMS_TEMPLATE_LINES,
    YANDEX_METRIKA_SNIPPET
} = require('./constants');

function getRequiredString(obj, keyPath) {
    const keys = keyPath.split('.');
    let value = obj;

    for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
            value = value[k];
        } else {
            throw new Error(`Missing required localized field: ${keyPath}`);
        }
    }

    if (typeof value !== 'string' || value.trim() === '') {
        throw new Error(`Localized field must be non-empty string: ${keyPath}`);
    }

    return value;
}

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function deepMerge(base, override) {
    if (!isPlainObject(base)) {
        return JSON.parse(JSON.stringify(override));
    }
    if (!isPlainObject(override)) {
        return JSON.parse(JSON.stringify(base));
    }

    const result = JSON.parse(JSON.stringify(base));
    for (const [key, value] of Object.entries(override)) {
        if (isPlainObject(value) && isPlainObject(result[key])) {
            result[key] = deepMerge(result[key], value);
        } else {
            result[key] = JSON.parse(JSON.stringify(value));
        }
    }
    return result;
}

function collectMissingPaths(base, candidate, currentPath = '') {
    const missing = [];

    if (Array.isArray(base)) {
        if (!Array.isArray(candidate)) {
            missing.push(currentPath || '(root)');
            return missing;
        }
        const sharedLength = Math.min(base.length, candidate.length);
        for (let i = 0; i < sharedLength; i += 1) {
            const nextPath = `${currentPath}[${i}]`;
            missing.push(...collectMissingPaths(base[i], candidate[i], nextPath));
        }
        return missing;
    }

    if (base !== null && typeof base === 'object') {
        if (candidate === null || typeof candidate !== 'object' || Array.isArray(candidate)) {
            missing.push(currentPath || '(root)');
            return missing;
        }
        for (const key of Object.keys(base)) {
            const nextPath = currentPath ? `${currentPath}.${key}` : key;
            if (!(key in candidate)) {
                missing.push(nextPath);
                continue;
            }
            missing.push(...collectMissingPaths(base[key], candidate[key], nextPath));
        }
        return missing;
    }

    if (candidate === undefined || candidate === null) {
        missing.push(currentPath || '(root)');
        return missing;
    }

    if (typeof base === 'string' && typeof candidate !== 'string') {
        missing.push(currentPath || '(root)');
    }

    return missing;
}

function getPreviewImageUrl(lang) {
    const relative = getPreviewImageRelativePath(lang);
    return `${SITE_URL}${relative}`;
}

function getPreviewImageRelativePath(lang) {
    const relative = lang === DEFAULT_LANGUAGE ? 'site_preview.png' : `${lang}/site_preview.png`;
    const rootPreview = 'site_preview.png';
    const rootPreviewAbsolute = path.join(__dirname, '..', rootPreview);
    const absolute = path.join(__dirname, '..', relative);
    return fs.existsSync(absolute)
        ? relative
        : fs.existsSync(rootPreviewAbsolute)
            ? rootPreview
            : 'img/logo.webp';
}

(async function() {
    const urlsPath = path.join(__dirname, '..', 'urls.txt');
    const manifestPath = path.join(__dirname, '..', 'site.webmanifest');
    const llmsTxtPath = path.join(__dirname, '..', LLMS_TXT_PATH);
    const defaultLocaleJsonPath = path.join(__dirname, `${DEFAULT_LANGUAGE}.json`);
    const defaultLocaleSource = JSON.parse(fs.readFileSync(defaultLocaleJsonPath, 'utf8'));
    const allUrls = new Set(URLS.map(({ url }) => url));
    let defaultLocaleData = null;


    for (const lang of LANGUAGES) {
        try {
            const htmlDir = path.join(__dirname, lang === DEFAULT_LANGUAGE ? '..' : `../${lang}/`);

            // Read the template and JSON files
            const templatePath = path.join(__dirname, 'template.html');
            const jsonPath = path.join(__dirname, `${lang}.json`);
            const outputPath = path.join(htmlDir, 'index.html');

            if (!fs.existsSync(htmlDir)) {
                fs.mkdirSync(htmlDir, { recursive: true });
            }
            
            const template = fs.readFileSync(templatePath, 'utf8');
            const localizedOverrides = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
            let data = localizedOverrides;
            if (lang !== DEFAULT_LANGUAGE) {
                const missingLocalePaths = collectMissingPaths(defaultLocaleSource, localizedOverrides);
                if (missingLocalePaths.length > 0) {
                    console.error(`❌ Locale validation failed for ${lang}.json`);
                    console.error(`Missing required localized fields (${missingLocalePaths.length}):`);
                    for (const missingPath of missingLocalePaths) {
                        console.error(`  - ${missingPath}`);
                    }
                    throw new Error(`Locale ${lang}.json is incomplete. Fill all required keys before build.`);
                }
                const fallbackBase = defaultLocaleData || defaultLocaleSource;
                data = deepMerge(fallbackBase, localizedOverrides);
            }
            
            // Add build timestamp for cache busting
            const buildTimestamp = Date.now();
            if (!data.meta) {
                data.meta = {};
            }
            data.meta = {
                ...(SHARED_SITE_META || {}),
                ...data.meta
            };
            data.meta.version = buildTimestamp;
            data.meta.alternate_default = SITE_URL;
            data.meta.alternate_languages = URLS;
            data.meta.app_store_origin = new URL(APP_STORE_URL).origin;
            data.meta.app_store_id = data.meta.app_store_id || String(APP_ID);
            const previewImageRelativePath = getPreviewImageRelativePath(lang);
            const previewImagePath = path.join(__dirname, '..', previewImageRelativePath);
            const previewImageUrl = getPreviewImageUrl(lang);
            const previewImageDimensions = await readImageDimensions(previewImagePath);
            data.meta.og_image = previewImageUrl;
            data.meta.twitter_image = previewImageUrl;
            data.meta.og_logo = previewImageUrl;
            data.meta.og_image_width = String(previewImageDimensions.width);
            data.meta.og_image_height = String(previewImageDimensions.height);
            data.meta.twitter_image_width = String(previewImageDimensions.width);
            data.meta.twitter_image_height = String(previewImageDimensions.height);
            data.meta.og_site_name = data.meta.og_site_name || data.header?.app_name || 'RingTon101';
            data.meta.og_locale = data.meta.og_locale || ({
                en: 'en_US',
                ru: 'ru_RU',
                es: 'es_ES',
                fr: 'fr_FR',
                de: 'de_DE',
                it: 'it_IT',
                pt: 'pt_PT',
                jp: 'ja_JP',
                ko: 'ko_KR',
                nl: 'nl_NL',
                pl: 'pl_PL',
                ro: 'ro_RO',
                th: 'th_TH',
                tr: 'tr_TR',
                uk: 'uk_UA',
                vi: 'vi_VN',
                cn: 'zh_CN'
            })[lang] || 'en_US';
            data.meta.html_lang = data.meta.html_lang || ({
                cn: 'zh-CN',
                jp: 'ja'
            })[lang] || data.meta.lang || 'en';
            data.meta.yandex_metrika_snippet = YANDEX_METRIKA_SNIPPET;

            const isoDate = new Date().toISOString().slice(0, 10);
            if (!data.footer) data.footer = {};
            data.footer.last_updated_iso = isoDate;
            if (!data.header) data.header = {};
            data.header.download_url = APP_STORE_URL;
            if (data.seo?.structured_data) {
                data.seo.structured_data.webpage = {
                    '@context': 'https://schema.org',
                    '@type': 'WebPage',
                    name: data.meta?.title,
                    url: data.meta?.canonical,
                    description: data.meta?.description,
                    dateModified: isoDate,
                    inLanguage: data.meta?.lang
                };
            }
            
            // Replace {year} placeholder in footer.copyright with current year
            const currentYear = new Date().getFullYear();
            if (data.footer && data.footer.copyright) {
                data.footer.copyright = data.footer.copyright.replace(/\{year\}/g, currentYear.toString());
            }
            if (data.footer && data.footer.line_simple) {
                data.footer.line_simple = data.footer.line_simple.replace(/\{year\}/g, currentYear.toString());
            }

            if (lang === DEFAULT_LANGUAGE) {
                defaultLocaleData = JSON.parse(JSON.stringify(data));
            }

            getRequiredString(data, 'meta.title');
            getRequiredString(data, 'meta.description');
            getRequiredString(data, 'meta.canonical');
            getRequiredString(data, 'header.download_url');
            getRequiredString(data, 'footer.privacy_link');
            getRequiredString(data, 'footer.terms_link');

            // Build JSON-LD objects from translation data to avoid hardcoded strings in template
            const stripHtml = (value) => {
                if (typeof value !== 'string') return value;
                return value
                    .replace(/<[^>]*>/g, ' ')
                    .replace(/\s+/g, ' ')
                    .trim();
            };

            if (!data.seo) data.seo = {};
            if (!data.seo.structured_data) data.seo.structured_data = {};
            if (!data.manifest || typeof data.manifest !== 'object') data.manifest = {};

            data.manifest = {
                ...(SHARED_MANIFEST || {}),
                ...data.manifest
            };

            // SoftwareApplication: inject canonical/download URL (language-specific)
            if (data.seo.structured_data.software_application && typeof data.seo.structured_data.software_application === 'object') {
                const defaults = SHARED_STRUCTURED_DATA?.software_application || {};
                const softwareApplication = data.seo.structured_data.software_application;
                softwareApplication.offers = {
                    ...(defaults.offers || {}),
                    ...(softwareApplication.offers || {})
                };
                softwareApplication.publisher = {
                    ...(defaults.publisher || {}),
                    ...(softwareApplication.publisher || {})
                };
                softwareApplication.sameAs = Array.isArray(softwareApplication.sameAs) && softwareApplication.sameAs.length > 0
                    ? softwareApplication.sameAs
                    : Array.isArray(defaults.sameAs) ? defaults.sameAs : [];
                data.seo.structured_data.software_application = {
                    ...defaults,
                    ...softwareApplication,
                    offers: softwareApplication.offers,
                    publisher: softwareApplication.publisher,
                    sameAs: softwareApplication.sameAs,
                    url: data.meta?.canonical,
                    downloadUrl: data.header?.download_url
                };
            }

            // WebSite: keep translation content, but ensure url matches canonical
            if (data.seo.structured_data.website && typeof data.seo.structured_data.website === 'object') {
                const defaults = SHARED_STRUCTURED_DATA?.website || {};
                const website = data.seo.structured_data.website;
                website.publisher = {
                    ...(defaults.publisher || {}),
                    ...(website.publisher || {})
                };
                data.seo.structured_data.website = {
                    ...defaults,
                    ...website,
                    publisher: website.publisher,
                    url: data.meta?.canonical
                };
            }

            if (data.seo.structured_data.organization && typeof data.seo.structured_data.organization === 'object') {
                const defaults = SHARED_STRUCTURED_DATA?.organization || {};
                const organization = data.seo.structured_data.organization;
                organization.sameAs = Array.isArray(organization.sameAs) && organization.sameAs.length > 0
                    ? organization.sameAs
                    : Array.isArray(defaults.sameAs) ? defaults.sameAs : [];
                data.seo.structured_data.organization = {
                    ...defaults,
                    ...organization,
                    sameAs: organization.sameAs,
                    url: data.meta?.canonical
                };
            }

            // HowTo: build steps from how_it_works.steps (strip HTML)
            if (data.seo.structured_data.howto && typeof data.seo.structured_data.howto === 'object') {
                if (Array.isArray(data.how_it_works?.steps)) {
                    data.seo.structured_data.howto.step = data.how_it_works.steps.map((s) => {
                        const step = {
                            "@type": "HowToStep",
                            "name": stripHtml(s?.title),
                            "text": stripHtml(s?.description)
                        };
                        if (s && typeof s.url === 'string' && s.url.trim()) {
                            step.url = s.url.trim();
                        }
                        return step;
                    });
                }
                // Ensure step is always an array
                if (!data.seo.structured_data.howto.step) {
                    data.seo.structured_data.howto.step = [];
                }
            }

            // FAQPage: build from seo.faq (strip HTML)
            if (Array.isArray(data.seo.faq)) {
                data.seo.structured_data.faqpage = {
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    "mainEntity": data.seo.faq.map((f) => ({
                        "@type": "Question",
                        "name": stripHtml(f?.question),
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": stripHtml(f?.answer)
                        }
                    }))
                };
            }

            // BreadcrumbList: use translated label + canonical
            data.seo.structured_data.breadcrumb_list = {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {
                        "@type": "ListItem",
                        "position": 1,
                        "name": data.seo.breadcrumb_home,
                        "item": data.meta?.canonical
                    }
                ]
            };
            
            // Function to get value from nested object path
            function getValue(obj, path) {
                const keys = path.split('.');
                let value = obj;
                
                for (const k of keys) {
                    if (value && typeof value === 'object' && k in value) {
                        value = value[k];
                    } else {
                        return undefined;
                    }
                }
                
                return value;
            }

            function escapeHtmlAttr(str) {
                if (typeof str !== 'string') return str;
                return str
                    .replace(/&/g, '&amp;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#39;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;');
            }
            
            // Function to get value from nested object path, checking context variables first
            function getValueFromContext(context, path) {
                // First try direct path (e.g., "content.sections" from root)
                let value = getValue(context, path);
                if (value !== undefined) {
                    return value;
                }
                
                // If path contains dots, try to resolve from context variables (for nested #each)
                // This handles cases like "section.list_items" where "section" is a variable from outer loop
                if (path.includes('.')) {
                    const parts = path.split('.');
                    const firstPart = parts[0];
                    
                    // Check if firstPart is a direct property in context (set by outer #each loop)
                    // This is the key: when we have nested #each, the outer loop sets variables like "section"
                    // in the mergedContext, so we need to check if firstPart exists as a direct property
                    if (firstPart in context) {
                        const firstValue = context[firstPart];
                        // Allow both objects and arrays (arrays are objects in JS, but we want to traverse them)
                        if (firstValue && typeof firstValue === 'object' && firstValue !== null) {
                            const restPath = parts.slice(1).join('.');
                            if (restPath) {
                                value = getValue(firstValue, restPath);
                                if (value !== undefined) {
                                    return value;
                                }
                            } else {
                                // If no rest path, return the object itself
                                return firstValue;
                            }
                        }
                    }
                }
                
                return undefined;
            }
            
            // Function to replace variables in template
            function replaceVariables(template, context) {
                // Match `{{key}}` but not Handlebars-style raw HTML `{{{ ... }}}` (triple braces).
                return template.replace(/\{\{(?!\{)([^}]+)\}\}(?!\})/g, (match, key) => {
                    const rawKey = key.trim();
                    
                    // Skip #each blocks and /each - these are handled by processEachBlocks
                    if (rawKey.startsWith('#each') || rawKey === '/each') {
                        return match; // Keep as-is, will be processed by processEachBlocks
                    }
                    
                    const [pathExpression, ...filters] = rawKey
                        .split('|')
                        .map(s => s.trim())
                        .filter(Boolean);

                    let value = getValue(context, pathExpression);
                    
                    if (value !== undefined) {
                        for (const filter of filters) {
                            if (filter === 'json') {
                                value = JSON.stringify(value);
                            } else if (filter === 'unsafe_html') {
                                // Trusted locale-controlled HTML fragments only (no additional escaping).
                                value = String(value);
                            } else if (filter === 'html_attr') {
                                value = escapeHtmlAttr(String(value));
                            } else {
                                console.warn(`Warning: Unknown filter "${filter}" in ${rawKey}`);
                            }
                        }
                        return value;
                    } else {
                        // Only warn for variables that aren't from #each loops (which are processed separately)
                        // Variables like "item" are expected to be in the context when processing inner #each blocks
                        // If they're not found, it means the #each block wasn't processed, which is a different issue
                        // Don't warn for common loop variable names that might be processed later
                        // Also don't warn for structured_data properties that are created dynamically by the build script
                        const isLoopVariable = ['item', 'feature', 'section'].includes(pathExpression);
                        const isStructuredData = pathExpression.startsWith('seo.structured_data.');
                        if (!isLoopVariable && !isStructuredData) {
                            console.warn(`Warning: Variable ${pathExpression} not found in data`);
                        }
                        return match; // Keep original placeholder if not found
                    }
                });
            }
            
            // Function to process #each blocks (handles nested blocks recursively)
            function processEachBlocks(template, data) {
                // Pattern to match {{#each path as |varName|}}...{{/each}}
                const eachPattern = /\{\{#each\s+([^\s]+)\s+as\s+\|([^|]+)\|\}\}([\s\S]*?)\{\{\/each\}\}/;
                let result = template;
                let match;
                
                // Keep processing until no more #each blocks are found
                while ((match = result.match(eachPattern)) !== null) {
                    const fullMatch = match[0];
                    const arrayPath = match[1].trim();
                    const varName = match[2].trim();
                    let blockContent = match[3];
                    
                    // Get the array from data, checking context variables for nested paths
                    let array = getValueFromContext(data, arrayPath);
                    
                    if (!Array.isArray(array)) {
                        // Only warn if it's not an empty array (which is valid)
                        if (array !== undefined && array !== null) {
                            console.warn(`Warning: ${arrayPath} is not an array (got ${typeof array})`);
                        } else {
                            // Don't warn for nested paths that might not exist in some sections
                            if (!arrayPath.includes('.')) {
                                console.warn(`Warning: ${arrayPath} is not an array or not found`);
                            }
                        }
                        result = result.replace(fullMatch, '');
                        continue;
                    }
                    
                    // Process each item in the array
                    let processedBlocks = array.map((item, index) => {
                        // Create context with the item accessible by varName
                        const itemContext = { [varName]: item };
                        const mergedContext = { ...data, ...itemContext };
                        
                        // Recursively process nested #each blocks first
                        let processedContent = processEachBlocks(blockContent, mergedContext);
                        
                        // Then process variables in the block content
                        processedContent = replaceVariables(processedContent, mergedContext);
                        
                        return processedContent;
                    }).join('');
                    
                    // Remove trailing comma after the last item in JSON-LD arrays
                    // Pattern: }, followed by newline, optional whitespace/newlines, then closing bracket
                    processedBlocks = processedBlocks.replace(/,\s*\n[\s\n]*\]/g, '\n            ]');
                    // Also handle comma on same line as closing bracket (fallback)
                    processedBlocks = processedBlocks.replace(/,\s*\]/g, ']');
                    
                    // Replace the entire #each block with processed content
                    result = result.replace(fullMatch, processedBlocks);
                }
                
                return result;
            }
            
            // First process #each blocks, then replace remaining variables
            let result = processEachBlocks(template, data);
            result = replaceVariables(result, data);
            
            // Final cleanup: remove any trailing commas before closing brackets in JSON-LD
            // This catches any trailing commas that might have been missed
            result = result.replace(/,\s*\n[\s\n]*\]/g, '\n            ]');
            result = result.replace(/,\s*\]/g, ']');
            
            // Write the result to en.html
            fs.writeFileSync(outputPath, result, 'utf8');
            allUrls.add(data.meta.canonical);
            
            console.log(`✅ Successfully built ${lang}.html from template and ${lang}.json`);
            console.log(`📁 Output saved to: ${outputPath}`);
            
        } catch (error) {
            console.error('❌ Error building HTML:', error.message);
            process.exit(1);
        }
    }

    if (defaultLocaleData) {
        const manifestConfig = {
            ...(SHARED_MANIFEST || {}),
            ...(defaultLocaleData.manifest || {})
        };
        const manifest = {
            name: manifestConfig.name || defaultLocaleData.meta?.title || defaultLocaleData.header?.app_name || 'RingTon101',
            short_name: manifestConfig.short_name || defaultLocaleData.header?.app_name || 'RingTon101',
            description: manifestConfig.description || defaultLocaleData.meta?.description || '',
            start_url: manifestConfig.start_url || '/',
            scope: manifestConfig.scope || '/',
            display: manifestConfig.display || 'standalone',
            background_color: manifestConfig.background_color || defaultLocaleData.meta?.theme_color,
            theme_color: manifestConfig.theme_color || defaultLocaleData.meta?.theme_color,
            icons: Array.isArray(manifestConfig.icons) && manifestConfig.icons.length > 0
                ? manifestConfig.icons
                : []
        };

        fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
        console.log(`✅ Successfully built site.webmanifest`);
        console.log(`📁 Output saved to: ${manifestPath}`);

        const llmsNow = new Date().toISOString().slice(0, 10);
        const llmsLanguages = Array.isArray(SHARED_STRUCTURED_DATA?.software_application?.inLanguage)
            ? SHARED_STRUCTURED_DATA.software_application.inLanguage.join(', ')
            : 'en';
        const llmsTemplateLines = Array.isArray(LLMS_TEMPLATE_LINES)
            ? LLMS_TEMPLATE_LINES
            : [];
        if (llmsTemplateLines.length === 0) {
            throw new Error('Missing required build constant: LLMS_TEMPLATE_LINES');
        }
        const llmsTokens = {
            app_name: defaultLocaleData.header?.app_name || '',
            meta_description: defaultLocaleData.meta?.description || '',
            privacy_url: PRIVACY_POLICY_PATH,
            terms_url: TERMS_OF_USE_PATH,
            languages: llmsLanguages,
            author: defaultLocaleData.meta?.author || '',
            site_url: SITE_URL,
            app_store_url: APP_STORE_URL,
            date_iso: llmsNow
        };
        const llmsBody = llmsTemplateLines
            .map((line) => (typeof line === 'string'
                ? line.replace(/\{([a-z_]+)\}/g, (_, key) => (key in llmsTokens ? llmsTokens[key] : `{${key}}`))
                : ''))
            .join('\n');

        fs.writeFileSync(llmsTxtPath, llmsBody, 'utf8');
        console.log(`✅ Successfully built ${LLMS_TXT_PATH}`);
        console.log(`📁 Output saved to: ${llmsTxtPath}`);
    } else {
        console.warn('⚠️ Skipped site.webmanifest generation: default locale data not found');
    }

    for (const extraUrl of ADDITIONAL_URLS || []) {
        if (extraUrl && typeof extraUrl === 'string') {
            allUrls.add(extraUrl);
        }
    }
    fs.writeFileSync(urlsPath, Array.from(allUrls).join('\n'), 'utf8');
    console.log(`✅ Successfully built urls.txt file`);
    console.log(`📁 Output saved to: ${urlsPath}`);

    console.log();
})();
