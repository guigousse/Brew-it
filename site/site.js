// Montre une seule langue : celle de l'adresse (#fr…), sinon celle de l'appareil, sinon l'anglais.
(() => {
  const all = ['fr', 'en', 'es', 'zh'];
  const root = document.documentElement;
  const pick = () => {
    const asked = location.hash.slice(1);
    const own = (navigator.languages || [navigator.language]).map((l) => l.slice(0, 2)).find((l) => all.includes(l));
    const lang = all.includes(asked) ? asked : own || 'en';
    root.lang = lang === 'zh' ? 'zh-Hans' : lang;
    root.dataset.lang = lang;
  };
  pick();
  addEventListener('hashchange', () => {
    pick();
    scrollTo(0, 0);
  });
})();
