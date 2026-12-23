// Global loading overlay. A classic script so it can paint before the app modules load.
(() => {
  const storageKey = 'sprout-loader', darkKey = 'sprout-loader-dark', bootMinimum = 900;
  const coin = (x, y, extra = '') => `<g ${extra}><circle cx="${x}" cy="${y}" r="9" fill="#ffc645" stroke="#d9961a" stroke-width="2"/><path d="M${x} ${y - 4}v8" stroke="#a96f06" stroke-width="2.4" stroke-linecap="round"/></g>`;
  const person = (x, color, order) => `<g class="gl-lead" style="--i:${order}"><circle cx="${x}" cy="22" r="7" fill="#ffd3ad"/><path d="M${x - 11} 46c0-22 22-22 22 0z" fill="${color}"/></g>`;
  const wheel = (x, y, r) => `<g class="gl-wheel"><circle cx="${x}" cy="${y}" r="${r}" fill="#233047"/><circle cx="${x}" cy="${y}" r="${r * .48}" fill="#dfe6f2"/><path d="M${x - r * .48} ${y}h${r * .96}M${x} ${y - r * .48}v${r * .96}" stroke="#233047" stroke-width="2"/></g>`;
  const skyline = offset => `<g transform="translate(${offset} 0)" fill="var(--gl-far)"><path d="M8 130V82h26v48zM40 130V60h22v70zM70 130V94h30v36zM112 130V72h24v58zM146 130V100h34v30zM190 130V66h24v64z"/><path class="gl-pin" d="M224 74c-10 0-14 7-14 13 0 9 14 22 14 22s14-13 14-22c0-6-4-13-14-13z" fill="#ff6f61"/><circle cx="224" cy="87" r="5" fill="#fff"/></g>`;

  const art = {
    cart: `<ellipse cx="124" cy="152" rx="76" ry="7" fill="var(--gl-far)"/>
      <path class="gl-road" d="M10 150h220" stroke="var(--gl-line)" stroke-width="3" stroke-linecap="round" stroke-dasharray="18 16"/>
      <g class="gl-cart">
        <g class="gl-item" style="--i:0"><rect x="82" y="68" width="34" height="34" rx="4" fill="#f4a64a"/><path d="M95 68h8v34h-8z" fill="#ffe0ad"/></g>
        <g class="gl-item" style="--i:1"><path d="M121 70h28l4 36h-36z" fill="#ef6f9a"/><path d="M128 72c0-17 14-17 14 0" fill="none" stroke="#b23a66" stroke-width="3"/></g>
        <g class="gl-item" style="--i:2"><rect x="155" y="64" width="17" height="42" rx="7" fill="#4f9cf0"/><rect x="159" y="55" width="9" height="11" rx="2" fill="#245b9e"/><rect x="155" y="78" width="17" height="12" fill="#cfe5ff"/></g>
        <path d="M42 62h20l19 63h87" fill="none" stroke="var(--gl-ink)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M68 84h118l-15 34H79z" fill="var(--gl-accent)" fill-opacity=".9" stroke="var(--gl-ink)" stroke-width="5" stroke-linejoin="round"/>
        <path d="M95 92l4 19M126 92v19M157 92l-5 19" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>
        ${wheel(93, 138, 11)}${wheel(159, 138, 11)}
      </g>`,
    delivery: `<circle class="gl-sun" cx="196" cy="34" r="15" fill="#ffc645"/>
      <g class="gl-city">${skyline(0)}${skyline(240)}</g>
      <path d="M0 146h240" stroke="var(--gl-ink)" stroke-width="3"/>
      <path class="gl-road" d="M0 158h240" stroke="var(--gl-line)" stroke-width="4" stroke-dasharray="20 14"/>
      <g class="gl-speed" stroke="var(--gl-accent)" stroke-width="4" stroke-linecap="round"><path d="M18 92h30"/><path d="M6 108h36"/><path d="M22 124h24"/></g>
      <g class="gl-truck">
        <rect x="54" y="72" width="94" height="58" rx="7" fill="var(--gl-accent)"/>
        <path d="M84 89l17-7 17 7v20l-17 8-17-8z" fill="#f4a64a"/><path d="M84 89l17 7 17-7M101 96v21" fill="none" stroke="#ffe0ad" stroke-width="3"/>
        <path d="M151 90h24l19 22v18h-43z" fill="#ffffff" stroke="var(--gl-ink)" stroke-width="3" stroke-linejoin="round"/>
        <path d="M157 96h15l12 15h-27z" fill="#8fc7ff"/>
        <rect x="52" y="126" width="146" height="9" rx="4" fill="var(--gl-ink)"/>
        <circle cx="193" cy="120" r="3" fill="#ffc645"/>
        ${wheel(82, 137, 12)}${wheel(170, 137, 12)}
      </g>`,
    funnel: `${person(46, '#ff8a5c', 0)}${person(78, '#2fbfa5', 1)}${person(110, '#ef6f9a', 2)}
      <path d="M24 56h108l-14 22H38z" fill="#a58cff"/><path d="M41 82h74l-14 22H55z" fill="#8468f0"/><path d="M58 108h40l-9 20H67z" fill="#6247d4"/>
      <ellipse cx="78" cy="56" rx="54" ry="6" fill="#c9baff"/>
      ${coin(78, 136, 'class="gl-drop"')}${coin(78, 156)}${coin(92, 158)}${coin(64, 158)}
      <path d="M146 162h82" stroke="var(--gl-ink)" stroke-width="3" stroke-linecap="round"/>
      <g fill="var(--gl-accent)">${[[152, 30], [171, 46], [190, 62], [209, 84]].map(([x, h], i) => `<rect class="gl-bar" style="--i:${i}" x="${x}" y="${160 - h}" width="13" height="${h}" rx="3"/>`).join('')}</g>
      <path class="gl-trend" pathLength="100" d="M152 112L174 90L192 96L218 54" fill="none" stroke="#ffad33" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="gl-arrow" d="M206 55l14-5-1 15z" fill="#ffad33"/>`
  };

  const variants = [
    {id: 'cart', name: 'Shopping cart', note: 'Products drop into a rolling cart', message: 'Filling your cart…'},
    {id: 'delivery', name: 'Express delivery', note: 'A truck delivering across town', message: 'Delivering your workspace…'},
    {id: 'funnel', name: 'Sales funnel', note: 'Leads turn into revenue', message: 'Converting your data…'},
    {id: 'rocket', name: '3D courier', note: 'A robot courier in space', message: 'Preparing your view…'}
  ];
  const picture = id => art[id] ? `<svg class="gl-art" viewBox="0 0 240 170" aria-hidden="true">${art[id]}</svg>` : '';

  const rocket = document.getElementById('launch-screen');
  rocket.remove();
  rocket.hidden = false;

  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } };
  const find = id => variants.find(item => item.id === id);
  const current = () => find(read(storageKey)) ? read(storageKey) : 'cart';
  let screen, timer, shownAt = 0;

  function hide(immediate) {
    clearTimeout(timer);
    const leaving = screen;
    if (!leaving) return;
    screen = null;
    if (immediate) return leaving.remove();
    leaving.inert = true;
    leaving.classList.add('departing');
    setTimeout(() => leaving.remove(), 550);
  }

  function show({variant = current(), message, duration} = {}) {
    hide(true);
    const item = find(variant) || variants[0];
    if (item.id === 'rocket') screen = rocket.cloneNode(true);
    else {
      screen = document.createElement('div');
      screen.className = 'gload' + (read(darkKey) === '1' ? ' gl-dark' : '');
      screen.dataset.loader = item.id;
      screen.setAttribute('role', 'status');
      screen.innerHTML = `${picture(item.id)}<strong>sprout<span>crm</span></strong><div class="gl-rail"><i></i></div><span class="gl-message"></span>`;
    }
    screen.querySelector('.gl-message, #launch-message').textContent = message || item.message;
    document.body.prepend(screen);
    shownAt = Date.now();
    if (duration) {
      screen.addEventListener('click', () => hide());
      timer = setTimeout(hide, duration);
    }
    return screen;
  }

  window.SproutLoader = {
    variants, current, picture, show, hide,
    set: id => !!find(id) && write(storageKey, id),
    setDark: dark => write(darkKey, dark ? '1' : '0')
  };

  // Startup: stay long enough to be seen, and offer a retry if the app never arrives.
  show();
  timer = setTimeout(() => {
    const retry = document.createElement('button');
    retry.textContent = 'Taking longer than expected · Retry';
    retry.onclick = () => location.reload();
    screen?.append(retry);
  }, 10000);
  window.finishLaunch = () => setTimeout(() => hide(), Math.max(0, bootMinimum - (Date.now() - shownAt)));
  addEventListener('keydown', event => { if (event.key === 'Escape' && screen) hide(); });
})();
