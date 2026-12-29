import { validateFeedback } from '../lib/feedback.js';

let resetAt = 0;
let requests = 0;

export default async function feedback(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'POST required' });
  }
  const token = process.env.FEEDBACK_GITHUB_TOKEN?.trim();
  const repo = (process.env.FEEDBACK_GITHUB_REPO ?? 'Janindu-2002/conductor-feedback').trim();
  if (!token || !/^[\w-]+\/[\w.-]+$/.test(repo) || repo.toLowerCase() === 'janindu-2002/conductor') {
    return res.status(503).json({ error: 'Feedback intake not configured' });
  }
  if (Date.now() >= resetAt) {
    resetAt = Date.now() + 60_000;
    requests = 0;
  }
  if (++requests > 30) return res.status(429).json({ error: 'Try again later' });

  const tooLarge = () => res.status(413).json({ error: 'Report too large' });
  if (Number(req.headers['content-length']) > 2048) return tooLarge();
  let report;
  try {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += Buffer.byteLength(chunk);
      if (size > 2048) return tooLarge();
      chunks.push(Buffer.from(chunk));
    }
    report = validateFeedback(JSON.parse(Buffer.concat(chunks).toString()));
  } catch { /* Never log the payload. */ }
  if (!report) return res.status(400).json({ error: 'Invalid feedback' });

  try {
    const response = await fetch('https://api.github.com/repos/' + repo + '/issues', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
        Accept: 'application/vnd.github+json',
        'User-Agent': 'conductor-feedback-intake',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: JSON.stringify({
        title: `[feedback] ${report.pipeline} / ${report.failureClass} (${report.fingerprint})`,
        labels: ['feedback'],
        body: JSON.stringify({ ...report, receivedAt: new Date().toISOString() }),
      }),
    });
    if (response.ok) return res.status(202).json({ ok: true });
  } catch { /* Do not expose GitHub errors or credentials. */ }
  return res.status(503).json({ error: 'Feedback unavailable' });
}
