# Changelog

## 0.3.0 - RSSbuddy and research feeds

- Rename the panel to RSSbuddy and keep the existing local plugin identity.
- Add a Papers view, reading modes for RSS and Atom, and IEEE TMI and arXiv shortcuts.
- Display bilingual paper titles, authors, abstract, keywords, publication, DOI and original or PDF links.
- Use Crossref and PubMed to fill missing scholarly metadata and use a Crossref journal listing when the IEEE TMI feed is inaccessible.
- Classify ScienceDirect journal feeds as papers, parse their citation fields and resolve publisher IDs through Crossref.
- Translate missing titles with an optional Ollama or OpenAI-compatible service and cache the results.

### 2026-12-11 Chinese revision

- Default new installs and stores without a language choice to Simplified Chinese; a saved English choice is kept.
- In Chinese, research papers and regular RSS articles prefer a feed-provided Chinese title or the cached translation; the English original appears only in the expanded card. Missing service, pending, and failed states show Chinese status copy.
- Mark machine-translated titles with a screen-reader accessible label; feed-provided Chinese titles stay unmarked.
- Localize translation settings plus common storage, source, form, refresh, agent-launch, and paper-metadata messages, including dynamic HTTP status copy.
- Fix empty worker responses being reported as errors when saving translation settings, translating titles, or completing metadata lookup.

## 0.2.0 - Chinese localization
- Add English and Simplified Chinese UI translations
- Add a language selector under personalization settings
- Apply language changes immediately without restarting the plugin
- Persist the selected language across reloads and restarts
- Default existing and legacy installations to English
- Localize dates, document metadata, accessibility labels, placeholders, tooltips, and agent prompts
- Keep feed names, article titles, summaries, and other external content in their original language
- Add automated coverage for translations, preference validation, persistence, and legacy data recovery
- Add browser test scenarios for switching languages and retaining the selection after reload

## 0.1.0 — initial release preparation, 2026-11-08

- RSS/Atom, Hacker News and public Reddit feeds in Orca’s right sidebar.
- Continuous list with inline expansion; opening another story closes the previous row and question form.
- Search, provider/source filters, unread state and durable saved snapshots.
- Opt-in developer RSS starters and tech subreddit suggestions, with one-click following and duplicate detection.
- Feed-supplied thumbnails and expanded images, loaded lazily and transferred in bounded parts.
- Ask Codex, Claude or Gemini in a fresh workspace conversation, with confirmed question delivery and durable retries.
- Light/dark appearance, compact headlines, keyboard controls and locally bundled Geist.
- Cached startup, per-source errors, atomic storage, manual refresh and optional focused-panel refresh.
- Patched XML parser, bundled runtime dependencies, complete notices and reproducible artwork/package tooling.

This entry describes the prepared build; it does not announce publication.
