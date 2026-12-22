import {mountGallery,productSpecs,portrait} from './catalogVisuals.js';
import {rewardCard} from './rewards.js';
import {confirmDelete} from './confirmDelete.js';
import {db} from './mockData.js';
import {can,mutationPermission,isPresetRole,rolePermissions} from './access.js';
import {protectedRecord} from './records.js';

let ui;
export function configureRows(api){ui=api}
const route=()=>location.hash.split('/')[1]?.split('?')[0]||'dashboard';
function button(label,fn){
  const b=document.createElement('button');
  b.type='button';b.textContent=label;b.onclick=fn;
  return b;
}
function value(cell){
  const field=cell.querySelector('select,input');
  if(field?.type==='checkbox')return field.checked?'Enabled':'Disabled';
  if(field)return field.selectedOptions?.[0]?.textContent||field.value;
  const copy=cell.cloneNode(true);
  copy.querySelectorAll('small,.assigned-roles span,.subline').forEach(el=>el.before(' · '));
  return copy.textContent.trim().replace(/^· /,'');
}
function fields(item){
  if(item.cells)return [...item.querySelectorAll('td[data-label]')].map(c=>[c.dataset.label,value(c)]);
  return [['Name',item.querySelector('h3,b').textContent],...Array.from(item.querySelectorAll('p,.warehouse-meta span'),el=>['Details',el.textContent])];
}
function details(item,name,edit){
  const {esc,openDrawer}=ui;
  const info=fields(item);
  const article=db.articles.find(a=>a.id===edit?.dataset.editArticle);
  if(article?.body)info.push(['Content',article.body]);
  const product=item.dataset.catalogId&&db.products.find(p=>p.id===item.dataset.catalogId);
  if(product)info.push(...productSpecs(product));
  if(route()==='roles')info.push(['Granted permissions',rolePermissions(name).join(' · ')]);
  const image=item.querySelector('img');
  const reward=db.catalogAdmin[route()]?.find(r=>r.id===item.dataset.adminId);
  openDrawer(`<div class="drawer-head"><h2>${esc(name)}</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
    <div class="drawer-body record-details">${reward?rewardCard(route(),reward,esc):''}${product?'<div id="product-gallery"></div>':image?'<img alt="" class="'+(image.matches('.identity-art')?'identity-art':'')+'" src="'+esc(image.src)+'">':''}
    ${info.map(([k,v])=>`<div class="detail-field"><small>${esc(k)}</small><b>${esc(v||'—')}</b></div>`).join('')}
    ${edit?'<button type="button" class="btn btn-primary" id="detail-edit">Edit</button>':''}</div>`);
  if(product)mountGallery(product,esc);
  const next=document.querySelector('#detail-edit');
  if(next)next.onclick=()=>{ui.closeDrawer();edit.click()};
}
function addDelete(actions,edit){
  if(!edit||actions.querySelector('[data-remove-record],[data-record-remove]'))return;
  const d=edit.dataset;
  const remove=button('Delete');
  const [key,id]=d.recordEdit?[d.recordEdit,d.id]:d.adminEdit?[route(),d.adminEdit]:
    d.editProduct?['products',d.editProduct]:d.editArticle?['articles',d.editArticle]:
    d.member?['userRoles',d.member]:d.editReturn?['returns',d.editReturn]:[];
  if(key){
    const data=(db.catalogAdmin[key]||db[key])?.find(v=>v.id===id);
    if(!data)return;
    Object.assign(remove.dataset,{recordRemove:key,id});
    if(protectedRecord(key,data)){
      remove.disabled=true;remove.title='Cannot delete an in-use or protected record';
    }
  }else{
    // Reuse the editor's validation, confirmation and stock/payment side effects.
    const target=d.moveEdit?'remove-move':d.provider?'provider-delete':
      d.stockIndex!=null&&!db.inventory[d.stockIndex]?.reserved?'delete-stock':
      d.attempt&&edit.textContent.trim()==='Edit'?'delete-request':
      d.roleEdit&&!isPresetRole(d.roleEdit)?'delete-role':
      d.permission&&db.customPermissions.some(p=>p.id===d.permission)?'remove-permission':
      d.editOrder&&ui.removable(d.editOrder)?'delete-unpaid':null;
    if(!target)return;
    remove.dataset.deleteViaEditor=target;
    remove.onclick=()=>{
      edit.click();
      const control=document.getElementById(target);
      if(control&&!control.hidden)control.click();
    };
  }
  edit.after(remove);
}
function nameLink(cell,open){
  if(!cell)return;
  const current=cell.querySelector('button,a');
  if(current){current.classList.add('row-name');return}
  const title=cell.querySelector('b,strong')||cell;
  const node=[...title.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
  if(!node)return;
  const link=button(node.textContent.trim(),open);
  link.className='inline-link row-name';
  node.replaceWith(link);
}
function wireItem(item,actions,primary){
  const page=route();
  const label=item.querySelector('td[data-label="Account"],td[data-label="Recipient"]')||
    (page.startsWith('warehouse-')&&item.querySelector('td[data-label="Product"]'))||primary;
  const name=label.querySelector('b,strong')?.textContent||label.textContent.trim()||'Details';
  const order=actions.querySelector('[data-order]')?.dataset.order;
  const transaction=actions.querySelector('[data-transaction]')?.dataset.transaction;
  if(order&&ui.editable(order)){
    const edit=button('Edit',()=>ui.openOrder(order,true));
    edit.dataset.editOrder=order;actions.append(edit);
  }
  let edit=actions.querySelector('[data-edit-order],[data-edit-article],[data-edit-product],[data-member],[data-role-edit],[data-permission],[data-update-record],[data-record-edit],[data-admin-edit],[data-edit-return],[data-move-edit],[data-provider],[data-stock-index],[data-attempt]');
  if(edit){
    const permission=mutationPermission(page,edit);
    if(permission&&!can(permission)){edit.remove();edit=null}
  }
  const routing=item.querySelector('[data-campaign-payment]');
  if(routing&&can('billing.write')){
    edit=button('Edit',()=>{routing.focus();if(navigator.userActivation?.isActive)routing.showPicker?.()});
    const clear=button('Delete',async ()=>{
      if(!routing.value||!await confirmDelete('Remove this campaign’s payment account assignment?'))return;
      routing.value='';
      routing.dispatchEvent(new Event('change',{bubbles:true}));
    });
    clear.title='Remove payment assignment';
    clear.dataset.clearRouting='';
    const update=()=>clear.disabled=!routing.value;
    routing.addEventListener('change',update);update();
    actions.append(edit,clear);
  }
  let view=actions.querySelector('[data-view-customer],[data-audit],[data-transaction],[data-order]');
  const dispatch=actions.querySelector('[data-dispatch]');
  if(dispatch?.textContent.trim()==='Details')view=dispatch;
  if(!view){
    view=button('View',()=>details(item,name,edit?.dataset.attempt&&edit.title==='Request'?null:edit));
    view.dataset.rowView='';
  }
  actions.prepend(view);
  if(edit)view.after(edit);
  addDelete(actions,edit);
  const show=()=>view.click();
  nameLink(primary,show);
  if(item.dataset.catalogId){
    const thumb=primary.querySelector('.product-thumb');
    if(thumb){
      const trigger=button('',show);
      trigger.className='cover-trigger';trigger.setAttribute('aria-label','View images of '+name);
      thumb.before(trigger);trigger.append(thumb);
    }
  }
  if(['accounts','suppliers'].includes(page)){
    const link=primary.querySelector('.row-name');
    if(link){
      const wrap=document.createElement('div');wrap.className='person-cell';
      link.before(wrap);wrap.innerHTML=portrait(name,page==='suppliers');wrap.append(link);
    }
  }
  if(item.cells){
    for(const label of ['Account','Recipient','Product','Record','Actor','Customer','Variant SKU']){
      const cell=item.querySelector('td[data-label="'+label+'"]');
      if(!cell||cell===primary)continue;
      if(label==='Customer'&&(transaction||order)&&can('customers.read')){
        const record=transaction?db.transactions.find(t=>t.id===transaction):db.orders.find(o=>o.id===order);
        if(db.contacts.some(c=>c.id===record?.contactId)){
          nameLink(cell,()=>ui.openCustomer(record.contactId));
          continue;
        }
      }
      nameLink(cell,show);
    }
  }
}
export function wireHeader(table){
  const head=table.tHead.rows[0];
  head.cells[0].classList.add('record-primary');
  if(!head.querySelector('.actions-heading'))head.insertAdjacentHTML('beforeend','<th class="actions-heading">Actions</th>');
  head.insertAdjacentHTML('afterbegin','<th class="select-col"><input type="checkbox" class="check-page" aria-label="Select all rows on this page"></th><th class="index-col" title="Row number">STT</th>');
  table.querySelectorAll('[colspan]').forEach(c=>c.colSpan=head.cells.length);
}
export function wireRows(rows){
  for(const row of rows){
    const primary=row.cells[0];
    primary.classList.add('record-primary');
    const actions=row.querySelector('.actions-cell')||row.insertCell();
    actions.classList.add('actions-cell');
    wireItem(row,actions,primary);
    for(const extra of actions.querySelectorAll('[data-download],[data-campaign-duplicate]'))actions.append(extra);
    row.insertAdjacentHTML('afterbegin','<td class="select-col"><input type="checkbox" class="check-row"></td><td class="index-col"></td>');
  }
}
export function wireCards(cards){
  for(const card of cards){
    const title=card.querySelector('h3,b'),edit=card.querySelector('[data-record-edit]');
    const tools=document.createElement('div');
    tools.className='card-tools';
    tools.innerHTML='<input type="checkbox" class="check-row"><span class="index-col"></span>';
    card.prepend(tools);
    if(edit)tools.append(edit);
    wireItem(card,tools,title);
    tools.prepend(tools.querySelector('.check-row'),tools.querySelector('.index-col'));
  }
}
export function selection(container,items,grid){
  const bar=document.createElement('div');
  bar.className='selection-bar'+(grid?' card-selection':'');
  bar.innerHTML=`<label><input type="checkbox" class="check-page"> Select page</label><output aria-live="polite"></output>
    ${can('reports.export')?'<button type="button" class="inline-link" data-export-selection>Export CSV</button>':''}
    <button type="button" class="inline-link" data-clear-selection>Clear</button>`;
  container.before(bar);
  const all=[...container.querySelectorAll('.check-page'),bar.querySelector('input')];
  let visible=[];
  const boxes=new WeakMap();
  function sync(){
    const selected=visible.filter(item=>boxes.get(item).checked);
    visible.forEach(item=>item.classList.toggle('row-selected',boxes.get(item).checked));
    all.forEach(box=>{
      box.disabled=!visible.length;
      box.checked=!!visible.length&&selected.length===visible.length;
      box.indeterminate=!!selected.length&&!box.checked;
    });
    bar.classList.toggle('has-selection',!!selected.length);
    bar.querySelector('output').textContent=selected.length?selected.length+' selected':'';
  }
  function check(checked){visible.forEach(item=>boxes.get(item).checked=checked);sync()}
  all.forEach(box=>box.onchange=()=>check(box.checked));

  bar.querySelector('[data-clear-selection]').onclick=()=>check(false);
  const download=bar.querySelector('[data-export-selection]');
  if(download)download.onclick=()=>{
    const rows=visible.filter(item=>boxes.get(item).checked).map(fields);
    if(!rows.length||!can('reports.export'))return;
    ui.exportRows(route()+'-selected.csv',[rows[0].map(([label])=>label),...rows.map(row=>row.map(([,v])=>/^\s*[=+@-]/.test(v)?"'"+v:v))]);
  };
  return (page,first)=>{
    visible.forEach(item=>{boxes.get(item).checked=false;item.classList.remove('row-selected')});
    visible=[...page];
    visible.forEach((item,i)=>{
      if(!boxes.has(item)){
        const checkbox=item.querySelector('.check-row');
        checkbox.onchange=sync;
        boxes.set(item,checkbox);
      }
      item.querySelector('.index-col').textContent=first+i+1;
      boxes.get(item).setAttribute('aria-label','Select '+(first+i+1)+' '+item.querySelector('.row-name')?.textContent);
    });
    sync();
  };
}
