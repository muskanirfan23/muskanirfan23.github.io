(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const tall = matchMedia('(max-width: 860px)');
  const map = document.getElementById('map');
  const steps = [...document.querySelectorAll('#steps li')];
  const models = [['SVM', '#E4472E'], ['Random Forest', '#2E9E62'], ['MLP', '#4169E1'], ['ANN', '#F0AE00']];

  // Distances run along the direction of travel; lanes run across it.
  const wide = { w: 1200, h: 400, mid: 200, lanes: [80, 160, 240, 320], split: [350, 450], merge: [710, 810], stops: [60, 270, 560, 880, 1020, 1145] };
  const narrow = { w: 360, h: 750, mid: 40, lanes: [30, 90, 150, 210], split: [175, 250], merge: [440, 500], stops: [35, 130, 385, 545, 630, 715] };

  // Everything below is drawn on the chip's own 76 x 60 grid.
  const N = '#000';
  const LIDS = `<g class="lids"><path d="M24 22h10v10H24zM42 22h10v10H42z" fill="#FFDB6E"/><path d="M25 28q4 3 8 0M43 28q4 3 8 0" fill="none" stroke="${N}" stroke-width="2.5" stroke-linecap="round"/></g>`;
  const chipArt = (prop = '', lids = '') => `<image href="chip.svg" width="76" height="60"/>${lids}<g class="prop">${prop}</g>`;
  const COSTUMES = [
    // a ticket for the ride
    `<g transform="rotate(14 66 42)"><rect x="54" y="33" width="28" height="18" rx="3" fill="#fff" stroke="${N}" stroke-width="2.5"/><path d="M59 39h11M59 45h7" stroke="#E4472E" stroke-width="2.5" stroke-linecap="round"/></g>`,
    // a magnifying glass
    `<path d="M55 35l13 14" stroke="${N}" stroke-width="5" stroke-linecap="round"/><circle cx="47" cy="27" r="11" fill="#E6F3FF" stroke="${N}" stroke-width="3"/><circle cx="47" cy="27" r="5" fill="${N}"/><circle cx="49" cy="25" r="1.6" fill="#fff"/>`,
    // juggling the four models
    models.map(([, c], i) => `<circle cx="${11 + i * 18}" cy="${i % 3 ? -13 : -5}" r="6" fill="${c}" stroke="${N}" stroke-width="2"/>`).join(''),
    // a party hat
    `<path d="M26 7L40-19 52 7Q39 12 26 7Z" fill="#E4472E" stroke="${N}" stroke-width="2.5" stroke-linejoin="round"/><path d="M33-4l12 6" stroke="#fff" stroke-width="4"/><circle cx="40" cy="-20" r="5" fill="#fff" stroke="${N}" stroke-width="2.5"/>`,
    // two connected friends
    `<path d="M18 10L4-6M58 10L72-6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><image href="chip.svg" x="-17" y="-24" width="32" height="25"/><image href="chip.svg" x="61" y="-24" width="32" height="25"/>`,
    // lab goggles
    `<path d="M4 27h68" stroke="${N}" stroke-width="4"/><rect x="18" y="17" width="40" height="20" rx="9" fill="#CDE9FF" stroke="${N}" stroke-width="3"/><circle cx="29" cy="27" r="3.4" fill="${N}"/><circle cx="47" cy="27" r="3.4" fill="${N}"/><path d="M24 22l4-1" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`
  ];
  // Six of the 23 are special: pizza, New York, a golden bear, the PhD, biryani and a heart.
  const SPECIAL = {
    2: `<g stroke="${N}" stroke-width="2.5" stroke-linejoin="round"><path d="M56 26L92 20 80 54Z" fill="#FFE9A3"/><path d="M54 27q-2-7 5-8l31-6q7 0 5 7Z" fill="#D98A3A"/></g><circle cx="74" cy="31" r="4" fill="#E4472E"/><circle cx="82" cy="27" r="3" fill="#E4472E"/><circle cx="79" cy="41" r="3.5" fill="#E4472E"/>`,
    8: `<g stroke="${N}" stroke-width="2.5"><circle cx="16" cy="6" r="10" fill="#C98A1B"/><circle cx="60" cy="6" r="10" fill="#C98A1B"/></g><circle cx="16" cy="6" r="4.5" fill="#FFDB6E"/><circle cx="60" cy="6" r="4.5" fill="#FFDB6E"/><ellipse cx="38" cy="32" rx="4" ry="3" fill="${N}"/>`,
    14: `<path d="M12 2Q16-16 38-16T64 2Z" fill="#FFF3D0" stroke="${N}" stroke-width="2.5"/><path d="M24-6l5-3M36-10l6 1M48-5l5 2M31-2l5-1M42-2l4-2" stroke="#F08A1C" stroke-width="3" stroke-linecap="round"/><path d="M8 1h60q-2 13-14 13H22Q10 14 8 1Z" fill="#4169E1" stroke="${N}" stroke-width="2.5" stroke-linejoin="round"/>`,
    5: `<g fill="#4DB6A2" stroke="#1F6B5D" stroke-width="2" stroke-linejoin="round"><path d="M14 6L4-13 25 0ZM23 2L20-22 35-3ZM33-2L38-28 43-2ZM41-3L56-22 53 2ZM51 0L72-13 62 6Z"/><path d="M12 5Q38-12 64 5L61 14Q38 0 15 14Z"/></g>`,
    11: `<path d="M22 2v9q16 7 32 0V2" fill="${N}"/><path d="M38-13L70-1 38 9 6-1Z" fill="${N}" stroke="#fff" stroke-width="1.5"/><path d="M38-2L64 2v13" fill="none" stroke="#F0AE00" stroke-width="3"/><circle cx="64" cy="17" r="4" fill="#F0AE00"/>`,
    17: `<path d="M38 2C24-8 26-20 33-20q4 0 5 5 1-5 5-5c7 0 9 12-5 22Z" fill="#E4472E" stroke="${N}" stroke-width="2.5" stroke-linejoin="round"/>`
  };

  let g, route, chip, frame, at = 0, current = 3;
  const el = (name, attrs, parent) => {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.append(n);
    return n;
  };
  const xy = (along, across) => tall.matches ? [across, along] : [along, across];

  function lengthAt(along) {
    let lo = 0, hi = route.getTotalLength();
    for (let i = 0; i < 24; i++) {
      const m = (lo + hi) / 2, p = route.getPointAtLength(m);
      (tall.matches ? p.y : p.x) < along ? lo = m : hi = m;
    }
    return lo;
  }
  function place(len, moving = false) {
    at = len;
    const p = route.getPointAtLength(len);
    chip.setAttribute('transform', `translate(${p.x - 35} ${p.y - 27.6}) scale(.92) rotate(${moving ? Math.sin(len / 28) * 9 : 0} 38 30)`);
  }
  function ride(to, ms) {
    cancelAnimationFrame(frame);
    if (calm.matches) return place(to);
    chip.classList.add('riding');
    const from = at, start = performance.now();
    const tick = now => {
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      place(from + (to - from) * (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2), t < 1);
      if (t < 1) frame = requestAnimationFrame(tick);
      else chip.classList.remove('riding');
    };
    frame = requestAnimationFrame(tick);
  }
  function reveal(path, delay) {
    const len = path.getTotalLength(), start = performance.now() + delay;
    path.style.strokeDasharray = len;
    const tick = now => {
      const t = Math.min(1, Math.max(0, (now - start) / 1300));
      path.style.strokeDashoffset = len * (1 - t) ** 3;
      if (t < 1) requestAnimationFrame(tick);
      else path.style.strokeDasharray = path.style.strokeDashoffset = '';
    };
    tick(start);
  }
  function select(i, move = true) {
    current = i;
    steps.forEach((s, n) => s.classList.toggle('on', n === i));
    map.querySelectorAll('.station').forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    chip.querySelector('.prop').innerHTML = COSTUMES[i];
    document.getElementById('steps').style.setProperty('--at', g.stops[i] / g.w * 100 + '%');
    if (move) ride(lengthAt(g.stops[i]), 900);
  }
  function draw(first) {
    cancelAnimationFrame(frame);
    g = tall.matches ? narrow : wide;
    map.replaceChildren();
    const svg = el('svg', { viewBox: `0 0 ${g.w} ${g.h}`, 'aria-hidden': 'true' }, map);
    const P = (a, c) => xy(a, c).join(' ');
    models.forEach(([name, color], i) => {
      const near = g.mid + (i - 1.5) * 8, far = g.lanes[i];
      const [s0, s1] = g.split, [m0, m1] = g.merge, sm = (s0 + s1) / 2, mm = (m0 + m1) / 2;
      const track = c => `M${P(g.stops[0], c)}L${P(s0, c)}C${P(sm, c)} ${P(sm, far)} ${P(s1, far)}L${P(m0, far)}C${P(mm, far)} ${P(mm, c)} ${P(m1, c)}L${P(g.stops[5], c)}`;
      const path = el('path', { d: track(near), class: 'line', stroke: color }, svg);
      if (i === 3) route = el('path', { d: track(g.mid), fill: 'none' }, svg);
      if (first && !calm.matches) reveal(path, i * 90);
      const label = tall.matches
        ? { x: far - 9, y: 360, transform: `rotate(-90 ${far - 9} 360)` }
        : { x: 604, y: far - 12 };
      el('text', { ...label, class: 'line-name' }, svg).textContent = name;
    });
    g.stops.forEach((a, i) => {
      const lo = i === 2 ? g.lanes[0] - 15 : g.mid - 23, hi = i === 2 ? g.lanes[3] + 15 : g.mid + 23;
      const [x, y] = xy(a - 12, lo), [width, height] = xy(24, hi - lo);
      el('rect', { x, y, width, height, rx: 12, class: 'stop' }, svg);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'station' + (i === 2 ? ' wide' : '');
      const [bx, by] = xy(a, i === 2 ? (tall.matches ? 240 : 320) : g.mid);
      b.style.left = bx / g.w * 100 + '%';
      b.style.top = by / g.h * 100 + '%';
      b.append(Object.assign(document.createElement('span'), { textContent: steps[i].dataset.name }));
      b.onclick = () => select(i);
      map.append(b);
    });
    chip = el('g', {}, svg);
    chip.innerHTML = chipArt('', LIDS);
    select(current, false);
    if (first && !calm.matches) { place(0); chip.classList.add('riding'); setTimeout(() => { if (at === 0) ride(lengthAt(g.stops[current]), 1900); }, 700); }
    else place(lengthAt(g.stops[current]));
  }

  document.documentElement.classList.add('js');
  map.hidden = false;
  draw(true);
  tall.addEventListener('change', () => draw(false));

  // On small screens, hold the explanation in view once the map is well on screen.
  new IntersectionObserver(([e]) => document.getElementById('steps').classList.toggle('held', e.isIntersecting),
    { rootMargin: '0px 0px -55% 0px' }).observe(map);

  // CRISPR: cut, add a piece, start again.
  const cut = document.getElementById('cut');
  const said = cut.querySelector('figcaption');
  const CUTS = [
    ['Make the cut', said.textContent],
    ['Add a new piece', 'It cuts through both strands.'],
    ['Start again', 'When the cell repairs the break, a new piece can be added.']
  ];
  const snip = Object.assign(document.createElement('button'), { type: 'button', textContent: CUTS[0][0] });
  snip.onclick = () => {
    const step = (+cut.dataset.step + 1) % CUTS.length;
    cut.dataset.step = step;
    [snip.textContent, said.textContent] = CUTS[step];
  };
  cut.append(snip);

  // 23, on purpose.
  const CHIPS = 23;
  const footer = document.querySelector('footer');
  document.getElementById('chip').onclick = () => {
    footer.querySelectorAll('.crumb').forEach(c => c.remove());
    const w = footer.clientWidth, h = footer.clientHeight, spread = Math.min(w - 60, 620);
    for (let i = 0; i < CHIPS; i++) {
      const c = document.createElementNS(NS, 'svg');
      c.setAttribute('viewBox', '0 0 76 60');
      c.setAttribute('class', 'crumb');
      c.setAttribute('aria-hidden', 'true');
      c.innerHTML = chipArt(SPECIAL[i]);
      const x = (w - spread) / 2 + spread * (i + .5) / CHIPS - 23 + (Math.random() - .5) * 20;
      const y = h - 48 - (SPECIAL[i] ? 14 : Math.random() * 75);
      const r = SPECIAL[i] ? Math.random() * 16 - 8 : Math.random() * 300 - 150;
      if (SPECIAL[i]) c.style.zIndex = 1;
      const end = `translate(${x}px,${y}px) rotate(${r}deg)`;
      c.style.transform = end;
      footer.append(c);
      if (!calm.matches) c.animate([
        { transform: `translate(${w / 2 - 23}px,30px) rotate(0deg)`, easing: 'cubic-bezier(.2,.7,.5,1)' },
        { transform: `translate(${(w / 2 - 23 + x) / 2}px,${-5 - Math.random() * 25}px) rotate(${r / 2}deg)`, offset: .4, easing: 'cubic-bezier(.5,0,.9,.6)' },
        { transform: end }
      ], { duration: 750 + Math.random() * 350, delay: i * 18, fill: 'backwards' });
    }
  };
})();
