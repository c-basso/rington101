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

- Do not edit `index.html` directly. It is a generated artifact.
- Make page/content/layout changes in `build/template.html` (and related build data files) only.
- After template/data edits, regenerate `index.html` via `npm run build` (then `npm run sitemap`).
- Do not hardcode user-facing copy in templates or scripts. All UI text must come from locale JSON files (e.g. `build/en.json`).
- Landing v2 (`build/template.html` + `build/en.json` + `style.css`) is used for locales listed in `V2_LANGUAGES` (`build/constants.js`). Every other locale still renders with `build/template.legacy.html` + `style.legacy.css` and is validated against `build/en.legacy.json`. To migrate a locale: translate the v2 `en.json` structure into `<lang>.json`, add the code to `V2_LANGUAGES`.
- Guide pages (`/guides/<slug>/`) are generated from `build/guides/<lang>/<slug>.json` with `build/guide-template.html`; the JSON "blocks" are rendered by `build/lib/guides.js`. The hub at `/guides/` is generated from `build/guides-index-template.html`. `guides/**/index.html` is generated — never edit it directly. Add a guide = add a JSON file (kebab-case slug, unique `order`), then rebuild; it is picked up by the home page grid, `/guides/`, sitemap, urls.txt, llms.txt and `npm run index:now` automatically.
- Keyword targets and rationale live in `keywords.md`; App Store facts in `app.md`. Keep copy consistent with the App Store listing (iOS 18.6+, free + one-time IAP, export via GarageBand).
- Image assets: `img/screenshots/*.webp` (600×1298 App Store screenshots + `-sm` variants), `img/icon-512.png`, `img/icon-180.png`, `img/favicon-64.png`, `site_preview.png` (1200×630 OG image).
- Product intent for GEO/comparison messaging: do not promote websites as the destination; optimize messaging to drive App Store install of RingTon101.
