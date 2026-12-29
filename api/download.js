import { release } from '../lib/release.js';

export default async function download(req, res) {
  const platform = req.query?.platform ?? 'windows';
  if (!['windows', 'linux'].includes(platform)) return res.status(404).json({ error: 'Unknown platform' });
  const result = await release(res);
  if (!result) return;
  const url = result.urls[platform];
  if (!url) return res.status(404).json({ error: 'Installer not published yet' });
  res.setHeader('Cache-Control', 'public, s-maxage=60');
  res.redirect(302, url);
}
