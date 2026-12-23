import {confirmDelete} from './confirmDelete.js';
import {db,activeWorkspace,saveData,uid,today,contactFor,formatMoney,money,toUsd,fromUsd} from './mockData.js';

const data=db.workspaceData??={};
const values=(list,label='name')=>list.map(row=>[row.id,row[label]]);
const pairs=arr=>arr.map(s=>[s,s]);
const byId=(rows,id)=>rows.find(o=>o.id===id);
const enabled=key=>data[key].filter(r=>r.enabled);
export const availableOptions=key=>enabled(key);
export const warehouseOpen=w=>enabled('warehouse-statuses').some(r=>r.id===w.statusId&&r.allocation==='Allowed');
export const orderLabel=o=>data['order-statuses'].find(r=>r.enabled&&r.phase===o.status&&r.id===o.labelId)?.name||data['order-statuses'].find(r=>r.enabled&&r.phase===o.status)?.name||o.status;
const seeds={
  'article-types':['News','Guide','Product story','Interview','Announcement'].map(name=>({name})),
  'warehouse-statuses':[['Operating','Allowed'],['Stocktake','Blocked'],['Maintenance','Blocked']].map(([name,allocation])=>({name,allocation})),
  'order-statuses':['Pending','Paid','Processing','Shipped','Delivered','Cancelled'].map(name=>({name,phase:name})),
  currencies:[['VND',1],['USD',25500],['EUR',28000],['SGD',19500],['JPY',165]].map(([name,rate])=>({name,rate})),
  distribution:['Online store','Shopee','TikTok Shop','Website','Retail store','Wholesale'].map((name,i)=>({name,warehouse:db.warehouses[i%db.warehouses.length]?.id,fee:[0,8,6,0,0,2][i]})),
  'shipping-addresses':db.contacts.slice(0,25).map((c,i)=>({name:c.name,customer:c.id,phone:c.phone,address:db.orders.find(o=>o.contactId===c.id&&o.address)?.address||['18 Tràng Tiền, Hà Nội','42 Nguyễn Huệ, TP.HCM','76 Bạch Đằng, Đà Nẵng'][i%3]})),
  'custom-fields':[{name:'Size',options:'S, M, L, XL'},{name:'Color',options:'Navy, Ivory, Olive, Black'},{name:'Material',options:'Cotton, Linen, Bamboo'}],
  offers:[['Welcome offer',10,200000],['Weekend rewards',15,800000],['Wholesale special',20,5000000]].map(([name,discount,minimum])=>({name,discount,minimum,expires:'2030-12-31'})),
  tracking:['Product view','Add to cart','Start checkout','Purchase'].map((name,i)=>({name,event:['view_item','add_to_cart','begin_checkout','purchase'][i],visits:[8240,2530,1048,417][i],campaign:db.campaigns[0]?.id})),
  'split-tests':['Checkout button','Free delivery banner','Product cover'].map((name,i)=>({name,campaign:db.campaigns[i]?.id,visitsA:1300+i*63,winsA:115+i*9,visitsB:1260+i*48,winsB:134+i*2})),
  reports:[{name:'Monthly revenue',measure:'Sales',period:'30'},{name:'Refund monitoring',measure:'Refunds',period:'90'},{name:'Channel performance',measure:'Orders',period:'365'}],
  analytics:[{name:'Sales target',measure:'Sales',target:100000000,period:'30'},{name:'Order target',measure:'Orders',target:220,period:'365'},{name:'Refund budget',measure:'Refunds',target:4000000,period:'90'}]
};
for(const [key,list] of Object.entries(seeds)){
  data[key]??=list.map((r,i)=>({...r,id:key+'-'+i,enabled:true}));
}
db.brand??={name:activeWorkspace.name,email:db.profile?.email||'sangnht3005@yahoo.com',phone:'+84 28 7300 2026',logo:'',currency:'USD'};
for(const w of db.warehouses)w.statusId??=data['warehouse-statuses'][0]?.id;
for(const a of db.articles)a.typeId??=data['article-types'][0]?.id;
if(!data.variants){
  data.variants=[];
  const parent=db.products[0],wh=db.warehouses[0];
  if(parent&&wh)for(const [i,option] of ['S','M','L'].entries()){
    const id=uid('SKU'),sku=parent.sku+'-'+option;
    if(db.products.some(p=>p.sku===sku))continue;
    data.variants.push({id,name:sku,product:parent.id,field:'custom-fields-0',option,price:parent.price,enabled:true});
    db.products.push({...parent,id,sku,name:parent.name+' · '+option,variantOf:parent.id,stock:30+i*5,status:'Active'});
    db.inventory.push({id:uid('iv'),productId:id,warehouseId:wh.id,onHand:30+i*5,reserved:0,reorder:8});
  }
}
export const saleProducts=()=>db.products.filter(p=>!p.variantOf||byId(data.variants,p.id)?.enabled);
const measure=['measure','Measure',()=>pairs(['Sales','Orders','Refunds'])];
const period=['period','Time range',()=>[['7','Last 7 days'],['30','Last 30 days'],['90','Last 90 days'],['365','Last 365 days']]];
const campaign=['campaign','Campaign',()=>values(db.campaigns)];
const fields={
  distribution:[['name','Sales channel'],['warehouse','Preferred warehouse',()=>values(db.warehouses)],['fee','Commission (%)','number',0,100]],
  'article-types':[['name','Article type']],
  'order-statuses':[['name','Status label'],['phase','Order stage',()=>pairs(['Pending','Paid','Processing','Shipped','Delivered','Cancelled'])]],
  'warehouse-statuses':[['name','Status label'],['allocation','New allocations',()=>pairs(['Allowed','Blocked'])]],
  'shipping-addresses':[['customer','Customer',()=>values(db.contacts)],['name','Recipient'],['phone','Phone','tel'],['address','Delivery address']],
  'custom-fields':[['name','Field name'],['options','Values separated by commas']],
  variants:[['product','Parent product',()=>values(db.products.filter(p=>!p.variantOf))],['field','Custom field',()=>values(enabled('custom-fields'))],['option','Value',r=>pairs((byId(data['custom-fields'],r.field)||enabled('custom-fields')[0])?.options.split(',').map(s=>s.trim())||[])],['name','Variant SKU'],['price','Price (USD)','money',0.01]],
  currencies:[['name','Currency code'],['rate','VND per unit','number',0.0001]],
  offers:[['name','Offer'],['discount','Discount (%)','number',1,100],['minimum','Minimum spend (USD)','money',0],['expires','Expiration date','date']],
  tracking:[['name','Tracking point'],campaign,['event','Event key'],['visits','Event count','number',0]],
  'split-tests':[['name','Experiment'],campaign,['visitsA','Visitors A','number',1],['winsA','Conversions A','number',0],['visitsB','Visitors B','number',1],['winsB','Conversions B','number',0]],
  reports:[['name','Report name'],measure,period],
  analytics:[['name','KPI name'],measure,period,['target','Target (revenue in USD)','number',0.01]]
};
const descriptions={
  distribution:'Choose a primary warehouse for each sales channel. Other active locations cover shortages.',
  'article-types':'Define editorial formats for articles.',
  'warehouse-statuses':'Control whether warehouses can reserve stock for new orders.',
  'order-statuses':'Create labels for each order stage. Shipment and payment events control the stage.',
  'custom-fields':'Define attribute values for individual product variants.',
  variants:'Each variant is a separately stocked SKU available at checkout.',
  currencies:'Set manual exchange rates for order previews. Amounts are shown in USD; the ledger stores VND.',
  'shipping-addresses':'Save delivery details for returning customers.',
  offers:'Offer percentage discounts at checkout when the basket reaches a minimum spend.',
  tracking:'Compare recorded campaign events using locally editable demo counts.',
  'split-tests':'Compare conversion rates for two experiences in the same campaign.',
  reports:'Save reporting windows and export the underlying order or refund records.',
  analytics:'Monitor current performance against targets calculated from workspace data.'
};
function result(r){
  const cutoff=new Date(Date.parse(today())-(Number(r.period)-1)*86400000).toISOString().slice(0,10);
  const rows=(r.measure==='Refunds'?db.transactions.filter(t=>t.status==='Refunded'):db.orders.filter(o=>o.status!=='Cancelled')).filter(o=>o.date>=cutoff&&o.date<=today());
  const value=r.measure==='Orders'?rows.length:rows.reduce((n,row)=>n+(row.amount??row.total),0);
  return {value,rows,text:r.measure==='Orders'?String(value):formatMoney(value,true)};
}
const isMoney=(k,type,r)=>type==='money'||k==='target'&&r.measure!=='Orders';
function linked(key,row){
  const id=row.id;
  return ({
    'order-statuses':()=>db.orders.some(o=>o.labelId===id||o.status===row.name),
    'warehouse-statuses':()=>db.warehouses.some(w=>w.statusId===id),
    'article-types':()=>db.articles.some(a=>a.typeId===id),
    'custom-fields':()=>data.variants.some(v=>v.field===id),
    variants:()=>db.orders.some(o=>o.items.some(([p])=>p===id))||db.inventory.some(i=>i.productId===id&&(i.onHand||i.reserved))||db.stockMovements.some(m=>m.productId===id),
    currencies:()=>row.name==='VND'||db.brand.currency===row.name||db.orders.some(o=>o.currency===row.name),
    offers:()=>db.orders.some(o=>o.offer===id),
    distribution:()=>db.orders.some(o=>o.channel===row.name)
  })[key]?.();
}
export function workspacePages({heading,esc,openDrawer,closeDrawer,toast,renderCurrent,exportRows}){
  const title=key=>document.querySelector('[data-route="'+key+'"] span').textContent;
  const select=(items,v)=>items.map(([id,label])=>`<option value="${esc(id)}" ${id===v?'selected':''}>${esc(label)}</option>`).join('');
  function metric(key,r){
    if(key==='split-tests'){
      const a=r.winsA/r.visitsA,b=r.winsB/r.visitsB;
      return `${(a*100).toFixed(1)}% vs ${(b*100).toFixed(1)}% · ${a===b?'Tie':a>b?'A leads':'B leads'}`;
    }
    if(key==='distribution')return db.orders.filter(o=>o.channel===r.name&&o.status!=='Cancelled').length+' orders';
    if(key==='variants')return (byId(db.products,r.id)?.stock||0)+' available';
    if(key==='analytics'||key==='reports'){
      const {text,value}=result(r);
      return text+(key==='analytics'?' · '+Math.round(value/r.target*100)+'%':'');
    }
    return '';
  }
  function page(key){
    const list=data[key],spec=fields[key],extra=['analytics','reports','distribution','split-tests','variants'].includes(key);
    const names={'custom-fields':'field',variants:'variant',distribution:'channel',offers:'offer',currencies:'currency',reports:'report',analytics:'KPI',tracking:'event','split-tests':'test','shipping-addresses':'address','order-statuses':'status','warehouse-statuses':'status','article-types':'type'};
    const buttons={'custom-fields':['variants','Product variants'],variants:['custom-fields','Custom fields'],analytics:['reports','View reports'],reports:['tracking','Tracking'],tracking:['split-tests','Split tests']};
    const link=buttons[key];
    const insights=key==='analytics'?`<div class="ops-metrics">${list.filter(r=>r.enabled).map(r=>{
      const {text,value}=result(r);const progress=Math.round(value/r.target*100);
      return `<article class="card ops-metric"><i data-lucide="${{Sales:'wallet',Orders:'shopping-bag',Refunds:'undo-2'}[r.measure]||'chart-column'}"></i><span>${esc(r.name)}</span><strong>${text}</strong><small>${progress}% of target · ${r.period} days</small><progress max="100" value="${progress}"></progress></article>`;
    }).join('')}</div>`:'';
    return heading('WORKSPACE',title(key),descriptions[key],(link?`<a class="btn btn-soft" href="#/${link[0]}">${link[1]}</a>`:'')+`<button class="btn btn-primary" data-create-record><i data-lucide="plus"></i>Add ${names[key]}</button>`)+insights+
    `<section class="card table-card"><div class="table-scroll"><table><thead><tr>${spec.map(([,label])=>`<th>${label}</th>`).join('')}${extra?'<th>Result</th>':''}<th>Status</th><th>Actions</th></tr></thead><tbody>
    ${list.map(r=>`<tr>${spec.map(([k,,type])=>{
      const text=esc(typeof type==='function'?type(r).find(([id])=>id===r[k])?.[1]??'—':isMoney(k,type,r)?money(r[k]):r[k]);
      return `<td>${text}</td>`;
    }).join('')}${extra?`<td><b>${metric(key,r)}</b></td>`:''}<td><span class="status-pill ${r.enabled?'status-active':''}">${r.enabled?'Active':'Archived'}</span></td>
    <td>${key==='reports'?`<button class="btn btn-soft" data-download="${r.id}">CSV</button> `:''}<button class="btn btn-soft" data-update-record="${r.id}">Edit</button> <button class="btn danger-action" data-remove-record="${r.id}">Delete</button></td></tr>`).join('')||'<tr><td colspan="12">No records yet. Add the first one above.</td></tr>'}</tbody></table></div></section>`;
  }
  function bind(key){
    const list=data[key],spec=fields[key];
    const warn=msg=>toast(msg,'triangle-alert');
    function finish(){
      if(!saveData())return warn('Unable to persist changes. Check browser storage.');
      closeDrawer();renderCurrent();toast('Changes saved');
    }
    document.querySelector('[data-create-record]').onclick=()=>edit();
    document.querySelectorAll('[data-download]').forEach(b=>b.onclick=()=>{
      const r=byId(list,b.dataset.download);
      exportRows(r.name+'.csv',[['Reference','Date','Status','Amount (USD)'],...result(r).rows.map(o=>[o.id,o.date,o.status,toUsd(o.amount??o.total)])]);
    });
    document.querySelectorAll('[data-update-record]').forEach(b=>b.onclick=()=>edit(byId(list,b.dataset.updateRecord)));
    document.querySelectorAll('[data-remove-record]').forEach(b=>b.onclick=async ()=>{
      const r=byId(list,b.dataset.removeRecord);
      if(linked(key,r))return warn('This record is in use. Reassign linked records first.');
      if(!await confirmDelete('Delete '+r.name+'?'))return;
      if(key==='variants'){
        db.products=db.products.filter(p=>p.id!==r.id);
        db.inventory=db.inventory.filter(l=>l.productId!==r.id);
      }
      list.splice(list.indexOf(r),1);finish();
    });
    function edit(row){
      const record=row||{};
      openDrawer(`<div class="drawer-head"><h2>${row?'Edit':'Add'} · ${title(key)}</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
        <form id="workspace-editor" class="drawer-body">${spec.map(([k,label,type,min,max])=>`<label class="field">${label}${typeof type==='function'?`<select required name="${k}">${select(type(record),record[k])}</select>`:`<input name="${k}" type="${type==='money'?'number':type||'text'}" value="${esc((row&&isMoney(k,type,row)?toUsd(record[k]):record[k])??'')}" maxlength="180" required ${min!=null?'min="'+min+'"':''} ${max?'max="'+max+'"':''} step="${k==='rate'?'any':type==='money'||k==='target'?'0.01':'1'}">`}</label>`).join('')}
        <label class="field">Status<select name="enabled"><option value="yes">Active</option><option value="no" ${row&&!row.enabled?'selected':''}>Archived</option></select></label>
        <button class="btn btn-primary">Save changes</button></form>`);
      const form=document.querySelector('#workspace-editor');
      if(key==='variants')form.elements.field.onchange=()=>form.elements.option.innerHTML=select(spec[2][2]({field:form.elements.field.value}));
      form.onsubmit=e=>{
        e.preventDefault();const f=new FormData(form);
        const r={id:row?.id||uid('row'),enabled:f.get('enabled')==='yes'};
        for(const [k,,type] of spec)r[k]=type==='number'||type==='money'?Number(f.get(k)):f.get(k).trim();
        for(const [k,,type] of spec)if(isMoney(k,type,r))r[k]=fromUsd(r[k],row&&isMoney(k,type,row)?row[k]:null);
        if(!r.name||key!=='shipping-addresses'&&list.some(x=>x!==row&&x.name.toLowerCase()===r.name.toLowerCase()))return warn('Use a unique, non-empty name.');
        if(key==='currencies'){
          r.name=r.name.toUpperCase();
          if(!/^[A-Z]{3}$/.test(r.name)||r.name==='VND'&&r.rate!==1)return warn('Use a three-letter code. The VND base rate is 1.');
          if(row&&linked(key,row)&&(!r.enabled||r.name!==row.name))return warn('Keep the currency used by this workspace.');
        }
        if(key==='split-tests'&&(r.winsA>r.visitsA||r.winsB>r.visitsB))return warn('Conversions cannot exceed visitors.');
        if(key==='custom-fields'){
          const options=[...new Set(r.options.split(',').map(s=>s.trim()).filter(Boolean))];
          if(!options.length||data.variants.some(v=>v.field===r.id&&(!r.enabled||!options.includes(v.option))))return warn('Keep all values currently assigned to variants.');
          r.options=options.join(', ');
        }
        if(key==='variants'){
          if(db.products.some(p=>p.id!==r.id&&p.sku.toLowerCase()===r.name.toLowerCase())||list.some(v=>v!==row&&v.product===r.product&&v.field===r.field&&v.option===r.option))return warn('Choose a unique SKU and combination.');
          const parent=byId(db.products,r.product),existing=byId(db.products,r.id);
          const attrs={sku:r.name,name:parent.name+' · '+r.option,variantOf:parent.id,price:r.price,category:parent.category,imageId:parent.imageId};
          if(existing)Object.assign(existing,attrs);else db.products.push({...parent,...attrs,id:r.id,stock:0,status:'Out of stock'});
        }
        if(['warehouse-statuses','article-types'].includes(key)&&row&&linked(key,row)&&!r.enabled)return warn('Reassign linked records before archiving.');
        if(key==='order-statuses'&&row&&linked(key,row)&&(!r.enabled||row.phase!==r.phase))return warn('Keep the stage used by existing orders.');
        if(key==='distribution'&&row&&row.name!==r.name)db.orders.filter(o=>o.channel===row.name).forEach(o=>o.channel=r.name);
        if(row)Object.assign(row,r);else list.unshift(r);
        finish();
      };
    }
  }
  function brand(){
    const b=db.brand;
    return heading('WORKSPACE','Workspace settings','Manage the brand and contact details for '+esc(activeWorkspace.name)+'.')+`
      <form class="card panel" id="brand-form"><h2 class="panel-title">Store identity</h2>
      <div class="form-row">${[['name','Brand name','text'],['email','Business email','email'],['phone','Business phone','tel']].map(([k,label,type])=>`<label class="field">${label}<input required name="${k}" type="${type}" value="${esc(b[k])}"></label>`).join('')}
      <label class="field">Display currency<select name="currency">${select(enabled('currencies').map(c=>[c.name,c.name]),b.currency)}</select></label></div>
      <label class="field">Logo from media library<select name="logo">${select([['','Use initials'],...values(db.media)],b.logo)}</select></label>
      <div class="ops-links"><button class="btn btn-primary">Save workspace</button><a class="btn btn-soft" href="#/media">Manage media</a></div></form>`;
  }
  const routes={'workspace-settings':brand},binders={'workspace-settings':()=>{
    document.querySelector('#brand-form').onsubmit=e=>{
      e.preventDefault();const input=Object.fromEntries(new FormData(e.target));input.name=input.name.trim();
      if(!input.name)return toast('Enter a brand name','triangle-alert');
      Object.assign(db.brand,input);saveData();renderCurrent();toast('Brand updated');
    };
  }};
  for(const key of Object.keys(fields)){routes[key]=()=>page(key);binders[key]=()=>bind(key)}
  saveData();
  return {routes,binders};
}
