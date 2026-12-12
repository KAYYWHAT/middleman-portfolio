// Filters on the home page. Sections (Spatial, Web & Brand, Print & Photo)
// and mediums both work, and the side panel headings link here as /#spatial etc.
document.addEventListener('DOMContentLoaded', () => {
  const buttons = document.querySelectorAll('.filter');
  const tiles = document.querySelectorAll('.tile');
  if (!buttons.length) return;

  const apply = (f) => {
    if (![...buttons].some((b) => b.dataset.filter === f)) f = 'all';
    buttons.forEach((b) => b.classList.toggle('is-on', b.dataset.filter === f));
    tiles.forEach((t) => {
      const tags = (t.dataset.tags || '').split(' ');
      t.classList.toggle('is-hidden', f !== 'all' && !tags.includes(f));
    });
    return f;
  };

  // the filter you clicked; hovering previews another one until you move away
  let chosen = 'all';
  const show = (f) => {
    let n = 0;
    tiles.forEach((t) => {
      const tags = (t.dataset.tags || '').split(' ');
      const hide = f !== 'all' && !tags.includes(f);
      t.classList.toggle('is-hidden', hide);
      if (!hide) t.style.setProperty('--i', Math.min(n++, 8));
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      history.replaceState(null, '', f === 'all' ? location.pathname : '#' + f);
      chosen = apply(f);
    });
    // hover preview, mouse only (touch screens just use the click)
    btn.addEventListener('mouseenter', (e) => {
      if (window.matchMedia('(hover: hover)').matches) show(btn.dataset.filter);
    });
  });

  const bar = document.querySelector('.filters');
  if (bar) bar.addEventListener('mouseleave', () => show(chosen));

  const fromHash = () => { chosen = apply(location.hash.slice(1) || 'all'); };
  window.addEventListener('hashchange', fromHash);
  fromHash();
});

// Click a project image to open it big, click again (or Esc) to close
document.addEventListener('DOMContentLoaded', () => {
  const box = document.querySelector('.lightbox');
  if (!box) return;
  const big = box.querySelector('img');
  const close = () => { box.hidden = true; big.removeAttribute('src'); };

  document.querySelectorAll('.work-images:not(.crop-carousel) img').forEach((img) => {
    img.addEventListener('click', () => {
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      box.hidden = false;
    });
  });
  box.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
});

// Contact page: click the email to copy it
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.copy-email').forEach((btn) => btn.addEventListener('click', () => {
    navigator.clipboard.writeText(btn.dataset.email).then(() => {
      btn.textContent = 'Copied';
      setTimeout(() => { btn.textContent = btn.dataset.email; }, 1800);
    }).catch(() => { window.location.href = 'mailto:' + btn.dataset.email; });
  }));
});

// Contact-sheet rows: give each photo its real shape so rows line up
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.crop-rows img').forEach((img) => {
    const set = () => {
      if (img.naturalWidth) img.parentElement.style.setProperty('--r', (img.naturalWidth / img.naturalHeight).toFixed(3));
    };
    if (img.complete) set(); else img.addEventListener('load', set);
  });
});

// Carousels: one image at a time. Click the right half of the image (or →)
// for the next one, the left half (or ←) to go back. Arrow keys work too.
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.crop-carousel').forEach((box) => {
    const figs = [...box.querySelectorAll('figure')];
    if (!figs.length) return;

    const nav = document.createElement('div');
    nav.className = 'carousel-nav';
    nav.innerHTML = '<button type="button" aria-label="Previous">&larr;</button>' +
      '<button type="button" aria-label="Next">&rarr;</button><span></span>';
    box.after(nav);
    const [prev, next] = nav.querySelectorAll('button');
    const count = nav.querySelector('span');

    let at = 0;
    const show = (i) => {
      at = (i + figs.length) % figs.length; // loops round at either end
      figs.forEach((f, k) => f.classList.toggle('is-active', k === at));
      count.textContent = `${at + 1} / ${figs.length}`;
      // load the next one early so it's ready to fade in
      const n = figs[(at + 1) % figs.length].querySelector('img');
      if (n) n.loading = 'eager';
    };

    prev.addEventListener('click', () => show(at - 1));
    next.addEventListener('click', () => show(at + 1));
    box.addEventListener('click', (e) => {
      const r = box.getBoundingClientRect();
      show(e.clientX - r.left < r.width / 2 ? at - 1 : at + 1);
    });
    box.addEventListener('mousemove', (e) => {
      const r = box.getBoundingClientRect();
      box.classList.toggle('on-left', e.clientX - r.left < r.width / 2);
    });
    document.addEventListener('keydown', (e) => {
      const lb = document.querySelector('.lightbox');
      if (lb && !lb.hidden) return;
      if (e.key === 'ArrowRight') show(at + 1);
      if (e.key === 'ArrowLeft') show(at - 1);
    });
    show(0);
  });
});

