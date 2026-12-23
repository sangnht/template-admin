import {journey} from './orderJourney.js';
import {confirmDelete} from './confirmDelete.js';
import {warehouseOpen} from './workspace.js';
import {deleteButton} from './records.js';
import {db, saveData, today, uid, contactFor, money, toUsd, fromUsd} from './mockData.js';

export function logisticsPages({heading, esc, openDrawer, closeDrawer, toast, renderCurrent}) {
  db.stockMovements ??= [];
  const stock = (product, warehouse) => db.inventory.find(row =>
    row.productId === product && row.warehouseId === warehouse);
  const available = row => row ? row.onHand - row.reserved : 0;
  const options = (items, label) => items.map(item =>
    `<option value="${esc(item.id)}">${esc(item[label])}</option>`).join('');
  const grid = (headers, rows) => `<div class="card table-card"><div class="table-scroll"><table>
    <thead><tr>${headers.map(header => `<th>${header}</th>`).join('')}</tr></thead>
    <tbody>${rows.length ? rows.join('') : `<tr><td class="empty-row" colspan="${headers.length}">No records yet.</td></tr>`}</tbody>
    </table></div></div>`;
  function refreshStock(productId) {
    const product = db.products.find(item => item.id === productId);
    product.stock = db.inventory.filter(row => row.productId === productId)
      .reduce((sum, row) => sum + available(row), 0);
    product.status = product.stock === 0 ? 'Out of stock' : product.stock < 20 ? 'Low stock' : 'Active';
  }
  function record(type, productId, quantity, from, to, reference) {
    db.stockMovements.unshift({id: uid('MOV'), type, productId, quantity, from, to, reference, date: today()});
    refreshStock(productId);
  }
  function adjustStock(product, warehouse, count, reorder, reason) {
    if (!reason || !Number.isSafeInteger(count) || !Number.isSafeInteger(reorder) ||
        count < 0 || reorder < 0 || !db.products.some(p => p.id === product) ||
        !db.warehouses.some(w => w.id === warehouse)) return false;
    let row = stock(product, warehouse);
    if (row && count < row.reserved) return false;
    if (!row) {
      row = {id:uid('iv'),productId:product,warehouseId:warehouse,onHand:0,reserved:0,reorder};
      db.inventory.push(row);
    }
    const delta = count - row.onHand;
    row.onHand = count;
    row.reorder = reorder;
    if (delta) record('Adjustment',product,Math.abs(delta),delta < 0 ? warehouse : '',delta > 0 ? warehouse : '',reason);
    else refreshStock(product);
    return true;
  }
  function movements(type) {
    return heading('COMMERCE', type === 'Receipt' ? 'Warehouse import' : type === 'Issue' ? 'Warehouse export' : 'Stock movements', type==='Receipt'?'Receive goods into a destination warehouse and update available stock.':type==='Issue'?'Issue available units without touching reserved stock.':'Follow inventory changes and transfer goods between locations.',
      `<button class="btn btn-primary" id="new-movement">${type==='Receipt'?'Receive stock':type==='Issue'?'Issue stock':'New movement'}</button>`) +
      grid(['Date','Type','Product','Quantity','From','To','Reference','Action'], db.stockMovements.filter(row => !type || row.type === type).map(row => {
        const location = id => db.warehouses.find(item => item.id === id)?.code || '—';
        return '<tr>' + [row.date,row.type,db.products.find(p => p.id === row.productId)?.name || '—',
          row.quantity,location(row.from),location(row.to),row.reference].map(value => `<td>${esc(value)}</td>`).join('') + `<td><button class="inline-link" data-move-edit="${esc(row.id)}">Edit</button></td></tr>`;
      }));
  }
  function bindMovements(preset) {
    document.querySelectorAll('[data-move-edit]').forEach(button=>button.onclick=()=>{
      const movement=db.stockMovements.find(m=>m.id===button.dataset.moveEdit&&m.type===preset);
      if(!movement)return;
      const inbound=preset==='Receipt',location=inbound?movement.to:movement.from;
      const item=stock(movement.productId,location);
      openDrawer(`<div class="drawer-head"><h2>Edit ${inbound?'receipt':'issue'}</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
        <form id="correct-movement" class="drawer-body">
        <p>${esc(db.products.find(p=>p.id===movement.productId)?.name)} · ${esc(db.warehouses.find(w=>w.id===location)?.name)}</p>
        <label class="field">Quantity<input type="number" name="qty" min="1" required value="${movement.quantity}"></label>
        <label class="field">Reference<input name="reference" required maxlength="160" value="${esc(movement.reference)}"></label>
        <p>Corrections update available stock immediately. Reserved units stay protected.</p>
        <div class="heading-actions"><button class="btn btn-primary">Save changes</button><button type="button" id="remove-move" class="btn btn-soft danger-action">Delete</button></div></form>`);
      const form=document.querySelector('#correct-movement');
      async function change(remove){
        const qty=remove?0:Number(form.elements.qty.value),ref=form.elements.reference.value.trim();
        const next=(item?.onHand??0)+(inbound?1:-1)*(qty-movement.quantity);
        if(!item||!Number.isSafeInteger(next)||next<item.reserved||(!remove&&!ref))return toast('Check the reference and available stock at this location.','triangle-alert');
        if(remove&&!await confirmDelete('Reverse this movement and remove it from the list?'))return;
        (db.stockCorrections??=[]).push({...movement,changedAt:new Date().toISOString(),newQuantity:qty});
        item.onHand=next;
        if(remove)db.stockMovements.splice(db.stockMovements.indexOf(movement),1);
        else Object.assign(movement,{quantity:qty,reference:ref});
        refreshStock(item.productId);saveData();closeDrawer();renderCurrent();toast('Stock updated');
      }
      form.onsubmit=e=>{e.preventDefault();change(false)};
      form.querySelector('#remove-move').onclick=()=>change(true);
    });
    document.querySelector('#new-movement').onclick = () => {
      const warehouses = options(db.warehouses, 'name');
      openDrawer(`<div class="drawer-head"><h2>New stock movement</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
        <form id="movement-form"><div class="drawer-body">
        <label class="field">Type<select name="type"><option>Receipt</option><option>Issue</option><option>Transfer</option></select></label>
        <label class="field">Product<select name="product" required>${options(db.products,'name')}</select></label>
        <label class="field">Source<select name="from">${warehouses}</select></label>
        <label class="field">Destination<select name="to">${warehouses}</select></label>
        <label class="field">Quantity<input name="quantity" type="number" min="1" required></label>
        <label class="field">Reference / reason<input name="reference" required maxlength="160"></label>
        <output class="stock-preview" aria-live="polite"></output>
        </div><div class="drawer-actions"><button class="btn btn-primary">Post movement</button></div></form>`);
      const form = document.querySelector('#movement-form');
      const fields=form.elements;
      const preview=form.querySelector('.stock-preview');
      const selected=document.querySelector('#yard-location')?.value;
      const location=id=>db.warehouses.find(w=>w.id===id);
      if(preset){
        fields.type.value=preset;
        fields.type.closest('label').hidden=true;
      }
      if(location(selected))fields[preset==='Receipt'?'to':'from'].value=selected;
      if(!preset && fields.to.value===fields.from.value)
        fields.to.value=db.warehouses.find(w=>w.id!==fields.from.value)?.id||fields.to.value;
      function update(){
        const type=fields.type.value, product=fields.product.value;
        const from=type==='Receipt'?'':fields.from.value, to=type==='Issue'?'':fields.to.value;
        const source=stock(product,from), destination=stock(product,to);
        const quantity=Number(fields.quantity.value);
        const title={Receipt:'Receive stock',Issue:'Issue stock',Transfer:'Transfer stock'}[type];
        if(form.querySelector('button').textContent!==title){
          form.previousElementSibling.querySelector('h2').textContent=title;
          form.querySelector('button').textContent=title;
        }
        fields.from.closest('label').hidden=!from;
        fields.to.closest('label').hidden=!to;
        const current=available(source), incoming=available(destination);
        let error='';
        if(!product||(!from&&!to))error='Choose a product and a warehouse.';
        else if(from===to)error='Choose two different warehouses.';
        else if(fields.quantity.value&&(!Number.isSafeInteger(quantity)||quantity<1))error='Enter a whole number of at least 1.';
        else if(from&&quantity>current)error=`Only ${current} units available at ${location(from).code}. ${source?.reserved||0} reserved.`;
        else if(to&&!Number.isSafeInteger((destination?.onHand||0)+quantity))error='Reduce the quantity to a valid stock level.';
        const change=(id,n,delta)=>location(id).code+'  ·  '+n.toLocaleString('en-US')+(quantity?' → '+(n+delta).toLocaleString('en-US'):'');
        preview.textContent=error||['Available units',from&&change(from,current,-quantity),to&&change(to,incoming,quantity)].filter(Boolean).join('\n');
        preview.classList.toggle('is-error',!!error);
        fields.quantity.setAttribute('aria-invalid',String(!!error&&from!==to));
        return {type,product,from,to,quantity,source,destination,error};
      }
      form.oninput=()=>{
        const {error}=update();
        if(!error)document.querySelectorAll('#toast-region [data-tone=warning]').forEach(item=>item.remove());
      };
      update();
      form.onsubmit = event => {
        event.preventDefault();
        const {type,product,from,to,quantity,source,destination:before,error}=update();
        const reference=fields.reference.value.trim();
        if(error||!reference){
          (!reference?fields.reference:from===to?fields.to:fields.quantity).focus();
          return toast(error||'Enter a reference or reason.','triangle-alert');
        }
        const oldProduct=db.products.find(p=>p.id===product);
        const original={stock:oldProduct.stock,status:oldProduct.status};
        if (from) source.onHand -= quantity;
        if (to) {
          let destination = stock(product, to);
          if (!destination) {
            destination = {id:uid('iv'), productId:product, warehouseId:to, onHand:0, reserved:0, reorder:10};
            db.inventory.push(destination);
          }
          destination.onHand += quantity;
        }
        record(type, product, quantity, from, to, reference);
        if(!saveData()){
          db.stockMovements.shift();
          if(from)source.onHand+=quantity;
          if(to&&before)before.onHand-=quantity;
          else if(to)db.inventory.pop();
          Object.assign(oldProduct,original);
          return toast('Storage is full or unavailable. No stock was changed.','triangle-alert');
        }
        closeDrawer();
        renderCurrent();
        const amount=quantity.toLocaleString('en-US')+' × '+oldProduct.name;
        const summary=type==='Receipt'?`Received ${amount} at ${location(to).code}`:
          type==='Issue'?`Issued ${amount} from ${location(from).code}`:
          `Moved ${amount} · ${location(from).code} → ${location(to).code}`;
        toast(summary,type==='Receipt'?'package-plus':type==='Issue'?'package-minus':'arrow-left-right');
        const first=document.querySelector('#app-content tbody tr');
        first?.classList.add('posted-movement');
        queueMicrotask(()=>{
          const selector=document.querySelector('#yard-location');
          if(selector&&location(selected)){selector.value=from||to;selector.dispatchEvent(new Event('change'))}
        });
      };
    };
  }
  db.returns ??= [];
  // Keep existing reservations and tracking when migrating the single-warehouse demo.
  for (const order of db.orders) {
    if (order.dispatch && !order.shipments) {
      order.shipments = [{id:uid('SHP'), ...order.dispatch, items:order.items}];
    }
  }

  function reserveOrder(order) {
    const allocations = new Map();
    const first=db.workspaceData.distribution.find(c=>c.name===order.channel)?.warehouse;
    const locations=db.warehouses.filter(warehouseOpen).sort((a,b)=>Number(b.id===first)-Number(a.id===first));
    for (const [product, quantity] of order.items) {
      if (!Number.isSafeInteger(quantity) || quantity < 1) return false;
      let needed = quantity;
      for (const warehouse of locations) {
        const row = stock(product, warehouse.id);
        const take = Math.min(needed, Math.max(0, available(row)));
        if (!take) continue;
        if (!allocations.has(warehouse.id)) allocations.set(warehouse.id, []);
        allocations.get(warehouse.id).push([product, take]);
        needed -= take;
        if (!needed) break;
      }
      if (needed) return false;
    }
    order.shipments = [...allocations].map(([warehouse, items]) => {
      for (const [product,n] of items) {
        stock(product,warehouse).reserved += n;
        refreshStock(product);
      }
      return {id:uid('SHP'),warehouse,items,state:'allocated'};
    });
    order.awaitingPayment = true;
    order.dispatch = {state:'allocated'};
    return true;
  }

  function cancelOrder(order, reason) {
    if (!['Pending','Paid'].includes(order.status) || order.shipments?.some(s => s.state !== 'allocated')) return;
    const giftPayment = order.giftCardPayment;
    if (giftPayment) {
      const card = db.catalogAdmin['gift-cards'].find(item => item.id === giftPayment.id);
      if (!card) return;
      card.value += giftPayment.amount;
      db.transactions.unshift({id:uid('TXN'),kind:'refund',orderId:order.id,contactId:order.contactId,
        amount:giftPayment.amount,method:'Gift card',status:'Refunded',date:today(),reference:giftPayment.code,reason});
    }
    for (const shipment of order.shipments || []) {
      for (const [product,n] of shipment.items) {
        stock(product,shipment.warehouse).reserved -= n;
        refreshStock(product);
      }
    }
    for(const t of db.transactions.filter(t=>t.orderId===order.id&&t.kind!=='gift-redemption')){
      if(['Pending','Authorized'].includes(t.status))t.status='Voided';
      else if(t.status==='Captured')db.transactions.unshift({...t,id:uid('TXN'),kind:'refund',status:'Refunded',date:today(),reference:uid('VOID'),reason});
    }
    order.shipments = [];
    delete order.awaitingPayment;
    delete order.dispatch;
    order.status = 'Cancelled';
    order.cancelReason = reason;
    order.cancelledAt = today();
  }

  function remaining(order, product) {
    return order.items.filter(([id]) => id === product).reduce((sum, [,n]) => sum + n, 0) -
      (order.shipments || []).reduce((sum, shipment) =>
        sum + shipment.items.filter(([id]) => id === product).reduce((n, [,qty]) => n + qty, 0), 0);
  }

  function updateOrder(order) {
    const shipments = order.shipments;
    const complete = order.items.every(([product]) => remaining(order, product) === 0);
    order.status = complete && shipments.every(s => s.state === 'delivered') ? 'Delivered'
      : complete && shipments.every(s => s.state !== 'allocated') ? 'Shipped'
      : shipments.length ? 'Processing' : 'Paid';
    // Keep the existing Orders screen from bypassing warehouse workflows.
    order.dispatch = shipments.length ? {state:order.status} : undefined;
  }

  function startPacking(order){
    if(order.status!=='Paid'||!order.shipments?.length||order.shipments.some(s=>s.state!=='allocated'))return;
    const before=order.dispatch;
    updateOrder(order);
    if(!saveData()){
      order.status='Paid';order.dispatch=before;
      return toast('Unable to save packing status','triangle-alert');
    }
    renderCurrent();openDispatch(order,'Paid');
    toast('Packing started · '+order.id,'package');
  }

  function fulfillment(){
    const jobs=[];
    for(const order of db.orders){
      if(['Cancelled','Pending'].includes(order.status))continue;
      if(!order.shipments?.length&&['Delivered','Shipped'].includes(order.status)){
        jobs.push({order,legacy:true,state:order.status==='Delivered'?'Delivered':'In transit',units:order.items.reduce((sum,[,n])=>sum+n,0)});
        continue;
      }
      const missing=[...new Set(order.items.map(([id])=>id))].reduce((sum,id)=>sum+remaining(order,id),0);
      if(missing&&['Paid','Processing'].includes(order.status))jobs.push({order,units:missing,state:'Unallocated'});
      for(const shipment of order.shipments||[]){
        const state={allocated:'Ready to ship',shipped:'In transit',delivered:'Delivered'}[shipment.state];
        jobs.push({order,shipment,state,units:shipment.items.reduce((sum,[,n])=>sum+n,0)});
      }
    }
    const states=['Unallocated','Ready to ship','In transit','Delivered'];
    const priority=['Ready to ship','Unallocated','In transit','Delivered'];
    jobs.sort((a,b)=>priority.indexOf(a.state)-priority.indexOf(b.state));
    const filter=new URLSearchParams(location.hash.split('?')[1]).get('state');
    return heading('OPERATIONS','Fulfillment','Track each shipment from stock allocation to delivery.',
      '<a class="btn btn-soft" href="#/refunds">Refunds</a><a class="btn btn-primary" href="#/orders">Orders</a>')+
      `<div class="ops-metrics">${states.map((state,i)=>`<a class="card ops-metric" aria-current="${state===filter}" href="#/fulfillment${state===filter?'':'?state='+encodeURIComponent(state)}">
      <i data-lucide="${['boxes','package-check','truck','circle-check'][i]}"></i><span>${state}</span><strong>${jobs.filter(j=>j.state===state).length}</strong></a>`).join('')}</div>`+
      grid(['Order','Shipment','Warehouse','Units','Status','Carrier / tracking','Action'],jobs.filter(j=>!filter||j.state===filter).map(({order,shipment:s,state,units,legacy})=>`<tr>
      <td>${esc(order.id)}</td><td>${esc(s?.id||(legacy?'Legacy order':'Awaiting allocation'))}</td>
      <td>${esc(db.warehouses.find(w=>w.id===s?.warehouse)?.code||'—')}</td><td>${units}</td><td>${esc(state)}</td>
      <td>${esc(s?.carrier||'')} ${esc(s?.tracking||'—')}</td>
      <td><button class="btn btn-soft" data-dispatch="${esc(order.id)}">${legacy||state==='Delivered'?'Details':'Manage'}</button></td></tr>`));
  }

  function dispatch() {
    const queue = db.orders.filter(order => order.status !== 'Pending' && (order.shipments?.length || ['Paid','Processing'].includes(order.status)));
    return heading('COMMERCE', 'Order dispatch', 'Allocate order lines to multiple warehouses and track each shipment.') +
      grid(['Order','Customer','Status','Unallocated units','Shipments','Action'], queue.map(order => `<tr>
        <td>${esc(order.id)}</td><td>${esc(contactFor(order.contactId)?.name || 'Guest')}</td>
        <td>${esc(order.status)}</td><td>${[...new Set(order.items.map(([id]) => id))].reduce((sum,id) => sum + remaining(order,id),0)}</td>
        <td>${order.shipments?.length || 0}</td><td><button class="btn btn-soft" data-dispatch="${esc(order.id)}">Manage</button></td></tr>`));
  }

  function bindDispatch() {
    document.querySelectorAll('[data-dispatch]').forEach(button => {
      button.onclick = () => openDispatch(db.orders.find(order => order.id === button.dataset.dispatch));
    });
  }

  function openDispatch(order,previous) {
    const depth=document.documentElement.dataset.template==='depth';
    const tracker=depth?journey(order,esc,previous):'';
    if (order.status === 'Pending' || order.status === 'Cancelled') return;
    if(!order.shipments?.length&&['Delivered','Shipped'].includes(order.status)){
      openDrawer(`<div class="drawer-head"><h2>${esc(order.id)}</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
        <div class="drawer-body">${tracker}<h3 class="panel-title">${esc(order.status)} · ${esc(order.date)}</h3>
        <p class="panel-subtitle">This order predates shipment tracking. Warehouse details are unavailable.</p>
        ${order.items.map(([id,n])=>`<div class="detail-section">${esc(db.products.find(p=>p.id===id)?.name)} × ${n}</div>`).join('')}
        ${order.status==='Shipped'?'<form id="legacy-delivery"><button class="btn btn-primary">Confirm delivery</button></form>':''}</div>`);
      const delivery=document.querySelector('#legacy-delivery');
      if(delivery)delivery.onsubmit=e=>{e.preventDefault();order.status='Delivered';saveData();closeDrawer();renderCurrent();if(depth)openDispatch(order,'Shipped');toast('Delivery confirmed')};
      return;
    }
    const shipments = order.shipments ??= [];
    const pending = [...new Set(order.items.map(([id]) => id))].filter(id => remaining(order,id) > 0);
    openDrawer(`<div class="drawer-head"><h2>${esc(order.id)}</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
      <div class="drawer-body">${tracker}${order.address||order.instructions?`<div class="detail-section"><h4>Delivery details</h4><p>${esc(order.address||'')}</p><p>${esc(order.instructions||'')}</p></div>`:''}${pending.length ? `<form id="allocation-form">
        <label class="field">Warehouse<select name="warehouse" required>${options(db.warehouses.filter(warehouseOpen),'name')}</select></label>
        ${pending.map(id => `<label class="field">${esc(db.products.find(p => p.id === id)?.name)} · ${remaining(order,id)} unallocated
          <input name="${esc(id)}" type="number" min="0" max="${remaining(order,id)}" value="0" required></label>`).join('')}
        <button class="btn btn-primary">Reserve shipment</button></form>` : ''}
      ${shipments.map(s => `<section class="detail-section">
        <h4>${esc(db.warehouses.find(w => w.id === s.warehouse)?.name)} · ${esc(s.state)}</h4>
        <p>${s.items.map(([id,n]) => `${esc(db.products.find(p => p.id === id)?.name)} × ${n}`).join(', ')}</p>
        <form data-shipment="${esc(s.id)}">${s.state === 'allocated' ? `<label class="field">Carrier<select name="carrier"><option>Self delivery</option>${db.catalogAdmin.carriers.filter(c=>c.active).map(c=>`<option>${esc(c.name)}</option>`).join('')}</select></label><label class="field">Tracking number<input name="tracking" required maxlength="80"></label><button class="btn btn-primary" value="ship">Ship</button> <button class="btn btn-soft" value="release" formnovalidate>Release</button>`
          : s.state === 'shipped' ? `<p>${esc(s.carrier||'')} ${esc(s.tracking)}</p><button class="btn btn-primary" value="deliver">Confirm delivery</button>`
          : `<p>${esc(s.carrier||'')} ${esc(s.tracking)}</p>`}</form></section>`).join('')}</div>`);
    const refresh = () => {const before=order.status;updateOrder(order);saveData();renderCurrent();openDispatch(order,before);};
    const allocation = document.querySelector('#allocation-form');
    if (allocation) allocation.onsubmit = event => {
      event.preventDefault();
      const values = new FormData(allocation), warehouse = values.get('warehouse');
      const lines = pending.map(id => [id, Number(values.get(id))]).filter(([,n]) => n !== 0);
      if (!db.warehouses.some(w=>w.id===warehouse&&warehouseOpen(w)) || !lines.length || lines.some(([id,n]) => !Number.isSafeInteger(n) || n < 1 ||
        n > remaining(order,id) || n > available(stock(id,warehouse)))) return toast('Check quantities and warehouse availability','triangle-alert');
      for (const [id,n] of lines) {stock(id,warehouse).reserved += n;refreshStock(id);}
      shipments.push({id:uid('SHP'),warehouse,state:'allocated',items:lines});
      refresh();
      toast('Shipment reserved at '+db.warehouses.find(w=>w.id===warehouse).code,'package-check');
    };
    document.querySelectorAll('[data-shipment]').forEach(form => {
      form.onsubmit = event => {
        event.preventDefault();
        const shipment = shipments.find(s => s.id === form.dataset.shipment);
        const action = event.submitter?.value;
        if (action === 'deliver' && shipment.state === 'shipped') shipment.state = 'delivered';
        else if (shipment.state === 'allocated' && ['ship','release'].includes(action)) {
          const tracking = new FormData(form).get('tracking').trim();
          if (action === 'ship' && !tracking) return toast('Enter a tracking number','triangle-alert');
          if (shipment.items.some(([id,n]) => {
            const row = stock(id,shipment.warehouse);
            return !row || row.reserved < n || row.onHand < n;
          })) return toast('Review warehouse inventory first','triangle-alert');
          for (const [id,n] of shipment.items) {
            const row = stock(id,shipment.warehouse);
            row.reserved -= n;
            if (action === 'ship') {
              row.onHand -= n;
              record('Shipment',id,n,shipment.warehouse,'',order.id);
            } else refreshStock(id);
          }
          if (action === 'release') shipments.splice(shipments.indexOf(shipment),1);
          else Object.assign(shipment,{state:'shipped',tracking,carrier:new FormData(form).get('carrier')});
        } else return;
        refresh();
        toast({deliver:'Delivery confirmed',release:'Reservation released',ship:'Shipment dispatched'}[action]+' · '+order.id,action==='ship'?'truck':'check');
      };
    });
  }

  function returns() {
    return heading('COMMERCE','Refunds & returns','Inspect returns, restock sellable units and issue full or partial refunds.',
      '<button class="btn btn-primary" id="new-return">New return</button>') +
      grid(['Return','Order','Product','Quantity','Reason','Status','Action'], db.returns.map(r => `<tr>
        ${[r.id,r.orderId,db.products.find(p => p.id === r.product)?.name,r.quantity,r.reason,r.status].map(v => `<td>${esc(v)}</td>`).join('')}
        <td>${r.status === 'Requested' ? `<button class="btn btn-soft" data-receive="${esc(r.id)}">Inspect & receive</button> <button class="btn btn-soft" data-edit-return="${esc(r.id)}">Edit</button>` : `<button class="btn btn-soft" data-partial-refund="${esc(r.id)}">Partial refund</button>`}</td></tr>`));
  }

  function bindReturns() {
    document.querySelectorAll('[data-partial-refund]').forEach(button => {
      button.onclick = () => openPartialRefund(db.returns.find(r => r.id === button.dataset.partialRefund));
    });
    document.querySelectorAll('[data-edit-return]').forEach(button=>button.onclick=()=>{
      const row=db.returns.find(r=>r.id===button.dataset.editReturn);
      if(row?.status!=='Requested')return;
      openDrawer(`<div class="drawer-head"><h2>Edit return</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
        <form class="drawer-body" id="edit-return"><label class="field">Requested units<input name="quantity" type="number" min="1" max="${row.quantity}" required value="${row.quantity}"></label>
        <label class="field">Reason<textarea name="reason" required>${esc(row.reason)}</textarea></label>
        <button class="btn btn-primary">Save</button> ${deleteButton('returns',row)}</form>`);
      document.querySelector('#edit-return').onsubmit=e=>{
        e.preventDefault();const f=new FormData(e.target);
        Object.assign(row,{reason:f.get('reason').trim(),quantity:Number(f.get('quantity'))});
        saveData();closeDrawer();renderCurrent();toast('Return updated');
      };
    });
    document.querySelector('#new-return').onclick = () => openReturn();
    document.querySelectorAll('[data-receive]').forEach(button => {
      button.onclick = () => openReturn(db.returns.find(r => r.id === button.dataset.receive));
    });
  }

  function openPartialRefund(request) {
    const order = db.orders.find(o => o.id === request.orderId);
    const captured = db.transactions.filter(t => t.orderId === order.id && t.status === 'Captured');
    const refunds = db.transactions.filter(t => t.orderId === order.id && t.kind === 'refund');
    const remainingPayment = captured.reduce((sum,t) => sum+t.amount,0) - refunds.reduce((sum,t) => sum+t.amount,0);
    const receivedUnits = order.items.filter(([id]) => id === request.product).reduce((sum,[,n]) => sum+n,0);
    // Older demo orders lack sale-time line pricing. A multi-product legacy order uses the remaining payment as its cap.
    const unitPrice = order.unitPrices?.[request.product] ?? (order.items.length === 1 ? Math.floor(order.total/receivedUnits) : null);
    const previous = refunds.filter(t => t.returnId === request.id).reduce((sum,t) => sum+t.amount,0);
    const limit = Math.min(remainingPayment, unitPrice == null ? remainingPayment : Math.floor(unitPrice*request.quantity*(order.subtotal>0 ? order.total/order.subtotal : 1))-previous);
    if (!captured.length || limit <= 0) return toast('No captured funds available for refund','triangle-alert');
    openDrawer(`<div class="drawer-head"><h2>Record partial refund</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
      <form class="drawer-body" id="refund-form"><div class="record-context">
        <strong>${esc(order.id)} · ${esc(request.id)}</strong>
        <p>${esc(db.products.find(p=>p.id===request.product)?.name||request.product)} × ${request.quantity}</p>
        <p>Already refunded ${money(previous)} · Available <b>${money(limit)}</b></p>
      </div>
        <label class="field">Refund amount (USD)<input name="amount" type="number" min="0.01" step="0.01" max="${toUsd(limit)}" required></label>
        <label class="field">Reason<textarea name="reason" required></textarea></label>
        <button class="btn btn-primary">Record demo refund</button></form>`);
    document.querySelector('#refund-form').onsubmit = event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget), amount = fromUsd(data.get('amount'), limit);
      const reason = data.get('reason').trim();
      if (!Number.isSafeInteger(amount) || amount < 1 || amount > limit || !reason) return toast('Check amount and reason','triangle-alert');
      const gift = order.giftCardPayment;
      const refundedToCard = refunds.filter(t => t.method === 'Gift card').reduce((sum,t) => sum+t.amount,0);
      const giftRefund = Math.min(amount, Math.max(0,(gift?.amount || 0)-refundedToCard));
      const card = giftRefund ? db.catalogAdmin['gift-cards'].find(item => item.id === gift.id) : null;
      if (giftRefund && !card) return toast('Original gift card is unavailable','triangle-alert');
      const refund = {kind:'refund',returnId:request.id,orderId:order.id,contactId:order.contactId,
        status:'Refunded',date:today(),reference:request.id,reason};
      if (giftRefund) {
        card.value += giftRefund;
        db.transactions.unshift({id:uid('TXN'),...refund,amount:giftRefund,method:'Gift card'});
      }
      if (amount > giftRefund) {
        const payment = captured.find(t => t.kind !== 'gift-redemption');
        db.transactions.unshift({id:uid('TXN'),...refund,amount:amount-giftRefund,method:payment?.method || order.payment,paymentAccountId:payment?.paymentAccountId,merchantReference:payment?.merchantReference});
      }
      request.refundedAmount = previous + amount;
      saveData();closeDrawer();renderCurrent();toast('Partial refund recorded');
    };
  }

  function openReturn(request) {
    const eligible = db.orders.flatMap(order => {
      const delivered = order.shipments?.length
        ? order.shipments.filter(s => s.state === 'delivered').flatMap(s => s.items)
        : order.status === 'Delivered' ? order.items : [];
      return [...new Set(delivered.map(([id]) => id))].map(product => ({
        orderId:order.id, product,
        limit:delivered.filter(([id]) => id === product).reduce((sum,[,n]) => sum+n,0) -
          db.returns.filter(r => r.orderId === order.id && r.product === product).reduce((sum,r) => sum+r.quantity,0)
      })).filter(line => line.limit > 0);
    });
    if (!request && !eligible.length) return toast('No delivered items are eligible for return','triangle-alert');
    openDrawer(`<div class="drawer-head"><h2>${request ? 'Inspect return' : 'Request a return'}</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
      <form class="drawer-body" id="return-form">${request ? `
      <div class="record-context"><strong>${esc(request.orderId)} · ${esc(request.id)}</strong>
      <p>${esc(db.products.find(p=>p.id===request.product)?.name||request.product)} × ${request.quantity}</p><p>${esc(request.reason)}</p></div>
      <label class="field">Sellable units<input type="number" name="restock" min="0" max="${request.quantity}" value="0" required></label>
      <label class="field">Restock destination<select name="warehouse" required>${options(db.warehouses,'name')}</select></label>
      <label class="field">Inspection notes<textarea name="notes" required></textarea></label>` : `
      <label class="field">Delivered item<select name="line">${eligible.map((line,i) => `<option value="${i}">${esc(line.orderId)} · ${esc(db.products.find(p => p.id === line.product)?.name)} · up to ${line.limit}</option>`).join('')}</select></label>
      <label class="field">Quantity<input name="quantity" type="number" min="1" value="1" required></label>
      <label class="field">Reason<textarea name="reason" required></textarea></label>`}
      <button class="btn btn-primary">${request ? 'Record inspection' : 'Save return request'}</button></form>`);
    document.querySelector('#return-form').onsubmit = event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      if (request) {
        if (request.status !== 'Requested') return;
        const n = Number(data.get('restock')), warehouse = data.get('warehouse');
        if (!Number.isInteger(n) || n < 0 || n > request.quantity) return;
        if (n) {
          let row = stock(request.product,warehouse);
          if (!row) {
            row = {id:uid('iv'),productId:request.product,warehouseId:warehouse,onHand:0,reserved:0,reorder:10};
            db.inventory.push(row);
          }
          row.onHand += n;
          record('Return receipt',request.product,n,'',warehouse,request.id);
        }
        Object.assign(request,{status:n ? `Received · ${n} restocked` : 'Received · no restock',restocked:n,notes:data.get('notes').trim()});
      } else {
        const line = eligible[Number(data.get('line'))], quantity = Number(data.get('quantity'));
        if (!line || !Number.isInteger(quantity) || quantity < 1 || quantity > line.limit) return toast('Check the return quantity','triangle-alert');
        db.returns.unshift({id:uid('RET'),orderId:line.orderId,product:line.product,quantity,reason:data.get('reason').trim(),status:'Requested'});
      }
      saveData();closeDrawer();renderCurrent();
      toast(request?`Return inspected · ${request.restocked} of ${request.quantity} units restocked`:'Return requested · Waiting for inspection',request?'package-plus':'rotate-ccw');
    };
  }
  return {openDispatch,startPacking,fulfillment,movements,dispatch,returns,bindMovements,bindDispatch,bindReturns,adjustStock,reserveOrder,cancelOrder};
}
