# Conductor download portal

1. Import the repository in Vercel. Set Root Directory to the repository root, Framework Preset to Other, and leave the build command empty. Static files live in `public/` and Node functions in `api/`.
2. Set `GITHUB_RELEASES_REPO=Janindu-2002/Conductor` in Project Settings. Deploy or redeploy after changing the variable.
3. Publish a GitHub release with the installer and `latest.json` as assets. Check that `/latest.json` returns the manifest and `/download` redirects to the installer. Use `/download?platform=linux` for AppImage downloads (404 until published). Both endpoints return 503 until a valid release is available.

If the domain differs from `https://conductor-ten-pi.vercel.app`, set `plugins.updater.endpoints` in `packages/desktop/src-tauri/tauri.conf.json` to an array containing the new HTTPS URL ending in `/latest.json` before building the installer. For a single build, use `npm run release:windows -- --repo Janindu-2002/Conductor --endpoint https://YOUR-SITE.vercel.app/latest.json` from the repository root. Already installed versions still check their original endpoint.

Run `node --test test/api.test.mjs` from the repository root. No dependencies or GitHub token are required.
