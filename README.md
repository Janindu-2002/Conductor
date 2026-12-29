# Conductor download portal

1. Import the repository in Vercel. Set Root Directory to the repository root, Framework Preset to Other, and leave the build command empty. Static files live in `public/` and Node functions in `api/`.
2. The public release repository is set in `vercel.json` as `GITHUB_RELEASES_REPO`. Redeploy after changing it.
3. Publish a GitHub release with the installer and `latest.json` as assets. Check that `/latest.json` returns the manifest and `/download` redirects to the installer. Use `/download?platform=linux` for AppImage downloads (404 until published). Both endpoints return 503 until a valid release is available.

If the domain differs from `https://conductor-ten-pi.vercel.app`, set `plugins.updater.endpoints` in `packages/desktop/src-tauri/tauri.conf.json` to an array containing the new HTTPS URL ending in `/latest.json` before building the installer. For a single build, use `npm run release:windows -- --repo Janindu-2002/Conductor --endpoint https://YOUR-SITE.vercel.app/latest.json` from the repository root. Already installed versions still check their original endpoint.

Run `node --test test/api.test.mjs` from the repository root. No dependencies or GitHub token are required.

## Private feedback

Create the private repository `Janindu-2002/conductor-feedback`, enable Issues and create the `feedback` label. Set `FEEDBACK_GITHUB_TOKEN` as a sensitive production variable in Vercel, then redeploy. Use a fine-grained GitHub PAT restricted to that private repository with Issues: Read and write. Never put the PAT in Git or the desktop app. `FEEDBACK_GITHUB_REPO` in vercel.json must point to the same private repository.

POST /api/feedback accepts up to 2048 bytes of JSON and creates one issue per accepted report. The per-instance limit is 30 requests per minute. Missing credentials return 503. Fingerprints group identical reports and do not authenticate senders.
