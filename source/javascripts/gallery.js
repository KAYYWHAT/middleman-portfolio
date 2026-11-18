// Filter row on the home page
document.addEventListener('DOMContentLoaded', () => {
  const buttons = document.querySelectorAll('.filter');
  const tiles = document.querySelectorAll('.tile');
  if (!buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      buttons.forEach((b) => b.classList.toggle('is-on', b === btn));
      tiles.forEach((t) => {
        const tags = (t.dataset.tags || '').split(' ');
        t.classList.toggle('is-hidden', f !== 'all' && !tags.includes(f));
      });
    });
  });
});

// Click a project image to open it big, click again (or Esc) to close
document.addEventListener('DOMContentLoaded', () => {
  const box = document.querySelector('.lightbox');
  if (!box) return;
  const big = box.querySelector('img');
  const close = () => { box.hidden = true; big.removeAttribute('src'); };

  document.querySelectorAll('.work-images img').forEach((img) => {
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
