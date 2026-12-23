// Global loading overlay. A classic script so it can paint before the app modules load.
(() => {
  const storageKey = 'sprout-loader', darkKey = 'sprout-loader-dark', bootMinimum = 900;
  // Each part animates from CSS; --d offsets start mid-cycle so the first frame already shows action.
  const spark = (x, y, size, delay, color = 'var(--gl-spark)') => `<g transform="translate(${x} ${y}) scale(${size})"><path class="gl-spark" style="--d:${delay}s" d="M0-9Q1-1 9 0Q1 1 0 9Q-1 1-9 0Q-1-1 0-9z" fill="${color}"/></g>`;
  const wheel = (x, y, r) => `<g class="gl-wheel"><circle cx="${x}" cy="${y}" r="${r}" fill="var(--gl-tyre)"/><circle cx="${x}" cy="${y}" r="${r * .55}" fill="var(--gl-hub)"/><path d="M${x - r * .55} ${y}h${r * 1.1}M${x} ${y - r * .55}v${r * 1.1}" stroke="var(--gl-tyre)" stroke-width="2"/></g>`;
  const text = (x, y, size, fill, value) => `<text x="${x}" y="${y}" font-family="system-ui,sans-serif" font-size="${size}" font-weight="800" text-anchor="middle" fill="${fill}">${value}</text>`;

  const shop = `<rect x="14" y="92" width="80" height="86" rx="4" fill="var(--gl-wall)"/>
    <rect x="24" y="126" width="30" height="30" rx="3" fill="var(--gl-window)"/><path d="M39 126v30M24 141h30" stroke="var(--gl-wall)" stroke-width="2.5"/>
    <rect x="62" y="128" width="22" height="50" rx="3" fill="var(--gl-accent)"/><circle cx="67" cy="154" r="2" fill="#fff"/>
    <rect x="22" y="78" width="64" height="17" rx="5" fill="var(--gl-card)"/>${text(54, 90, 10, 'var(--gl-accent)', 'SHOP')}
    <g class="gl-awning">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${9 + i * 15} 96h15v13a7.5 7.5 0 0 1-15 0z" fill="${i % 2 ? '#fff' : '#ff6f61'}"/>`).join('')}</g>`;
  const goods = [
    `<rect x="132" y="92" width="34" height="32" rx="4" fill="#f4a64a"/><path d="M145 92h8v32h-8z" fill="#ffe0ad"/>`,
    `<path d="M168 98h30l4 34h-38z" fill="#ef6f9a"/><path d="M175 100c0-18 16-18 16 0" fill="none" stroke="#b23a66" stroke-width="3.5"/>`,
    `<rect x="204" y="90" width="18" height="40" rx="7" fill="#4f9cf0"/><rect x="208" y="80" width="10" height="12" rx="2" fill="#245b9e"/><rect x="204" y="103" width="18" height="13" fill="#d6eaff"/>`,
    `<path d="M150 74l12-7q7 8 14 0l12 7 8 14-11 6-3-5v29h-26V89l-3 5-11-6z" fill="#8d72f2"/><path d="M162 67q7 9 14 0" fill="none" stroke="#5b42bd" stroke-width="3"/>`
  ];

  const skylineFar = offset => `<g transform="translate(${offset} 0)"><path fill="var(--gl-far)" d="M6 170V104h30v66zM40 170V76h26v94zM72 170v-52h38v52zM118 170V88h28v82zM152 170v-44h40v44zM200 170V70h30v100zM236 170v-60h34v60zM276 170V94h36v76z"/>
    <g fill="var(--gl-window)">${[[46, 86], [56, 86], [46, 100], [56, 114], [125, 98], [135, 112], [207, 82], [217, 82], [207, 98], [217, 114], [284, 104], [298, 118], [14, 114], [244, 122]].map(([x, y]) => `<rect x="${x}" y="${y}" width="5" height="7" rx="1"/>`).join('')}</g></g>`;
  const streetNear = offset => `<g transform="translate(${offset} 0)">
    <rect x="18" y="144" width="42" height="32" fill="var(--gl-wall)"/><path d="M12 146l27-22 27 22z" fill="#ff8a5c"/><rect x="26" y="152" width="11" height="11" fill="var(--gl-window)"/><rect x="43" y="156" width="10" height="20" fill="var(--gl-tyre)"/>
    <path d="M98 176v-20" stroke="#8a5a3b" stroke-width="5"/><circle cx="98" cy="146" r="16" fill="#3fbf7f"/><circle cx="108" cy="154" r="10" fill="#2e9e68"/>
    <path d="M166 176v-62q0-8 12-8" fill="none" stroke="var(--gl-line)" stroke-width="4"/><path class="gl-night gl-glow" d="M180 108l-20 68h40z" fill="#ffe27a" opacity=".22"/><circle cx="181" cy="108" r="5" fill="#ffd34d"/>
    <path d="M232 176v-16" stroke="#8a5a3b" stroke-width="4"/><path d="M232 126l-15 38h30z" fill="#2e9e68"/>
    <path class="gl-pin" d="M284 122c-12 0-17 8-17 16 0 11 17 27 17 27s17-16 17-27c0-8-5-16-17-16z" fill="#ff5d6c"/><circle class="gl-pin" cx="284" cy="139" r="6" fill="#fff"/></g>`;

  const avatar = (order, skin, shirt, hair) => `<g class="gl-lead" style="--d:${order * -.8}s"><circle r="17" fill="var(--gl-card)" stroke="${shirt}" stroke-width="2.5"/><path d="M-10 13c1-15 19-15 20 0q-10 6-20 0z" fill="${shirt}"/><circle cy="-4" r="7" fill="${skin}"/><path d="M-7-5q0-9 8-8t6 9q-6-6-14-1z" fill="${hair}"/></g>`;
  const coin = (x, y, extra = '') => `<g ${extra}><circle cx="${x}" cy="${y}" r="10" fill="#ffc83d" stroke="#d9901a" stroke-width="2"/>${text(x, y + 4.5, 13, '#9a5f00', '$')}</g>`;

  const art = {
    cart: `<circle cx="160" cy="105" r="96" fill="var(--gl-blob)"/>
      <g class="gl-night">${spark(40, 36, .6, 0)}${spark(280, 120, .5, -.6)}</g>
      ${shop}
      <ellipse cx="178" cy="196" rx="86" ry="7" fill="var(--gl-shadow)"/>
      <path class="gl-road" d="M8 196h304" stroke="var(--gl-line)" stroke-width="3" stroke-linecap="round" stroke-dasharray="18 16"/>
      <g class="gl-puffs" fill="var(--gl-far)"><circle cx="104" cy="186" r="6"/><circle cx="92" cy="180" r="4"/><circle cx="84" cy="190" r="3"/></g>
      <g class="gl-cart">
        ${goods.map((item, i) => `<g class="gl-item" style="--d:${i * .5 - 2}s">${item}</g>`).join('')}
        <path d="M98 100h22l22 68h90" fill="none" stroke="var(--gl-ink)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M126 118h122l-16 38h-92z" fill="var(--gl-accent)" fill-opacity=".92" stroke="var(--gl-ink)" stroke-width="5" stroke-linejoin="round"/>
        <path d="M150 127l5 21M172 127v21M194 127v21M222 127l-6 21" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
        ${wheel(152, 182, 12)}${wheel(222, 182, 12)}
      </g>
      <g class="gl-badge"><circle cx="256" cy="106" r="17" fill="#ff5d6c" stroke="var(--gl-card)" stroke-width="3"/>
        ${[1, 2, 3, 4].map(n => `<g class="gl-count" style="--d:${(n - 1) * .5 - 2}s">${text(256, 112, 17, '#fff', n)}</g>`).join('')}</g>
      <g transform="translate(262 46)"><g class="gl-float"><path d="M-24-4L-4-24h28v28L4 24z" fill="#ffc83d"/><circle cx="14" cy="-14" r="4" fill="var(--gl-card)"/>${text(1, 7, 17, '#7a4b00', '%')}</g></g>
      <g transform="translate(86 46)"><path class="gl-heart" d="M0 13C-22-1-14-20 0-8 14-20 22-1 0 13z" fill="#ef6f9a"/></g>
      ${spark(132, 34, .9, -.3)}${spark(216, 26, .65, -.9)}${spark(298, 92, .7, -.5)}`,

    delivery: `<g class="gl-day"><g class="gl-rays" stroke="#ffc83d" stroke-width="3" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M262 14v7" transform="rotate(${a} 262 40)"/>`).join('')}</g><circle cx="262" cy="40" r="15" fill="#ffc83d"/></g>
      <g class="gl-night"><path d="M268 22a20 20 0 1 0 12 34 17 17 0 0 1-12-34z" fill="#ffe9a8"/>${spark(30, 26, .55, 0)}${spark(92, 48, .4, -.4)}${spark(150, 18, .6, -.8)}${spark(208, 56, .4, -1.1)}${spark(300, 70, .45, -.2)}</g>
      <g fill="var(--gl-cloud)">${[0, 320].map(x => `<g class="gl-clouds" transform="translate(${x} 0)"><path d="M40 58a13 13 0 0 1 14-18 17 17 0 0 1 32 2 11 11 0 0 1 2 16zM184 44a9 9 0 0 1 10-12 12 12 0 0 1 22 1 8 8 0 0 1 1 11z"/></g>`).join('')}</g>
      <g class="gl-far-move">${skylineFar(0)}${skylineFar(320)}</g>
      <g class="gl-near-move">${streetNear(0)}${streetNear(320)}</g>
      <rect y="176" width="320" height="34" fill="var(--gl-asphalt)"/>
      <path class="gl-road" d="M0 195h320" stroke="#fff" stroke-width="3" stroke-dasharray="18 16" opacity=".75"/>
      <ellipse cx="160" cy="190" rx="86" ry="5" fill="var(--gl-shadow)"/>
      <g class="gl-speed" stroke="var(--gl-accent)" stroke-width="4" stroke-linecap="round"><path d="M38 132h34"/><path d="M22 148h42"/><path d="M44 163h26"/></g>
      <g class="gl-smoke" fill="var(--gl-cloud)">${[0, 1, 2].map(i => `<circle style="--d:${i * -.3}s" cx="82" cy="174" r="7"/>`).join('')}</g>
      <path class="gl-night gl-glow" d="M232 164l86-16v36z" fill="#ffe27a" opacity=".34"/>
      <g class="gl-truck">
        <g transform="translate(118 108)"><g class="gl-parcel"><rect x="-14" y="-14" width="28" height="24" rx="3" fill="#f4a64a"/><path d="M-3-14h7v24h-7z" fill="#ffe0ad"/></g></g>
        <rect x="88" y="114" width="96" height="58" rx="8" fill="var(--gl-accent)"/>
        <path d="M96 122h80" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>
        <circle cx="136" cy="146" r="19" fill="#fff"/><path d="M125 140l11-6 11 6v13l-11 6-11-6z" fill="#f4a64a"/><path d="M125 140l11 5 11-5M136 145v14" fill="none" stroke="#ffe0ad" stroke-width="2.5"/>
        <path d="M188 130h26l20 24v18h-46z" fill="var(--gl-cab)" stroke="var(--gl-ink)" stroke-width="3" stroke-linejoin="round"/>
        <path d="M194 136h17l13 17h-30z" fill="#8fd0ff"/><circle cx="203" cy="146" r="6" fill="#ffd3ad"/><path d="M196 143q6-10 14 0z" fill="#ff5d6c"/>
        <rect x="86" y="168" width="150" height="10" rx="5" fill="var(--gl-ink)"/><circle cx="231" cy="163" r="4" fill="#ffd34d"/>
        ${wheel(116, 179, 13)}${wheel(208, 179, 13)}
      </g>`,

    funnel: `<circle cx="160" cy="108" r="100" fill="var(--gl-blob)"/>
      <g transform="translate(96 82)">${avatar(0, '#ffd3ad', '#ff8a5c', '#5a3825')}${avatar(1, '#e9ac7d', '#2fbfa5', '#1f2433')}${avatar(2, '#ffdcc2', '#ef6f9a', '#b4552d')}</g>
      <path d="M34 78h124l-18 30H52z" fill="#a98dff"/><path d="M54 112h84l-16 30H70z" fill="#8a6cf5"/><path d="M72 146h48l-12 28H84z" fill="#6c4fe0"/>
      <ellipse cx="96" cy="78" rx="62" ry="7" fill="#cdbdff"/>
      ${text(96, 98, 10, '#fff', 'LEADS')}${text(96, 131, 10, '#fff', 'DEALS')}${text(96, 163, 10, '#fff', 'WON')}
      <g class="gl-dots" fill="#fff">${[[68, 90], [122, 96], [84, 120], [110, 134]].map(([x, y], i) => `<circle style="--d:${i * -.3}s" cx="${x}" cy="${y}" r="2.5"/>`).join('')}</g>
      ${[0, 1].map(i => coin(96, 188, `class="gl-drop" style="--d:${i * -.45}s"`)).join('')}${coin(80, 206)}${coin(112, 206)}${coin(96, 209)}
      <rect x="180" y="66" width="128" height="124" rx="12" fill="var(--gl-card)" stroke="var(--gl-far)" stroke-width="2"/>
      <rect x="192" y="78" width="46" height="6" rx="3" fill="var(--gl-line)"/><rect x="192" y="90" width="30" height="5" rx="2.5" fill="var(--gl-far)"/>
      ${[[196, 26, '#8a6cf5'], [218, 40, '#4f9cf0'], [240, 34, '#2fbfa5'], [262, 54, '#ff8a5c'], [284, 68, '#ef6f9a']].map(([x, h, color], i) => `<rect class="gl-bar" style="--d:${i * .14 - 1.4}s" x="${x}" y="${178 - h}" width="14" height="${h}" rx="4" fill="${color}"/>`).join('')}
      <path class="gl-trend" pathLength="100" d="M200 140L224 124L246 130L270 108L292 94" fill="none" stroke="#ffad33" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle class="gl-ping" cx="292" cy="94" r="6" fill="#ffad33"/>
      <g transform="translate(276 66)"><g class="gl-badge"><rect x="-28" y="-13" width="56" height="26" rx="13" fill="#1fb57a"/>${text(0, 5, 13, '#fff', '+38%')}</g></g>
      <g transform="translate(212 38)"><g class="gl-float"><rect x="-46" y="-17" width="100" height="34" rx="11" fill="var(--gl-card)" stroke="var(--gl-far)" stroke-width="2"/><circle cx="-30" cy="0" r="9" fill="#ffc83d"/>${text(-30, 4, 11, '#7a4b00', '✓')}${text(16, 4, 10, 'var(--gl-ink)', 'New order')}</g></g>
      ${spark(26, 46, .8, -.2)}${spark(164, 56, .6, -.7)}${spark(300, 26, .75, -1)}`
  };

  const badge = (x, y, stamp = '#5b55d6') => `<g transform="translate(${x} ${y})"><rect width="72" height="100" rx="10" fill="#fff" stroke="#8f95d8" stroke-width="1.5"/><path d="M0 24V10Q0 0 10 0h52q10 0 10 10v14z" fill="${stamp}"/>${text(36, 16, 9, '#fff', 'caitunho CRM')}<circle cx="36" cy="46" r="15" fill="#e6e8ff"/><circle cx="36" cy="42" r="6" fill="#8f95d8"/><path d="M26 56c2-10 18-10 20 0z" fill="#8f95d8"/><rect x="14" y="68" width="44" height="6" rx="3" fill="#1d2150"/><rect x="19" y="79" width="34" height="5" rx="2.5" fill="#c9cdea"/>${[0, 6, 9, 15, 21, 24, 30, 36].map(i => `<path d="M${17 + i} 88v7" stroke="#1d2150" stroke-width="2"/>`).join('')}</g>`;
  const floor = `<ellipse cx="160" cy="194" rx="128" ry="17" fill="#b9bff5"/><ellipse cx="160" cy="189" rx="128" ry="16" fill="#dfe3ff"/>`;
  const printer = `<rect x="96" y="140" width="128" height="52" rx="12" fill="#4b46c4"/><rect x="112" y="142" width="96" height="6" rx="3" fill="#171b4a"/><rect x="112" y="166" width="62" height="7" rx="3.5" fill="#8d86ff"/><circle class="gl-blinker" cx="204" cy="170" r="5" fill="#56f8bb"/>`;
  const slot = content => `<svg x="0" y="0" width="320" height="145" viewBox="0 0 320 145" overflow="hidden">${content}</svg>`;
  const bot = (x, y, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})"><ellipse cy="50" rx="30" ry="5" fill="var(--gl-shadow)"/><g class="gl-hover">
    <ellipse cy="28" rx="23" ry="21" fill="#f8f6ff" stroke="#8f95d8" stroke-width="2"/><rect x="-10" y="22" width="20" height="12" rx="4" fill="#6964ff"/>
    <rect x="-32" y="-30" width="64" height="47" rx="22" fill="#f8f6ff" stroke="#8f95d8" stroke-width="2"/><rect x="-24" y="-21" width="48" height="29" rx="14" fill="#151a40"/>
    <path class="gl-blink" d="M-10-10v7M10-10v7" stroke="#76ffea" stroke-width="6" stroke-linecap="round"/>
    <path d="M-3-31q-16 0-19-14 17-2 19 14zM3-31q0-17 19-18 3 15-19 18z" fill="#56f8bb"/>
    <circle cx="-30" cy="30" r="8" fill="#6964ff"/><circle class="gl-waving" cx="31" cy="26" r="8" fill="#6964ff"/></g></g>`;

  Object.assign(art, {
    'story-print': `<circle cx="160" cy="104" r="98" fill="var(--gl-blob)"/>${floor}
      ${slot(`<g class="gl-printing">${badge(124, 36)}</g>`)}${printer}${bot(266, 136, .85)}
      ${spark(70, 54, .8, -.2)}${spark(252, 44, .7, -.7)}${spark(84, 120, .55, -1)}`,
    'story-scan': `<circle cx="160" cy="104" r="98" fill="var(--gl-blob)"/>${floor}
      ${[[1, 76], [-1, 160]].map(([side, x]) => `<g class="gl-door" style="--to:${side * -66}px"><rect x="${x}" y="108" width="84" height="76" rx="4" fill="#9fd8ff" opacity=".6"/><rect x="${x}" y="108" width="84" height="7" fill="#fff"/></g>`).join('')}
      <rect x="52" y="92" width="26" height="98" rx="9" fill="#4b46c4"/><rect x="242" y="92" width="26" height="98" rx="9" fill="#4b46c4"/>
      <rect x="244" y="104" width="22" height="30" rx="5" fill="#171b4a"/><rect x="249" y="110" width="12" height="9" rx="2" fill="#8fd8ff"/><rect class="gl-granted" x="249" y="110" width="12" height="9" rx="2" fill="#36e29a"/>
      <g class="gl-tap">${badge(124, 36)}</g>${bot(290, 136, .8)}
      <g class="gl-granted"><circle cx="255" cy="74" r="13" fill="#36e29a"/><path d="M249 74l4 4 8-8" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    'story-magic': `<circle cx="160" cy="104" r="98" fill="var(--gl-blob)"/>${floor}
      <g transform="translate(58 62) scale(.9)">${badge(0, 0)}</g>
      <rect x="210" y="56" width="66" height="122" rx="14" fill="#1d2150"/><rect x="216" y="64" width="54" height="106" rx="8" fill="#f4f5ff"/>
      <g class="gl-arrive"><rect x="221" y="86" width="44" height="50" rx="8" fill="#fff"/><circle cx="243" cy="100" r="8" fill="#5b55d6"/><rect x="227" y="116" width="32" height="12" rx="6" fill="#1fae78"/></g>
      <path d="M128 100Q170 34 226 100" fill="none" stroke="var(--gl-line)" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 11"/>
      <g class="gl-linkfly"><rect x="-20" y="-14" width="40" height="28" rx="5" fill="#fff" stroke="#6964ff" stroke-width="3"/><path d="M-18-11L0 4l18-15" fill="none" stroke="#6964ff" stroke-width="3"/></g>
      ${bot(160, 138, .8)}${spark(176, 38, .8, -.2)}${spark(142, 62, .55, -.8)}${spark(286, 40, .6, -.5)}`,
    'story-reissue': `<circle cx="160" cy="104" r="98" fill="var(--gl-blob)"/>${floor}
      ${slot(`<g class="gl-retire">${badge(124, 36, '#8b8fa8')}</g><g class="gl-renew">${badge(124, 36)}</g>`)}${printer}
      <g class="gl-send"><rect x="-22" y="-15" width="44" height="30" rx="5" fill="#fff" stroke="#6964ff" stroke-width="3"/><path d="M-20-12L0 4l20-16" fill="none" stroke="#6964ff" stroke-width="3"/></g>
      ${bot(56, 136, .85)}${spark(74, 48, .6, 0)}${spark(254, 116, .5, -.6)}`
  });
  const variants = [
    {id: 'cart', name: 'Shopping cart', note: 'Products fly into a rolling cart', messages: ['Filling your cart…', 'Stocking the shelves…', 'Almost at checkout…']},
    {id: 'delivery', name: 'Express delivery', note: 'A truck delivering across town', messages: ['Packing your workspace…', 'Out for delivery…', 'Arriving now…']},
    {id: 'funnel', name: 'Sales funnel', note: 'Leads turn into revenue', messages: ['Gathering your leads…', 'Closing the deals…', 'Counting the revenue…']},
    {id: 'rocket', name: '3D courier', note: 'A robot courier in space', messages: ['Preparing your view…', 'Fuelling the courier…', 'Ready for take-off…']},
    // The staff badge story: shown between the account pages of the 3D theme, so not offered in the picker.
    {id: 'story-print', story: true, messages: ['Printing your badge…', 'Adding your name…']},
    {id: 'story-scan', story: true, messages: ['Scanning your badge…', 'Opening the gate…']},
    {id: 'story-magic', story: true, messages: ['Sending your magic link…', 'Dropping it in your inbox…']},
    {id: 'story-reissue', story: true, messages: ['Cancelling the old badge…', 'Sending you a new one…']}
  ];
  const picture = id => id === 'rocket' ? rocket.querySelector('svg').outerHTML : art[id] ? `<svg class="gl-art" viewBox="0 0 320 220" aria-hidden="true">${art[id]}</svg>` : '';

  const rocket = document.getElementById('launch-screen');
  rocket.remove();
  rocket.hidden = false;

  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); return true; } catch { return false; } };
  const find = id => variants.find(item => item.id === id);
  const current = () => find(read(storageKey)) && !find(read(storageKey)).story ? read(storageKey) : 'cart';
  let screen, timer, ticker, shownAt = 0;

  function hide(immediate) {
    clearTimeout(timer);
    clearInterval(ticker);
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
    const dark = read(darkKey) === '1';
    if (item.id === 'rocket') {
      screen = rocket.cloneNode(true);
      if (!dark) screen.className = 'gl-light';
    } else {
      screen = document.createElement('div');
      screen.className = 'gload' + (dark ? ' gl-dark' : '');
      screen.dataset.loader = item.id;
      screen.setAttribute('role', 'status');
      screen.innerHTML = `${picture(item.id)}<strong>caitunho <span>CRM</span></strong><div class="gl-rail"><i></i></div><span class="gl-message"></span>`;
    }
    const label = screen.querySelector('.gl-message, #launch-message');
    label.textContent = message || item.messages[0];
    if (!message) {
      let step = 0;
      ticker = setInterval(() => label.textContent = item.messages[++step % item.messages.length], 1200);
    }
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

  // Account pages of the 3D theme open with the matching moment of the badge story.
  const opening = () => {
    const theme = new URLSearchParams(location.search).get('theme') || read('sprout-template-theme');
    if (theme !== 'depth' || (read('sprout-auth-scene') || 'story') !== 'story') return;
    const route = location.hash.replace(/^#\/?/, '').split('?')[0];
    return /^(signup|sign-up)$/.test(route) ? 'story-print' : /^(signin|sign-in|login)$/.test(route) ? 'story-scan' : /^forgot-?password$/.test(route) ? 'story-reissue' : route === 'magic-link' ? 'story-magic' : undefined;
  };
  // Startup: stay long enough to be seen, and offer a retry if the app never arrives.
  show({variant: opening()});
  timer = setTimeout(() => {
    const retry = document.createElement('button');
    retry.textContent = 'Taking longer than expected · Retry';
    retry.onclick = () => location.reload();
    screen?.append(retry);
  }, 10000);
  window.finishLaunch = () => setTimeout(() => hide(), Math.max(0, bootMinimum - (Date.now() - shownAt)));
  addEventListener('keydown', event => { if (event.key === 'Escape' && screen) hide(); });
})();
