// ---- Utilities ----
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const money = n => 'KES ' + Number(n).toLocaleString('en-KE');

const isLocal = location.hostname === 'localhost' ||
                location.hostname === '127.0.0.1' ||
                location.protocol === 'file:';

document.addEventListener('DOMContentLoaded', () => {
  const burger = $('#burger'), nav = $('#navLinks');
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
  }
  const path = location.pathname;
  $$('.nav-links a').forEach(a => {
    if (path.startsWith(a.getAttribute('href'))) a.classList.add('active');
  });

  const page = document.body.dataset.page;
  if (page === 'services') initServices();
  if (page === 'properties') initProperties();
  if (page === 'listing') initListing();
  if (page === 'media') initMedia();
  if (page === 'contact') initContact();
});

// Local-only: rewrite pretty URLs so Live Server can find the files
if (isLocal) {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (!href) return;
    if (href.startsWith('http') || href.startsWith('tel:') ||
        href.startsWith('mailto:') || href.startsWith('#')) return;

    const svcMatch = href.match(/^\/services\/([^?#]+)/);
    if (svcMatch) { e.preventDefault(); location.href = 'services.html?detail=' + svcMatch[1]; return; }

    const propMatch = href.match(/^\/properties\/([^?#]+)/);
    if (propMatch) { e.preventDefault(); location.href = 'listing.html?slug=' + propMatch[1]; return; }

    const map = { '/': 'index.html', '/services': 'services.html',
                  '/properties': 'properties.html', '/media': 'media.html', '/contact': 'contact.html' };
    if (map[href]) { e.preventDefault(); location.href = map[href]; }
  });
}

// ---- VIDEO EMBED HELPER ----
// Takes any YouTube / Vimeo / direct video URL and returns embed HTML
function embedVideo(url) {
  if (!url) return '';

  // YouTube: watch?v=ID or youtu.be/ID or /embed/ID or /shorts/ID
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/);
  if (yt) {
    return '<div style="aspect-ratio:16/9;margin:24px 0;border-radius:10px;overflow:hidden;background:#000">' +
      '<iframe src="https://www.youtube.com/embed/' + yt[1] + '" ' +
      'style="width:100%;height:100%;border:0" ' +
      'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" ' +
      'allowfullscreen loading="lazy"></iframe></div>';
  }

  // Vimeo: vimeo.com/ID
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) {
    return '<div style="aspect-ratio:16/9;margin:24px 0;border-radius:10px;overflow:hidden;background:#000">' +
      '<iframe src="https://player.vimeo.com/video/' + vm[1] + '" ' +
      'style="width:100%;height:100%;border:0" ' +
      'allow="autoplay; fullscreen; picture-in-picture" ' +
      'allowfullscreen loading="lazy"></iframe></div>';
  }

  // Direct video file (mp4, webm, mov)
  if (url.match(/\.(mp4|webm|mov|m4v)(\?|$)/i)) {
    return '<div style="aspect-ratio:16/9;margin:24px 0;border-radius:10px;overflow:hidden;background:#000">' +
      '<video controls style="width:100%;height:100%" preload="metadata">' +
      '<source src="' + url + '">Your browser cannot play this video.</video></div>';
  }

  // Fallback: plain link
  return '<p style="margin:20px 0"><a href="' + url + '" target="_blank" rel="noopener" class="btn btn-outline">▶ Watch video</a></p>';
}

// ---- Services page ----
async function initServices() {
  const slug = matchSlug('services') || new URLSearchParams(location.search).get('detail');
  const main = $('#servicesMain');
  try {
    const data = await fetch('/data/services.json').then(r => r.json());
    const items = data.items;
    if (!slug) {
      renderServicesOverview(items, main);
    } else {
      const svc = items.find(i => i.slug === slug);
      if (!svc) { renderEmpty(main, 'Service not found', 'That service does not exist.'); return; }
      renderServiceDetail(svc, main);
      document.title = svc.title + ' — Shadrack Ndekere Enterprise';
    }
  } catch (e) { renderEmpty(main, 'Could not load services', 'Please refresh the page.'); }
}

function renderServicesOverview(items, main) {
  main.innerHTML = `
    <section class="services">
      <div class="wrap">
        <div class="sec-head">
          <div class="eyebrow">What We Do</div><div class="rule"></div>
          <h2>Seven services. One point of contact.</h2>
          <p>Most clients need more than one thing. We are built so you never have to chase six different firms for one transaction.</p>
        </div>
        <div class="svc-grid">
          ${items.map((s,i) => `
            <a href="/services/${s.slug}" class="svc ${i===0?'featured':''}">
              <h3>${s.title}</h3>
              <p>${s.summary}</p>
              <span class="more">Explore →</span>
            </a>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderServiceDetail(svc, main) {
  main.innerHTML = `
    <section class="page-head">
      <div class="wrap">
        <div class="breadcrumb">
          <a href="/">Home</a><span class="sep">/</span>
          <a href="/services">Services</a><span class="sep">/</span>
          <span>${svc.title}</span>
        </div>
        <h1>${svc.title}</h1>
        <p>${svc.tagline}</p>
      </div>
    </section>
    <div class="service-body">
      <div class="wrap service-grid">
        <div class="service-content">
          <h2>Overview</h2>
          <p class="lede">${svc.intro}</p>
          <h2>What's included</h2>
          <ul>${svc.included.map(x => `<li>${x}</li>`).join('')}</ul>
          <h2>How it works</h2>
          <ol>${svc.process.map(x => `<li>${x}</li>`).join('')}</ol>
          <h2>Frequently asked</h2>
          ${svc.faq.map(f => `
            <details class="faq">
              <summary>${f.q}</summary>
              <p>${f.a}</p>
            </details>
          `).join('')}
        </div>
        <aside class="side-card">
          <h3>Talk to us about ${svc.title.toLowerCase()}</h3>
          <p>Send a message or call directly. We respond within 24 hours.</p>
          <a href="tel:+254743655846" class="btn btn-gold">Call +254 743 655 846</a>
          <a href="https://wa.me/254743655846" class="btn btn-outline">WhatsApp</a>
          <a href="/contact" class="btn btn-outline">Contact form</a>
        </aside>
      </div>
    </div>
  `;
}

// ---- Properties grid ----
let allProperties = [];
async function initProperties() {
  const main = $('#propertiesMain');
  try {
    const data = await fetch('/data/properties.json').then(r => r.json());
    allProperties = data.items;
    renderPropertiesGrid();
  } catch (e) { renderEmpty(main, 'Could not load listings', 'Please refresh.'); }
}

function renderPropertiesGrid(cat = 'all') {
  const grid = $('#propGrid');
  const list = cat === 'all' ? allProperties : allProperties.filter(p => p.category === cat);
  if (!list.length) {
    grid.innerHTML = `<div class="empty" style="grid-column:1/-1"><h3>No listings yet</h3><p>Check back soon — new properties added weekly.</p></div>`;
    return;
  }
  grid.innerHTML = list.map(p => propCard(p)).join('');
}

function propCard(p) {
  const photo = p.photos && p.photos[0];
  const status = p.status === 'sold' ? 'Sold' : p.status === 'offer' ? 'Under Offer' : 'For Sale';
  return `
    <a href="/properties/${p.slug}" class="prop" data-cat="${p.category}">
      <div class="prop-img">
        <span class="tag">${status}</span>
        ${photo ? `<img src="${photo}" alt="${p.title}" loading="lazy">` : `<span class="ph">Photo</span>`}
      </div>
      <div class="prop-body">
        <div class="loc">${p.location}</div>
        <h3>${p.title}</h3>
        <div class="prop-meta">${(p.specs || []).map(s => `<span>${s}</span>`).join('')}</div>
        <div class="prop-price">${p.priceFormatted || money(p.price)}</div>
      </div>
    </a>
  `;
}

// ---- Single listing (NOW SHOWS VIDEO) ----
async function initListing() {
  const slug = matchSlug('properties') || new URLSearchParams(location.search).get('slug');
  const main = $('#listingMain');
  if (!slug) { renderEmpty(main, 'Listing not found', ''); return; }
  try {
    const data = await fetch('/data/properties.json').then(r => r.json());
    const p = data.items.find(i => i.slug === slug);
    if (!p) { renderEmpty(main, 'Listing not found', 'It may have been sold or removed.'); return; }
    renderListingDetail(p, main);
    document.title = p.title + ' — Shadrack Ndekere Enterprise';
  } catch (e) { renderEmpty(main, 'Could not load listing', 'Please refresh.'); }
}

function renderListingDetail(p, main) {
  const photo = p.photos && p.photos[0];
  const status = p.status === 'sold' ? 'Sold' : p.status === 'offer' ? 'Under Offer' : 'For Sale';
  const specs = [
    ['Category', p.categoryLabel || p.category],
    ['Location', p.location],
    ...(p.specs || []).map(s => {
      const parts = s.split(' ');
      const k = parts[0];
      const v = parts.slice(1).join(' ') || '—';
      return [k, v];
    })
  ];
  main.innerHTML = `
    <div class="listing-detail">
      <div class="wrap">
        <div class="breadcrumb" style="color:var(--gold);margin-bottom:20px">
          <a href="/" style="color:var(--slate)">Home</a><span class="sep" style="color:var(--line)">/</span>
          <a href="/properties" style="color:var(--slate)">Properties</a><span class="sep" style="color:var(--line)">/</span>
          <span>${p.title}</span>
        </div>
        <div class="listing-hero">
          ${photo ? `<img src="${photo}" alt="${p.title}">` : `<span class="ph">Photo coming soon</span>`}
        </div>
        <div class="listing-grid">
          <div class="listing-info">
            <div class="loc">${status} · ${p.categoryLabel || p.category}</div>
            <h1>${p.title}</h1>
            <div class="price">${p.priceFormatted || money(p.price)}</div>
            <div class="specs">
              ${specs.map(sp => `<div class="spec"><strong>${sp[0]}</strong>${sp[1]}</div>`).join('')}
            </div>
            <h2 style="font-size:22px;font-weight:700;margin:28px 0 14px">Description</h2>
            <p style="font-size:15.5px;line-height:1.7">${p.description || 'Contact us for full details about this property.'}</p>
            ${p.video ? '<h2 style="font-size:22px;font-weight:700;margin:28px 0 14px">Video tour</h2>' + embedVideo(p.video) : ''}
          </div>
          <aside class="side-card">
            <h3>Inquire about this listing</h3>
            <p>Reference: <strong>${p.title}</strong></p>
            <a href="https://wa.me/254743655846?text=Hi%2C%20I%27m%20interested%20in%20${encodeURIComponent(p.title)}" class="btn btn-gold">WhatsApp about this</a>
            <a href="tel:+254743655846" class="btn btn-outline">Call +254 743 655 846</a>
            <a href="/contact" class="btn btn-outline">Use contact form</a>
          </aside>
        </div>
      </div>
    </div>
  `;
}

// ---- Media ----
async function initMedia() {
  const main = $('#mediaMain');
  try {
    const data = await fetch('/data/media.json').then(r => r.json());
    const items = data.items;
    if (!items.length) { renderEmpty(main, 'Media coming soon', 'Check back shortly.'); return; }
    main.innerHTML = `
      <div class="wrap" style="padding:40px 24px">
        <div class="media-grid">
          ${items.map((m) => `
            <a href="${m.url || '#'}" class="tile" ${m.url ? 'target="_blank" rel="noopener"' : ''}>
              ${m.thumb ? `<img src="${m.thumb}" alt="" loading="lazy">` : ''}
              ${m.type === 'video' ? `<span class="play"><svg width="20" height="20" viewBox="0 0 24 24" fill="#0A1F3C"><path d="M8 5v14l11-7z"/></svg></span>` : ''}
              <span class="lbl">${m.title}<span>${m.subtitle || ''}</span></span>
            </a>
          `).join('')}
        </div>
      </div>
    `;
  } catch (e) { renderEmpty(main, 'Could not load media', ''); }
}

// ---- Contact ----
function initContact() {
  const params = new URLSearchParams(location.search);
  if (params.get('success') === '1') {
    const el = $('#formSuccess');
    if (el) el.style.display = 'block';
  }
}

// ---- Helpers ----
function matchSlug(prefix) {
  const m = location.pathname.match(new RegExp('^/' + prefix + '/([^/]+)'));
  return m ? m[1] : null;
}
function renderEmpty(el, title, msg) {
  el.innerHTML = `<div class="wrap"><div class="empty"><h3>${title}</h3><p>${msg}</p></div></div>`;
}