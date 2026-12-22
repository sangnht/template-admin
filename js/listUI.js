import {wireHeader,wireRows,wireCards} from './rowTools.js';
const actions=[
  ['[data-row-view]','eye','View','view'],
  ['[data-edit-order]','pencil','Edit','edit'],
  ['[data-delete-via-editor],[data-clear-routing]','trash-2','Delete','danger'],
  ['[data-edit-product],[data-edit-article],[data-admin-edit],[data-update-record],[data-record-edit],[data-member],[data-provider],[data-edit-return],[data-move-edit],[data-stock-index]','pencil','Edit','edit'],
  ['[data-view-customer],[data-audit],[data-order],[data-transaction]','eye','Details','view'],
  ['[data-permission]','pencil','Assign','edit'],
  ['[data-role-edit]','pencil','Permissions','edit'],
  ['[data-campaign-duplicate]','copy','Duplicate','view'],
  ['[data-download]','download','CSV','view'],
  ['[data-remove-record],[data-record-remove]','trash-2','Delete','danger'],
  ['[data-collect]','credit-card','Collect','primary'],
  ['[data-receive]','package-check','Receive','primary'],
  ['[data-partial-refund]','undo-2','Refund','primary']
];
function decorate(button){
  if(button.dataset.rowAction)return;
  const text=button.textContent.trim();
  const match=actions.find(([selector])=>button.matches(selector));
  const [icon,title,tone]=match?match.slice(1):
    text==='Manage'?['sliders-horizontal',text,'edit']:
    text==='Request'?['plus',text,'edit']:
    text==='Edit'?['pencil',text,'edit']:['eye',text||'Details','view'];
  button.dataset.rowAction=tone;
  button.title=button.getAttribute('aria-label')||button.title||text||title;
  button.setAttribute('aria-label',button.title);
  button.classList.remove('table-mini-btn','btn-primary','inline-link');
  button.classList.add('btn','row-action');
  const glyph=document.createElement('i');
  glyph.dataset.lucide=icon;
  const caption=document.createElement('span');
  caption.textContent=title;
  button.replaceChildren(glyph,caption);
}
function statusTone(value){
  const state=value.toLowerCase().trim();
  if(/cancel|failed|suspended|out of stock|deleted|rejected|blocked|voided/.test(state))return 'danger';
  if(/pending|requested|low stock|reorder|awaiting|unallocated|invited|partial|ready to ship/.test(state))return 'warning';
  if(/^(active|paid|delivered|captured|published|sent|received|healthy|created|signed in|allowed|enabled|completed)$/.test(state))return 'success';
  if(/processing|scheduled|shipped|in transit|updated|authorized|new|switched/.test(state))return 'info';
  if(/refunded|vip|repeat/.test(state))return 'accent';
  return 'neutral';
}
function statusCell(cell){
  const select=cell.querySelector('select');
  let pill=cell.querySelector('.status-pill');
  if(!pill){
    pill=document.createElement('span');
    pill.className='status-pill';
    if(select){
      select.before(pill);pill.append(select);
      select.setAttribute('aria-label',select.hasAttribute('data-article-status')?'Article status':'Order status');
      if(select.options.length===1)select.disabled=true;
    }else{
      pill.textContent=cell.textContent.trim();cell.replaceChildren(pill);
    }
  }
  const stages={'Pending':'clock-3','Paid':'credit-card','Processing':'package-open','Shipped':'truck',
    'Delivered':'package-check','Cancelled':'circle-x','Refunded':'undo-2','Partially refunded':'rotate-ccw',
    'Unallocated':'package-search','Ready to ship':'package','In transit':'truck','Partially shipped':'split'};
  const sync=()=>{
    const stage=select?.value??pill.textContent.trim();
    pill.dataset.statusTone=statusTone(stage);
    if(stages[stage]&&!pill.querySelector(':scope > [data-lucide]')){
      const icon=document.createElement('i');
      icon.dataset.lucide=stages[stage];pill.prepend(icon);pill.classList.add('stage-pill');
    }
  };
  const trigger=cell.querySelector('.progress-trigger');
  if(trigger)pill.append(trigger);
  sync();select?.addEventListener('change',sync);
}
export function prepareTable(table,rows){
  table.classList.add('record-list');
  table.dataset.listRoute=location.hash.split('/')[1]?.split('?')[0]||'';
  const headers=[...(table.tHead?.rows[0]?.cells||[])];
  const columns=headers.map((header,index)=>{
    const title=header.textContent.trim();
    const action=index===headers.length-1&&/^(actions?)?$/i.test(title);
    const status=/^(status|stock health|customer type|last attempt|new allocations)$/i.test(title)||
      title==='Order stage'||table.id==='audit-table'&&title==='Action';
    if(action){header.textContent='Actions';header.classList.add('actions-heading')}
    return {title,action,status};
  });
  wireHeader(table);
  const prepared=new WeakSet();
  function prepare(page){
    const fresh=page.filter(row=>!prepared.has(row));
    if(!fresh.length)return;
    for(const row of fresh){
      prepared.add(row);
      columns.forEach(({title,action,status},index)=>{
        const cell=row.cells[index];
        if(!cell)return;
        if(!action)cell.dataset.label=title;
        if(status)statusCell(cell);
        if(action)cell.classList.add('actions-cell');
      });
    }
    wireRows(fresh);
    for(const row of fresh){
      row.querySelectorAll('.actions-cell button').forEach(decorate);
      window.lucide?.createIcons({root:row});
    }
  }
  // Section headings, audit exports and voucher links reference off-page DOM rows.
  if(rows.length<=12||table.id==='audit-table'||table.closest('.permission-library')||table.querySelector('[data-admin-id]')){
    prepare(rows);
    return null;
  }
  const body=table.tBodies[0];
  const cache=document.createDocumentFragment();
  cache.append(...rows);
  return {
    cell(row,index){return row.cells[prepared.has(row)?index:index-2]},
    mount(page){
      prepare(page);
      const next=new Set(page);
      for(const row of [...body.rows])if(!next.has(row)&&prepared.has(row))cache.append(row);
      const missing=page.filter(row=>row.parentNode!==body);
      if(missing.length){
        // Move the original nodes so existing edit and view handlers survive pagination.
        const fragment=document.createDocumentFragment();
        fragment.append(...page);
        body.prepend(fragment);
      }
    }
  };
}

export function prepareGrid(grid){
  const prepared=new WeakSet();
  return {
    mount(page){
      const fresh=page.filter(card=>!prepared.has(card));
      grid.replaceChildren(...page);
      wireCards(fresh);
      for(const card of fresh){
        prepared.add(card);
        for(const select of card.querySelectorAll('select[data-options]')){
          const template=document.getElementById(select.dataset.options);
          select.append(template.content.cloneNode(true));
        }
        card.querySelectorAll('.card-tools button').forEach(decorate);
        window.lucide?.createIcons({root:card});
      }
    }
  };
}

export function prepareHeading(root){
  const heading=root.querySelector('.page-heading .heading-actions');
  if(!heading)return;
  for(const button of heading.querySelectorAll('button.btn,a.btn')){
    if(button.querySelector('[data-lucide],svg'))continue;
    const text=button.textContent.trim();
    const icon=document.createElement('i');
    icon.dataset.lucide=/^(add|new|create)/i.test(text)?'plus':/^receive/i.test(text)?'package-plus':
      /^issue/i.test(text)?'package-minus':/^export/i.test(text)?'download':'arrow-up-right';
    button.prepend(icon);
  }
}
