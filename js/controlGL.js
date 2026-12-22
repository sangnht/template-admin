import {createControlModels} from './controlModels.js';

const pages={
  'audit-log':'file',
  distribution:'target',analytics:'chart','order-statuses':'parcel','shipping-addresses':'mail',refunds:'return',currencies:'money',
  'custom-fields':'gear',variants:'tag',warehouses:'building','warehouse-statuses':'stock',offers:'gift','article-types':'book',
  tracking:'target','split-tests':'chart','workspace-settings':'gear',accounts:'user',roles:'ok',permissions:'list','magic-link':'mail',
  dashboard:'grid',reports:'chart',pipeline:'target',orders:'parcel',returns:'return',dispatch:'truck',
  transactions:'file',reconciliation:'chart',media:'media',products:'shop','product-types':'tag',
  'product-categories':'stock',suppliers:'building',inventory:'stock',movements:'truck',
  replenishment:'alert','warehouse-import':'receive','warehouse-export':'issue',customers:'people',
  tickets:'support',tasks:'calendar',campaigns:'horn',segments:'people',email:'mail',carts:'bag',
  coupons:'tag','gift-cards':'gift',automations:'gear',articles:'book','article-categories':'file',
  workspaces:'building',users:'people',integrations:'plug',payments:'card','payment-providers':'plug',fulfillment:'truck',carriers:'truck',settings:'gear',profile:'user',ai:'robot',
  'sales-team':'target','support-team':'support','analytics-team':'chart','management-team':'people',
  'operations-team':'truck','marketing-team':'horn',contacts:'people',companies:'building'
};
const groups={truck:'truck',layers:'stock','shopping-cart':'bag','book-open':'book','chart-column':'chart',shield:'people','circle-user-round':'user',wallet:'wallet',package:'shop','layout-grid':'people','shopping-bag':'bag',boxes:'stock','users-round':'support',megaphone:'horn','settings-2':'gear'};
const stages={'Lead In':'people','Contact Made':'mail','Proposal Sent':'file',Negotiation:'money','Closed Won':'ok'};
const symbolRules=[
  [/reorder|out of stock|at-risk|low stock/,'alert'],[/new leads|repeat buyers|repeat rate/,'people'],
  [/orders today|open orders/,'parcel'],[/locations/,'building'],[/open rate|messages delivered/,'mail'],
  [/alert|low stock|out of stock|at-risk|overdue/,'alert'],[/cancel|failed|rejected|urgent/,'cancel'],
  [/refund|return|undo/,'return'],[/pending|clock|waiting/,'clock'],[/warehouse/,'building'],
  [/inventory|boxes|units|layers/,'stock'],[/truck|dispatch|fulfillment|shipping/,'truck'],
  [/package|parcel/,'parcel'],[/gift|crown/,'gift'],[/wallet/,'wallet'],[/credit-card/,'card'],
  [/banknote|revenue|value|sales|dollar|coin|volume|spend/,'money'],[/target|rate|percent/,'target'],
  [/user|contact|customer|people|lead/,'people'],[/check|calendar|task/,'list'],[/workflow|automation|gear/,'gear'],
  [/mail|send|message|inbox/,'mail'],[/shopping|cart|bag|store/,'bag'],[/book|article|published/,'book'],
  [/draft|file|receipt/,'file'],[/eye|camera|image/,'media'],[/ticket|headset/,'support']
];
const route=()=>location.hash.split('/')[1]?.split('?')[0];
const pageModel=()=>pages[route()]||'grid';
const candidates=[
  '.drawer-head h2','.delete-emblem','.journey-model','.voucher','.voucher-art','.floating','.record-list .row-name',
  '.primary-nav a','.sidebar-group summary','.ops-metric','.kpi-icon','.warehouse-icon','.activity-icon',
  '.company-logo','.kanban-column .deal-card','.app-content table thead th.record-primary',
  '.app-content table tbody tr:not([hidden])>td.record-primary:not([colspan])',
  '.toast','.view-toggle button','.btn','.icon-button','.table-mini-btn','.table-actions button','.pagination-buttons button',
  '.shared-pagination button','.grid-pages button','.filter-tabs button','.task-check','.search-trigger'
].join(',');
const pager='.pagination-buttons button,.shared-pagination button,.grid-pages button';
const fieldIcon=el=>el.querySelector(':scope > svg[data-lucide]')?.dataset.lucide||'';
const byMeaning=text=>symbolRules.find(([pattern])=>pattern.test(text.toLowerCase()))?.[1];

