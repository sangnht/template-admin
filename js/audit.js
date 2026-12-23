import {money} from './mockData.js';
// One snapshot per successful save. Only safe field values are written to history.
let previous, actor, labels;
const readable = new Set('status stage enabled active role stock onHand reserved reorder quantity total price amount value payment channel type state discount currency allocation dark twoFactor environment gateway'.split(' '));
const label = key => key.replace(/([a-z])([A-Z])/g,'$1 $2').replaceAll('-',' ').replace(/^./,c=>c.toUpperCase());
function snapshot(db){
  const rows=new Map();
  const collections={
    ...db.catalogAdmin,...db.workspaceData,orders:db.orders,customers:db.contacts,products:db.products.filter(p=>!p.variantOf),
    campaigns:db.campaigns,articles:db.articles,transactions:db.transactions,refunds:db.returns,
    inventory:db.inventory,warehouses:db.warehouses,media:db.media,accounts:db.userRoles,
    'payment-providers':db.integrations.paymentAccounts, 'stock-movements':db.stockMovements,
    'order-views':db.orderViews,settings:[db.settings],'workspace-settings':[db.brand],
    roles:Object.entries(db.accessGrants).map(([id,grants])=>({id,grants})),permissions:db.customPermissions
  };
  for(const [key,list] of Object.entries(collections)){
    if(!Array.isArray(list))continue;
    for(const row of list){
      const id=row.id??(row.productId?row.productId+' · '+row.warehouseId:key);
      const fields={};
      for(const [field,value] of Object.entries(row)){
        if(['salt','verifier','password','src','lastActive'].includes(field))continue;
        fields[field]=typeof value==='object'?JSON.stringify(value):value;
      }
      const target=['gift-cards','transactions','stock-movements'].includes(key)?String(id):
        row.name||row.title||row.label||String(id);
      rows.set(key+'/'+id,{id,key,fields,target});
    }
  }
  return rows;
}

export function startAudit(db,getActor,names){
  labels=names;actor=getActor;
  db.auditLog??=[];
  previous=snapshot(db);
}
export function prepareAudit(db,event){
  if(!previous)return;
  const next=snapshot(db),entries=[],date=new Date().toISOString();
  function add(data){
    entries.push({id:'LOG-'+Date.now().toString(36)+'-'+entries.length,date,actor:actor(),...data});
  }
  if(event?.action)add(event);
  for(const key of new Set([...previous.keys(),...next.keys()])){
    const before=previous.get(key),after=next.get(key),record=after||before;
    const changes=[];
    // A role's assigned permissions are useful even on creation and removal.
    if(record.key==='roles'&&(!before||!after)){
      const grants=JSON.parse(record.fields.grants).join(', ')||'None';
      changes.push({field:'Permissions',from:before?grants:null,to:after?grants:null});
    }
    if(before&&after){
      for(const field of new Set([...Object.keys(before.fields),...Object.keys(after.fields)])){
        const from=before.fields[field],to=after.fields[field];
        if(from===to)continue;
        changes.push(field==='grants'?{field:'Permissions',from:JSON.parse(from).join(', '),to:JSON.parse(to).join(', ')}:readable.has(field)?{field:label(field),from,to}:{field:label(field)});
      }
      if(!changes.length)continue;
    }
    add({area:labels[record.key]||label(record.key),target:record.target,recordId:record.id,
      action:!before?'Created':!after?'Deleted':'Updated',changes});
  }
  const old=db.auditLog;
  if(entries.length)db.auditLog=[...entries,...old].slice(0,500);
  return {commit(){previous=next},rollback(){db.auditLog=old}};
}

// History keeps the stored VND figures; show the monetary ones in USD like everywhere else.
const shown=(event,change,value)=>value==null?'—':
  typeof value==='number'&&(['Price','Total','Amount'].includes(change.field)||change.field==='Value'&&/gift/i.test(event.area))?money(value):value;

export function auditPage({db,esc,heading,openDrawer,exportRows,can}){
  const events=()=>[...db.auditLog,...db.accessAudit.map(a=>({...a,area:'Access',target:a.detail}))];
  const stamp=value=>/^\d{4}-\d{2}-\d{2}$/.test(value)?value.split('-').reverse().join('/'):
    value.includes('T')?new Date(value).toLocaleString('en-GB',{hour12:false}):value;
  const columns=['Date & time','Actor','Area','Action','Record'];
  const values=r=>[stamp(r.date),r.actor,r.area,r.action,r.target];
  function render(){
    const list=events();
    const download=can('reports.export')?'<button class="btn btn-soft" data-download id="audit-export"><i data-lucide="download"></i>Export CSV</button>':'';
    return heading('ADMINISTRATION','Audit log','Read-only history for this workspace. The latest 500 changes are retained alongside earlier access records.',download)+
    `<section class="card table-card">
    <fieldset class="audit-period"><legend>Event period</legend>
      ${['All time','Today','7 days','30 days'].map((label,i)=>`<label><input type="radio" name="period" value="${[0,1,7,30][i]}" ${i===0?'checked':''}>${label}</label>`).join('')}
    </fieldset><div class="table-scroll"><table id="audit-table"><thead><tr>${columns.map(c=>`<th>${c}</th>`).join('')}<th>Actions</th></tr></thead><tbody>
    ${list.map((r,i)=>`<tr data-event-date="${esc(r.date)}">${values(r).map(v=>`<td>${esc(v)}</td>`).join('')}<td><button data-audit="${i}">Details</button></td></tr>`).join('')||'<tr><td colspan="6">No events yet.</td></tr>'}
    </tbody></table></div></section>`;
  }
  function bind(){
    const list=events();
    document.querySelectorAll('[data-audit]').forEach(button=>button.onclick=()=>{
      const r=list[button.dataset.audit];
      openDrawer(`<div class="drawer-head"><h2>Event details</h2><button class="btn btn-soft" id="drawer-close">Close</button></div>
      <div class="drawer-body audit-detail">${[...columns,'Event ID','Record ID'].map((name,i)=>`<div class="detail-field"><small>${name}</small><b>${esc([...values(r),r.id,r.recordId||'—'][i])}</b></div>`).join('')}
      ${r.changes?.length?'<h3>Changed fields</h3>'+r.changes.map(c=>`<div class="detail-field"><b>${esc(c.field)}</b>${'from' in c||'to' in c?`<p>${esc(shown(r,c,c.from))} → ${esc(shown(r,c,c.to))}</p>`:''}</div>`).join(''):''}</div>`);
    });
    document.querySelector('#audit-export')?.addEventListener('click',()=>{
      const rows=[...document.querySelectorAll('#audit-table tr:not([data-filtered]) [data-audit]')];
      exportRows('audit-log.csv',[columns,...rows.map(b=>values(list[b.dataset.audit]).map(v=>/^[=+@-]/.test(v)?"'"+v:v))]);
    });
  }
  return {render,bind};
}
