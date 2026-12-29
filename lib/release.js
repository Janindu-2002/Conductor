export async function release(res) {
  try {
    const repo = process.env.GITHUB_RELEASES_REPO?.trim();
    if (!repo || !/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?\/(?!\.{1,2}$)[\w.-]{1,100}$/i.test(repo)) {
      throw new Error('Invalid repository');
    }
    const response = await fetch(`https://github.com/${repo}/releases/latest/download/latest.json`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error('Release unavailable');
    const data = await response.json();
    if (typeof data.version !== 'string' || !data.version.trim()) throw new Error('Missing version');
    const urls = {};
    for (const platform of ['windows', 'linux']) {
      const entry = data.platforms?.[platform + '-x86_64'];
      if (entry === undefined) continue;
      if (typeof entry?.signature !== 'string' || !entry.signature.trim() || typeof entry.url !== 'string') {
        throw new Error('Incomplete manifest');
      }
      const url = new URL(entry.url);
      if (url.origin !== 'https://github.com' || url.username || url.password ||
          !url.pathname.toLowerCase().startsWith('/' + repo.toLowerCase() + '/releases/download/')) {
        throw new Error('Invalid release URL');
      }
      urls[platform] = url.href;
    }
    if (!urls.windows && !urls.linux) throw new Error('Missing installer');
    return { data, urls };
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).json({ error: 'Release unavailable' });
  }
}