// Live readout under "Melbourne / Tokyo": temperature and humidity in both
// cities from Open-Meteo (free, no key). Refreshes every 10 minutes.
document.addEventListener('DOMContentLoaded', () => {
  const box = document.querySelector('.side-readout');
  if (!box) return;
  const out = box.querySelector('.readout-text');
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=-37.81,35.68&longitude=144.96,139.69' +
    '&current=temperature_2m,relative_humidity_2m&timezone=auto';
  const load = () => fetch(url)
    .then((r) => r.json())
    .then((d) => {
      const [mel, tyo] = d;
      const fmt = (code, c) => `${code} ${Math.round(c.temperature_2m)}°C ${Math.round(c.relative_humidity_2m)}%`;
      out.textContent = `${fmt('MEL', mel.current)} · ${fmt('TYO', tyo.current)}`;
      box.title = 'Live conditions, updated ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      box.hidden = false;
    })
    .catch(() => {});
  load();
  setInterval(load, 10 * 60 * 1000);
});

// Moving tiles: hover a tile with a clip (hover_video in projects.yml) and it
// plays over the cover, then fades back out when you leave. Mouse only.
document.addEventListener('DOMContentLoaded', () => {
  if (!window.matchMedia('(hover: hover)').matches) return;
  document.querySelectorAll('.tile[data-video]').forEach((tile) => {
    const box = tile.querySelector('.tile-img');
    let vid;
    tile.addEventListener('mouseenter', () => {
      if (!vid) {
        vid = document.createElement('video');
        vid.src = tile.dataset.video;
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.className = 'tile-video';
        box.appendChild(vid);
      }
      vid.currentTime = 0;
      vid.play().then(() => vid.classList.add('is-playing')).catch(() => {});
    });
    tile.addEventListener('mouseleave', () => {
      if (!vid) return;
      vid.classList.remove('is-playing');
      setTimeout(() => { if (!vid.classList.contains('is-playing')) vid.pause(); }, 500);
    });
  });
});

