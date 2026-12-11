# RSSbuddy release

The current version is **0.3.0**. Orca can load the compiled runtime in this folder through its development folder settings.

## Verify the build

    npm ci --prefix build
    npm run typecheck
    npm test
    npm run release:check
    orca plugin validate . --json
    orca plugin test . --json
    orca plugin check . --json

Include the manifest, compiled runtime, assets, source, tests, attribution and lockfile in the repository. Keep development dependencies and the local preview library out of the release.

For distribution, run the checks in the repository that will own RSSbuddy and tag the verified commit with the manifest version. The release workflow uses the matching changelog entry. The local archive produced by npm run package is optional.
