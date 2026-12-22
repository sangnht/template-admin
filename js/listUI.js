import {wireRows,wireCards} from './rowTools.js';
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
  headers.forEach((header,index)=>{
    const title=header.textContent.trim();
    const audit=table.id==='audit-table';
    const isAction=index===headers.length-1&&/^(actions?)?$/i.test(title);
    const isStatus=/^(status|stock health|customer type|last attempt|new allocations)$/i.test(title)||title==='Order stage'||audit&&title==='Action';
    if(isAction){header.textContent='Actions';header.classList.add('actions-heading')}
    for(const row of rows){
      const cell=row.cells[index];
      if(!cell)continue;
      if(!isAction)cell.dataset.label=title;
      if(isStatus)statusCell(cell);
      if(isAction)cell.classList.add('actions-cell');
    }
  });
  wireRows(table,rows);
  table.querySelectorAll('.actions-cell button').forEach(decorate);
  window.lucide?.createIcons({root:table});
}

export function prepareGrid(grid){
  wireCards(grid);
  grid.querySelectorAll('.card-tools button').forEach(decorate);
  window.lucide?.createIcons({root:grid});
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
