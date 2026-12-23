import {initializeControlGL} from "./controlGL.js";
import {syncSpatialView} from './spatial.js';
import {initializeChartThemes} from "./chartThemes.js";
const themes = new Map([
  ['classic', {name:'Sprout Classic', note:'Calm and light'}],
  ['depth', {name:'3D Advance V3', note:'Live 3D scenes'}],
  ['motion', {name:'Motion Studio', note:'Playful characters'}]
]);
const storageKey = 'sprout-template-theme';

export function initializeThemes() {
  const url = new URL(location.href);
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch {}
  const requested = url.searchParams.get('theme');
  let current = themes.has(requested) ? requested : themes.has(saved) ? saved : 'classic';
  const picker = document.querySelector('#template-picker');
  const trigger = picker.querySelector('.template-trigger');
  const menu = picker.querySelector('.template-menu');
  menu.innerHTML = [...themes].map(([id, {name, note}]) =>
    `<button type="button" role="menuitemradio" data-theme="${id}"><i class="template-swatch" data-swatch="${id}" aria-hidden="true"></i><span><b>${name}</b><small>${note}</small></span></button>`).join('');
  const items = [...menu.children];
  function applyTheme(id) {
    current = id;
    const {name} = themes.get(id);
    document.documentElement.dataset.template = id;
    document.title = name + ' · Sprout CRM';
    trigger.querySelector('.template-swatch').dataset.swatch = id;
    trigger.querySelector('span').textContent = name;
    trigger.setAttribute('aria-label', 'Choose template, current: ' + name);
    for (const item of items) item.setAttribute('aria-checked', String(item.dataset.theme === id));
  }
  applyTheme(current);
  menu.addEventListener('toggle', event => {
    const open = event.newState === 'open';
    trigger.setAttribute('aria-expanded', String(open));
    if (!open) return;
    const box = trigger.getBoundingClientRect();
    menu.style.top = box.bottom + 8 + 'px';
    menu.style.left = Math.max(8, Math.min(box.left, innerWidth - menu.offsetWidth - 8)) + 'px';
    items.find(item => item.dataset.theme === current).focus();
  });
  menu.addEventListener('keydown', event => {
    const step = {ArrowDown:1, ArrowUp:-1}[event.key];
    if (!step) return;
    event.preventDefault();
    items[(items.indexOf(document.activeElement) + step + items.length) % items.length].focus();
  });
  addEventListener('resize', () => menu.hidePopover());
  menu.addEventListener('click', event => {
    const id = event.target.closest('[data-theme]')?.dataset.theme;
    if (!id) return;
    menu.hidePopover();
    trigger.focus();
    if (id === current) return;
    applyTheme(id);
    try { localStorage.setItem(storageKey, id); } catch {}
    const next = new URL(location.href);
    next.searchParams.set('theme', id);
    history.replaceState(history.state, '', next);
    picker.dispatchEvent(new Event('change', {bubbles:true}));
  });
}

// Scenes are decorative and share the existing page structure and data.
const scenes = [
  {routes:/order|distribution|shipping-addresses|dispatch|return|fulfillment|carriers/, name:'parcel', icon:'package-check', symbol:'✦'},
  {routes:/warehouse|inventory|replenish|product|variant|custom-fields|supplier|movement/, name:'stock', icon:'boxes', symbol:'✧'},
  {routes:/payment|refund|gift-cards|currencies|transaction|reconciliation|integrations/, name:'payment', icon:'credit-card', symbol:'✦'},
  {routes:/ticket|support|customer|contact/, name:'support', icon:'messages-square', symbol:'♥'},
  {routes:/campaign|segment|email|media|article|marketing|offers|coupon/, name:'campaign', icon:'megaphone', symbol:'✷'},
  {routes:/signin|login|signup|forgot|401|403|profile|workspaces?|settings|magic-link|audit-log|roles|accounts|permissions|users/, name:'account', icon:'key-round', symbol:'✧'},
  {routes:/maintenance|404|500/, name:'status', icon:'wrench', symbol:'✦'}
];

