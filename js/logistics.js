import {db, saveData, today, uid, contactFor} from './mockData.js';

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
    return heading('COMMERCE', type === 'Receipt' ? 'Warehouse import' : type === 'Issue' ? 'Warehouse export' : 'Stock movements', 'Receive, issue and transfer inventory with a movement history.',
      '<button class="btn btn-primary" id="new-movement">New movement</button>') +
      grid(['Date','Type','Product','Quantity','From','To','Reference'], db.stockMovements.filter(row => !type || row.type === type).map(row => {
        const location = id => db.warehouses.find(item => item.id === id)?.code || '—';
        return '<tr>' + [row.date,row.type,db.products.find(p => p.id === row.productId)?.name || '—',
          row.quantity,location(row.from),location(row.to),row.reference].map(value => `<td>${esc(value)}</td>`).join('') + '</tr>';
      }));
  }
  function bindMovements(preset) {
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
        </div><div class="drawer-actions"><button class="btn btn-primary">Post movement</button></div></form>`);
      const form = document.querySelector('#movement-form');
      const update = () => {
        form.elements.from.closest('label').hidden = form.elements.type.value === 'Receipt';
        form.elements.to.closest('label').hidden = form.elements.type.value === 'Issue';
      };
      if (preset) {
        form.elements.type.value = preset;
        form.elements.type.closest('label').hidden = true;
      }
      form.elements.type.onchange = update;
      update();
      form.onsubmit = event => {
        event.preventDefault();
        const data = new FormData(form);
        const type = data.get('type'), product = data.get('product'), quantity = Number(data.get('quantity'));
        const from = type === 'Receipt' ? '' : data.get('from');
        const to = type === 'Issue' ? '' : data.get('to');
        const source = stock(product, from);
        if (!Number.isSafeInteger(quantity) || quantity < 1 || from === to ||
          (from && available(source) < quantity)) return toast('Check locations and available stock', 'triangle-alert');
        if (from) source.onHand -= quantity;
        if (to) {
          let destination = stock(product, to);
          if (!destination) {
            destination = {id:uid('iv'), productId:product, warehouseId:to, onHand:0, reserved:0, reorder:10};
            db.inventory.push(destination);
          }
          destination.onHand += quantity;
        }
        record(type, product, quantity, from, to, data.get('reference').trim());
        saveData();
        closeDrawer();
        renderCurrent();
        toast('Movement posted');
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
    for (const [product, quantity] of order.items) {
      if (!Number.isSafeInteger(quantity) || quantity < 1) return false;
      let needed = quantity;
      for (const warehouse of db.warehouses) {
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

  function openDispatch(order) {
    if (order.status === 'Pending' || order.status === 'Cancelled') return;
    const shipments = order.shipments ??= [];
    const pending = [...new Set(order.items.map(([id]) => id))].filter(id => remaining(order,id) > 0);
    openDrawer(`<div class="drawer-head"><h2>${esc(order.id)}</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
      <div class="drawer-body">${pending.length ? `<form id="allocation-form">
        <label class="field">Warehouse<select name="warehouse" required>${options(db.warehouses,'name')}</select></label>
        ${pending.map(id => `<label class="field">${esc(db.products.find(p => p.id === id)?.name)} · ${remaining(order,id)} unallocated
          <input name="${esc(id)}" type="number" min="0" max="${remaining(order,id)}" value="0" required></label>`).join('')}
        <button class="btn btn-primary">Reserve shipment</button></form>` : ''}
      ${shipments.map(s => `<section class="detail-section">
        <h4>${esc(db.warehouses.find(w => w.id === s.warehouse)?.name)} · ${esc(s.state)}</h4>
        <p>${s.items.map(([id,n]) => `${esc(db.products.find(p => p.id === id)?.name)} × ${n}`).join(', ')}</p>
        <form data-shipment="${esc(s.id)}">${s.state === 'allocated' ? '<label class="field">Tracking number<input name="tracking" required maxlength="80"></label><button class="btn btn-primary" value="ship">Ship</button> <button class="btn btn-soft" value="release" formnovalidate>Release</button>'
          : s.state === 'shipped' ? `<p>${esc(s.tracking)}</p><button class="btn btn-primary" value="deliver">Confirm delivery</button>`
          : `<p>${esc(s.tracking)}</p>`}</form></section>`).join('')}</div>`);
    const refresh = () => {updateOrder(order);saveData();renderCurrent();openDispatch(order);};
    const allocation = document.querySelector('#allocation-form');
    if (allocation) allocation.onsubmit = event => {
      event.preventDefault();
      const values = new FormData(allocation), warehouse = values.get('warehouse');
      const lines = pending.map(id => [id, Number(values.get(id))]).filter(([,n]) => n !== 0);
      if (!lines.length || lines.some(([id,n]) => !Number.isSafeInteger(n) || n < 1 ||
        n > remaining(order,id) || n > available(stock(id,warehouse)))) return toast('Check quantities and warehouse availability');
      for (const [id,n] of lines) {stock(id,warehouse).reserved += n;refreshStock(id);}
      shipments.push({id:uid('SHP'),warehouse,state:'allocated',items:lines});
      refresh();
    };
    document.querySelectorAll('[data-shipment]').forEach(form => {
      form.onsubmit = event => {
        event.preventDefault();
        const shipment = shipments.find(s => s.id === form.dataset.shipment);
        const action = event.submitter?.value;
        if (action === 'deliver' && shipment.state === 'shipped') shipment.state = 'delivered';
        else if (shipment.state === 'allocated' && ['ship','release'].includes(action)) {
          const tracking = new FormData(form).get('tracking').trim();
          if (action === 'ship' && !tracking) return toast('Enter a tracking number');
          if (shipment.items.some(([id,n]) => {
            const row = stock(id,shipment.warehouse);
            return !row || row.reserved < n || row.onHand < n;
          })) return toast('Review warehouse inventory first');
          for (const [id,n] of shipment.items) {
            const row = stock(id,shipment.warehouse);
            row.reserved -= n;
            if (action === 'ship') {
              row.onHand -= n;
              record('Shipment',id,n,shipment.warehouse,'',order.id);
            } else refreshStock(id);
          }
          if (action === 'release') shipments.splice(shipments.indexOf(shipment),1);
          else Object.assign(shipment,{state:'shipped',tracking});
        } else return;
        refresh();
      };
    });
  }

  function returns() {
    return heading('COMMERCE','Returns','Record return requests, inspect received items and restock sellable units.',
      '<button class="btn btn-primary" id="new-return">New return</button>') +
      grid(['Return','Order','Product','Quantity','Reason','Status','Action'], db.returns.map(r => `<tr>
        ${[r.id,r.orderId,db.products.find(p => p.id === r.product)?.name,r.quantity,r.reason,r.status].map(v => `<td>${esc(v)}</td>`).join('')}
        <td>${r.status === 'Requested' ? `<button class="btn btn-soft" data-receive="${esc(r.id)}">Inspect & receive</button>` : `<button class="btn btn-soft" data-partial-refund="${esc(r.id)}">Partial refund</button>`}</td></tr>`));
  }

  function bindReturns() {
    document.querySelectorAll('[data-partial-refund]').forEach(button => {
      button.onclick = () => openPartialRefund(db.returns.find(r => r.id === button.dataset.partialRefund));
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
    if (!captured.length || limit <= 0) return toast('No captured funds available for refund');
    openDrawer(`<div class="drawer-head"><h2>Record partial refund</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
      <form class="drawer-body" id="refund-form"><p>${esc(request.id)} · Refunded: ${previous} VND</p>
        <label class="field">Refund amount (VND)<input name="amount" type="number" min="1" max="${limit}" required></label>
        <label class="field">Reason<textarea name="reason" required></textarea></label>
        <button class="btn btn-primary">Record demo refund</button></form>`);
    document.querySelector('#refund-form').onsubmit = event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget), amount = Number(data.get('amount'));
      const reason = data.get('reason').trim();
      if (!Number.isSafeInteger(amount) || amount < 1 || amount > limit || !reason) return toast('Check amount and reason');
      const gift = order.giftCardPayment;
      const refundedToCard = refunds.filter(t => t.method === 'Gift card').reduce((sum,t) => sum+t.amount,0);
      const giftRefund = Math.min(amount, Math.max(0,(gift?.amount || 0)-refundedToCard));
      const card = giftRefund ? db.catalogAdmin['gift-cards'].find(item => item.id === gift.id) : null;
      if (giftRefund && !card) return toast('Original gift card is unavailable');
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
    if (!request && !eligible.length) return toast('No delivered items are eligible for return');
    openDrawer(`<div class="drawer-head"><h2>${request ? 'Inspect return' : 'Request a return'}</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
      <form class="drawer-body" id="return-form">${request ? `
      <p>${esc(request.orderId)} · ${request.quantity} units received</p>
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
        if (!line || !Number.isInteger(quantity) || quantity < 1 || quantity > line.limit) return toast('Check the return quantity');
        db.returns.unshift({id:uid('RET'),orderId:line.orderId,product:line.product,quantity,reason:data.get('reason').trim(),status:'Requested'});
      }
      saveData();closeDrawer();renderCurrent();toast('Return saved');
    };
  }
  return {movements,dispatch,returns,bindMovements,bindDispatch,bindReturns,adjustStock,reserveOrder,cancelOrder};
}
