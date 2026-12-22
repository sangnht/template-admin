const labels={
  'contact-filter':'Status','contact-sort':'Sort by','product-category':'Category',
  'order-status-filter':'Order status','order-channel-filter':'Channel','cart-filter':'Recovery',
  'campaign-filter':'Campaign status','article-status-filter':'Publication status',
  'warehouse-filter':'Warehouse','email-template-filter':'Template type','transaction-filter':'Payment status',
  'ai-context':'Context','ai-prompt':'Ask the AI assistant','global-search':'Search the workspace',
  'drawer-order-status':'Order status','ticket-drawer-status':'Ticket status','revenue-period':'Revenue period'
};
let fieldId=0;
function floatLabel(control){
  if(control.closest('.floating,td,.sidebar,.yard-info,.template-picker')||
    control.matches('[type=checkbox],[type=radio],[type=hidden],[type=range],[type=submit],[type=button],[type=color]'))return;
  let host=control.parentElement.closest('.field,.toolbar-field,label');
  const active=document.activeElement===control;
  if(!host){
    const target=control.closest('.input-wrap')||control;
    host=document.createElement('label');
    host.className='toolbar-field';
    if(control.style.marginLeft==='auto')host.style.marginLeft='auto';
    target.before(host);
    host.append(target);
  }
  let caption=host.querySelector(':scope > label,:scope > span:not(.input-wrap,.field-error)');
  if(!caption){
    caption=document.createElement('span');
    const text=[...host.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
    const hint=control.placeholder?.replace(/\.{3}$/,'');
    caption.textContent=text?.textContent.trim()||labels[control.id]||control.getAttribute('aria-label')||
      (control.matches('.period-select')?'Period':hint||control.name||'Search');
    text?.remove();
    host.prepend(caption);
  }
  if(caption.tagName==='LABEL'){
    if(!control.id)control.id='crm-field-'+(++fieldId);
    caption.htmlFor=control.id;
  }
  caption.classList.add('float-caption');
  caption.title=caption.textContent;
  host.classList.add('floating');
  if(control.matches('select,[type=file],[type=date],[type=time],[type=datetime-local],[type=month]'))host.classList.add('native-value');
  else if(!control.placeholder)control.placeholder=' ';
  if(control.matches('[type=date],[type=time],[type=datetime-local],[type=month]')){
    const sync=()=>host.classList.toggle('empty-date',!control.value);
    control.addEventListener('input',sync);
    control.addEventListener('blur',sync);
    sync();
  }
  if(active&&document.activeElement!==control)control.focus({preventScroll:true});
}

export function initializeInterface(){
  const fields='input,select,textarea';
  function scan(node){
    if(node.matches(fields))floatLabel(node);
    else node.querySelectorAll(fields).forEach(floatLabel);
  }
  scan(document.body);
  new MutationObserver(records=>{
    for(const record of records)for(const node of record.addedNodes){
      if(node.nodeType===1&&node.isConnected&&!node.matches('svg,canvas,option,.float-caption'))scan(node);
    }
  }).observe(document.body,{subtree:true,childList:true});

  const menu=document.querySelector('.sidebar-scroll');
  menu.addEventListener('toggle',e=>{
    const group=e.target;
    if(!group.matches('details.sidebar-group[open]'))return;
    menu.querySelectorAll('details[open]').forEach(other=>{if(other!==group)other.open=false});
    const outer=menu.getBoundingClientRect(),bounds=group.getBoundingClientRect();
    const inner=bounds.height<=outer.height?bounds:(group.querySelector('a.active')||group.querySelector('summary')).getBoundingClientRect();
    if(group===menu.querySelector('.sidebar-group:not([hidden])')&&group.offsetHeight+64<menu.clientHeight)menu.scrollTop=0;
    else if(inner.top<outer.top)menu.scrollTop+=inner.top-outer.top-8;
    else if(inner.bottom>outer.bottom)menu.scrollTop+=inner.bottom-outer.bottom+24;
  },true);

  // A press acknowledges intent, a saved change or invalid field has its own response.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const surface='button,a,summary,.card,.deal-card,.task-row,.activity-item,.status-pill,.floating,.switch,.theme-stage,[role=button],tbody tr';
  const animations=new WeakMap();
  function respond(el,frames,duration=350){
    if(!el||reduced.matches||el.matches(':disabled,[inert]')||el.closest('[inert]'))return;
    animations.get(el)?.cancel();
    animations.set(el,el.animate(frames,{duration,easing:'cubic-bezier(.2,.78,.25,1)'}));
  }
  document.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.pointerType==='touch'&&e.target.closest('.table-scroll')&&!e.target.closest('button,a'))return;
    if(e.target.closest('select,input,textarea'))return;
    const el=e.target.closest(surface);
    if(el?.matches('button,a,summary,.btn')&&document.documentElement.dataset.template!=='classic')return;
    if(!el||el.matches('canvas,.deal-card')||e.target.closest('canvas,.yard-stage,.template-scene,.theme-stage'))return;
    const direction=e.clientX>el.getBoundingClientRect().left+el.offsetWidth/2?1:-1;
    respond(el,[{rotate:'y 0deg'},{rotate:'y '+direction*(el.offsetWidth>400?1:5)+'deg',scale:el.offsetWidth>400?'.995':'.97',offset:.24},{rotate:'y 0deg',scale:'1'}]);
  },true);
  document.addEventListener('keydown',e=>{
    if(e.repeat||!['Enter',' '].includes(e.key))return;
    const el=e.target.closest('button,a,summary,[role=button]');
    if(document.documentElement.dataset.template==='classic'&&el&&(e.key==='Enter'||!el.matches('a')))respond(el,[
      {rotate:'x 0deg'},{rotate:'x -9deg',scale:'.96',offset:.25},{rotate:'x 0deg',scale:'1'}
    ]);
  },true);
  document.addEventListener('invalid',e=>{
    respond(e.target.closest('.floating'),[{rotate:'y 0deg'},{translate:'-4px',rotate:'y 6deg'},{translate:'4px',rotate:'y -4deg'},{translate:'0',rotate:'y 0deg'}]);
  },true);
  document.addEventListener('change',e=>{
    const el=e.target;
    if(el.matches('input[type=checkbox]:not(#dark-toggle),input[type=radio],select')){
      respond(el.closest('.floating,.switch,.permission-option')||el,[{rotate:'x -12deg',scale:'.98'},{rotate:'x 5deg',scale:'1.01'},{rotate:'x 0deg',scale:'1'}]);
    }
  });
}

