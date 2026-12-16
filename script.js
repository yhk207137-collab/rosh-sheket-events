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

// הפס "אותו אירוע, ראש אחר": גוררים או לוחצים על התמונה, או מקלדת דרך שדה הטווח.
// כל התראה מתהפכת ל"סגור" כשהפס עובר את הנקודה שלה (data-at), ומד הלחץ יורד.
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.switch').forEach(sec => {
    const stage = sec.querySelector('.switch__stage');
    const range = sec.querySelector('.switch__range');
    if (!stage || !range) return;
    const notes = [...sec.querySelectorAll('.nt')];
    const num = sec.querySelector('.meter__num');
    const word = sec.querySelector('.meter__word');
    let p = Number(range.value) || 8;
    const set = (v, user) => {
      p = Math.max(0, Math.min(100, v));
      if (user && p > 95) p = 100; // קרוב לקצה: נצמד, בלי פס דק שנשאר
      if (user && p < 3) p = 0;
      sec.style.setProperty('--p', p.toFixed(1));
      range.value = Math.round(p);
      notes.forEach(n => n.classList.toggle('done', p >= Number(n.dataset.at)));
      if (num) num.textContent = Math.round(92 * (1 - p / 100)) + '%';
      if (word) word.textContent = p >= 90 ? 'רוגע מלא' : 'מד הלחץ';
      sec.classList.toggle('is-calm', p >= 60);
      if (user) sec.classList.add('touched');
    };
    // הפס נמדד מימין: כמה מהתמונה הרגועה נחשף
    const fromEvent = e => {
      const r = stage.getBoundingClientRect();
      return ((r.right - e.clientX) / r.width) * 100;
    };
    let dragging = false, startX = 0, moved = false;
    stage.addEventListener('pointerdown', e => {
      dragging = true; moved = false; startX = e.clientX;
      stage.setPointerCapture(e.pointerId);
      if (e.pointerType === 'mouse') set(fromEvent(e), true);
    });
    stage.addEventListener('pointermove', e => {
      if (!dragging) return;
      if (Math.abs(e.clientX - startX) > 4) moved = true;
      if (moved || e.pointerType === 'mouse') set(fromEvent(e), true);
    });
    const end = e => {
      if (!dragging) return;
      dragging = false;
      if (!moved && e.type === 'pointerup') set(fromEvent(e), true); // נגיעה אחת קופצת למקום
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    range.addEventListener('input', () => set(Number(range.value), true));
    set(p);
    // כשהאזור נכנס למסך: ההתראות קופצות, והפס זז קצת לבד כדי להזמין לגרור
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!('IntersectionObserver' in window)) { sec.classList.add('seen'); return; }
    const io = new IntersectionObserver(entries => {
      if (!entries.some(en => en.isIntersecting)) return;
      io.disconnect();
      sec.classList.add('seen');
      if (reduce) return;
      setTimeout(() => {
        const t0 = performance.now();
        const anim = now => {
          if (sec.classList.contains('touched')) return;
          const k = Math.min(1, (now - t0) / 1800);
          set(8 + Math.sin(k * Math.PI) * 24);
          if (k < 1) requestAnimationFrame(anim);
        };
        requestAnimationFrame(anim);
      }, 1300);
    }, { threshold: 0.35 });
    io.observe(stage);
  });
});
