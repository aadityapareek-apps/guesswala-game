(() => {
  const D = JSON.parse(document.getElementById('data').textContent);
  const $ = id => document.getElementById(id);
  const byCode = Object.fromEntries(D.langs.map(l => [l.code, l]));
  const setText = (el, text, lang) => {
    el.textContent = text;
    el.lang = lang ? lang.code : 'en';
    el.dir = lang && lang.rtl ? 'rtl' : 'ltr';
  };

  // One playable round
  const ROUND = 30;
  let words = [], at = 0, got = 0, left = ROUND, timer = 0, locked = false, playing = false;
  const phone = $('phone'), word = $('word'), hint = $('hint');
  const lang = () => byCode[$('demoLang').value];
  const clock = () => { $('time').textContent = '0:' + String(left).padStart(2, '0'); };
  const score = () => { $('score').textContent = got + ' correct'; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const show = () => { phone.dataset.state = 'play'; setText(word, words[at++ % words.length], lang()); };
  const buttons = on => { $('start').hidden = on; $('right').hidden = $('pass').hidden = !on; $('demoLang').disabled = on; };
  function start() {
    words = shuffle(lang().words); at = got = 0; left = ROUND; locked = false; playing = true;
    clock(); score(); buttons(true); hint.textContent = 'Give hints, but don’t say the word'; show(); $('right').focus({ preventScroll: true });
    clearInterval(timer);
    timer = setInterval(() => { left--; clock(); if (left <= 0) end(); }, 1000);
  }
  function answer(ok) {
    if (!playing || locked) return;
    locked = true; if (ok) { got++; score(); }
    phone.dataset.state = ok ? 'right' : 'pass'; setText(word, ok ? '✓ Correct!' : 'Pass');
    setTimeout(() => { locked = false; if (playing) show(); }, 550);
  }
  function end() {
    clearInterval(timer); playing = false; phone.dataset.state = 'idle'; buttons(false);
    setText(word, got + (got === 1 ? ' word' : ' words')); hint.textContent = 'Time’s up. Pass the phone to someone else.';
    $('start').textContent = 'Play again'; $('start').focus({ preventScroll: true });
  }
  $('start').onclick = start; $('right').onclick = () => answer(true); $('pass').onclick = () => answer(false);
  addEventListener('keydown', e => {
    if (!playing || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    e.preventDefault(); answer(e.key === 'ArrowDown');
  });

  // Language wall
  const wall = [...document.querySelectorAll('.lang-wall button')];
  const pick = code => {
    const l = byCode[code]; wall.forEach(b => b.setAttribute('aria-pressed', b.dataset.code === code));
    setText($('lcWord'), l.words[Math.floor(Math.random() * l.words.length)], l);
    $('lcName').textContent = l.name; $('demoLang').value = code;
  };
  wall.forEach(b => { b.onclick = () => { if (!playing) pick(b.dataset.code); }; });
  pick(D.start);

  // Custom deck: textContent only, so typed text is never treated as markup
  $('customForm').onsubmit = e => {
    e.preventDefault(); const v = $('customWord').value.trim(); if (!v) return;
    const li = document.createElement('li'); li.textContent = v; $('stack').append(li);
    $('customWord').value = ''; $('customWord').focus({ preventScroll: true });
  };

  // Hero card changes language
  const hero = $('heroWord'), hs = D.hero; let h = 0;
  const fit = () => { hero.removeAttribute('transform'); const w = hero.getBBox().width; if (w > 540) hero.setAttribute('transform', `scale(${540 / w})`); };
  document.fonts.ready.then(fit);
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches)
    setInterval(() => { h = (h + 1) % hs.length; hero.textContent = hs[h].w; hero.setAttribute('lang', hs[h].c); fit(); }, 2200);
})();
