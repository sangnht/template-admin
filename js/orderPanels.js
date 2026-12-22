import {db,contactFor,money} from './mockData.js';
import {orderLabel,availableOptions,warehouseOpen} from './workspace.js';
import {can} from './access.js';

export const section=(icon,title,content)=>`<section class="order-block">
  <h3><i data-lucide="${icon}" aria-hidden="true"></i>${title}</h3>${content}</section>`;
export const amountRow=(label,value)=>`<div class="amount-row"><span>${label}</span><b>${money(value)}</b></div>`;
export const orderHead=title=>`<div class="drawer-head"><h2>${title}</h2>
  <button type="button" id="drawer-close" class="btn btn-soft">Close</button></div>`;
export const stockFor=id=>db.inventory.filter(row=>row.productId===id&&db.warehouses.some(w=>w.id===row.warehouseId&&warehouseOpen(w)))
  .reduce((sum,row)=>sum+Math.max(0,row.onHand-row.reserved),0);

export function orderDetails(o,edit,{esc,recordImage,avatar}){
  const customer=contactFor(o.contactId);
  const editable=can('orders.write')&&['Pending','Paid','Processing'].includes(o.status);
  edit=editable&&edit;
  const field=(label,value)=>`<div><dt>${label}</dt><dd>${esc(value||'—')}</dd></div>`;
  const product=id=>db.products.find(p=>p.id===id);
  const name=id=>esc(product(id)?.name||id);
  const campaign=db.campaigns.find(c=>c.id===o.campaignId)?.name;
  const offer=db.workspaceData.offers?.find(r=>r.id===o.offer)?.name;
  const summary=section('receipt-text','Order information',`<dl class="order-facts">
    ${field('Status',orderLabel(o))}${field('Placed',o.date)}${field('Sales channel',o.channel)}${field('Payment method',o.payment)}
    ${campaign?field('Campaign',campaign):''}${o.currency?field('Display currency',o.currency):''}
    </dl>${o.cancelReason?`<p class="order-note">Cancelled ${esc(o.cancelledAt)} · ${esc(o.cancelReason)}</p>`:''}`);
  const recipient=`<div class="order-person">${avatar(customer?.name||'Guest')}<div><strong>${esc(customer?.name||'Guest customer')}</strong>
    <small>${esc([customer?.phone,customer?.email].filter(Boolean).join(' · ')||'Contact details unavailable')}</small></div></div>`;
  const delivery=section('map-pin','Customer & delivery',recipient+(edit?`
    <label class="field">Status label<select name="labelId"><option value="">Default</option>${availableOptions('order-statuses').filter(r=>r.phase===o.status).map(r=>`<option value="${esc(r.id)}" ${o.labelId===r.id?'selected':''}>${esc(r.name)}</option>`).join('')}</select></label>
    <label class="field">Delivery address<textarea name="address" maxlength="400" rows="2">${esc(o.address||'')}</textarea></label>
    <label class="field">Delivery instructions<textarea name="instructions" maxlength="600" rows="3">${esc(o.instructions||'')}</textarea></label>`:
    `<dl class="order-facts single">${field('Delivery address',o.address||'Not arranged') + field('Instructions',o.instructions||'None')}</dl>`));
  const units=o.items.reduce((sum,[,n])=>sum+n,0);
  const items=section('package',`Products · ${units} ${units===1?'unit':'units'}`,o.items.map(([id,n])=>{
    const p=product(id),price=o.unitPrices?.[id];
    const unit=price??(o.items.length===1?(o.subtotal??o.total)/n:null);
    return `<div class="order-item"><span class="product-thumb">${p&&recordImage(p)||name(id).slice(0,1)}</span>
      <div><strong>${name(id)}</strong><small>${esc(p?.sku||id)} · Qty ${n}${unit==null?'':' × '+money(unit)}</small></div>
      <b>${unit==null?'—':money(unit*n)}</b></div>`;
  }).join('')+(!o.unitPrices&&o.items.length>1?'<small>Individual prices were not recorded for this order.</small>':''));
  const shipments=section('truck','Shipments',o.shipments?.length?o.shipments.map(s=>{
    const warehouse=db.warehouses.find(w=>w.id===s.warehouse);
    return `<div class="order-entry"><strong>${esc(warehouse?.name||s.warehouse)} · ${esc(({allocated:'Reserved',shipped:'In transit',delivered:'Delivered'})[s.state]||s.state)}</strong>
      <small>${esc(s.id)}${s.carrier?' · '+esc(s.carrier):''}${s.tracking?' · '+esc(s.tracking):''}</small>
      <p>${s.items.map(([id,n])=>name(id)+' × '+n).join(' · ')}</p></div>`;
  }).join(''):'<p class="order-note">No shipments recorded.</p>');
  const payments=db.transactions.filter(t=>t.orderId===o.id);
  const refunds=payments.filter(t=>t.kind==='refund'&&t.status==='Refunded').reduce((sum,t)=>sum+t.amount,0);
  const returns=db.returns.filter(r=>r.orderId===o.id);
  const gift=o.giftCardPayment;
  const paid=payments.filter(t=>t.status==='Captured').reduce((sum,t)=>sum+t.amount,0);
  const due=o.status==='Pending'?Math.max(0,o.total-paid):0;
  const balance=section('wallet','Payment summary',`
    ${amountRow('Subtotal',o.subtotal??o.total+(o.discount||0))}
    ${o.discount?amountRow(esc(o.coupon||offer||'Discount'),-o.discount):''}
    ${amountRow('Order total',o.total)}
    ${paid?amountRow('Payments received',paid):''}
    ${gift?amountRow('Includes gift card · '+esc(gift.code),gift.amount):''}
    ${refunds?amountRow('Refunded',refunds):''}
    ${refunds?amountRow('Net received',paid-refunds):''}
    <div class="balance">${amountRow('Amount due',due)}</div>`);
  const ledger=can('billing.read')&&payments.length?section('credit-card','Transactions',payments.map(t=>`
    <div class="order-entry"><strong>${esc(t.method)} · ${money(t.amount)}</strong><small>${esc(t.status)} · ${esc(t.date)}</small>
    <small>${esc(t.id)}${t.reference?' · '+esc(t.reference):''}</small></div>`).join('')):'';
  const history=can('billing.read')&&returns.length?section('package-open','Returns',returns.map(r=>`
    <div class="order-entry"><strong>${name(r.product)} × ${r.quantity}</strong><small>${esc(r.id)} · ${esc(r.status)}</small>
    <p>${esc(r.reason)}</p>${r.notes?`<small>${esc(r.notes)}</small>`:''}</div>`).join('')):'';
  const cancel=edit&&['Pending','Paid'].includes(o.status)&&!o.shipments?.some(s=>s.state!=='allocated');
  return orderHead((edit?'Edit order #':'Order #')+esc(o.id))+`
    <${edit?'form':'div'} class="order-sheet" id="${edit?'order-delivery':'order-review'}">
      <div class="drawer-body order-layout"><div class="order-column">
        ${edit?delivery+summary:summary+delivery}${items+shipments+history}
        ${edit?'<div class="order-risk">'+(cancel?'<button type="button" id="drawer-order-status" class="btn btn-soft danger-action">Cancel order</button>':'')+'</div>':''}
      </div><div class="order-column">${balance+ledger}
        ${can('billing.read')?section('external-link','Related records','<div class="order-links"><a href="#/transactions" data-close-drawer class="btn btn-soft">Transactions</a><a href="#/refunds" data-close-drawer class="btn btn-soft">Returns</a></div>'):''}
      </div></div>
      <div class="drawer-actions">${edit?'<button type="button" class="btn btn-soft" id="discard-delivery">Discard changes</button><button class="btn btn-primary">Save delivery details</button>':
        (editable?'<button class="btn btn-soft" type="button" id="edit-delivery">Edit delivery</button>':'')+'<button type="button" class="btn btn-primary" id="review-progress">Order progress</button>'}</div>
    </${edit?'form':'div'}>`;
}
