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
  const data = { assets: {}, list: [], published: j.published_at, page: j.html_url };
  for (const a of j.assets) {
    const item = { name: a.name, url: a.browser_download_url, size: a.size, count: a.download_count };
    data.assets[a.name] = item; data.list.push(item);
  }
  data.list.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch (e) { /* storage full or off */ }
  return data;
}

function size(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return Math.round(bytes / 1024) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

// A project's "upload" release is listed whole: pictures join its picture strip, every other file is a download.
const IMAGE = /\.(png|jpe?g|webp|gif|avif)$/i;
const isImage = name => IMAGE.test(name);

// "outer_knob.step" -> "Outer knob"
function prettyName(file) {
  const s = file.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function fileKind(file) {
  const ext = (file.match(/\.([^.]+)$/) || ['', ''])[1].toLowerCase();
  return ({ stl: 'STL file, for printing', '3mf': '3MF file, for printing', obj: 'OBJ file, for printing',
            step: 'STEP file, to open in any CAD program', stp: 'STEP file, to open in any CAD program',
            f3d: 'Fusion file', sldprt: 'SOLIDWORKS part', pdf: 'PDF', apk: 'Android app', zip: 'ZIP of several files' })[ext]
         || (ext ? ext.toUpperCase() + ' file' : 'File');
}

// The project's pictures, set in projects.json as "images": [{ "src", "alt", "caption" }], in the order shown,
// followed by any pictures in its upload release. Several can be swiped through, or changed with the dots.
function gallery(p, uploaded) {
  let pics = p.images || (p.image ? [{ src: p.image, alt: p.title }] : []);
  pics = pics.filter(i => i && i.src).concat((uploaded || []).map(a => ({ src: a.url, alt: prettyName(a.name), caption: prettyName(a.name) })));
  if (!pics.length) return null;
  const strip = el('div', { class: 'slides', tabindex: 0, 'aria-label': p.title + ' pictures' });
  const caption = el('p', { class: 'caption' });
  const dots = el('div', { class: 'dots' });
  pics.forEach((pic, n) => {
    strip.append(el('figure', null, el('img', { src: pic.src, alt: pic.alt || pic.caption || p.title, loading: n ? 'lazy' : 'eager', decoding: 'async', draggable: 'false' })));
    if (pics.length > 1) {
      const d = el('button', { type: 'button', 'aria-label': 'Picture ' + (n + 1) + ' of ' + pics.length });
      d.onclick = () => strip.scrollTo({ left: n * strip.clientWidth, behavior: 'smooth' });
      dots.append(d);
    }
  });
  const show = n => {
    caption.textContent = pics[n].caption || '';
    [...dots.children].forEach((d, i) => d.setAttribute('aria-current', i === n ? 'true' : 'false'));
  };
  strip.addEventListener('scroll', () => show(Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth))), { passive: true });
  show(0);
  return el('div', { class: 'gallery' }, strip, pics.length > 1 ? dots : null, pics.some(i => i.caption) ? caption : null);
}

function el(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const k in attrs || {}) {
    if (k === 'class') e.className = attrs[k]; else if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]);
  }
  for (const c of kids) if (c != null) e.append(c);
  return e;
}
