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
