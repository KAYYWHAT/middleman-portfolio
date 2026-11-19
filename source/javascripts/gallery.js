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
  const btn = document.querySelector('.copy-email');
  if (!btn) return;
  btn.addEventListener('click', () => {
    navigator.clipboard.writeText(btn.dataset.email).then(() => {
      btn.textContent = 'Copied';
      setTimeout(() => { btn.textContent = btn.dataset.email; }, 1800);
    }).catch(() => { window.location.href = 'mailto:' + btn.dataset.email; });
  });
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