// Live lines on project pages (live: in projects.yml), each with a little
// bar chart of the last hour.
//  kp:        Earth's geomagnetic activity, NOAA, 1-minute estimated Kp (Undercurrent)
//  underpass: people through the Flinders St underpass, City of Melbourne sensors (Urban Pulse)
document.addEventListener('DOMContentLoaded', () => {
  const el = document.querySelector('.live-line');
  if (!el) return;
  const text = el.querySelector('.live-text');
  const svg = el.querySelector('.spark');

  const spark = (vals, max) => {
    const w = 120 / vals.length;
    max = max || Math.max(...vals, 1);
    svg.innerHTML = vals.map((v, i) => {
      const h = Math.max(1, (v / max) * 18);
      return `<rect x="${(i * w).toFixed(2)}" y="${(18 - h).toFixed(2)}" width="${Math.max(w - 0.6, 0.4).toFixed(2)}" height="${h.toFixed(2)}"/>`;
    }).join('');
  };
  const clock = (d) => d.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: 'Australia/Melbourne' }).replace(' ', '');

  const feeds = {
    kp: () => fetch('https://services.swpc.noaa.gov/json/planetary_k_index_1m.json')
      .then((r) => r.json())
      .then((rows) => {
        const last = rows.slice(-60).map((r) => r.estimated_kp);
        const kp = last[last.length - 1];
        const mood = kp >= 5 ? 'storm' : kp >= 4 ? 'active' : kp >= 3 ? 'unsettled' : 'quiet';
        text.textContent = `Earth's magnetic field now: Kp ${kp.toFixed(1)}, ${mood}`;
        el.title = 'NOAA Space Weather Prediction Center, estimated planetary Kp, last 60 minutes';
        spark(last, 9);
      }),
    underpass: () => {
      const url = 'https://data.melbourne.vic.gov.au/api/explore/v2.1/catalog/datasets/' +
        'pedestrian-counting-system-past-hour-counts-per-minute/records' +
        '?select=sensing_datetime,sum(total_of_directions)%20as%20n&where=location_id%20in%20(6,209)' +
        '&group_by=sensing_datetime&order_by=sensing_datetime%20desc&limit=60';
      return fetch(url).then((r) => r.json()).then((d) => {
        const rows = d.results.slice().reverse(); // oldest first for the chart
        const vals = rows.map((r) => r.n);
        const total = vals.reduce((a, b) => a + b, 0);
        const latest = new Date(rows[rows.length - 1].sensing_datetime);
        text.textContent = `Flinders St underpass, last hour: ${total.toLocaleString()} people, up to ${clock(latest)}`;
        el.title = 'City of Melbourne pedestrian sensors: Flinders Underpass Myki barriers and walkway, per minute';
        spark(vals);
      });
    },
  };

  const run = feeds[el.dataset.live];
  if (!run) return;
  const load = () => run().then(() => { el.hidden = false; }).catch(() => {});
  load();
  setInterval(load, 60 * 1000);
});

