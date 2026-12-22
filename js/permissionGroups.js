// Permission sections follow the navigation, independent of the storage keys.
export const groups=[
  ['Sales','shopping-cart',['orders','customers']],
  ['Logistics','truck',['fulfillment','inventory']],
  ['Catalog','layers',['catalog']],
  ['Finance','wallet',['billing']],
  ['Marketing','megaphone',['marketing']],
  ['Content','book-open',['content']],
  ['Insights','chart-column',['reports']],
  ['Administration','shield',['settings','access','audit']],
  ['Custom','puzzle',[]]
];
const prerequisites={
  'billing.payment':['billing.read'],
  'billing.refund':['billing.read','fulfillment.read'],
  'reports.export':['reports.read']
};
export function requiredBy(key){
  return prerequisites[key]|| (key.endsWith('.write')?[key.replace('.write','.read')]:[]);
}
export function setGrant(selected,key,checked){
  if(checked){
    selected.add(key);
    for(const required of requiredBy(key))selected.add(required);
  }else{
    selected.delete(key);
    for(const other of selected)if(requiredBy(other).includes(key))selected.delete(other);
  }
}
export function groupPermissions(capabilities,custom){
  const result=groups.map(([name,icon])=>({name,icon,items:[]}));
  for(const [key,title] of capabilities){
    const module=key.split('.')[0];
    const index=groups.findIndex(([, ,keys])=>keys.includes(module));
    const saved=custom.find(p=>p.id===key)?.group;
    const group=index>=0?result[index]:result.find(g=>g.name===saved)||result.at(-1);
    group.items.push({key,title,custom:index<0});
  }
  return result.filter(group=>group.items.length);
}
export function groupHeader(group,count,esc){
  return `<span class="grant-icon"><i data-lucide="${group.icon}"></i></span>
    <strong>${esc(group.name)}</strong><span class="grant-count">${count}</span><i data-lucide="chevron-down"></i>`;
}
export function permissionPicker(sections,selected,esc){
  return `<div class="grant-tools">
    <label class="field">Search permissions<input type="search" id="grant-query" autocomplete="off"></label>
    <div class="grant-meta"><output aria-live="polite" id="grant-total"></output>
    <button type="button" class="inline-link" id="grant-toggle">Collapse all</button></div>
    <progress id="grant-progress" max="${sections.reduce((n,g)=>n+g.items.length,0)}" value="0"></progress>
  </div>
  <div class="grant-sections">${sections.map((group,index)=>`<section class="grant-section" data-section="${index}">
    <div class="grant-bar">
      <input type="checkbox" class="grant-all" aria-label="Select all in ${group.name}">
      <button type="button" aria-expanded="true" aria-controls="grant-panel-${index}" class="grant-head">${groupHeader(group,'',esc)}</button>
    </div>
    <div id="grant-panel-${index}" class="grant-panel"><div><div class="grant-options">
      ${group.items.map(({key,title,custom})=>`<label class="permission-option">
        <input type="checkbox" name="permission" value="${esc(key)}" ${selected.has(key)?'checked':''}>
        <span>${esc(title)}${custom?'<small>Custom</small>':''}</span>
      </label>`).join('')}
    </div></div></div></section>`).join('')}
  </div><p hidden id="grant-empty">No matching permissions. Try another search.</p>`;
}
export function bindPermissionPicker(form,sections,capabilities){
  const inputs=[...form.querySelectorAll('[name=permission]')];
  const selected=new Set(inputs.filter(i=>i.checked).map(i=>i.value));
  const query=form.querySelector('#grant-query'),toggle=form.querySelector('#grant-toggle');
  const message=form.querySelector('#grant-note'),progress=form.querySelector('#grant-progress');
  const sets=[...form.querySelectorAll('.grant-section')].map((el,index)=>({
    el,group:sections[index],head:el.querySelector('.grant-head'),all:el.querySelector('.grant-all'),
    panel:el.querySelector('.grant-panel'),items:[...el.querySelectorAll('[name=permission]')]
  }));
  const expanded=s=>s.head.getAttribute('aria-expanded')==='true';
  function expand(s,on){
    s.head.setAttribute('aria-expanded',String(on));
    s.panel.inert=!on;
  }
  function updateToggle(){
    toggle.textContent=sets.every(s=>s.el.hidden||expanded(s))?'Collapse all':'Expand all';
    toggle.disabled=sets.every(s=>s.el.hidden);
  }
  function sync(){
    for(const input of inputs)input.checked=selected.has(input.value);
    for(const s of sets){
      const count=s.items.filter(i=>i.checked).length;
      s.head.querySelector('.grant-count').textContent=count+' / '+s.items.length;
      s.el.classList.toggle('has-grants',count>0);
      const visible=s.items.filter(i=>!i.closest('label').hidden);
      const enabled=visible.filter(i=>i.checked).length;
      s.all.checked=enabled>0&&enabled===visible.length;
      s.all.indeterminate=enabled>0&&enabled<visible.length;
      s.all.setAttribute('aria-label','Select all '+(visible.length===s.items.length?'':'matching ')+'permissions in '+s.group.name);
    }
    progress.value=selected.size;
    form.querySelector('#grant-total').textContent=selected.size+' of '+inputs.length+' permissions selected';
    updateToggle();
  }
  function change(items,on){
    const before=new Set(selected),keys=items.map(i=>i.value);
    for(const key of keys)setGrant(selected,key,on);
    const effects=capabilities.filter(([key])=>!keys.includes(key)&&before.has(key)!==selected.has(key)).map(([,title])=>title);
    message.textContent=effects.length?(on?'Required access added — ':'Dependent access removed — ')+effects.join(', '):'';
    sync();
  }
  for(const s of sets){
    s.head.onclick=()=>{expand(s,!expanded(s));updateToggle()};
    s.all.onchange=()=>change(s.items.filter(i=>!i.closest('label').hidden),s.all.checked);
    for(const input of s.items)input.onchange=()=>change([input],input.checked);
  }
  toggle.onclick=()=>{
    const on=sets.some(s=>!s.el.hidden&&!expanded(s));
    for(const s of sets)if(!s.el.hidden)expand(s,on);
    updateToggle();
  };
  query.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()};
  query.oninput=()=>{
    const text=query.value.trim().toLowerCase();
    const drawer=form.closest('.drawer');
    if(drawer.scrollTop>0)drawer.scrollTop=0;
    for(const s of sets){
      s.items.forEach((input,i)=>{
        input.closest('label').hidden=![s.group.name,s.group.items[i].title,input.value].join(' ').toLowerCase().includes(text);
      });
      s.el.hidden=s.items.every(i=>i.closest('label').hidden);
      if(text&&!s.el.hidden)expand(s,true);
    }
    form.querySelector('#grant-empty').hidden=sets.some(s=>!s.el.hidden);
    sync();
  };
  sync();
}
