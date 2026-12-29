import { release } from '../lib/release.js';

export default async function download(req, res) {
  const result = await release(res);
  if (!result) return;
  res.setHeader('Cache-Control', 'public, s-maxage=60');
  res.redirect(302, result.url);
}