// Home: hover a project in the list and the background changes to it (and
// plays its clip if it has one). Left alone, it slowly cycles through them.
document.addEventListener('DOMContentLoaded', () => {
  const slides = [...document.querySelectorAll('.home-slide')];
  if (!slides.length) return;
  const rows = [...document.querySelectorAll('a.home-row')];
  let at = 0, hovering = false;

  const show = (i) => {
    at = (i + slides.length) % slides.length;
    slides.forEach((s, k) => {
      const on = k === at;
      s.classList.toggle('is-on', on);
      // clips play whenever their project is showing
      const v = s.querySelector('video');
      if (v) {
        if (on) {
          if (!v.src) v.src = (window.matchMedia('(max-width: 700px)').matches && v.dataset.srcM) || v.dataset.src;
          v.play().then(() => v.classList.add('is-playing')).catch(() => {});
        } else {
          v.classList.remove('is-playing');
          setTimeout(() => { if (!s.classList.contains('is-on')) v.pause(); }, 700);
        }
      }
      // YouTube: loaded the first time it shows, then muted and looping
      const yt = s.querySelector('.home-yt');
      if (yt && on && !yt.firstChild) {
        const id = yt.dataset.yt;
        const f = document.createElement('iframe');
        f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&playsinline=1&modestbranding=1&rel=0`;
        f.allow = 'autoplay; encrypted-media';
        f.tabIndex = -1;
        f.addEventListener('load', () => f.classList.add('is-ready'));
        yt.appendChild(f);
      }
    });
    document.body.classList.toggle('ink-dark', slides[at].dataset.ink === 'dark');
    rows.forEach((r) => r.classList.toggle('is-on', r.dataset.slug === slides[at].dataset.slug));
    // load the next image early so the fade is clean
    const n = slides[(at + 1) % slides.length].querySelector('img');
    if (n) n.loading = 'eager';
  };

  rows.forEach((r, i) => {
    r.addEventListener('mouseenter', () => { hovering = true; show(slides.findIndex((s) => s.dataset.slug === r.dataset.slug)); });
  });
  const list = document.querySelector('.home-index');
  list.addEventListener('mouseleave', () => { hovering = false; show(at); });

  const tick = () => {
    const s = slides[at];
    const wait = s.querySelector('video, .home-yt') ? 9000 : 4500;
    // hold the slide while the phone menu is open, so the colours stay put
    setTimeout(() => { if (!hovering && !document.body.classList.contains('menu-open')) show(at + 1); tick(); }, wait);
  };
  // start the first slide properly, so its clip plays straight away
  show(0);
  tick();
});

// Strips (crop: strip): a count under the row, and a mouse wheel scrolls it
// sideways once you're over it (so mouse users can get along it too).
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.crop-strip').forEach((strip) => {
    const figs = strip.querySelectorAll('figure');
    const hint = document.createElement('p');
    hint.className = 'strip-hint';
    hint.innerHTML = `<span>${figs.length} photos</span><span>Scroll &rarr;</span>`;
    strip.after(hint);
    strip.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // trackpad already scrolls sideways
      const end = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
      const start = strip.scrollLeft <= 0;
      if ((e.deltaY > 0 && end) || (e.deltaY < 0 && start)) return; // let the page carry on
      e.preventDefault();
      strip.scrollLeft += e.deltaY;
    }, { passive: false });
  });
});

// Viewer (crop: viewer): click a thumbnail to show it big. Click the big
// image, or use the arrow keys, to step through.
document.addEventListener('DOMContentLoaded', () => {
  const box = document.querySelector('.viewer');
  if (!box) return;
  const main = box.querySelector('.viewer-main img');
  const n = box.querySelector('.viewer-n');
  const strip = box.querySelector('.viewer-thumbs');
  const thumbs = [...strip.querySelectorAll('button')];
  let at = 0;

  const show = (i) => {
    at = (i + thumbs.length) % thumbs.length;
    const t = thumbs[at];
    thumbs.forEach((b) => b.classList.toggle('is-on', b === t));
    n.textContent = at + 1;
    const cap = box.querySelector('.viewer-cap');
    if (cap) cap.textContent = t.dataset.caption || '';
    main.classList.add('is-loading');
    const next = new Image();
    next.onload = () => { main.src = next.src; main.classList.remove('is-loading'); };
    next.src = t.dataset.full;
    // keep the chosen thumbnail in view, roughly centred
    strip.scrollTo({ left: t.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + t.clientWidth / 2, behavior: 'smooth' });
    // load the one after early
    new Image().src = thumbs[(at + 1) % thumbs.length].dataset.full;
  };

  // the count and thumbnails line up with the edges of the big image
  const under = box.querySelector('.viewer-under');
  const fit = () => { if (under && main.clientWidth) under.style.width = main.clientWidth + 'px'; };
  main.addEventListener('load', fit);
  window.addEventListener('resize', fit);
  fit();

  thumbs.forEach((b, i) => b.addEventListener('click', () => show(i)));
  main.addEventListener('click', (e) => {
    const r = main.getBoundingClientRect();
    show(e.clientX - r.left < r.width / 3 ? at - 1 : at + 1);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });
});

// Hide / show the side index. Remembered between pages.
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  document.querySelectorAll('.side-toggle').forEach((b) => b.addEventListener('click', () => {
    const closed = root.classList.toggle('side-closed');
    try { localStorage.setItem('side', closed ? 'closed' : 'open'); } catch (e) {}
  }));
});

// Phones: Menu opens a full screen menu, Close or Esc shuts it.
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.querySelector('.menu-btn');
  const panel = document.getElementById('menu-panel');
  if (!btn || !panel) return;
  const set = (open) => {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? 'Close' : 'Menu';
    document.body.classList.toggle('menu-open', open);
    if (!open) document.body.classList.remove('menu-scrolled');
    else panel.scrollTop = 0;
  };
  panel.addEventListener('scroll', () => {
    document.body.classList.toggle('menu-scrolled', panel.scrollTop > 12);
  }, { passive: true });
  btn.addEventListener('click', () => set(panel.hidden));
  panel.querySelector('.menu-close').addEventListener('click', () => set(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
});

// Footer clock: local time in Melbourne and Tokyo, ticks every 30 seconds.
document.addEventListener('DOMContentLoaded', () => {
  const el = document.querySelector('.foot-clock');
  if (!el) return;
  const t = (zone) => new Date().toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit', timeZone: zone }).replace(' ', '').toLowerCase();
  const tick = () => { el.textContent = `MEL ${t('Australia/Melbourne')} · TYO ${t('Asia/Tokyo')}`; };
  tick();
  setInterval(tick, 30 * 1000);
});
