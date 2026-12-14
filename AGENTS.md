# AGENTS

<skills_system priority="1">

## Available Skills

<!-- SKILLS_TABLE_START -->
<usage>
When users ask you to perform tasks, check if any of the available skills below can help complete the task more effectively. Skills provide specialized capabilities and domain knowledge.

How to use skills:
- Invoke: `npx openskills read <skill-name>` (run in your shell)
  - For multiple: `npx openskills read skill-one,skill-two`
- The skill content will load with detailed instructions on how to complete the task
- Base directory provided in output for resolving bundled resources (references/, scripts/, assets/)

Usage notes:
- Only use skills listed in <available_skills> below
- Do not invoke a skill that is already loaded in your context
- Each skill invocation is stateless
</usage>

<available_skills>

<skill>
<name>app-website-translation</name>
<description>High-quality, human-in-the-loop UI and marketing copy translation for mobile apps, web apps, and marketing sites. Builds and enforces a project glossary, follows Apple (and web) platform terminology per locale, handles plurals, gender, expansion, and formality. Use when translating in-app strings, website copy, or App Store/Play metadata so it reads at native level and does not break layouts. Triggers for locales, l10n, localization, i18n, strings, xcstrings, po/mo, JSON i18n, and “translate our app/website.”</description>
<location>project</location>
</skill>

<skill>
<name>frontend-design</name>
<description>Create distinctive, production-grade frontend interfaces with high design quality. Use this skill when the user asks to build web components, pages, artifacts, posters, or applications (examples include websites, landing pages, dashboards, React components, HTML/CSS layouts, or when styling/beautifying any web UI). Generates creative, polished code and UI design that avoids generic AI aesthetics.</description>
<location>project</location>
</skill>

<skill>
<name>geo-optimization</name>
<description>"Generative Engine Optimization (GEO) for AI search visibility. Optimize content to appear in ChatGPT, Perplexity, Claude, and Google AI Overviews. Use when optimizing websites, pages, or content for LLM discoverability and citation."</description>
<location>project</location>
</skill>

<skill>
<name>seo-audit</name>
<description>When the user wants to audit, review, or diagnose SEO issues on their site. Also use when the user mentions "SEO audit," "technical SEO," "why am I not ranking," "SEO issues," "on-page SEO," "meta tags review," "SEO health check," "my traffic dropped," "lost rankings," "not showing up in Google," "site isn't ranking," "Google update hit me," "page speed," "core web vitals," "crawl errors," or "indexing issues." Use this even if the user just says something vague like "my SEO is bad" or "help with SEO" — start with an audit. For building pages at scale to target keywords, see programmatic-seo. For adding structured data, see schema-markup. For AI search optimization, see ai-seo.</description>
<location>project</location>
</skill>

</available_skills>
<!-- SKILLS_TABLE_END -->

</skills_system>

## Project Editing Rules

- Do not edit `index.html`, `<lang>/index.html` or `guides/**/index.html` directly. They are generated artifacts.
- The site is built by the shared `website-deploy` tool (global command, not a dependency; `npm run build`, `validate`, `sitemap`, `deploy`, … call it). It is configured in `website.config.js` and uses its standard page generator: the repository holds only data — templates, partials, locale JSON, guides and `build/constants.js` — and no build code. What the templates get (`meta.*`, `guides.*`, `footer.guides`, `seo.structured_data.*`, …) is described in the tool's README, "Page generator".
- Make page/content/layout changes in the templates and the build data files only, then regenerate with `npm run build` (then `npm run sitemap`).
- Do not hardcode user-facing copy in templates. All UI text must come from locale JSON files (e.g. `build/en.json`).
- Landing: `build/template.html` only picks a partial by the structure of the locale JSON — `build/partials/landing.html` (v2, a JSON with `hero`; `style.css`) or `build/partials/landing-legacy.html` (a JSON with `landing`; `style.legacy.css`). Keep `build/template.html` without a trailing newline. To migrate a locale: translate the v2 `en.json` structure into `<lang>.json`.
- JSON-LD comes from the generator: shared fields in `STRUCTURED_DATA` / `SOFTWARE_APPLICATION_AGGREGATE_RATING` (`build/constants.js`), the rest from the locale JSON (`seo.structured_data`, `seo.faq`, `steps` for the home HowTo). FAQ and HowTo in JSON-LD are built from what the page shows (`seo.faq`, `steps.items`), on the legacy landing too — keep it that way.
- Guide pages (`/guides/<slug>/`) are generated from `build/guides/<slug>.json` (another language: `build/guides/<lang>/<slug>.json`) with `build/guide-template.html`; the hub at `/guides/` from `build/guides-hub-template.html`. Guide fields: `title`, `description`, `ct`, `h1`, `eyebrow`, `nav_label` (footer link), `card_title`, `card_summary`, `priority` (display order), `published`, `intro_html`, `quick_answer_label`, `quick_answer`, `steps` (`heading`, `total_time`, `items[].name/text` — the HowTo), `sections[]` (`id`, `heading`, `blocks`), `faq[].question/answer`, `related`. A block is an object with one key: `p`, `h3`, `ul`, `steps: true` (shows the guide's `steps` here), `step_list`, `tip` / `warn` (`title`, `html`), `table` (`head`, `rows[].th/td`). Add a guide = add a JSON file (kebab-case file name, unique `priority`), then rebuild; it is picked up by the home page grid, `/guides/`, the footer, sitemap, urls.txt, llms.txt and `npm run index:now` automatically.
- App Store links on the pages are campaign links (`APP_STORE_CAMPAIGN_URL` in `build/constants.js`, `ct=<lang>_<page>_<place>`): print the link as `{{header.download_url|fill:place=<place>|attr}}` and give every new link its own place name; a guide's page code is `ct` in its JSON (short, e.g. `g_mp3`). JSON-LD, llms.txt and the manifest keep the plain listing URL. The QR code `img/qr-app-store.svg` is a static image with its own link.
- `llms.txt` is generated; its product facts are `llms.entity` / `llms.numbers` in `build/en.json`.
- Page dates ("last updated", `dateModified`, sitemap `lastmod`) are kept by the build in `build/content-dates.json` — commit it, do not edit it.
- Keyword targets and rationale live in `keywords.md`; App Store facts in `app.md`. Keep copy consistent with the App Store listing (iOS 18.6+, free + one-time IAP, export via GarageBand).
- Image assets: `img/screenshots/*.webp` (600×1298 App Store screenshots + `-sm` variants), `img/icon-512.png`, `img/icon-180.png`, `img/favicon-64.png`, `site_preview.png` (1200×630 OG image).
- Product intent for GEO/comparison messaging: do not promote websites as the destination; optimize messaging to drive App Store install of RingTon101.
