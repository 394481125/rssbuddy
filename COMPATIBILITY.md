# Compatibility

RSSbuddy 0.3.0 requires **Orca desktop 1.4.253+**. It includes an HTML sidebar panel and a trusted Node worker. Developers need Node.js 22+ to rebuild.

- RSS 2.0, RSS 1.0/RDF and Atom use the same parser and support the Auto, Research papers and Regular articles reading modes.
- Hacker News and public Reddit retain their article views.
- The Crossref journal listing backs the IEEE TMI feed when IEEE Xplore is inaccessible. DOI lookups on expanded papers can fill missing fields via Crossref or PubMed.
- The panel supports English and Simplified Chinese; new installs default to Simplified Chinese. Chinese titles for research papers and regular articles use feed-provided titles or a configured Ollama or OpenAI-compatible translation service, and the English original remains available in the expanded card.
- The plugin stores subscriptions, reading state and cached content in private Orca storage. Translation keys use Orca's encrypted secret store.
- Agent launching uses the bundled Orca CLI and follows the user's Chat or CLI setting.

The version-one library and plugin ID remain compatible with Feeds when updated from the same installation source. Different installation sources have separate plugin storage.
