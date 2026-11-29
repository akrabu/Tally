# Tally releases

Every public update gets a new `vMAJOR.MINOR.PATCH` version. Use a patch bump for fixes and polish, a minor bump for new features, and a major bump for breaking releases. Reset the lower components when bumping a higher one.

Update `APP_VERSION` in `dist/app.js` and the matching `CACHE` in `dist/sw.js` before running `node tests.mjs`. Use the version shown in Settings to verify the deployed build. Tag the deployed commit with the matching `vMAJOR.MINOR.PATCH` Git tag and push the tag to `origin`.
