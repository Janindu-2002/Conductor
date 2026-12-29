const score = document.querySelector('#score');
for (let i = 0; i < 36; i++) {
  const line = document.createElementNS(score.namespaceURI, 'path');
  const y = 120 + i * 3;
  line.setAttribute('d', `M0 ${y} C155 ${-210 + i * 20} 195 ${570 - i * 21} 290 ${190 - i} S420 ${-100 + i * 18} 500 ${y}`);
  score.append(line);
}

function showInstallers(platforms) {
  for (const platform of ['windows', 'linux']) {
    const link = document.getElementById(platform);
    if (platforms[platform + '-x86_64']) {
      link.href = '/download?platform=' + platform;
      link.removeAttribute('aria-disabled');
      if (platform === 'linux') link.textContent = 'Linux x64 (AppImage)';
    } else {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
      if (platform === 'windows') link.textContent = 'Windows x64 - Coming soon';
    }
  }
  const debLink = document.getElementById('linux-deb');
  const linuxUrl = platforms['linux-x86_64']?.url;
  if (debLink && typeof linuxUrl === 'string' && linuxUrl.endsWith('.AppImage')) {
    debLink.href = linuxUrl.replace(/\.AppImage$/, '.deb');
    debLink.hidden = false;
  } else if (debLink) {
    debLink.hidden = true;
  }
}

const badge = document.querySelector('span');
const notes = document.querySelector('#notes');
fetch('/latest.json').then(async response => {
  if (!response.ok) throw new Error();
  const release = await response.json();
  showInstallers(release.platforms);
  badge.textContent = 'v' + release.version;
  const date = new Date(release.pub_date);
  if (release.pub_date && Number.isFinite(date.getTime())) {
    document.querySelector('time').textContent = date.toLocaleDateString('en', { dateStyle: 'long' });
  }
  notes.textContent = release.notes || 'No release notes for this version.';
}).catch(() => {
  badge.textContent = 'Release coming soon';
  notes.textContent = 'Release notes are currently unavailable.';
  showInstallers({});
});
