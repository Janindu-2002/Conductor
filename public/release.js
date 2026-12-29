const score = document.querySelector('#score');
for (let i = 0; i < 36; i++) {
  const line = document.createElementNS(score.namespaceURI, 'path');
  const y = 120 + i * 3;
  line.setAttribute('d', `M0 ${y} C155 ${-210 + i * 20} 195 ${570 - i * 21} 290 ${190 - i} S420 ${-100 + i * 18} 500 ${y}`);
  score.append(line);
}

const badge = document.querySelector('span');
const notes = document.querySelector('#notes');
fetch('/latest.json').then(async response => {
  if (!response.ok) throw new Error();
  const release = await response.json();
  badge.textContent = 'v' + release.version;
  const date = new Date(release.pub_date);
  if (release.pub_date && Number.isFinite(date.getTime())) {
    document.querySelector('time').textContent = date.toLocaleDateString('en', { dateStyle: 'long' });
  }
  notes.textContent = release.notes || 'No release notes for this version.';
}).catch(() => {
  badge.textContent = 'Release coming soon';
  notes.textContent = 'Release notes are currently unavailable.';
  const link = document.querySelector('a');
  link.removeAttribute('href');
  link.setAttribute('aria-disabled', 'true');
});
