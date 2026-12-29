import { release } from '../lib/release.js';

export default async function latest(req, res) {
  const result = await release(res);
  if (!result) return;
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  res.status(200).json(result.data);
}