function rowModel(cell){
  const row=cell.parentElement;
  const status=(row.querySelector('[data-label="Order stage"]')?.textContent||row.querySelector('.order-status,.ticket-status')?.value ||
    row.querySelector('.status-pill,.priority-pill')?.textContent || '').trim().toLowerCase();
  const measure=row.querySelector('[data-label="Measure"]')?.textContent.trim();
  if(measure)return {Sales:'wallet',Orders:'bag',Refunds:'return'}[measure]||'chart';
  if(/cancel|fail|reject|urgent|unpaid/.test(status))return 'cancel';
  if(/refund|return/.test(status))return 'return';
  if(status==='processing')return 'parcel';
  if(status==='paid')return 'money';
  if(['movements','warehouse-import','warehouse-export'].includes(route())){
    return {Receipt:'receive',Issue:'issue',Transfer:'truck',Shipment:'truck',Adjustment:'gear','Return receipt':'return'}[row.querySelector('[data-label=Type]')?.textContent.trim()]||pageModel();
  }
  const stage=row.querySelector('.deal-stage-select')?.value;
  if(stage)return stages[stage]||'target';
  if(/shipped|in transit|dispatch/.test(status))return 'truck';
  if(/delivered|resolved|completed|captured|recovered|paid|won/.test(status))return 'ok';
  if(/pending|processing|progress|scheduled/.test(status))return 'clock';
  if(/low stock|out of stock|high/.test(status))return 'alert';
  return pageModel();
}
const statModels={
  'Store sales':'wallet',Customers:'people','To fulfill':'truck','Low stock':'alert',
  'Gross sales':'money','Orders today':'bag','Awaiting fulfillment':'parcel','Average order value':'chart',
  'Catalog products':'shop','Inventory units':'stock','Out of stock':'cancel',
  'Total customers':'people','Repeat buyers':'return','Lifetime sales':'wallet','VIP customers':'crown',
  'Campaign revenue':'money','Messages delivered':'send','Average open rate':'mail','Scheduled campaigns':'calendar',
  Published:'book',Drafts:'pencil',Scheduled:'clock','Article views':'eye',
  'Captured volume':'card',Pending:'clock',Refunded:'return',Failed:'cancel',
  'Units on hand':'stock','Reserved units':'parcel','Reorder alerts':'alert','Warehouse locations':'building'
};
function describe(el){
  const icon=fieldIcon(el);
  if(el.matches('.drawer-head h2'))return ['editor',pageModel()];
  if(el.matches('.row-name'))return ['field',null];
  if(el.matches('.delete-emblem'))return ['editor','trash'];
  if(el.matches('.voucher-art,.journey-model'))return ['reward',el.dataset.model];
  if(el.matches('.voucher'))return ['field',null];
  if(el.matches('.floating'))return ['field',null];
  if(el.matches('.confirm-remove,.danger-action:not(.row-action)'))return ['action','trash'];
  if(el.matches('#public-auth .public-submit'))return ['action',route()==='signup'?'user':route()==='signin'?'send':'mail'];
  if(el.matches('#drawer form .btn-primary'))return ['action','ok'];
  if(el.matches('.primary-nav a'))return ['nav',pages[el.dataset.route]||'grid'];
  if(el.matches('summary'))return ['nav',groups[icon]||'grid'];
  if(el.matches('.ops-metric')){
    const metric={wallet:'wallet','shopping-bag':'bag','undo-2':'return',boxes:'stock','package-check':'parcel',truck:'truck','circle-check':'ok'};
    return metric[icon]?['metric',metric[icon]]:null;
  }
  if(el.matches('.kpi-icon')){
    const label=el.previousElementSibling?.textContent||'';
    return ['stat',statModels[label.trim()]||byMeaning(label)||byMeaning(icon)||pageModel()];
  }
  if(el.matches('.warehouse-icon,.activity-icon'))return ['badge',byMeaning(icon)||({phone:'support',trophy:'target',warehouse:'building'}[icon]||pageModel())];
  if(el.matches('.company-logo'))return ['badge','building'];
  if(el.matches('.deal-card'))return ['deal',stages[el.closest('[data-stage]')?.dataset.stage]||'target'];
  if(el.matches('.toast')){
    const notice={'trash-2':'trash','package-plus':'receive','package-minus':'issue','package-check':'ok','arrow-left-right':'truck',truck:'truck',check:'ok',trophy:'money',download:'download','triangle-alert':'alert','circle-alert':'alert',send:'send',sparkles:'robot',mail:'mail'}[icon];
    return notice?['notice',notice]:null;
  }
  if(el.tagName==='TH')return ['heading',pageModel()];
  if(el.tagName==='TD'){
    if(el.querySelector('.avatar,.product-thumb,img,input[type=checkbox]'))return ['plainrow',null];
    return ['row',rowModel(el)];
  }
  if(el.matches(pager)){
    const text=el.textContent.trim();
    if(/^\d+$/.test(text))return ['number',null];
    return ['page',/Previous|‹|Prev/i.test(text)?'prev':'next'];
  }
  if(el.matches('.task-check'))return el.classList.contains('checked')?['checked','ok']:['button',null];
  if(el.matches('.search-trigger'))return ['action','search'];
  if(el.id==='new-movement')return ['action',pageModel()];
  if(el.closest('#movement-form'))return ['action',{'Receive stock':'receive','Issue stock':'issue','Transfer stock':'truck'}[el.textContent.trim()]||pageModel()];
  const known={eye:'eye',pencil:'pencil','trash-2':'trash',kanban:'grid',list:'list','user-round-plus':'people',download:'download','file-down':'download','file-spreadsheet':'file',
    send:'send','shopping-bag':'bag',warehouse:'building',package:'parcel','package-plus':'parcel',
    'credit-card':'card','calendar-plus':'calendar','circle-plus':'plus',plus:'plus',search:'search',
    'mail-plus':'mail',sparkles:'robot','gift':'gift','megaphone':'horn','truck':'truck'};
  const action=el.textContent.trim().toLowerCase();
  if(known[icon])return ['action',known[icon]==='plus'?pageModel():known[icon]];
  if(!icon && el.matches('.btn-primary') && /^(new|add|create|generate|send|import|export)\b/.test(action))
    return ['action',action.startsWith('export')?'download':action.startsWith('send')?'send':pageModel()];
  return ['button',null];
}

