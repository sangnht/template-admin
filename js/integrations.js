import {confirmDelete} from './confirmDelete.js';
import {can} from "./access.js";
import {contactFor,formatMoney,money,db, saveData, today, uid} from './mockData.js';

export function integrationPage({heading, esc, toast, openDrawer, closeDrawer, renderCurrent}) {
  const config = db.integrations ??= {gateway:'Manual',provider:'Local demo',model:''};
  const gateways = ['Manual','Stripe','VNPay','MoMo','ZaloPay','PayPal','Cash on delivery','Bank transfer'];
  const accounts = config.paymentAccounts ??= [{id:'default-payment',gateway:config.gateway,label:'Default account',reference:'demo-default',environment:'Sandbox',enabled:true}];

  const select = (items,value) => items.map(item =>
    `<option ${item === value ? 'selected' : ''}>${esc(item)}</option>`).join('');
  const accountOptions = selected => '<option value="">None</option>'+accounts.filter(a=>a.enabled)
      .map(a=>`<option value="${esc(a.id)}" ${a.id===selected?'selected':''}>${esc(a.gateway)} · ${esc(a.label)}</option>`).join('');


  const accountLink='<a class="btn btn-soft" href="#/payment-providers">Payment providers</a>';
  function paymentProviders(){
    return heading('FINANCE','Payment providers','Manage merchant accounts and select one account per campaign.','<a class="btn btn-soft" href="#/payments">Payments</a>')+`
      <section class="card panel"><h2 class="panel-title">Payment accounts</h2>
        <form id="payment-account" class="ops-form">
          <label class="field">Gateway<select name="gateway">${select(gateways,'Manual')}</select></label>
          <label class="field">Account name<input name="label" required maxlength="80"></label>
          <label class="field">Merchant reference<input name="reference" required maxlength="100"></label>
          <label class="field">Environment<select name="environment"><option>Sandbox</option><option>Live configuration preview</option></select></label>
          <button class="btn btn-primary">Add account</button><button type="button" class="btn btn-soft" id="provider-reset" hidden>Cancel</button><button type="button" class="btn btn-soft danger-action" id="provider-delete" hidden>Delete</button>
        </form>
        <div class="table-scroll"><table><thead><tr><th>Gateway</th><th>Account</th><th>Merchant</th><th>Environment</th><th>Enabled</th><th>Actions</th></tr></thead>
        <tbody>${accounts.map(a=>`<tr><td>${esc(a.gateway)}</td><td>${esc(a.label)}</td><td>${esc(a.reference)}</td><td>${esc(a.environment)}</td>
        <td><input type="checkbox" aria-label="Enable ${esc(a.label)}" data-payment-enabled="${esc(a.id)}" ${a.enabled?'checked':''}></td><td><button class="btn btn-soft" data-provider="${esc(a.id)}">Edit</button></td></tr>`).join('')}</tbody></table></div>
      </section>
      <section class="card panel"><h2 class="panel-title">Campaign payment routing</h2>
        <div class="table-scroll"><table><thead><tr><th>Campaign</th><th>Active payment account</th></tr></thead><tbody>
        ${db.campaigns.map(c=>`<tr><td>${esc(c.name)}</td><td><select class="filter-select" aria-label="Payment account for ${esc(c.name)}" data-campaign-payment="${esc(c.id)}">${accountOptions(c.paymentAccountId)}</select></td></tr>`).join('')}</tbody></table></div>
      </section>`;
  }

  function bindProviders(){
    const form=document.querySelector('#payment-account');
    let editing;
    const locked=a=>db.transactions.some(t=>t.paymentAccountId===a.id);
    document.querySelectorAll('[data-provider]').forEach(button=>button.onclick=()=>{
      editing=accounts.find(a=>a.id===button.dataset.provider);
      for(const key of ['label','reference','gateway','environment'])form.elements[key].value=editing[key];
      for(const key of ['reference','gateway'])form.elements[key].disabled=locked(editing);
      form.querySelector('.btn-primary').textContent='Save account';
      form.querySelectorAll('[type=button]').forEach(b=>b.hidden=false);
      form.elements.label.focus();
    });
    form.querySelector('#provider-reset').onclick=renderCurrent;
    form.querySelector('#provider-delete').onclick=async ()=>{
      if(!editing)return;
      if(locked(editing)||db.campaigns.some(c=>c.paymentAccountId===editing.id))return toast('This account is in use. Reassign campaigns or disable it instead.','triangle-alert');
      if(!await confirmDelete('Delete '+editing.label+'?'))return;
      accounts.splice(accounts.indexOf(editing),1);saveData();renderCurrent();toast('Account removed');
    };
    document.querySelector('#payment-account').onsubmit = event => {
      event.preventDefault();
      const data=new FormData(event.currentTarget), label=data.get('label').trim(), reference=form.elements.reference.value.trim();
      const gateway=form.elements.gateway.value;
      if(!label||!reference||accounts.some(a=>a!==editing&&a.gateway===gateway&&a.reference.toLowerCase()===reference.toLowerCase())) return toast('Enter a unique merchant reference for this gateway','triangle-alert');
      if(editing)Object.assign(editing,{gateway,label,reference,environment:data.get('environment')});
      else accounts.push({id:uid('PAY'),gateway,label,reference,environment:data.get('environment'),enabled:true});
      saveData();renderCurrent();toast('Payment account saved');
    };
    document.querySelectorAll('[data-payment-enabled]').forEach(input=>input.onchange=()=>{
      const account=accounts.find(a=>a.id===input.dataset.paymentEnabled);
      if(!input.checked&&db.campaigns.some(c=>c.paymentAccountId===account.id)){
        input.checked=true;
        return toast('Reassign campaigns before disabling this account','triangle-alert');
      }
      account.enabled=input.checked;saveData();renderCurrent();
    });
    document.querySelectorAll('[data-campaign-payment]').forEach(input=>input.onchange=()=>{
      const campaign=db.campaigns.find(c=>c.id===input.dataset.campaignPayment);
      campaign.paymentAccountId=input.value||null;
      saveData();toast('Campaign payment routing saved');
    });

  }
  function outstanding(){
    return db.orders.filter(o=>o.status!=='Cancelled'&&(o.amountDue??o.total)>0&&
      !db.transactions.some(t=>t.orderId===o.id&&t.kind!=='gift-redemption'&&['Captured','Refunded'].includes(t.status))&&
      (o.status==='Pending'||db.transactions.some(t=>t.orderId===o.id&&['Pending','Failed','Authorized'].includes(t.status))));
  }
  const pending=id=>db.transactions.find(t=>t.orderId===id&&t.status==='Pending');
  const attemptButton=(label,id='')=>can('billing.payment')?`<button class="btn ${id?'btn-soft':'btn-primary'}" data-attempt="${esc(id)}">${label}</button>`:'';
  function bindAttempts(){
    document.querySelectorAll('[data-attempt]').forEach(b=>b.onclick=()=>{
      const id=b.dataset.attempt;
      const orders=outstanding().filter(o=>!id||o.id===id);
      if(!orders.length)return toast('Create an unpaid order first.','info');
      openDrawer(`<div class="drawer-head"><h2>Payment request</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
        <form id="payment-attempt" class="drawer-body">
        <label class="field">Order<select name="order" required>${orders.map(o=>`<option value="${esc(o.id)}">${esc(o.id)} · ${esc(contactFor(o.contactId)?.name)} · ${money(o.amountDue??o.total)}</option>`).join('')}</select></label>
        <label class="field">Payment method<select name="method" required></select></label>
        <label class="field">Reference<input name="reference" maxlength="100" required></label>
        <p>Each order has one pending request. Collect payment to record the result.</p>
        <div class="heading-actions"><button class="btn btn-primary" id="save-request"></button><button type="button" class="btn btn-soft danger-action" id="delete-request">Delete request</button></div></form>`);
      const form=document.querySelector('#payment-attempt'),fields=form.elements,remove=form.querySelector('#delete-request');
      const current=()=>orders.find(o=>o.id===fields.order.value);
      function sync(){
        const order=current(),row=pending(order.id),method=row?.method||order.payment;
        fields.method.innerHTML=select([...new Set([method,...gateways])],method);
        fields.reference.value=row?.reference||uid('DEMO');
        remove.hidden=!row;
        form.querySelector('#save-request').textContent=row?'Update request':'Create request';
      }
      fields.order.onchange=sync;sync();
      function finish(message){saveData();closeDrawer();renderCurrent();toast(message)}
      remove.onclick=async ()=>{
        const row=pending(current().id);
        if(!row||!await confirmDelete('Delete this pending transaction? The balance will remain due.'))return;
        db.transactions.splice(db.transactions.indexOf(row),1);finish('Pending request deleted');
      };
      form.onsubmit=e=>{
        e.preventDefault();
        const order=current(),row=pending(order.id),reference=fields.reference.value.trim(),method=fields.method.value;
        if(!reference||db.transactions.some(t=>t!==row&&t.reference===reference))return toast('Enter a unique reference.','triangle-alert');
        if(db.transactions.some(t=>t.orderId===order.id&&t.status==='Authorized'))return toast('This order already has an authorization.','triangle-alert');
        order.payment=method;
        if(row)Object.assign(row,{reference,method});
        else db.transactions.unshift({id:uid('TXN'),orderId:order.id,contactId:order.contactId,amount:order.amountDue??order.total,method,status:'Pending',date:today(),reference});
        finish('Payment request saved');
      };
    });
  }
  function payments(){
    const orders=outstanding();
    const due=orders.reduce((n,o)=>n+(o.amountDue??o.total),0);
    return heading('FINANCE','Payments','Collect outstanding balances and review payment attempts.',accountLink+attemptButton('Add payment'))+`
      <section class="card table-card"><div class="table-toolbar"><h2 class="panel-title">Awaiting payment · ${orders.length}</h2>
      <strong>${formatMoney(due)}</strong><a class="small-link" href="#/transactions">Transaction history →</a></div>
      <div class="table-scroll"><table><thead><tr><th>Order</th><th>Customer</th><th>Balance</th><th>Method</th><th>Last attempt</th><th></th></tr></thead><tbody>
      ${orders.map(o=>`<tr><td>${esc(o.id)}</td><td>${esc(contactFor(o.contactId)?.name||'Guest')}</td><td>${money(o.amountDue??o.total)}</td>
      <td>${esc(o.payment)}</td><td>${esc(db.transactions.find(t=>t.orderId===o.id&&t.kind!=='gift-redemption')?.status||'Not started')}</td>
      <td>${can('billing.payment')?`${attemptButton(pending(o.id)?'Edit':'Request',o.id)} <button class="btn btn-primary" data-collect="${esc(o.id)}">Collect</button>`:'Read only'}</td></tr>`).join('')||'<tr><td colspan="6">All balances settled.</td></tr>'}
      </tbody></table></div></section>`;
  }
  function bindPayments(){
    bindAttempts();
    document.querySelectorAll('[data-collect]').forEach(b=>b.onclick=()=>collectPayment(b.dataset.collect));
  }
  function collectPayment(id,done){
      const order=outstanding().find(o=>o.id===id);
      if(!order)return;
      const campaign=db.campaigns.find(c=>c.id===order.campaignId);
      const account=accounts.find(a=>a.enabled&&a.id===campaign?.paymentAccountId);
      openDrawer(`<div class="drawer-head"><h2>Collect payment</h2><button class="btn btn-soft" id="drawer-close">Close</button></div>
      <form id="payment-simulation" class="drawer-body"><div class="record-context">
        <strong>${esc(order.id)} · ${esc(contactFor(order.contactId)?.name||'Guest')}</strong>
        <p>${esc(order.payment)} · Amount due <b>${money(order.amountDue??order.total)}</b></p>
      </div>
      <input type="hidden" name="order" value="${esc(order.id)}">
      ${campaign?`<p>${esc(campaign.name)} · ${esc(account?.label||'Assign a provider to this campaign first.')}</p>`:`<label class="field">Payment account<select required name="account">${accountOptions((accounts.find(a=>a.enabled&&a.gateway===order.payment)||accounts.find(a=>a.enabled))?.id)}</select></label>`}
      <label class="field">Payment result<select name="status">${select(['Captured','Failed'],'Captured')}</select></label>
      <p class="panel-subtitle">Simulation only. No money will be transferred.</p>
      <button class="btn btn-primary" ${campaign&&!account?'disabled':''}>Record payment</button></form>`);
    document.querySelector('#payment-simulation').onsubmit = event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const order = db.orders.find(o => o.id === data.get('order'));
      const status = data.get('status');
      if (!order || order.status === 'Cancelled') return;
      if (db.transactions.some(t => t.orderId === order.id && t.status === 'Captured' && t.kind !== 'gift-redemption')) return toast('This order already has a captured payment','triangle-alert');
      const campaign=db.campaigns.find(c=>c.id===order.campaignId);
      const account=accounts.find(a=>a.enabled&&a.id===(campaign?campaign.paymentAccountId:data.get('account')));
      if(!account)return toast('Choose an enabled account or configure the campaign first','triangle-alert');
      const attempt=db.transactions.find(t=>t.orderId===order.id&&['Pending','Authorized'].includes(t.status));
      const eventData={method:account.gateway,paymentAccountId:account.id,merchantReference:account.reference,status,date:today()};
      const original=attempt&&{...attempt};
      const priorStatus=order.status,awaiting=order.awaitingPayment;
      if(attempt)Object.assign(attempt,eventData);
      else db.transactions.unshift({id:uid('TXN'),orderId:order.id,contactId:order.contactId,amount:order.amountDue??order.total,reference:uid('DEMO'),...eventData});
      if(status==='Captured'&&order.status==='Pending'){order.status='Paid';delete order.awaitingPayment;}
      if(!saveData()){
        if(original)db.transactions[db.transactions.indexOf(attempt)]=original;
        else db.transactions.shift();
        order.status=priorStatus;order.awaitingPayment=awaiting;
        return toast('Payment was not saved. Check browser storage.','triangle-alert');
      }
      closeDrawer();renderCurrent();toast(status==='Captured'?'Demo payment recorded':'Payment failed',status==='Captured'?'check':'triangle-alert');
      done?.(order,priorStatus);
    };
  }
  return {collectPayment,canCollect:id=>outstanding().some(o=>o.id===id),attemptButton,bindAttempts,payments,bindPayments,paymentProviders,bindProviders};
}
