// תנועה עדינה ותפריט. בלי JavaScript הכל מוצג כרגיל.
document.addEventListener('DOMContentLoaded', () => {
  // תפריט בטלפון
  const burger = document.querySelector('.nav__burger');
  const menu = document.getElementById('menu');
  if (burger && menu) {
    burger.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });
    menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });
  }

  // הקו מתחת למילה המודגשת בפתיחה מצטייר מיד
  document.querySelectorAll('.hero, .phero').forEach(el => requestAnimationFrame(() => el.classList.add('in')));

  // הרשימה שנסגרת: כל שורה מקבלת וי אחרי הקודמת
  document.querySelectorAll('.checklist').forEach(list => {
    const items = list.querySelectorAll('.tick');
    items.forEach((t, i) => {
      t.style.transitionDelay = (0.35 + i * 0.32) + 's';
      const svg = t.querySelector('svg');
      if (svg) svg.style.transitionDelay = (0.35 + i * 0.32) + 's';
    });
    const end = list.querySelector('.checklist__end');
    if (end) end.style.transitionDelay = (0.5 + items.length * 0.32) + 's';
    const count = list.querySelector('.checklist__count');
    if (count && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const total = items.length;
      list.addEventListener('lazy:in', () => {
        let n = 0;
        count.textContent = `0 מתוך ${total}`;
        setTimeout(function step() {
          n++;
          count.textContent = n < total ? `${n} מתוך ${total}` : 'הכל סגור';
          if (n < total) setTimeout(step, 320);
        }, 350);
      }, { once: true });
    }
  });

  // הופעה בגלילה, פעם אחת בלבד
  const items = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      entry.target.dispatchEvent(new Event('lazy:in'));
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  items.forEach(el => io.observe(el));
});

// כל עוד אזור הניהול לא מחובר לענן, הקישור אליו לא מוצג באתר החי
(function () {
  const cfg = window.SITE_CONFIG || {};
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.protocol === 'file:';
  if (!(cfg.supabaseUrl && cfg.supabaseKey) && !local) {
    document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('.footer__admin').forEach(a => { a.hidden = true; a.previousSibling && a.previousSibling.nodeType === 3 && (a.previousSibling.textContent = ''); }));
  }
})();
