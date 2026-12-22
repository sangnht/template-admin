import {can} from './access.js';
import {formatMoney} from './mockData.js';

const stages=['Pending','Paid','Processing','Shipped','Delivered'];
const models=['clock','money','parcel','truck','ok'];
const hints=['Awaiting payment','Payment received','Preparing shipment','On the way','Delivery complete'];
export function journey(order,esc,previous){
  const cancelled=order.status==='Cancelled';
  const index=stages.indexOf(order.status);
  const jobs=order.shipments||[];
  const shipped=jobs.filter(s=>s.state!=='allocated').length;
  const delivered=jobs.filter(s=>s.state==='delivered').length;
  const model=cancelled?'cancel':models[index]||'parcel';
  const changed=previous&&previous!==order.status;
  const from=Math.max(0,stages.indexOf(previous));
  const progress=cancelled?0:index*25;
  return `<section class="order-journey ${changed?'stage-changed':''} ${cancelled?'is-cancelled':''}" aria-label="Order progress" style="--from:${from*25}%;--to:${progress}%">
    <div class="journey-title"><span class="journey-model" data-model="${model}"><i data-lucide="${cancelled?'circle-x':'package'}"></i></span>
    <div><small>${changed?esc(previous)+' → ':''}${esc(order.status)}</small><h3>${cancelled?'Order cancelled':hints[index]}</h3></div></div>
    ${cancelled?`<p>${esc(order.cancelReason)}</p>`:`<ol>${stages.map((s,i)=>`<li class="${i<=index?'reached':''}" ${i===index?'aria-current="step"':''}><span></span>${s}</li>`).join('')}</ol>`}
    ${jobs.length?`<p>${shipped} of ${jobs.length} shipments dispatched · ${delivered} delivered</p>`:''}
  </section>`;
}
export function createJourney({esc,openDrawer,openDispatch,startPacking,collectPayment,openCancellation,openOrder,canCollect}){
  return function show(order,previous){
    const payment=order.status==='Pending'&&can('billing.payment')&&canCollect(order.id);
    const dispatch=['Paid','Processing','Shipped'].includes(order.status)&&can('fulfillment.write');
    const cancel=can('orders.write')&&['Pending','Paid'].includes(order.status)&&!order.shipments?.some(s=>s.state!=='allocated');
    const pack=dispatch&&order.status==='Paid'&&order.shipments?.length&&order.shipments.every(s=>s.state==='allocated');
    const label=pack?'Start packing':order.status==='Shipped'?'Review delivery':order.shipments?.length?'Manage shipments':'Allocate stock';
    openDrawer(`<div class="drawer-head"><h2>Order #${esc(order.id)}</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
      <div class="drawer-body">${journey(order,esc,previous)}
      <div class="journey-actions">
      ${payment?`<button class="btn btn-primary" id="journey-pay">Collect ${formatMoney(order.amountDue??order.total)}</button>`:''}
      ${dispatch?`<button class="btn btn-primary" id="journey-ship">${label}</button>`:''}
      <button class="btn btn-soft" id="journey-details">Order details</button>
      ${cancel?'<button class="btn btn-soft danger-action" id="journey-cancel">Cancel order</button>':''}</div></div>`);
    const bind=(id,fn)=>document.getElementById('journey-'+id)?.addEventListener('click',fn);
    bind('pay',()=>collectPayment(order.id,show));
    bind('ship',()=>pack?startPacking(order):openDispatch(order));
    bind('cancel',()=>openCancellation(order,show));
    bind('details',()=>openOrder(order.id));
  };
}
