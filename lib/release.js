export async function release(res) {
  try {
    const repo = process.env.GITHUB_RELEASES_REPO;
    if (!repo || !/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?\/(?!\.{1,2}$)[\w.-]{1,100}$/i.test(repo)) {
      throw new Error('Invalid repository');
    }
    const response = await fetch(`https://github.com/${repo}/releases/latest/download/latest.json`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error('Release unavailable');
    const data = await response.json();
    const windows = data.platforms?.['windows-x86_64'];
    if (![data.version, windows?.url, windows?.signature].every(value => typeof value === 'string' && value.trim())) {
      throw new Error('Incomplete manifest');
    }
    const url = new URL(windows.url);
    if (url.origin !== 'https://github.com' || url.username || url.password ||
        !url.pathname.toLowerCase().startsWith('/' + repo.toLowerCase() + '/releases/download/')) {
      throw new Error('Invalid release URL');
    }
    return { data, url: url.href };
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).json({ error: 'Release unavailable' });
  }
}