// One offscreen WebGL renderer for all controls. Each DOM canvas only holds
// the composited pixels, so scrolling/clipping works like any other inline icon.
function makePainter(T){
  const gpu=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  const size=128,width=384;
  gpu.setSize(width,size,false);
  const shapes=createControlModels(T),scene=new T.Scene();
  const camera=new T.OrthographicCamera(-1.23,1.23,1.23,-1.23,.1,24);
  camera.position.z=6;
  const sun=new T.DirectionalLight(0xfff1df,2.36);
  sun.position.set(-4,6,7);
  const edge=new T.DirectionalLight(0x9eafff,1.5);
  edge.position.set(4,2,-1);
  scene.add(sun,edge,new T.HemisphereLight(0xffffff,0xa7a0e2,1.85));
  const gloss=new T.Scene();
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{phase:{value:0},tint:{value:new T.Color()},direction:{value:1},row:{value:0}},
    vertexShader:'varying vec2 loc; void main(){loc=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 loc;
      uniform float phase,direction,row;
      uniform vec3 tint;
      void main(){
        float x=direction>0.?loc.x:1.-loc.x;
        float delta=x-.16*loc.y-mix(-.4,1.15,phase);
        float band=exp(-delta*delta*62.);
        float rim=smoothstep(.78,1.,loc.y);
        float strength=sin(3.14159265*phase);
        float line=1.-smoothstep(.0,.08,loc.y);
        float opacity=mix(.32*band+.16*rim,.13*band+.7*band*line,row);
        gl_FragColor=vec4(mix(tint,vec3(1.),(1.-row)*.74),opacity*strength);
      }`
  });
  const plane=new T.PlaneGeometry(2,2);
  gloss.add(new T.Mesh(plane,material));
  const cache=new Map();
  function paint(el,name,t=0,press=0){
    const ctx=el.getContext('2d');
    ctx.clearRect(0,0,el.width,el.height);
    if(!t&&!press&&cache.has(name)){ctx.drawImage(cache.get(name),0,0,el.width,el.height);return}
    const model=shapes.get(name);
    model.pose(t,press);
    scene.add(model.root);
    gpu.setViewport(0,0,size,size);
    gpu.render(scene,camera);
    scene.remove(model.root);
    ctx.drawImage(gpu.domElement,0,0,size,size,0,0,el.width,el.height);
    if(!t&&!press){
      const snap=document.createElement('canvas');
      snap.width=snap.height=size;
      snap.getContext('2d').drawImage(gpu.domElement,0,0,size,size,0,0,size,size);
      cache.set(name,snap);
    }
  }
  function sheen(el,t,dir,row,color){
    const args=material.uniforms;
    args.phase.value=t;args.direction.value=dir;args.row.value=row?1:0;
    args.tint.value.set(color);
    gpu.setViewport(0,0,width,size);
    gpu.render(gloss,camera);
    const ctx=el.getContext('2d');
    ctx.clearRect(0,0,el.width,el.height);
    ctx.drawImage(gpu.domElement,0,0,el.width,el.height);
  }
  return {paint,sheen,canvas:gpu.domElement,dispose(){
    cache.clear();shapes.dispose();material.dispose();plane.dispose();gpu.dispose();
  }};
}

const colors={money:0xffa932,card:0x8675fa,parcel:0xffac3f,truck:0x14c8b6,ok:0x03ba98,people:0x5aa4f7,
  alert:0xff7846,cancel:0xfa5664,return:0xfe677d,mail:0xffae38,stock:0xff9848,clock:0xffaa30};
const compact=matchMedia('(pointer:coarse), (max-width:760px)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function mount(painter){
  const ac=new AbortController();
  const {signal}=ac;
  const bound=new Map(), active=new Map();
  let raf=0,scanFrame=0;
  function canvas(cls,w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;c.className=cls;c.setAttribute('aria-hidden','true');
    return c;
  }
  function clear(el){
    const item=bound.get(el);
    if(!item)return;
    active.delete(el);
    item.icon?.remove();item.light?.remove();
    delete el.dataset.glControl;
    bound.delete(el);
  }
  function bind(el){
    if(el.closest('[hidden],.hidden,details:not([open]) nav'))return;
    if(compact.matches&&el.closest('#sidebar:not(.mobile-open)')&&matchMedia('(max-width:760px)').matches)return;
    const spec=describe(el);
    if(!spec){clear(el);return}
    const [kind,name]=spec;
    const previous=bound.get(el);
    if(previous && previous.name===name && previous.kind===kind && (!name||previous.icon?.parentNode===el))return;
    clear(el);
    const item={kind,name,icon:null,light:null};
    bound.set(el,item);
    el.dataset.glControl=kind;
    if(name){
      item.icon=canvas('gl-symbol',['stat','editor','reward'].includes(kind)?128:64,['stat','editor','reward'].includes(kind)?128:64);
      painter.paint(item.icon,name);
      if(el.matches('summary'))el.lastElementChild.before(item.icon);
      else el.append(item.icon);
      if(['notice','checked','editor','reward'].includes(kind))show(el,true);
    }
  }
  const entered=new WeakSet();
  // Coalesce mutations within each UI region. Typing in a drawer must not
  // rebind every cell in the underlying (often paginated) table.
  const dirty=new Set([document]);
  function scan(){
    scanFrame=0;
    for(const el of bound.keys())if(!el.isConnected)clear(el);
    const scopes=dirty.has(document)?[document]:[...dirty];
    dirty.clear();
    for(const scope of scopes)if(scope.isConnected)scope.querySelectorAll(candidates).forEach(bind);
    if(!scopes.some(scope=>scope===document||scope.id==='app-content'))return;
    for(const table of document.querySelectorAll('.record-list')){
      if(entered.has(table)||table.closest('.hidden'))continue;
      entered.add(table);
      if(!reduced.matches){
        const rows=table.querySelectorAll('tr:not([hidden])>td.record-primary');
        [...rows].slice(0,4).forEach((cell,i)=>show(cell,false,1,70*i));
      }
    }
  }
  function schedule(node){
    const scope=node?.closest?.('#drawer,#app-content,#login-screen,#sidebar,.topbar,#toast-region,.search-modal');
    dirty.add(scope||document);
    if(!scanFrame)scanFrame=requestAnimationFrame(scan);
  }
  const changes=new MutationObserver(records=>{
    for(const r of records){
      if(r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>
        n.nodeType===1&&!n.matches('.gl-symbol,.gl-light,.spatial-ripple,.studio-fleck,.float-caption,.amount-row,.balance,option'))){
        schedule(r.target);
      }
    }
  });
  changes.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden']});
  function show(el,pressed=false,direction=1,delay=0){
    const item=bound.get(el);
    if(!item||el.disabled||reduced.matches)return;
    // Touch controls reuse the cached 3D render. Feedback moves that layer
    // instead of reading pixels back from WebGL on every animation frame.
    if(compact.matches){
      if(pressed&&item.icon){
        item.pulse?.cancel();
        item.pulse=item.icon.animate([{scale:'.91',rotate:'-5deg'},{scale:'1',rotate:'0deg'}],{duration:210,easing:'ease-out'});
      }
      return;
    }
    if(!pressed && active.has(el))return;
    // Bound GPU-to-canvas copies when the pointer crosses many controls.
    if(!active.has(el)&&active.size>=4){
      const oldest=active.keys().next().value;
      const prior=bound.get(oldest);
      if(prior?.icon)painter.paint(prior.icon,prior.name);
      if(prior?.light){prior.light.remove();prior.light=null}
      active.delete(oldest);
    }
    if(!item.light && !['stat','badge','heading','deal','notice','checked','editor','reward'].includes(item.kind)){
      item.light=canvas('gl-light',256,48);
      if(item.kind.endsWith('row'))item.light.style.setProperty('--row-span',el.parentElement.offsetWidth+'px');
      el.append(item.light);
    }
    active.set(el,{start:performance.now()+delay,pressed,direction:item.name==='prev'?-1:direction});
    if(!raf)raf=requestAnimationFrame(tick);
  }
  function tick(now){
    raf=0;
    for(const [el,event] of active){
      const item=bound.get(el);
      if(now<event.start)continue;
      const t=Math.min(1,Math.max(0,(now-event.start)/(event.pressed?460:650)));
      if(!el.isConnected||t>=1||reduced.matches){
        if(item?.icon&&el.isConnected)painter.paint(item.icon,item.name);
        if(item?.light){item.light.remove();item.light=null}
        active.delete(el);continue;
      }
      if(item.icon)painter.paint(item.icon,item.name,t,event.pressed?Math.max(0,1-t*3):0);
      if(item.light)painter.sheen(item.light,t,event.direction,item.kind.endsWith('row'),colors[item.name||pageModel()]||0x9480ff);
    }
    if(active.size)raf=requestAnimationFrame(tick);
  }
  function respond(e){
    const host=e.target.closest?.('[data-gl-control],.kpi-card,.activity-item,.warehouse-card,tbody tr,.company-card');
    if(!host||host.contains(e.relatedTarget)||e.type==='pointerover'&&e.pointerType==='touch')return;
    const control=bound.has(host)?host:host.querySelector('[data-gl-control]');
    if(host.matches('.row-name,.row-action')){
      const primary=host.closest('tr')?.querySelector('.record-primary');
      if(primary)show(primary,e.type==='click');
    }
    if(host.matches('.voucher')){
      const art=host.querySelector('.voucher-art');
      if(art)show(art,e.type==='click');
    }
    if(control)show(control,e.type==='click');
    if(e.type==='click' && control?.matches(pager) && !control.disabled && !reduced.matches){
      const table=control.closest('.table-card');
      const current=control.closest('.pager')?.querySelector('[aria-current=page]');
      const back=control.dataset.step==='-1'||Number(control.dataset.page)<Number(current?.dataset.page);
      const list=control.closest('.shared-pagination')?.previousElementSibling;
      const grid=control.closest('.grid-pages')?.previousElementSibling;
      requestAnimationFrame(()=>{
        if(signal.aborted)return;
        const container=grid||list||(table?.isConnected?table:document.querySelector('.pagination')?.closest('.table-card'));
        if(!container)return;
        const items=container.querySelectorAll('tbody tr:not([hidden])>td.record-primary, :scope > .card:not([hidden])');
        [...items].slice(0,5).forEach((cell,index)=>{
          if(cell.tagName==='TD'){
            bind(cell);
            show(cell,false,back?-1:1,index*46);
          }else{
            const icon=cell.querySelector('[data-gl-control]');
            if(icon)show(icon,false,back?-1:1,index*46);
          }
        });
      });
    }
  }
  for(const type of ['pointerover','focusin','click'])document.addEventListener(type,respond,{capture:true,signal});
  document.addEventListener('change',e=>{
    const editor=e.target.closest('#drawer')?.querySelector('.drawer-head h2');
    if(editor)show(editor,true);
    const first=e.target.closest('tr')?.querySelector('.record-primary');
    if(first&&bound.has(first)){bind(first);show(first,true)}
    schedule(e.target);
  },{signal});
  document.addEventListener('invalid',e=>{
    const field=e.target.closest('.floating');
    if(field)show(field,true,-1);
  },{capture:true,signal});
  document.addEventListener('focusin',e=>{
    const row=e.target.closest('tr')?.querySelector('.record-primary');
    if(row)show(row,false);
  },{signal});
  const sidebar=document.getElementById('sidebar');
  const menuChanges=new MutationObserver(()=>{if(sidebar.classList.contains('mobile-open'))schedule(sidebar)});
  menuChanges.observe(sidebar,{attributes:true,attributeFilter:['class']});
  matchMedia('(max-width:760px)').addEventListener('change',schedule,{signal});
  window.addEventListener('hashchange',schedule,{signal});
  scan();
  return ()=>{
    ac.abort();changes.disconnect();cancelAnimationFrame(raf);cancelAnimationFrame(scanFrame);
    for(const el of bound.keys())clear(el);
  };
}

export function initializeControlGL(){
  const root=document.documentElement;
  let painter,release,loading=false;
  async function refresh(){
    if(root.dataset.template!=='depth'){
      release?.();release=null;return;
    }
    if(loading||release)return;
    loading=true;
    try{
      const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.min.js');
      if(root.dataset.template!=='depth')return;
      if(!painter){
        painter=makePainter(T);
        painter.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();release?.();release=null});
        painter.canvas.addEventListener('webglcontextrestored',refresh);
      }
      release=mount(painter);
    }catch(error){console.warn('Using standard control icons.',error)}
    finally{loading=false}
  }
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-template']});
  refresh();
}
