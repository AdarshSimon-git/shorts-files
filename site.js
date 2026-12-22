// Reads projects.json and each project's GitHub release. GitHub counts every download of a release file,
// and its public API reports the counts, so the site needs no server of its own.
const CACHE_MINUTES = 10;

async function loadProjects() {
  const r = await fetch('projects.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error('projects.json could not be read');
  return r.json();
}

// One request per release, kept for a few minutes: GitHub allows each visitor 60 requests an hour.
async function loadRelease(repo, tag, fresh) {
  const key = 'release:' + repo + '@' + tag;
  if (!fresh) {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && Date.now() - saved.at < CACHE_MINUTES * 60000) return saved.data;
    } catch (e) { /* no saved copy */ }
  }
  const r = await fetch('https://api.github.com/repos/' + repo + '/releases/tags/' + encodeURIComponent(tag),
                        { headers: { Accept: 'application/vnd.github+json' } });
  if (r.status === 404) return { missing: true };
  if (!r.ok) throw new Error(r.status === 403 ? 'GitHub is limiting requests. Try again later.' : 'GitHub did not answer (' + r.status + ')');
  const j = await r.json();
  const data = { assets: {}, published: j.published_at, page: j.html_url };
  for (const a of j.assets) data.assets[a.name] = { url: a.browser_download_url, size: a.size, count: a.download_count };
  try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch (e) { /* storage full or off */ }
  return data;
}

function size(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return Math.round(bytes / 1024) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

function el(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const k in attrs || {}) {
    if (k === 'class') e.className = attrs[k]; else if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]);
  }
  for (const c of kids) if (c != null) e.append(c);
  return e;
}
