// Fondus entre les pages : fondu entrant au chargement, fondu sortant avant navigation interne.
// (script chargé dans le <head> : la classe 'pre' est posée avant le premier rendu)
document.documentElement.classList.add('pre');
document.addEventListener('DOMContentLoaded', () => {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.documentElement.classList.remove('pre');
    document.documentElement.classList.add('ready');
  }));
});
document.addEventListener('click', ev => {
  const a = ev.target.closest && ev.target.closest('a[href]');
  if (!a) return;
  const href = a.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('mailto:') || a.target === '_blank') return;
  if (a.host && a.host !== location.host) return; // lien externe : navigation normale
  ev.preventDefault();
  document.documentElement.classList.add('fade-out');
  setTimeout(() => { location.href = href; }, 280);
});