export function initializeThemeScenes() {
  initializeChartThemes();
  initializeSurfaceMotion();
  initializeControlGL();
  const root = document.documentElement;
  const content = document.querySelector('#app-content');
  const publicScreen = document.querySelector('#login-screen');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function renderScene() {
    const template = root.dataset.template;
    const route = location.hash.replace(/^#\/?/,'').split('?')[0].toLowerCase();
    const isPublic = !publicScreen.classList.contains('hidden');
    const host = isPublic ? publicScreen.querySelector('.public-card') : content.querySelector('.page-heading');
    if (!host || template!=='depth') syncSpatialView(null);
    if (!host) return;
    if(template==='depth'&&host.matches('.auth-world')){
      syncSpatialView(host,'auth');return;
    }
    const existing = host.querySelector('.template-scene');
    const key = `${template}:${route}`;
    if (existing?.dataset.sceneKey === key) return;
    existing?.remove();
    // Match the navigation glyph to the page, even for related catalog and finance routes.
    const navIcon=document.querySelector('.primary-nav a.active [data-lucide]')?.dataset.lucide;
    if(!isPublic&&navIcon){
      const label=host.querySelector('.eyebrow');
      if(label&&!label.querySelector('.topic-icon')){
        const icon=document.createElement('i');
        icon.className='topic-icon';
        icon.dataset.lucide=navIcon;
        icon.setAttribute('aria-hidden','true');
        label.prepend(icon);
        window.lucide?.createIcons({root:label});
      }
    }
    if (!['depth','motion'].includes(template)) return;
    const scene = scenes.find(item => item.routes.test(route)) || {name:'overview',icon:'chart-no-axes-combined',symbol:'✦'};
    const glyph=isPublic?scene.icon:(navIcon||scene.icon);
    const figure = document.createElement('div');
    figure.dataset.topic=route;
    figure.className = `template-scene scene-${template} scene-${scene.name}`;
    figure.dataset.sceneKey = key;
    figure.setAttribute('aria-hidden','true');
    if (template === 'depth') {
      figure.innerHTML = `<span class="depth-floor"></span><div class="depth-view"><div class="depth-object">
        ${['front','back','right','left','top','bottom'].map(face => `<span class="depth-face face-${face}">${face==='front'?`<i data-lucide="${glyph}"></i>`:''}</span>`).join('')}
        </div><span class="depth-orbit"></span><span class="depth-orb"></span></div>`;
    } else {
      figure.innerHTML = `<span class="motion-ground"></span><span class="motion-star star-one">${scene.symbol}</span><span class="motion-star star-two">✧</span>
        <div class="motion-character"><span class="character-leaf"></span><span class="character-hand hand-left"></span><span class="character-hand hand-right"></span>
        <span class="character-body"><span class="character-eyes"></span><span class="character-smile"></span></span>
        <span class="character-foot foot-left"></span><span class="character-foot foot-right"></span></div>
        <span class="motion-prop"><i data-lucide="${glyph}"></i></span>`;
    }
    host.append(figure);
    if (template==='depth') syncSpatialView(host,route);
    window.lucide?.createIcons({root:figure});
  }
  const observer = new MutationObserver(renderScene);
  observer.observe(content,{childList:true});
  observer.observe(publicScreen,{childList:true,attributes:true,attributeFilter:['class']});
  observer.observe(root,{attributes:true,attributeFilter:['data-template']});
  renderScene();

  function reset(host) {
    host.style.removeProperty('--spot');
    host.style.removeProperty('--scene-x');
    host.style.removeProperty('--scene-y');
  }
  // Delegated pointer tracking also works for content recreated by the router.
  for (const region of [content,publicScreen]) {
    region.addEventListener('pointermove',event=>{
      if(root.dataset.template!=='depth'||reduced.matches||event.pointerType!=='mouse')return;
      const host=event.target.closest('.page-heading,.public-card');
      if(!host?.querySelector('.scene-depth'))return;
      const bounds=host.getBoundingClientRect();
      host.style.setProperty('--spot',((event.clientX-bounds.left)/bounds.width*100)+'%');
      host.style.setProperty('--scene-x',`${(event.clientX-bounds.left-bounds.width/2)/bounds.width*24}deg`);
      host.style.setProperty('--scene-y',`${(bounds.height/2-event.clientY+bounds.top)/bounds.height*18}deg`);
    });
    region.addEventListener('pointerout',event=>{
      const host=event.target.closest('.page-heading,.public-card');
      if(host&&!host.contains(event.relatedTarget))reset(host);
    });
  }
}

// Build a stack of real SVG planes, preserving the original Lucide symbol on top.
function sculptIcons(scope) {
  for(const icon of scope.querySelectorAll('.kpi-icon > svg.lucide')){
    const host=icon.parentElement;
    if(host.querySelector('.icon-sculpture'))continue;
    const object=document.createElement('span');
    object.className='icon-sculpture';
    object.setAttribute('aria-hidden','true');
    for(let z=0;z<=5;z++){
      const layer=icon.cloneNode(true);
      layer.removeAttribute('data-lucide');
      layer.removeAttribute('class');
      layer.style.setProperty('--z',z+'px');
      object.append(layer);
    }
    host.append(object);
  }
}

// Keep task symbols legible and give group headers and feedback their own characters.
function addCompanions(host){
  const colors=['#ffb477','#a3d9ff','#c5b1ff','#ffdb74','#ffabc5','#85e2c5'];
  host.querySelectorAll('.sidebar-group>summary,.kpi-icon,.toast,.selection-bar').forEach((el,i)=>{
    if(el.querySelector('.chibi-pal'))return;
    const ears=[
      '<path d="M5 16 4 5Q5 2 14 10M27 16 28 5Q27 2 18 10"/>',
      '<ellipse cx="10" cy="9" rx="4" ry="8"/><ellipse cx="22" cy="9" rx="4" ry="8"/>',
      '<circle cx="7" cy="11" r="5"/><circle cx="25" cy="11" r="5"/>'
    ][i%3];
    el.insertAdjacentHTML('beforeend',`<svg class="chibi-pal" aria-hidden="true" viewBox="0 0 32 32" fill="${colors[i%colors.length]}" stroke="#442e50" stroke-width="1.7" stroke-linejoin="round">
      ${ears}<rect x="3" y="9" width="26" height="21" rx="10"/>
      <g stroke="none" fill="#ff758a"><ellipse cx="8" cy="23" rx="3" ry="1.7"/><ellipse cx="24" cy="23" rx="3" ry="1.7"/></g>
      <g class="chibi-eyes" fill="#382345" stroke="none"><ellipse cx="10" cy="18.8" rx="2" ry="2.8"/><ellipse cx="22" cy="18.8" rx="2" ry="2.8"/><path stroke="white" d="M10 18h1m11 0h1"/></g>
      <path d="M13 22q3 5 6 0" fill="#f77988" stroke-linecap="round"/></svg>`);
    if(el.matches("summary"))el.insertBefore(el.lastElementChild,el.querySelector("span"));
  });
}
function initializeSurfaceMotion(){
  const root=document.documentElement;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const surfaces='.kpi-card,.company-card,.segment-card,.warehouse-card,.deal-card,.btn,.icon-button,.mascot-card,.public-symbol';
  const buttons='button:not(:disabled),.primary-nav a,summary,.btn';
  const refresh=()=>{
    if(root.dataset.template==='motion')addCompanions(document);
    if(root.dataset.template==='depth')sculptIcons(document);
  };
  new MutationObserver(records=>{
    if(root.dataset.template==='motion'&&records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('.toast,.selection-bar')||n.querySelector('.kpi-icon')))))addCompanions(document);
  }).observe(document.body,{childList:true,subtree:true});
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-template']});
  new MutationObserver(records=>{
    if(root.dataset.template!=='depth')return;
    for(const record of records)for(const node of record.addedNodes){
      if(node.nodeType!==1)continue;
      if(node.matches('.kpi-icon, .kpi-icon > svg.lucide'))sculptIcons(node.parentElement);
      else if(node.querySelector('.kpi-icon'))sculptIcons(node);
    }
  }).observe(document.querySelector('#app-content'),{childList:true,subtree:true});
  refresh();
  const feedback=new WeakMap();
  const compact=matchMedia('(pointer:coarse), (max-width:760px)');
  let frame, current;
  function reset(){
    cancelAnimationFrame(frame);
    if(!current)return;
    for(const key of ['--pitch','--yaw','--light'])current.style.removeProperty(key);
    current=null;
  }
  document.addEventListener('pointermove',event=>{
    if(root.dataset.template!=='depth'||reduce.matches||event.pointerType!=='mouse')return;
    const host=event.target.closest(surfaces);
    if(host!==current)reset();
    if(!host)return;
    current=host;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      const box=host.getBoundingClientRect();
      const x=(event.clientX-box.left)/box.width, y=(event.clientY-box.top)/box.height;
      host.style.setProperty('--pitch',(0.5-y)*12+'deg');
      host.style.setProperty('--yaw',(x-0.5)*15+'deg');
      host.style.setProperty('--light',x*100+'%');
    });
  });
  document.addEventListener('pointerout',e=>{if(current&&!current.contains(e.relatedTarget))reset()});
  document.addEventListener('click',e=>{
    if(reduce.matches||root.dataset.template==='classic')return;
    const btn=e.target.closest(buttons);
    if(!btn || !btn.isConnected)return;
    const depth=root.dataset.template==='depth';
    feedback.get(btn)?.cancel();
    if(compact.matches){
      feedback.set(btn,btn.animate([{scale:'.96'},{scale:'1'}],{duration:175,easing:'ease-out'}));
      return;
    }
    feedback.set(btn,btn.animate(depth?[{translate:'0 3px',rotate:'x -12deg'},{translate:'0 -2px',rotate:'x 5deg'},{translate:'none',rotate:'none'}]:
      [{scale:'1.08 .82'},{scale:'.94 1.14',rotate:'-3deg'},{scale:'1.04 .97',rotate:'2deg'},{scale:'1',rotate:'0deg'}],
      {duration:depth?270:310,easing:'ease-out'}));
    if(depth && e.detail && btn.matches('.btn,.icon-button,.table-mini-btn,.task-check,.yard-controls button,.pagination-buttons button')){
      const ring=document.createElement('span');
      ring.className='spatial-ripple';
      ring.setAttribute('aria-hidden','true');
      ring.style.left=e.clientX+'px';
      ring.style.top=e.clientY+'px';
      document.body.append(ring);
      const flash=ring.animate([{scale:'.18',opacity:.96},{scale:'1.28',opacity:0}],{duration:420,easing:'ease-out'});
      flash.onfinish=()=>ring.remove();
    }
    if(depth||!btn.matches('.btn,.task-check,.icon-button'))return;
    const rect=btn.getBoundingClientRect();
    for(let i=0;i<6;i++){
      const fleck=document.createElement('span');
      fleck.className='studio-fleck';
      fleck.setAttribute('aria-hidden','true');
      fleck.style.left=rect.left+rect.width/2+'px';
      fleck.style.top=rect.top+rect.height/2+'px';
      fleck.style.background=['#ffca45','#ff8a70','#a776f6'][i%3];
      document.body.append(fleck);
      const a=(i+.5)*Math.PI/3;
      const offset=n=>'translate('+Math.cos(a)*(rect.width/2+n)+'px,'+Math.sin(a)*(rect.height/2+n)+'px)';
      const pop=fleck.animate([{transform:offset(0)},{transform:offset(21)+' rotate(130deg) scale(.25)',opacity:0}],{duration:430,easing:'ease-out'});
      pop.onfinish=()=>fleck.remove();
    }
  },true);
}
