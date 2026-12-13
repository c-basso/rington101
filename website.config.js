/**
 * Build / deploy configuration for the shared `website-deploy` tool (see its README.md).
 * Pages come from the standard generator: templates, locale JSON and guides in build/, no site code.
 * siteUrl, homes, additionalUrls, the IndexNow key, sitemap entries and the pages to validate
 * are derived from build/constants.js.
 */
const site = require('./build/constants');

module.exports = {
    build: {
        site,
        siteName: 'RingTon101',
        ogLogo: `${site.SITE_URL}site_preview.png`,
        // Locales still on the legacy landing have their own key set: nothing is filled from en.json.
        localeFallback: false,
        previewDimensionsFromFile: true
    }
};
