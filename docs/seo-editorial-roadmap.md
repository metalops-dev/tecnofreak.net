# SEO and editorial roadmap

Canonical name: **tecnofreak**. Domain: https://tecnofreak.net.
Tagline: Tecnología para explorar, crear y jugar.

## Release gates

- Run the repository formatter, lint, type checking, unit/integration tests and production build.
- Crawl the production and migrated WordPress URL inventories; verify status codes, canonical URLs, redirects and media access. Never bulk redirect unrelated URLs to the homepage.
- Check that the production reverse proxy forwards the original Host header; verify public pages are indexable and every preview host returns noindex. Protect staging with authentication where possible.
- Validate robots.txt, all sitemaps, rendered metadata, RSS and structured data against production.
- In Search Console, establish a baseline for clicks, impressions, indexed URLs and image search; review existing category/tag traffic before changing indexation.
- Measure mobile LCP, INP and CLS on pages with real ads and images. Review analytics, advertising consent and privacy disclosures with the appropriate owner.

## Editorial principles

- Cite primary sources and clearly distinguish verified facts, third-party claims and speculation.
- Use consistent titles, SEO descriptions, homepage summaries and article content. Label unverified demonstrations and rumors as such.
- Review the December 8 GTA VI/PS5 article and its summary against primary sources; preserve the canonical URL and correct any misleading claims in the CMS after verification.
- Record meaningful editorial updates, not technical database timestamps, before adding dateModified.
- Only describe firsthand tests, performance and compatibility if supported by actual evidence.
- Use relevant affiliate recommendations and disclose relationships before or near commercial links.

## Content positioning

Four pillars: consoles/homebrew, digital audio/music production, software/computing, hardware/gadgets. Prioritize useful evergreen guides alongside timely news. Maintain existing high-value URLs and link news to relevant guides.

## Follow-ups requiring data or editorial input

- Curate category introductions, guide links and taxonomy priorities based on actual search demand and the archive. Avoid automatically noindexing potentially valuable existing tags without evidence.
- Replace unbounded category/tag views with crawlable pagination when verified against existing URL inventory.
- Add genuine public author profiles, editorial/contact/corrections information, and publisher logo after identity/assets are confirmed.
- Review actual images for descriptive alt text; don't fabricate details.
- Use a reviewed CMS migration for any new editorial update date, taxonomy descriptions or author-profile fields.
- Review historical headlines in the CMS, not by mass-generating replacements.
- Evaluate RSS engagement, a newsletter, and affiliate click tracking against privacy requirements and actual user demand.
