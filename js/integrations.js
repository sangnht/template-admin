import {db, saveData, today, uid} from './mockData.js';

export function integrationPage({heading, esc, toast, renderCurrent}) {
  const config = db.integrations ??= {gateway:'Manual',provider:'Local demo',model:''};
  const gateways = ['Manual','Stripe','VNPay','MoMo'];
  const accounts = config.paymentAccounts ??= [{id:'default-payment',gateway:config.gateway,label:'Default account',reference:'demo-default',environment:'Sandbox',enabled:true}];
  const providers = ['Local demo','OpenAI','Anthropic','Gemini','Custom'];
  const select = (items,value) => items.map(item =>
    `<option ${item === value ? 'selected' : ''}>${esc(item)}</option>`).join('');
  function integrations() {
    const accountOptions = selected => '<option value="">None</option>'+accounts.filter(a=>a.enabled)
      .map(a=>`<option value="${esc(a.id)}" ${a.id===selected?'selected':''}>${esc(a.gateway)} · ${esc(a.label)}</option>`).join('');

    return heading('WORKSPACE','Integrations','Configure provider preferences and preview payment events.') + `
      <div class="grid split-grid">
        <form id="integration-config" class="card panel">
          <p class="panel-title">Provider settings</p>
          
          <label class="field">LLM provider<select name="provider">${select(providers,config.provider)}</select></label>
          <label class="field">Model identifier<input name="model" maxlength="100" value="${esc(config.model)}"></label>
          <p class="panel-subtitle">Local configuration preview. Live connections and secrets belong in a backend.</p>
          <button class="btn btn-primary">Save preferences</button>
        </form>
        <form id="payment-simulation" class="card panel">
          <p class="panel-title">Simulate a payment</p>
          <label class="field">Order<select name="order" required>${db.orders.filter(o => o.status !== 'Cancelled' && (o.amountDue ?? o.total) > 0).map(o =>
            `<option value="${esc(o.id)}">${esc(o.id)}</option>`).join('')}</select></label>
          <label class="field">Account for orders without a campaign<select name="account">${accountOptions('default-payment')}</select></label>
          <label class="field">Result<select name="status">${select(['Pending','Failed','Captured'],'Pending')}</select></label>
          <p class="panel-subtitle">Creates a demo transaction for the selected order using the campaign account when the order has a campaign.</p>
          <button class="btn btn-primary">Record demo event</button>
        </form>
      </div>
      <section class="card panel"><h2 class="panel-title">Payment accounts</h2>
        <form id="payment-account" class="form-row">
          <label class="field">Gateway<select name="gateway">${select(gateways,'Manual')}</select></label>
          <label class="field">Account name<input name="label" required maxlength="80"></label>
          <label class="field">Merchant reference<input name="reference" required maxlength="100"></label>
          <label class="field">Environment<select name="environment"><option>Sandbox</option><option>Live configuration preview</option></select></label>
          <button class="btn btn-primary">Add account</button>
        </form>
        <div class="table-scroll"><table><thead><tr><th>Gateway</th><th>Account</th><th>Merchant</th><th>Environment</th><th>Enabled</th></tr></thead>
        <tbody>${accounts.map(a=>`<tr><td>${esc(a.gateway)}</td><td>${esc(a.label)}</td><td>${esc(a.reference)}</td><td>${esc(a.environment)}</td>
        <td><input type="checkbox" aria-label="Enable ${esc(a.label)}" data-payment-enabled="${esc(a.id)}" ${a.enabled?'checked':''}></td></tr>`).join('')}</tbody></table></div>
      </section>
      <section class="card panel"><h2 class="panel-title">Campaign payment routing</h2>
        <div class="table-scroll"><table><thead><tr><th>Campaign</th><th>Active payment account</th></tr></thead><tbody>
        ${db.campaigns.map(c=>`<tr><td>${esc(c.name)}</td><td><select class="filter-select" aria-label="Payment account for ${esc(c.name)}" data-campaign-payment="${esc(c.id)}">${accountOptions(c.paymentAccountId)}</select></td></tr>`).join('')}</tbody></table></div>
      </section>`;
  }
  function bindIntegrations() {
    document.querySelector('#payment-account').onsubmit = event => {
      event.preventDefault();
      const data=new FormData(event.currentTarget), label=data.get('label').trim(), reference=data.get('reference').trim();
      const gateway=data.get('gateway');
      if(!label||!reference||accounts.some(a=>a.gateway===gateway&&a.reference.toLowerCase()===reference.toLowerCase())) return toast('Enter a unique merchant reference for this gateway','triangle-alert');
      accounts.push({id:uid('PAY'),gateway,label,reference,environment:data.get('environment'),enabled:true});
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

    document.querySelector('#integration-config').onsubmit = event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      Object.assign(config,{provider:data.get('provider'),model:data.get('model').trim()});
      saveData();renderCurrent();toast('Provider preferences saved');
    };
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
      db.transactions.unshift({id:uid('TXN'),orderId:order.id,contactId:order.contactId,amount:order.amountDue ?? order.total,
        method:account.gateway,paymentAccountId:account.id,merchantReference:account.reference,status,date:today(),reference:uid('DEMO')});
      if (status === 'Captured' && order.status === 'Pending') { order.status = 'Paid'; delete order.awaitingPayment; }
      saveData();toast('Demo transaction recorded');
    };
  }
  return {integrations,bindIntegrations};
}