export function appearance(dark){
  return `<section class="card panel enter-item" id="appearance-settings">
    <div class="panel-title">Appearance</div>
    <div class="panel-subtitle" id="appearance-status" role="status">Switch between light and dark mode.</div>
    <label class="theme-stage">
      <input id="dark-toggle" type="checkbox" role="switch" aria-label="Dark mode" ${dark?'checked':''}>
      <span class="theme-state"><span class="day-copy">Light mode</span><span class="night-copy">Dark mode</span><span class="mode-track"></span></span>
      <svg class="torch-scene" viewBox="0 0 440 174" aria-hidden="true">
        <defs>
          <linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#83ccff"/><stop offset="1" stop-color="#fff2ca"/></linearGradient>
          <linearGradient id="night" x2="0" y2="1"><stop stop-color="#171646"/><stop offset="1" stop-color="#595da5"/></linearGradient>
          <linearGradient id="beam"><stop stop-color="#fffbc2" stop-opacity=".98"/><stop offset="1" stop-color="#ffef81" stop-opacity=".05"/></linearGradient>
          <path id="fir" d="M0 0l-11 23h5l-11 19h34L6 23h5Z"/>
        </defs>
        <path fill="url(#dawn)" d="M-500 0h1440v174H-500z"/>
        <g class="sun"><circle cx="360" cy="39" r="29" fill="#fff0aa" opacity=".4"/><circle cx="360" cy="39" r="20" fill="#ffdc63"/>
          <path d="M241 52a14 14 0 0 1 14-12 18 18 0 0 1 34 4q12-1 14 8z" fill="#fff" opacity=".85"/></g>
        <g class="night-sky"><path fill="url(#night)" d="M-500 0h1440v174H-500z"/>
          <path fill="#fff3cb" d="M375 23a21 21 0 1 0 8 31 21 21 0 0 1-8-31"/>
          <path class="stars" fill="#fff7c1" d="M211 27l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM299 49l1 4 4 1-4 1-1 4-1-4-4-1 4-1ZM406 15l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
          <g fill="#fff"><circle cx="179" cy="22" r="1.6"/><circle cx="277" cy="17" r="1.4"/><circle cx="328" cy="31" r="1.8"/><circle cx="237" cy="61" r="1.7"/><circle cx="398" cy="64" r="1.5"/></g>
        </g>
        <g class="landscape">
          <path fill="#78afb7" d="M-500 91H0l61-25 52 37 70-37 41 32 67-24 48 19 84-33 17 11l80 23 55-21H940V174H-500z"/>
          <path fill="#448c8e" d="M-500 106H0q93-31 202 3t238-20q80 19 160 12H940V174H-500z"/>
          <g fill="#276961"><use href="#fir" x="-44" y="78"/><use href="#fir" x="-67" y="64"/><use href="#fir" x="480" y="75"/><use href="#fir" x="12" y="70"/><use href="#fir" x="36" y="86"/><use href="#fir" x="302" y="91"/><use href="#fir" x="387" y="78"/><use href="#fir" x="420" y="64"/></g>
          <path fill="#22595d" d="M-500 129H0q99-22 198 4t242-18q80 20 160 8H940V174H-500z"/>
        </g>
        <ellipse cx="136" cy="158" rx="60" ry="8" fill="#102c4c" opacity=".48"/>
        <g stroke="#282544" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <path fill="#5351a0" d="M119 117l-7 36h15l9-23 9 23h16l-10-38z"/>
          <path fill="#fff4dc" d="M111 149h17l3 9h-23zM144 150h16q10 2 9 8h-25z"/>
          <rect x="99" y="80" width="26" height="40" rx="10" fill="#f47c52"/>
          <path fill="#ffc44f" d="M113 123l2-33q4-13 21-13t20 17l1 29z"/>
          <path d="M136 84v37" fill="none"/>
          <g class="torch-head">
            <rect x="119" y="45" width="40" height="37" rx="15" fill="#ffbc89"/>
            <path fill="#342844" d="M119 69q-8-14 2-25t29-5l12 10q-6 11-26 7l-8 13z"/>
            <path fill="#7857da" d="M111 53q1-24 21-24t23 16z"/>
            <path d="M111 53l45-8" stroke="#b69aff" stroke-width="8"/>
            <circle cx="129" cy="27" r="6" fill="#ff9366"/>
            <path d="M148 60v3m-2 7q5 4 9-1" fill="none"/>
            <path d="M123 61q-9-4-7 4t8 5" fill="#ffbc89"/>
          </g>
          <path fill="#fa775c" d="M118 78l33 1-2 9-34-2z"/>
          <g class="torch-arm">
            <path d="M145 95q8 13 30 3" fill="none" stroke-width="18"/>
            <path d="M145 95q8 13 30 3" fill="none" stroke="#ffc44f" stroke-width="12"/>
            <path class="light-cone" stroke="none" fill="url(#beam)" d="M206 80L421 19v142L206 98z"/>
            <path fill="#43416b" d="M167 83h25l14-5v22l-14-5h-25z"/>
            <rect x="201" y="78" width="8" height="22" rx="3" fill="#ffe277"/>
            <rect x="170" y="88" width="16" height="15" rx="7" fill="#ffbc89"/>
            <path class="torch-rays" d="M218 80l8-6m-6 15h11m-13 9 8 5" stroke="#fff9c4"/>
          </g>
        </g>
      </svg>
    </label></section>`;
}

