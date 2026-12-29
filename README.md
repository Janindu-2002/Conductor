# Conductor download portal

1. Import the repository in Vercel. Set Root Directory to `site`, Framework Preset to Other, and leave the build command empty. Static files live in `public/` and Node functions in `api/`.
2. Set `GITHUB_RELEASES_REPO=<owner>/conductor-releases` in Project Settings. Replace the owner with the public release repository owner. Deploy or redeploy after changing the variable.
3. Publish a GitHub release with the installer and `latest.json` as assets. Check that `/latest.json` returns the manifest and `/download` redirects to the installer. Both return 503 until a valid release is available.

If the domain differs from `https://conductor-releases.vercel.app`, set `plugins.updater.endpoints` in `packages/desktop/src-tauri/tauri.conf.json` to an array containing the new HTTPS URL ending in `/latest.json` before building the installer. For a single build, use `npm run release:windows -- --repo OWNER/conductor-releases --endpoint https://YOUR-SITE.vercel.app/latest.json` from the repository root. Already installed versions still check their original endpoint.

Run `node --test site/test/api.test.mjs` from the repository root. No dependencies or GitHub token are required.
