import {confirmDelete} from './confirmDelete.js';
import {db,saveData,activeWorkspace,today} from './mockData.js';

export function segmentMembers(segment) {
  const age=date=>Math.floor((Date.parse(today())-Date.parse(date))/86400000);
  return db.contacts.filter(c=>{
    const orders=db.orders.filter(o=>o.contactId===c.id&&o.status!=='Cancelled');
    const spend=orders.reduce((sum,o)=>sum+o.total,0);
    if(spend<(segment.minSpend||0))return false;
    switch(segment.condition){
      case 'Order count is greater than 1':return orders.length>1;
      case 'Lifetime spend is greater than $39.22':return spend>1000000;
      case 'Last order is within 30 days':return orders.some(o=>age(o.date)<=30);
      case 'Has an abandoned cart':return db.carts.some(o=>o.contactId===c.id&&o.recovery!=='Recovered');
      case 'Has not ordered in 90 days':return !orders.some(o=>age(o.date)<=90);
      default:return false;
    }
  });
}

export function protectedRecord(key,row){
  const id=row.id;
  const referenced={
    returns:()=>row.status!=='Requested',
    contacts:()=>db.workspaceData['shipping-addresses'].some(a=>a.customer===id)||[db.deals,db.tasks,db.tickets,db.orders,db.carts,db.activities,db.transactions].some(list=>list.some(v=>v.contactId===id)),
    companies:()=>[...db.contacts,...db.deals].some(v=>v.companyId===id),
    campaigns:()=>[...db.workspaceData.tracking,...db.workspaceData['split-tests']].some(t=>t.campaign===id)||db.orders.some(o=>o.campaignId===id)||row.status==='Sent',
    products:()=>row.variantOf||db.workspaceData.variants.some(v=>v.product===id)||[...db.orders,...db.carts].some(o=>o.items.some(([p])=>p===id))||
      db.stockMovements.some(m=>m.productId===id)||db.inventory.some(i=>i.productId===id&&(i.onHand||i.reserved)),
    warehouses:()=>db.workspaceData.distribution.some(c=>c.warehouse===id)||db.warehouses.length===1||db.inventory.some(i=>i.warehouseId===id&&(i.onHand||i.reserved))||
      db.stockMovements.some(m=>m.from===id||m.to===id)||db.orders.some(o=>o.shipments?.some(s=>s.warehouse===id)),
    media:()=>db.brand.logo===id||[...db.products,...db.articles].some(v=>v.imageId===id||v.gallery?.includes(id)),
    'product-types':()=>db.products.some(p=>p.type===row.name),
    'product-categories':()=>db.products.some(p=>p.category===row.name),
    'article-categories':()=>db.articles.some(a=>a.category===row.name),
    suppliers:()=>db.products.some(p=>p.supplier===row.name),
    carriers:()=>db.orders.some(o=>o.shipments?.some(s=>s.carrier===row.name)),
    coupons:()=>db.orders.some(o=>o.coupon===row.name),
    'gift-cards':()=>db.orders.some(o=>o.giftCardPayment?.id===id),
    workspaces:()=>id===activeWorkspace.id||id===db.catalogAdmin.workspaces[0].id||!!localStorage.getItem('sprout-crm-workspace:'+id),
    savedSegments:()=>db.campaigns.some(c=>c.segment===row.name),
    userRoles:()=>(sessionStorage.getItem('sprout-session:'+activeWorkspace.id)??'u1')===id||row.role==='Admin'&&row.status==='Active'&&!db.userRoles.some(m=>m!==row&&m.role==='Admin'&&m.status==='Active')
  };
  return referenced[key]?.();
}

export function setupRecords({editors,closeDrawer,renderCurrent,toast,esc,openDrawer}){
  const getList=key=>db.catalogAdmin[key]||db[key];
  async function remove(key,row){
    if(protectedRecord(key,row))return toast('This record is in use or protected. Keep it for history or archive it where available.','triangle-alert');
    const label=row.name||row.title||row.subject||row.id;
    if(!await confirmDelete('Delete '+label+'? This cannot be undone.'))return;
    const list=getList(key),index=list.indexOf(row),inventory=db.inventory;
    list.splice(index,1);
    if(key==='products')db.inventory=inventory.filter(v=>v.productId!==row.id);
    if(key==='warehouses')db.inventory=inventory.filter(v=>v.warehouseId!==row.id);
    if(!saveData()){
      list.splice(index,0,row);db.inventory=inventory;
      return toast('Unable to save. Nothing was removed.','triangle-alert');
    }
    closeDrawer();renderCurrent();toast('Record deleted','trash-2');
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-record-edit],[data-record-remove],[data-audience]');
    if(!button)return;
    const {recordEdit,recordRemove,audience,id}=button.dataset;
    const key=recordEdit||recordRemove||'savedSegments';
    const row=getList(key)?.find(r=>r.id===(id||audience));
    if(!row)return;
    if(audience){
      const people=segmentMembers(row);
      return openDrawer(`<div class="drawer-head"><h2>${esc(row.name)} · ${people.length}</h2><button id="drawer-close" class="btn btn-soft">Close</button></div><div class="drawer-body">${people.map(c=>`<div class="detail-section"><b>${esc(c.name)}</b><p>${esc(c.email)}</p></div>`).join('')||'No matching customers.'}</div>`);
    }
    if(recordRemove)return remove(key,row);
    editors[key](row);
  });
}

export function editButton(key,row){
  return `<button type="button" class="btn btn-soft" data-record-edit="${key}" data-id="${row.id}">Edit</button>`;
}

export function deleteButton(key,row){
  return row?`<button type="button" class="btn btn-soft danger-action" data-record-remove="${key}" data-id="${row.id}">Delete</button>`:'';
}