// A group starts at the row containing the named field. Existing control nodes,
// their names and the native form submission order stay intact.
const editorSections={
  'product-form':{name:'Product details',price:'Price & inventory',material:'Packaging & weight'},
  'article-form':{typeId:'Article details',excerpt:'Content',status:'Publishing'},
  'campaign-form':{name:'Campaign details',segment:'Audience & delivery'},
  'contact-form':{name:'Contact details',companyId:'Company & position',status:'Lead & ownership'},
  'stock-form':{productId:'Product & location',onHand:'Stock adjustment'},
  'warehouse-form':{statusId:'Warehouse details',manager:'Operations'},
  'movement-form':{type:'Stock movement',from:'Warehouse routing',quantity:'Quantity & reference'}
};
export function groupEditorFields(drawer){
  const form=drawer.querySelector('#drawer-content>form');
  const groups=editorSections[form?.id];
  if(!groups)return;
  const body=form.querySelector('.drawer-body');
  let group;
  for(const child of [...body.children]){
    if(child.matches('fieldset,.stock-preview')){group=null;continue}
    const name=child.querySelector('[name]')?.name;
    if(groups[name]){
      group=document.createElement('fieldset');
      group.className='editor-section';
      const legend=document.createElement('legend');
      legend.textContent=groups[name];
      group.append(legend);
      child.before(group);
    }
    if(group)group.append(child);
  }
}
