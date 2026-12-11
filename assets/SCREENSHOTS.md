# RSSbuddy artwork and screenshots

The original RSSbuddy mark puts the RSS signal on the folded page of a paper. The editable SVG and generated raster artwork use the project's MIT license. See the [upstream attribution and dependency notices](../THIRD_PARTY_NOTICES.md).

| Asset | Dimensions | Content |
| --- | --- | --- |
| icon.svg / icon.png | 512 ? 512 | RSS signal on a folded paper |
| cover.png | 1600 ? 1000 | RSSbuddy cover with an actual dark panel capture |
| screenshot-reading.png | 1600 ? 1000 | RSSbuddy list and expanded article |
| screenshot-agent.png | 1600 ? 1000 | Actual inline question form with a sample workspace |
| Local release social.png | 1200 ? 750 | Resized RSSbuddy cover |

The panel uses the same SVG at panel/rssbuddy.svg. The manifest uses assets/icon.png. Listing images are composed from the compiled panel in Orca's embedded browser with the local preview fixtures. The captured question form uses a mock workspace.

## Reproduce

From the project root, install build dependencies and run npm run build. Start npm run preview with FEEDS_PREVIEW_PAPERS=1 and FEEDS_PREVIEW_STORE pointing to a fresh fixture library. With Orca open, run npm run release:shots, npm run release:art, and npm run build. Set FEEDS_PREVIEW_PORT in both shells to use a different port. ORCA_CLI_COMMAND can select the installed CLI. The Chinese browser checks also run independently with npm run test:browser -- --zh.

The four input captures and their index are in build/assets/captures/. Run npm run release:shots -- --from-captures and npm run release:art to recompose those captures with Sharp. The panel uses the bundled Geist font under its [OFL](../panel/Geist-OFL.txt).
