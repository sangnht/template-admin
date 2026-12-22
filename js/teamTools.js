import {deleteButton,editButton} from './records.js';
import {db, saveData, uid, today} from './mockData.js';
import {can, canOpenRoute} from './access.js';

export function teamTools({heading, esc, toast, openDrawer,closeDrawer,renderCurrent}) {
  db.reconciliation ??= {};
  db.media ??= [];
  const money = value => new Intl.NumberFormat('vi-VN',{style:'currency',currency:'VND'}).format(value);
  const amount = transaction => transaction.status === 'Refunded' ? -transaction.amount : transaction.amount;
  let provider = '', accountId = '';
  const scopedPayments = () => db.transactions.filter(t=>t.method===provider &&
    (!accountId || (accountId==='legacy'?!t.paymentAccountId:t.paymentAccountId===accountId)) &&
    ['Captured','Refunded'].includes(t.status));
  function reconciliation() {
    const requested=new URLSearchParams(location.hash.split('?')[1]).get('provider');
    if(requested&&provider!==requested){provider=requested;accountId='';}
    const providers = [...new Set(db.transactions.map(t=>t.method))].sort();
    if (!providers.includes(provider)) provider = providers[0] || '';
    const accounts = (db.integrations?.paymentAccounts||[]).filter(account=>account.gateway===provider);
    if(accountId && accountId!=='legacy' && !accounts.some(account=>account.id===accountId)) accountId='';
    const entries = scopedPayments();
    const matched = entries.filter(t=>db.reconciliation[t.id]?.amount===amount(t));
    return heading('FINANCE','Payment reconciliation','Compare provider settlements with recorded payments and refunds.')+
      `<div class="card panel">
        <label class="field">Payment provider<select id="recon-provider">${providers.map(p=>`<option ${p===provider?'selected':''}>${esc(p)}</option>`).join('')}</select></label>
        <label class="field">Merchant account<select id="recon-account">
        <option value="">All accounts</option><option value="legacy" ${accountId==='legacy'?'selected':''}>Legacy transactions</option>
        ${accounts.map(account=>`<option value="${esc(account.id)}" ${accountId===account.id?'selected':''}>${esc(account.label)} · ${esc(account.reference)}</option>`).join('')}
        </select></label>
        <p>Expected net: <b>${money(entries.reduce((sum,t)=>sum+amount(t),0))}</b> · Matched: <b>${matched.length}/${entries.length}</b></p>
        <form id="recon-import"><label class="field">Provider statement<textarea name="statement" required placeholder="reference,amount&#10;MOMO-8B43D2,1548000"></textarea></label>
          <p>Paste one reference and signed amount in VND per line. Use negative amounts for refunds.</p>
          <button class="btn btn-primary">Compare statement</button>
          <output id="recon-feedback" aria-live="polite"></output>
        </form>
      </div><div class="card table-card"><div class="table-scroll"><table>
      <thead><tr><th>Reference</th><th>Order</th><th>Expected</th><th>Settlement</th><th>Variance</th><th>Status</th></tr></thead>
      <tbody>${entries.map(t=>{
        const row=db.reconciliation[t.id], variance=row ? row.amount-amount(t) : null;
        return `<tr><td>${esc(t.reference)}</td><td>${esc(t.orderId)}</td><td>${money(amount(t))}</td><td>${row?money(row.amount):'—'}</td><td>${variance===null?'—':money(variance)}</td><td>${!row?'Unmatched':variance?'Variance':'Matched'}</td></tr>`;
      }).join('')||'<tr><td colspan="6">No captured payments or refunds for this provider.</td></tr>'}</tbody></table></div></div>`;
  }
  function bindReconciliation() {
    document.querySelector('#recon-provider').onchange = event => {provider=event.target.value;accountId='';history.replaceState(null,'','#/reconciliation');renderCurrent();};
    document.querySelector('#recon-account').onchange=event=>{accountId=event.target.value;renderCurrent();};
    document.querySelector('#recon-import').onsubmit = event => {
      event.preventDefault();
      const lines = new FormData(event.currentTarget).get('statement').trim().split(/\r?\n/);
      const candidates = scopedPayments();
      const seen = new Set(), updates = [], exceptions = [];
      for(const line of lines){
        if(/^reference\s*,\s*amount$/i.test(line.trim())||!line.trim()) continue;
        const match=line.trim().match(/^([^,]+),\s*(-?\d+)$/);
        if(!match)return toast('Use reference,integer amount for each row','triangle-alert');
        const reference=match[1].trim(), value=Number(match[2]);
        if(!Number.isSafeInteger(value)||seen.has(reference))return toast('Check amounts and duplicate references','triangle-alert');
        seen.add(reference);
        const entries=candidates.filter(t=>t.id===reference||t.reference===reference);
        if(entries.length!==1){exceptions.push(reference);continue;}
        if(updates.some(([id])=>id===entries[0].id))return toast('The same transaction appears more than once','triangle-alert');
        updates.push([entries[0].id,{amount:value,date:today(),reference}]);
      }
      Object.assign(db.reconciliation,Object.fromEntries(updates));
      saveData();renderCurrent();
      document.querySelector('#recon-feedback').textContent=`${updates.length} recorded. ${exceptions.length? 'Unmatched or ambiguous: '+exceptions.join(', '):'No unmatched statement references.'}`;
    };
  }

  function media() {
    return heading('CATALOG','Media library','Upload product and article images for the current workspace.')+
      `<form id="media-upload" class="card panel"><label class="field">Image (JPEG, PNG, WebP · up to 350 KB)<input name="file" type="file" accept="image/jpeg,image/png,image/webp" required></label>
      <label class="field">Alternative text<input name="alt" required maxlength="160"></label><button class="btn btn-primary">Upload image</button></form>
      <div data-page-grid class="grid company-grid">${db.media.map(item=>`<article class="card panel media-card"><img src="${esc(item.src)}" alt="${esc(item.alt)}" loading="lazy"><b>${esc(item.name)}</b><p>${esc(item.alt)}</p>${editButton('media',item)}
      <form data-media-link="${esc(item.id)}"><label class="field">Use image for<select name="record" required>
      <option value="">Choose a product or article</option>${db.products.map(p=>`<option value="product:${esc(p.id)}">Product · ${esc(p.name)}</option>`).join('')}
      ${db.articles.map(a=>`<option value="article:${esc(a.id)}">Article · ${esc(a.title)}</option>`).join('')}</select></label><button class="btn btn-soft">Assign image</button></form>
      </article>`).join('')}</div>`;
  }
  function editMedia(item){
    openDrawer(`<div class="drawer-head"><h2>Edit image</h2><button class="btn btn-soft" id="drawer-close">Close</button></div>
      <form class="drawer-body" id="edit-media"><label class="field">Name<input name="name" required value="${esc(item.name)}"></label>
      <label class="field">Alternative text<input name="alt" required maxlength="160" value="${esc(item.alt)}"></label>
      <button class="btn btn-primary">Save</button> ${deleteButton('media',item)}</form>`);
    document.querySelector('#edit-media').onsubmit=e=>{
      e.preventDefault();Object.assign(item,Object.fromEntries(new FormData(e.target)));
      saveData();closeDrawer();renderCurrent();toast('Image saved');
    };
  }
  function bindMedia() {
    document.querySelector('#media-upload').onsubmit = async event=>{
      event.preventDefault();
      const form=event.currentTarget,data=new FormData(form),file=data.get('file'),alt=data.get('alt').trim();
      if (!alt||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>350000||!file.size||db.media.filter(item=>!item.sample).length>=6) return toast('Use a supported image under 350 KB with alt text. Limit: six uploads per workspace.','triangle-alert');
      const reader=new FileReader();
      reader.onerror=()=>toast('Image could not be read','triangle-alert');
      reader.onload=()=>{
        if (!form.isConnected || db.media.filter(item=>!item.sample).length>=6) return;
        db.media.push({id:uid('IMG'),name:file.name,alt,src:reader.result});
        saveData();renderCurrent();toast('Image uploaded');
      };
      reader.readAsDataURL(file);
    };
    document.querySelectorAll('[data-media-link]').forEach(form=>form.onsubmit=event=>{
      event.preventDefault();
      const [kind,id]=new FormData(form).get('record').split(':');
      if (!can(kind==='product'?'catalog.write':'marketing.write')) return toast('Your role cannot open that page','triangle-alert');
      const record=(kind==='product'?db.products:db.articles).find(item=>item.id===id);
      if (!record) return;
      record.imageId=form.dataset.mediaLink;saveData();toast('Image assigned');
    });
  }

  function replenishment() {
    const rows=db.inventory.filter(row=>row.onHand-row.reserved<=row.reorder)
      .sort((a,b)=>(a.onHand-a.reserved-a.reorder)-(b.onHand-b.reserved-b.reorder));
    return heading('INVENTORY','Replenishment','Review product locations at or below the reorder point and record incoming stock in Warehouse import.',
      '<a class="btn btn-primary" href="#/warehouse-import">Warehouse import</a>')+
      `<div class="card table-card"><div class="table-scroll"><table>
        <thead><tr><th>SKU</th><th>Product</th><th>Warehouse</th><th>Supplier</th><th>Available</th><th>Reorder point</th><th>Suggested units</th></tr></thead>
        <tbody>${rows.map(row=>{
          const product=db.products.find(p=>p.id===row.productId), warehouse=db.warehouses.find(w=>w.id===row.warehouseId);
          const available=row.onHand-row.reserved;
          return `<tr>${[product?.sku,product?.name,warehouse?.name,product?.supplier||'Unassigned',available,row.reorder,Math.max(0,row.reorder*2-available)].map(value=>`<td>${esc(value??'—')}</td>`).join('')}</tr>`;
        }).join('')||'<tr><td colspan="7">No replenishment alerts.</td></tr>'}</tbody>
      </table></div></div>`;
  }
  const teams={
    sales:['Sales','pipeline','contacts','customers','tasks'],
    support:['Support','tickets','customers','orders','returns'],
    analytics:['Analytics','reports','reconciliation','campaigns'],
    management:['Management','reports','dispatch','inventory','users'],
    operations:['Operations','orders','fulfillment','inventory','returns'],
    marketing:['Marketing','campaigns','segments','email','articles']
  };
  const titles={fulfillment:'Fulfillment',pipeline:'Sales pipeline',contacts:'Contact list',customers:'Customer profiles',tasks:'Follow-up tasks',tickets:'Ticket queue',orders:'Orders',returns:'Returns',reports:'Performance reports',reconciliation:'Payment reconciliation',campaigns:'Campaign performance',dispatch:'Dispatch queue',inventory:'Stock by warehouse',users:'Team access',segments:'Audience segments',email:'Email templates',articles:'Articles'};
  const prompts={
    sales:'Prioritize open deals and suggest a follow-up for each priority.',
    support:'Summarize open ticket workload and draft a response for the oldest urgent case.',
    analytics:'Summarize paid order value and call out settlement variances.',
    management:'Summarize operational exceptions across orders, stock and tickets.',
    operations:'Flag low stock and orders awaiting shipment.',
    marketing:'Summarize recent campaign performance and suggest a follow-up campaign.'
  };
  function teamQueue(key) {
    const queues = {
      sales:()=>db.deals.filter(d=>d.stage!=='Closed Won').sort((a,b)=>a.closeDate.localeCompare(b.closeDate))
        .map(d=>[d.name,d.stage,d.owner,d.closeDate,'pipeline',d.id]),
      support:()=>db.tickets.filter(t=>t.status!=='Resolved')
        .sort((a,b)=>['Urgent','High','Medium','Low'].indexOf(a.priority)-['Urgent','High','Medium','Low'].indexOf(b.priority))
        .map(t=>[t.subject,t.priority,t.assignee,t.status,'tickets',t.id]),
      analytics:()=>db.transactions.filter(t=>['Captured','Refunded'].includes(t.status)&&db.reconciliation[t.id]?.amount!==amount(t))
        .map(t=>[t.reference,db.reconciliation[t.id]?'Variance':'Unmatched',t.method,money(amount(t)),'reconciliation']),
      management:()=>[...queues.support().filter(row=>row[1]==='Urgent'),...queues.operations(),...queues.analytics()],
      operations:()=>db.orders.filter(o=>['Paid','Processing'].includes(o.status)).sort((a,b)=>a.date.localeCompare(b.date))
        .map(o=>[o.id,o.status,o.channel,o.date,'dispatch']),
      marketing:()=>db.campaigns.filter(c=>['Draft','Scheduled'].includes(c.status)).sort((a,b)=>a.date.localeCompare(b.date)).map(c=>[c.name,c.status,c.channel,c.date,'campaigns'])
    };
    const rows=queues[key]().filter(row=>canOpenRoute(row[4]));
    const columns={
      sales:['Deals closing next','Opportunity','Stage','Owner','Close date'],
      support:['Cases by priority','Subject','Priority','Assignee','Status'],
      analytics:['Settlement exceptions','Reference','Match status','Provider','Net value'],
      operations:['Orders to dispatch','Order','Status','Channel','Placed on'],
      management:['Items needing review','Item','Status','Team / provider','Details'],
      marketing:['Campaign calendar','Campaign','Status','Channel','Scheduled for']
    }[key];
    const action=([name,status,owner,value,route,id])=>{
      if(route==='pipeline' && can('customers.write'))return `<button data-edit-deal="${esc(id)}" class="btn btn-soft">Review deal</button>`;
      if(route==='tickets')return `<button class="btn btn-soft" data-ticket-view="${esc(id)}">View case</button>`;
      const query=route==='reconciliation'?'provider='+encodeURIComponent(owner)+'&':'';
      return `<a class="small-link" href="#/${route}?${query}q=${encodeURIComponent(name)}">${{pipeline:'Pipeline',dispatch:'Dispatch',campaigns:'Campaign',reconciliation:'Compare'}[route]} →</a>`;
    };
    return `<section class="card table-card team-queue"><div class="table-toolbar"><h2 class="panel-title">${columns[0]} · ${rows.length}</h2></div>
      <div class="table-scroll"><table><thead><tr>${columns.slice(1).map(h=>`<th>${h}</th>`).join('')}<th>Action</th></tr></thead>
      <tbody>${rows.map(row=>`<tr>${row.slice(0,4).map(v=>`<td>${esc(v)}</td>`).join('')}<td>${action(row)}</td></tr>`).join('')||'<tr><td colspan="5">No work items for this workspace.</td></tr>'}</tbody></table></div></section>`;
  }
  function teamView(key) {
    const [title,...links]=teams[key];
    const visible=links.filter(canOpenRoute);
    const descriptions={
      sales:'Follow up on opportunities and keep upcoming close dates in sight.',
      support:'Triage urgent cases and review orders and returns.',
      analytics:'Compare provider statements and investigate missing payments.',
      management:'Review escalations, shipping delays and payment exceptions.',
      operations:'Allocate orders, track packages and replenish inventory.',
      marketing:'Plan your next campaign and manage customer audiences.'
    };
    const metrics={
      pipeline:['target',()=>db.deals.filter(d=>d.stage!=='Closed Won').length,'Open deals'],
      contacts:['contact',()=>db.contacts.length,'Contacts'],
      customers:['users',()=>db.contacts.filter(c=>db.orders.some(o=>o.contactId===c.id)).length,'Buyers'],
      tasks:['calendar',()=>db.tasks.filter(t=>!t.done).length,'Open tasks'],
      tickets:['headset',()=>db.tickets.filter(t=>t.status!=='Resolved').length,'Unresolved'],
      orders:['package',()=>db.orders.filter(o=>['Paid','Processing'].includes(o.status)).length,'Awaiting dispatch'],
      fulfillment:['truck',()=>db.orders.flatMap(o=>o.shipments||[]).filter(s=>s.state==='shipped').length,'In transit'],
      dispatch:['truck',()=>db.orders.flatMap(o=>o.shipments||[]).filter(s=>s.state==='allocated').length,'Reserved shipments'],
      inventory:['boxes',()=>db.inventory.filter(i=>i.onHand-i.reserved<=i.reorder).length,'Low stock'],
      returns:['undo-2',()=>db.returns.length,'Returns'],
      reconciliation:['landmark',()=>db.transactions.filter(t=>['Captured','Refunded'].includes(t.status)&&db.reconciliation[t.id]?.amount!==amount(t)).length,'To reconcile'],
      reports:['chart-column',()=>db.orders.filter(o=>o.status==='Delivered').length,'Delivered orders'],
      campaigns:['megaphone',()=>db.campaigns.filter(c=>c.status==='Scheduled').length,'Scheduled'],
      segments:['list-filter',()=>6+(db.savedSegments?.length||0),'Audience groups'],
      email:['mail',()=>db.emailTemplates.length,'Email templates'],
      articles:['book-open',()=>db.articles.filter(a=>a.status==='Draft').length,'Draft articles'],
      users:['user-check',()=>db.userRoles.filter(u=>u.status==='Active').length,'Active members']
    };
    let balances='';
    if(key==='analytics'&&can('billing.read')){
      const sum=status=>db.transactions.filter(t=>t.status===status).reduce((total,t)=>total+t.amount,0);
      const captured=sum('Captured'),refunded=sum('Refunded');
      balances=`<div class="card table-toolbar finance-summary">
        <span>Captured <b>${money(captured)}</b></span><span>Refunded <b>${money(refunded)}</b></span>
        <span>Net payments <b>${money(captured-refunded)}</b></span><a class="small-link" href="#/transactions">Transactions →</a></div>`;
    }
    return heading('TEAMS',title,descriptions[key],canOpenRoute('ai')?`<a class="btn btn-soft" href="#/ai?team=${key}"><i data-lucide="sparkles"></i>Ask AI</a>`:'')+
      `<div class="ops-metrics">${visible.map(route=>{
        const [icon,get,label]=metrics[route];
        return `<a class="card ops-metric" href="#/${route}" title="${titles[route]}"><i data-lucide="${icon}"></i><span>${label}</span><strong>${get()}</strong><small>${titles[route]} →</small></a>`;
      }).join('')}</div>${balances}${teamQueue(key)}`;
  }
  return {editMedia,reconciliation,bindReconciliation,media,bindMedia,teamView,prompts,replenishment};
}
