import {startTelemetry} from './telemetry.js';
import {featuresPage,syncMobileNav} from './mobileNav.js';
import {authStyles,authStyle,setAuthStyle} from './authScenes3d.js';
import {advanceDashboard,bindAdvance} from './dashboardV3.js';
import {orderDetails,orderHead,section,amountRow,stockFor} from './orderPanels.js';
import {portrait,imageFields} from './catalogVisuals.js';
import {createJourney} from './orderJourney.js';
import {redemptionFeedback} from './rewards.js';
import {confirmDelete} from './confirmDelete.js';
import {configureRows} from './rowTools.js';
import {prepareHeading} from './listUI.js';
import {auditPage,startAudit} from './audit.js';
import {workspacePages,availableOptions,saleProducts,orderLabel} from './workspace.js';
import {signedAccount,signAs} from './access.js';
import {setupRecords,editButton,deleteButton,segmentMembers} from './records.js';
import {appearance,initializeInterface,groupEditorFields} from './interface.js';
import {initializeThemes, initializeThemeScenes} from './themes.js';
import {publicPages} from './publicPages.js';
import {mediaTools} from './media.js';
import {accessPage,can,canOpenRoute,mutationPermission} from './access.js';
import {adminPages} from './admin.js';
import {integrationPage} from './integrations.js';
import {enhanceLists} from './lists.js';
import {logisticsPages} from './logistics.js';
import{workspaces,activeWorkspace,selectWorkspace,db,saveData,uid,companyFor,contactFor,dealCompany,formatMoney,formatUsd,money,toUsd,fromUsd,initials,today}from'./mockData.js';
import{countUp,enterCascade,fillBars,mascotMood,celebrate,transitionGrid}from'./animations.js';
const $=(s,root=document)=>root.querySelector(s),$$=(s,root=document)=>[...root.querySelectorAll(s)];
let contactQuery='',contactFilter='All',contactSort='new',chartRefs=[];
const pageNames=Object.fromEntries($$('.primary-nav a').map(a=>[a.dataset.route,a.querySelector('span').textContent]));
pageNames.menu='All features';
function esc(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const choiceHTML=(key,current)=>availableOptions(key).map(r=>`<option value="${esc(r.id)}" ${r.id===current?'selected':''}>${esc(r.name)}</option>`).join('');
function dateLabel(date){const d=new Date(`${date}T12:00:00`);return d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}
function toast(message,icon='check'){
  const region=$('#toast-region'),box=document.createElement('div');
  const warning=['triangle-alert','circle-alert','shield-alert'].includes(icon);
  const info=['bell','info','rotate-ccw'].includes(icon);
  box.className='toast';
  box.dataset.tone=warning?'warning':info?'info':'success';
  box.setAttribute('role',warning?'alert':'status');
  box.innerHTML=`<i data-lucide="${esc(icon)}"></i><span>${esc(message)}</span><button type="button" aria-label="Dismiss notification">×</button>`;
  box.querySelector('button').onclick=()=>box.remove();
  if(!info)region.querySelectorAll('[data-tone=warning]').forEach(item=>item.remove());
  if(region.lastElementChild?.querySelector('span')?.textContent===message)region.lastElementChild.remove();
  while(region.children.length>=3)region.firstElementChild.remove();
  region.append(box);
  lucide.createIcons({root:box});
  const depth=document.documentElement.dataset.template==='depth';
  const motion=depth&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lifetime=warning?6600:4200;
  const clock=document.createElement('div');
  clock.className='toast-clock';
  if(motion)box.append(clock);
  const timer=box.animate([{opacity:1},{opacity:1,offset:motion?1-200/lifetime:1},{opacity:motion?0:1}],lifetime);
  const rail=motion&&clock.animate([{scale:'1 1'},{scale:'0 1'}],lifetime);
  timer.onfinish=()=>box.remove();
  const pause=()=>{timer.pause();if(rail)rail.pause()};
  const resume=()=>{
    if(box.matches(':focus-within,:hover'))return;
    timer.play();if(rail)rail.play();
  };
  box.onpointerenter=event=>{if(event.pointerType!=='touch')pause()};
  box.onfocusin=pause;
  box.onpointerleave=box.onfocusout=()=>requestAnimationFrame(resume);
  if(!warning&&!info&&!matchMedia('(prefers-reduced-motion: reduce)').matches)mascotMood('saved');
}
function bindWorkspacePicker() {
  const picker = $('#workspace-picker');
  picker.replaceChildren(...workspaces.filter(item => item.active).map(item =>
    new Option(item.name,item.id,false,item.id === activeWorkspace.id)));
  $('#workspace-initial').textContent = activeWorkspace.name.trim().slice(0,1).toUpperCase();
  picker.onchange = () => {
    try {selectWorkspace(picker.value);}
    catch {picker.value = activeWorkspace.id;toast('Workspace selection could not be saved','triangle-alert');}
  };
}
function setRoute(){
  const next=location.hash.replace(/^#\/?/,'').split('?')[0]||'dashboard';
  const aliases={users:'accounts',contacts:'customers',dispatch:'fulfillment',returns:'refunds','warehouse-inventory':'inventory',tenants:'workspaces','order-status':'order-statuses','warehouse-status':'warehouse-statuses',currency:'currencies'};
  if(Object.hasOwn(aliases,next)){location.replace('#/'+aliases[next]);return}
  toggleMobileNavigation(false);destroyCharts();
  if(next==='signout'){signAs(null);sessionStorage.removeItem('sprout-last-email');location.replace('#/signin');return}
  if(publicUI.render(next))return;
  const actor=signedAccount();
  if(!actor){location.replace('#/signin');return}
  if(!Object.hasOwn(renderers,next)){publicUI.notFound();return}
  bindWorkspacePicker();
  const name=actor.id==='u1'?db.profile.name:actor.name;
  $('.profile-copy b').textContent=name;
  $('.profile-copy small').textContent=actor.role;
  $('#greeting-name').textContent=name.trim().split(/\s+/)[0];
  $$('.top-avatar,.sidebar-bottom .avatar').forEach(a=>a.textContent=initials(name));
  const logo=db.media.find(m=>m.id===db.brand.logo);
  $('#workspace-initial').innerHTML=logo?`<img src="${esc(logo.src)}" alt="">`:esc(db.brand.name.slice(0,1));
  $('#workspace-picker').disabled=actor.role!=='Admin';
  $('#breadcrumb-current').textContent=pageNames[next]||'Workspace';
  $('#login-screen').classList.add('hidden');$('#shell').classList.remove('hidden');
  for(const link of $$('.primary-nav [data-route]')){
    link.hidden=!canOpenRoute(link.dataset.route);
    const active=link.dataset.route===next;
    link.classList.toggle('active',active);
    if(active){link.setAttribute('aria-current','page');if(link.closest('details'))link.closest('details').open=true}
    else link.removeAttribute('aria-current');
  }
  if(!$('.primary-nav a.active')?.closest('details')){
    for(const group of $$('.sidebar-group[open]'))group.open=false;
    $('.sidebar-scroll').scrollTop=0;
  }
  for(const group of $$('.sidebar-group'))group.hidden=!group.querySelector('a:not([hidden])');
  const activeLink=$('.primary-nav a.active');
  requestAnimationFrame(()=>{
    if(!activeLink?.classList.contains('active'))return;
    const menu=$('.sidebar-scroll'),box=menu.getBoundingClientRect(),link=activeLink.getBoundingClientRect();
    if(activeLink.closest('details')===menu.querySelector('.sidebar-group:not([hidden])')&&activeLink.closest('details')?.offsetHeight+64<menu.clientHeight)menu.scrollTop=0;
    else if(link.bottom>box.bottom-12)menu.scrollTop+=link.bottom-box.bottom+16;
    else if(link.top<box.top+8)menu.scrollTop+=link.top-box.top-56;
  });
  const allowed=canOpenRoute(next);
  $('#app-content').innerHTML=access.previewBanner()+(allowed?renderers[next]():heading('WORKSPACE','Access restricted','Your role does not include this page.'));
  prepareHeading($('#app-content'));access.bindPreview();document.body.classList.toggle('dark',!!db.settings.dark);
  if(allowed){binders[next]?.();admin.binders[next]?.();workspace.binders[next]?.()}
  prepareLists();
  syncMobileNav({route:next,canOpenRoute,pending:can('orders.read')?db.orders.filter(o=>o.status==='Pending').length:0});
  // Alternating the animation name replays the screen transition on each navigation.
  if(next!==shownRoute){$('#app-content').classList.toggle('screen-again');shownRoute=next}
  lucide.createIcons({root:$('#app-content')});
  enterCascade('.enter-item');
  updateCounts();
}
let shownRoute='';
function destroyCharts(){chartRefs.forEach(c=>c.destroy());chartRefs=[]}
function heading(kicker,title,description,actions=''){return`<div class="page-heading enter-item"><div><div class="eyebrow">${kicker}</div><h1>${title}</h1><p>${description}</p></div><div class="heading-actions">${actions}</div></div>`}
function actionButton(text,icon,action,kind='primary'){return`<button class="btn btn-${kind}" data-action="${action}"><i data-lucide="${icon}"></i>${text}</button>`}
function avatar(name){return portrait(name)}
function kpi(label,value,display,icon,trend,foot,tone='',target=''){
  const link=target&&canOpenRoute(target)?`<a class="metric-link" href="#/${target}" aria-label="Open ${pageNames[target]}"><span aria-hidden="true">↗</span></a>`:'';
  icon=({'To fulfill':'truck','Low stock':'triangle-alert','Out of stock':'package-x','Average order value':'chart-no-axes-combined','Repeat buyers':'repeat-2','Reserved units':'package-check','Reorder alerts':'bell-ring','Average open rate':'mail-open'})[label]||icon;
  return`<article class="card kpi-card enter-item"><div class="kpi-top"><span>${label}</span><span class="kpi-icon" style="${tone}"><i data-lucide="${icon}"></i></span></div><div class="kpi-value" data-count="${value}" data-display="${display}">${display}</div><div class="kpi-foot"><span class="trend">↗ ${trend}</span> ${foot}</div><svg class="sparkline" viewBox="0 0 80 23"><path d="M1 18 Q9 15 14 17 T26 12 T38 15 T50 8 T63 11 T79 2" fill="none" stroke="#78b789" stroke-width="2" stroke-linecap="round"/></svg>${link}</article>`}
function dashboard(){
  const greeting=heading('OVERVIEW',esc(db.brand.name),'Sales, customers and fulfillment in your workspace.',can('orders.write')?actionButton('Create order','plus','add-order'):'');
  if(!can('reports.read'))return greeting+`<div class="ops-metrics">${Object.keys(pageNames).filter(key=>key!=='dashboard'&&canOpenRoute(key)).slice(0,6).map(key=>`<a class="card ops-metric" href="#/${key}"><i data-lucide="arrow-up-right"></i>${pageNames[key]}</a>`).join('')}</div>`;
  const orders=db.orders.filter(o=>o.status!=='Cancelled'),sales=orders.reduce((n,o)=>n+o.total,0);
  const pending=orders.filter(o=>['Processing','Paid'].includes(o.status)).length;
  const stock=db.inventory.filter(r=>r.onHand-r.reserved<=r.reorder).length;
  const channels=[...new Set(orders.map(o=>o.channel))].map(name=>[name,orders.filter(o=>o.channel===name).length]).sort((a,b)=>b[1]-a[1]);
  if(document.documentElement.dataset.template==='depth')return advanceDashboard({
    orders,months:revenueMonths(),channels,esc,formatMoney,canOpenRoute,contactFor,orderLabel,topProducts,kpi,stock,pending,db,
    create:can('orders.write')?actionButton('Create order','plus','add-order'):''
  });
  return greeting+`<div class="grid kpi-grid">
    ${kpi('Store sales',toUsd(sales),formatMoney(sales,true),'wallet',orders.length,'orders','','orders')}
    ${kpi('Customers',db.contacts.length,db.contacts.length,'users-round','All','customer profiles','','customers')}
    ${kpi('To fulfill',pending,pending,'package','Ready','for dispatch','','fulfillment')}
    ${kpi('Low stock',stock,stock,'boxes','Check','inventory levels','','inventory')}</div>
    <div class="grid split-grid"><section class="card panel enter-item"><div class="panel-heading"><div><div class="panel-title">Revenue overview</div><div class="panel-subtitle">Monthly revenue · Last 12 months</div></div><select id="revenue-period" class="period-select"><option value="orders">12 months</option><option value="six">6 months</option></select></div><div class="chart-wrap"><canvas id="revenue-chart"></canvas></div></section>
    <section class="card panel enter-item"><h2 class="panel-title">Orders by channel</h2><div class="channel-list">${channels.slice(0,6).map(([name,n])=>`<div><b>${esc(name)}</b><span>${n} orders</span><progress max="${orders.length}" value="${n}"></progress></div>`).join('')}</div></section></div>
    <section class="card panel enter-item"><h2 class="panel-title">Top products by revenue</h2>${topProducts()}</section>`;
}
function initDashboard(){
  if($('#v3-line'))bindAdvance({months:revenueMonths(),chartRefs,openOrder});
  const canvas=$('#revenue-chart');if(canvas&&window.Chart){const ctx=canvas.getContext('2d'),g=ctx.createLinearGradient(0,0,0,230);g.addColorStop(0,'rgba(59,161,105,.85)');g.addColorStop(1,'rgba(83,178,121,.38)');chartRefs.push(new Chart(ctx,{type:'bar',data:{labels:revenueMonths().map(d=>d.toLocaleString('en-US',{month:'short',timeZone:'UTC'})),datasets:[{data:monthlyOrderRevenue(),backgroundColor:g,borderColor:'#68ae78',borderWidth:1,borderRadius:6,borderSkipped:false,maxBarThickness:28}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{displayColors:false,backgroundColor:'#23372a',padding:10,cornerRadius:8,callbacks:{label:c=>` ${formatUsd(c.raw)} revenue`}}},scales:{x:{grid:{display:false},border:{display:false},ticks:{autoSkip:true,maxRotation:0}},y:{beginAtZero:true,grid:{color:'#f0f2ee',drawTicks:false},border:{display:false},ticks:{callback:v=>formatUsd(v,true)}}}}}))
    const period=$('#revenue-period'),chart=chartRefs.at(-1),months=chart.data.labels;
    period.onchange=event=>{
      $('.panel-subtitle',canvas.closest('.panel')).textContent=period.value==='six'?'Monthly revenue · Last 6 months':'Monthly revenue · Last 12 months';
      const start=period.value==='six'?6:0;
      chart.data.labels=months.slice(start);
      chart.data.datasets[0].data=monthlyOrderRevenue().slice(start);
      chart.update();
    };

  }$$('[data-count]').forEach(el=>{const n=Number(el.dataset.count),label=el.dataset.display;const amount=label.match(/^\$([\d,]+(?:\.(\d+))?)([KMB]?)$/);if(amount)countUp(el,Number(amount[1].replace(/,/g,'')),{prefix:'$',decimals:amount[2]?.length||0,suffix:amount[3]});else countUp(el,n,{suffix:label.includes('%')?'%':''})});}
function revenueMonths(){
  const [year,month]=today().split('-').map(Number);
  return Array.from({length:12},(_,i)=>new Date(Date.UTC(year,month-12+i,1)));
}
function monthlyOrderRevenue(){
  const totals=new Map();
  for(const order of db.orders){
    if(order.status==='Cancelled')continue;
    const month=order.date.slice(0,7);
    totals.set(month,(totals.get(month)||0)+order.total);
  }
  return revenueMonths().map(month=>toUsd(totals.get(month.toISOString().slice(0,7))||0));
}
function topProducts(compact=false){
  const units=new Map();
  for(const o of db.orders){
    if(o.status==='Cancelled')continue;
    for(const [id,qty] of o.items)units.set(id,(units.get(id)||0)+qty);
  }
  return db.products.filter(p=>units.has(p.id)).map(p=>({...p,sold:units.get(p.id)})).sort((a,b)=>(b.sold*b.price)-(a.sold*a.price)).slice(0,5).map((p,i)=>`<div class="leaderboard-row"><span class="rank">${String(i+1).padStart(2,'0')}</span><span class="product-thumb" style="background:${p.color}">${recordImage(p)||esc(p.name.slice(0,1))}</span><div class="leader-info"><b>${esc(p.name)}</b><small>${p.sold} units sold</small></div><div class="leader-score">${formatMoney(p.sold*p.price,compact)}</div></div>`).join('')}


function orderItems(order){return order.items.map(([id,n])=>`${esc(db.products.find(p=>p.id===id)?.name||'Item')} × ${n}`).join(', ')}
function statusClass(value){return String(value).toLowerCase().replace(/\s+/g,'-')}
function orders(){const total=db.orders.reduce((s,o)=>s+(o.status==='Cancelled'?0:o.total),0),todayOrders=db.orders.filter(o=>o.date===today()).length;return`${heading('COMMERCE · OPERATIONS','Orders','Follow every purchase from checkout to the customer’s door.',`${actionButton('Export orders','download','export-orders','soft')} ${actionButton('Create order','plus','add-order')}`)}<div class="grid kpi-grid">${kpi('Gross sales',toUsd(total),formatMoney(total,true),'banknote','14.6%','from listed orders')}${kpi('Orders today',todayOrders,String(todayOrders),'shopping-bag','3','since yesterday')}${kpi('Awaiting fulfillment',db.orders.filter(o=>['Paid','Processing'].includes(o.status)).length,String(db.orders.filter(o=>['Paid','Processing'].includes(o.status)).length),'package-open','2 new','need attention')}${kpi('Average order value',toUsd(total/db.orders.length),money(total/db.orders.length),'receipt','5.3%','vs last month')}</div><div class="card table-card enter-item"><div class="order-view-toolbar"><label class="toolbar-field">Order view
<select id="order-view" class="filter-select"><option value="all">All orders</option><option value="unpaid">Awaiting payment</option><option value="fulfillment">Awaiting fulfillment</option><option value="delivered">Delivered</option>
${(db.orderViews||[]).map(view=>`<option value="${esc(view.id)}">${esc(view.name)}</option>`).join('')}</select></label>
<button class="btn btn-soft" id="save-order-view">Save current view</button><button class="btn btn-soft danger-action" id="remove-view" hidden>Delete view</button><button class="btn btn-soft" id="reset-order-view">Reset filters</button></div><div class="table-toolbar"><div class="input-wrap"><i data-lucide="search"></i><input id="order-search" placeholder="Search order or customer..."></div><select id="order-status-filter" class="filter-select"><option>All statuses</option>${['Pending','Paid','Processing','Shipped','Delivered','Cancelled'].map(x=>`<option>${x}</option>`).join('')}</select><select id="order-channel-filter" class="filter-select"><option>All channels</option>${[...new Set(db.orders.map(o=>o.channel))].map(x=>`<option>${esc(x)}</option>`).join('')}</select><span class="table-count">${db.orders.length} orders</span></div><div id="orders-table">${orderTable('','','')}</div></div>`}
function orderTable(q,status,channel,mode='all'){const data=db.orders.filter(o=>(mode!=='fulfillment'||['Paid','Processing'].includes(o.status))&&(!q||`${o.id} ${contactFor(o.contactId)?.name}`.toLowerCase().includes(q.toLowerCase()))&&(status===''||o.status===status)&&(channel===''||o.channel===channel));return`<div class="table-scroll"><table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Date</th><th>Channel</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead><tbody>${data.map(o=>`<tr><td><button class="inline-link" data-order="${o.id}">#${esc(o.id)}</button></td><td>${esc(contactFor(o.contactId)?.name||'Guest')}</td><td class="truncate-cell" title="${orderItems(o)}">${orderItems(o)}</td><td>${dateLabel(o.date)}</td><td>${esc(o.channel)}</td><td><b>${formatMoney(o.total)}</b></td><td><select class="filter-select order-status" data-order-status="${o.id}" ${o.dispatch&&!o.awaitingPayment&&!(o.giftCardPayment&&!o.amountDue)?'disabled':''}>${[...new Set([o.status,...(['Pending','Paid'].includes(o.status)&&(!o.dispatch||o.awaitingPayment||Boolean(o.giftCardPayment&&!o.amountDue))?['Cancelled']:[])])].map(s=>`<option value="${s}" ${s===o.status?'selected':''}>${s===o.status?esc(orderLabel(o)):s}</option>`).join('')}</select><button class="progress-trigger" data-order-progress="${esc(o.id)}" aria-label="Manage order ${esc(o.id)} · ${esc(orderLabel(o))}">${esc(orderLabel(o))} <i data-lucide="chevron-right"></i></button></td><td><button data-order="${esc(o.id)}">Details</button></td></tr>`).join('')||'<tr><td colspan="8" class="empty-row">No orders match those filters.</td></tr>'}</tbody></table></div>`}
// Avoid replacing the entire result set between rapid mobile keystrokes.
const touchLayout=matchMedia('(pointer:coarse), (max-width:760px)');
function bindSearch(input,draw,...filters){
  let timer;
  const flush=()=>{
    clearTimeout(timer);
    if(input.isConnected)draw();
  };
  input.oninput=event=>{
    clearTimeout(timer);
    if(event.isComposing)return;
    if(!touchLayout.matches||!input.value)flush();
    else timer=setTimeout(flush,95);
  };
  for(const filter of filters)filter.onchange=flush;
}
function bindOrders(){
  const search=$('#order-search'), status=$('#order-status-filter'), channel=$('#order-channel-filter'), view=$('#order-view');
  let mode='all';
  const draw=()=>{
    $('#orders-table').innerHTML=orderTable(search.value,status.selectedIndex?status.value:'',channel.selectedIndex?channel.value:'',mode);
    bindOrderRows();
  };
  bindSearch(search,draw,status,channel);
  const apply=()=>{
    const saved=(db.orderViews||[]).find(entry=>entry.id===view.value);
    $('#remove-view').hidden=!saved;
    $('#save-order-view').textContent=saved?'Update view':'Save current view';
    mode=saved?.mode||view.value;
    search.value=saved?.query||'';
    status.value=saved?.status||({unpaid:'Pending',delivered:'Delivered'})[mode]||status.options[0].value;
    channel.value=saved?.channel||channel.options[0].value;
    if(status.selectedIndex<0)status.selectedIndex=0;
    if(channel.selectedIndex<0)channel.selectedIndex=0;
    draw();
  };
  view.onchange=apply;
  $('#remove-view').onclick=async ()=>{
    const index=db.orderViews?.findIndex(v=>v.id===view.value);
    if(index>=0&&await confirmDelete('Delete this saved view?')){
      db.orderViews.splice(index,1);saveData();renderCurrent();toast('Order view deleted');
    }
  };
  $('#reset-order-view').onclick=()=>{view.value='all';apply();};
  $('#save-order-view').onclick=()=>{
    openDrawer('<div class="drawer-head"><h2>Save order view</h2><button class="btn btn-soft" id="drawer-close">Close</button></div><form id="save-view-form" class="drawer-body"><label class="field">View name<input name="name" maxlength="50" required></label><button class="btn btn-primary">Save view</button></form>');
    const current=db.orderViews?.find(v=>v.id===view.value);
    if(current)$('#save-view-form input').value=current.name;
    $('#save-view-form').onsubmit=event=>{
      event.preventDefault();
      const name=new FormData(event.currentTarget).get('name').trim();
      db.orderViews??=[];
      if(!name||db.orderViews.some(item=>item!==current&&item.name.toLowerCase()===name.toLowerCase()))return toast('Enter a unique view name','triangle-alert');
      const entry={id:uid('VIEW'),name,mode,query:search.value,status:status.value,channel:channel.value};
      if(current){
        Object.assign(current,{...entry,id:current.id});view.selectedOptions[0].textContent=name;
      }else{
        db.orderViews.push(entry);
        view.add(new Option(entry.name,entry.id,true,true));
      }
      saveData();apply();
      closeDrawer();toast('Order view saved');
    };
  };
  bindOrderRows();
}
function bindOrderRows(){
  $$('[data-order-progress]').forEach(b=>b.onclick=()=>showJourney(db.orders.find(o=>o.id===b.dataset.orderProgress)));
  $$('[data-order-status]').forEach(s=>s.addEventListener('change',()=>{const order=db.orders.find(o=>o.id===s.dataset.orderStatus);if(s.value==='Cancelled'){s.value=order.status;openCancellation(order)}}));$$('[data-order]').forEach(b=>b.addEventListener('click',()=>openOrder(b.dataset.order)))}
function removable(id){
  const o=db.orders.find(x=>x.id===id);
  return o&&can('orders.write')&&o.status==='Pending'&&!o.giftCardPayment&&!o.shipments?.some(s=>s.state!=='allocated')&&!db.transactions.some(t=>t.orderId===id&&!['Pending','Failed'].includes(t.status));
}
function openOrder(id,edit=false){
  const o=db.orders.find(x=>x.id===id);
  if(!o)return;
  openDrawer(orderDetails(o,edit,{esc,recordImage,avatar}));
  $('#edit-delivery')?.addEventListener('click',()=>openOrder(id,true));
  $('#discard-delivery')?.addEventListener('click',()=>openOrder(id));
  $('#review-progress')?.addEventListener('click',()=>showJourney(o));
  if($('#order-delivery')&&removable(id)){
    const remove=document.createElement('button');
    remove.type='button';remove.className='btn btn-soft danger-action';remove.id='delete-unpaid';remove.textContent='Delete unpaid order';
    $('#order-delivery .order-risk').append(remove);
    remove.onclick=async ()=>{
      if(!await confirmDelete('Delete this unpaid order, remove its payment attempts and release reserved stock?'))return;
      cancelOrder(o,'Unpaid order removed');
      db.orders.splice(db.orders.indexOf(o),1);
      db.transactions=db.transactions.filter(t=>t.orderId!==id);
      saveData();closeDrawer();renderCurrent();toast('Order deleted and stock released');
    };
  }
  $('#drawer-order-status')?.addEventListener('click',()=>openCancellation(o));
  $('#order-delivery')?.addEventListener('submit',e=>{
    e.preventDefault();Object.assign(o,Object.fromEntries(new FormData(e.target)));saveData();closeDrawer();renderCurrent();toast('Delivery details saved');
  });
}
function openCancellation(order,done) {
  const previous=order.status;
  openDrawer(`<div class="drawer-head"><h2>Cancel ${esc(order.id)}</h2><button class="btn btn-soft" id="drawer-close">Close</button></div>
    <form id="cancel-order-form" class="drawer-body">
    <div class="record-context"><strong>${esc(contactFor(order.contactId)?.name||'Guest')} · ${money(order.total)}</strong>
    <p>Cancellation releases reserved stock and reverses captured payments for this order.</p></div>
    <label class="field">Reason<textarea name="reason" required></textarea></label>
    <button class="btn btn-danger">Cancel order</button></form>`);
  $('#cancel-order-form').onsubmit=event=>{
    event.preventDefault();
    const reason=new FormData(event.currentTarget).get('reason').trim();
    if(!reason)return toast('Enter a cancellation reason','triangle-alert');
    cancelOrder(order,reason);
    if(order.status!=='Cancelled')return toast('This order cannot be cancelled at its current stage','triangle-alert');
    saveData();closeDrawer();renderCurrent();toast('Order cancelled');done?.(order,previous);
  };
}
function openOrderForm() {
  const options = saleProducts().map(p => `<option value="${esc(p.id)}">${esc(p.name)} · ${esc(p.sku)}</option>`).join('');
  const customer=section('user-round','Customer & delivery',`
    <label class="field">Customer<select name="contact" required>${db.contacts.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label>
    <div id="recipient-info" class="order-note"></div>
    <label class="field">Saved shipping address<select name="address"></select></label>
    <label class="field">Delivery address<textarea name="destination" maxlength="400" rows="2" placeholder="Enter an address or arrange later"></textarea></label>
    <label class="field">Delivery instructions<textarea name="instructions" maxlength="600" rows="2"></textarea></label>`);
  const products=section('package','Products',`<div id="order-lines"></div>
    <button type="button" id="add-line" class="btn btn-soft"><i data-lucide="plus"></i>Add product</button>`);
  const sales=section('store','Sales details',`<div class="order-pair">
    <label class="field">Channel<select name="channel" required>${availableOptions('distribution').map(c=>`<option>${esc(c.name)}</option>`).join('')}</select></label><label class="field">Campaign<select name="campaign"><option value="">No campaign</option>${db.campaigns.filter(c=>c.paymentAccountId).map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label></div>`);
  const payment=section('credit-card','Payment',`
    <label class="field">Payment method<select name="payment"><option>COD</option><option>MoMo</option><option>Visa</option><option>Bank transfer</option></select></label><label class="field">Display currency<select name="currency">${availableOptions('currencies').map(c=>`<option ${c.name===db.brand.currency?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>`);
  const promo=section('ticket','Discounts & gift card',`
    <label class="field">Offer<select name="offer"><option value="">No offer</option>${availableOptions('offers').filter(o=>o.expires>=today()).map(o=>`<option value="${esc(o.id)}">${esc(o.name)} · ${o.discount}% from ${formatMoney(o.minimum)}</option>`).join('')}</select></label><label class="field">Coupon code<input name="coupon" autocomplete="off"></label>
    <label class="field">Gift card code<input name="giftCard" autocomplete="off"></label>
    <div id="redemption-feedback" aria-live="polite"></div>`);
  const receipt=section('receipt-text','Order summary','<output id="order-total" aria-live="polite"></output>');
  openDrawer(orderHead('Create order')+`<form class="order-sheet" id="new-order-form">
    <div class="drawer-body order-layout"><div class="order-column">${customer+products+sales}</div>
      <div class="order-column">${payment+promo+receipt}</div></div>
    <div class="drawer-actions"><div class="order-due">Amount due <b id="order-due"></b></div>
    <button class="btn btn-primary">Create and reserve</button></div></form>`);
  const form=$('#new-order-form'),lines=$('#order-lines'),fields=form.elements;
  function addresses(){
    const c=contactFor(fields.contact.value);
    $('#recipient-info').textContent=[c?.phone,c?.email].filter(Boolean).join(' · ')||'No contact details';
    fields.address.innerHTML='<option value="">Enter manually or arrange later</option>'+availableOptions('shipping-addresses')
      .filter(a=>a.customer===fields.contact.value).map(a=>`<option>${esc([a.name,a.phone,a.address].filter(Boolean).join(' · '))}</option>`).join('');
    fields.destination.value='';
    fields.instructions.value='';
  }
  fields.contact.onchange=addresses;
  fields.address.onchange=()=>fields.destination.value=fields.address.value;
  fields.destination.oninput=()=>{if(fields.destination.value!==fields.address.value)fields.address.value=''};
  addresses();
  const productsById=new Map(saleProducts().map(p=>[p.id,p]));
  const stock=new Map([...productsById.keys()].map(id=>[id,stockFor(id)]));
  function totals() {
    const items = new Map();
    for (const row of lines.children) {
      const id = row.querySelector('select').value;
      items.set(id, (items.get(id) || 0) + Number(row.querySelector('input').value));
    }
    const subtotal = [...items].reduce((sum,[id,n]) => sum + (productsById.get(id)?.price || 0)*n,0);
    const code = form.elements.coupon.value.trim().toLowerCase();
    const coupon = db.catalogAdmin.coupons.find(entry => entry.active && entry.name.toLowerCase() === code && entry.expires >= today());
    const offer=availableOptions('offers').find(o=>o.id===form.elements.offer.value);
    form.elements.offer.setCustomValidity(offer&&offer.minimum>subtotal?'Order is below the minimum for this offer.':offer&&code?'Choose either an offer or a coupon.':'');
    const discount=Math.floor(subtotal*(coupon?.value||(offer&&offer.minimum<=subtotal?offer.discount:0))/100);
    const total = subtotal - discount;
    const giftCode = form.elements.giftCard.value.trim().toLowerCase();
    const card = db.catalogAdmin['gift-cards'].find(entry => entry.active && entry.name.toLowerCase() === giftCode &&
      entry.expires >= today() && Number.isSafeInteger(entry.value) && entry.value > 0);
    const giftAmount = card ? Math.min(card.value,total) : 0;
    const amountDue = total - giftAmount;
    redemptionFeedback($('#redemption-feedback'),coupon,card,discount,giftAmount);
    const display=availableOptions('currencies').find(c=>c.name===fields.currency.value);
    const converted=display&&!['VND','USD'].includes(display.name)?'≈ '+new Intl.NumberFormat('en-US',{style:'currency',currency:display.name}).format(amountDue/display.rate):'';
    const receipt=$('#order-total');
    const signature=[subtotal,discount,giftAmount,converted,items.size].join('|');
    if(receipt.dataset.signature!==signature){
      receipt.dataset.signature=signature;
      receipt.innerHTML=amountRow('Subtotal',subtotal)+amountRow('Discount',-discount||0)+amountRow('Order total',total)+
        amountRow('Gift card',-giftAmount||0)+`<div class="balance">${amountRow('Amount due',amountDue)}${converted?'<small>'+esc(converted)+'</small>':''}</div>`;
      $('#order-due').textContent=money(amountDue);
    }
    for(const [i,row] of [...lines.children].entries()){
      const id=row.querySelector('select').value,qty=Number(row.querySelector('input').value);
      const available=stock.get(id)||0,price=productsById.get(id)?.price||0;
      const insufficient=items.get(id)>available;
      row.classList.toggle('short-stock',insufficient);
      const hint=row.querySelector('small');
      const label=`Item ${i+1} · ${money(price)} each · ${available} available${insufficient?' · Insufficient stock':''}`;
      if(hint.textContent!==label)hint.textContent=label;
      const lineTotal=row.querySelector('strong');
      if(lineTotal.textContent!==money(qty*price))lineTotal.textContent=money(qty*price);
    }
    return {items:[...items],total,subtotal,discount,coupon,invalidCoupon:Boolean(code&&!coupon),
      card,giftAmount,amountDue,invalidGift:Boolean(giftCode&&!card)};
  }
  function addLine() {
    const row = document.createElement('div');
    row.className = 'order-line';
    row.innerHTML = `<label class="field">Product<select required>${options}</select></label>
      <label class="field">Quantity<input type="number" min="1" value="1" required></label>
      <small></small><strong></strong><button type="button" class="btn btn-soft">Remove line</button>`;
    row.querySelector('button').onclick = () => {if(lines.children.length > 1){clearError();row.remove();totals();}};
    lines.append(row);
    if(lines.children.length>1){
      const used=[...lines.querySelectorAll('select')].slice(0,-1).map(el=>el.value);
      const next=[...productsById.keys()].find(id=>!used.includes(id)&&stock.get(id)>0);
      if(next)row.querySelector('select').value=next;
      requestAnimationFrame(()=>{
        if(!row.closest('#drawer.open'))return;
        row.querySelector('select').focus({preventScroll:true});
        row.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      });
    }
    totals();
  }
  function clearError(){
    const control=form.querySelector('[aria-describedby="order-error"]');
    control?.removeAttribute('aria-invalid');
    control?.removeAttribute('aria-describedby');
    form.querySelector('#order-error')?.remove();
  }
  function flag(control,message){
    clearError();
    const error=document.createElement('p');
    error.id='order-error';
    error.setAttribute('role','alert');
    error.textContent=message;
    const target=control.closest('.order-line')||control.closest('.field');
    if(target.matches('.order-line'))target.append(error);else target.after(error);
    control.setAttribute('aria-invalid','true');
    control.setAttribute('aria-describedby',error.id);
    control.focus({preventScroll:true});
    target.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  form.oninput=e=>{
    if(e.target.closest('#order-lines')||['coupon','giftCard','offer','currency'].includes(e.target.name)){
      clearError();
      totals();
    }
  };
  $('#add-line').onclick = addLine;
  addLine();
  form.onsubmit = event => {
    event.preventDefault();
    const values = new FormData(form), {items,total,subtotal,discount,coupon,invalidCoupon,card,giftAmount,amountDue,invalidGift} = totals();
    if(invalidGift)return flag(fields.giftCard,'Gift card is invalid, expired or has no balance.');
    if(invalidCoupon)return flag(fields.coupon,'Coupon is invalid or expired.');
    const order = {id:uid('ORD'),address:values.get('destination').trim(),instructions:values.get('instructions').trim(),currency:values.get('currency'),offer:values.get('offer'),contactId:values.get('contact'),items,total,subtotal,discount,coupon:coupon?.name,campaignId:values.get('campaign')||undefined,status:amountDue ? 'Pending' : 'Paid',amountDue,
      unitPrices:Object.fromEntries(items.map(([id]) => [id,db.products.find(p => p.id === id).price])),
      payment:values.get('payment'),date:today(),channel:values.get('channel')};
    if(!reserveOrder(order)){
      const input=lines.querySelector('.short-stock input')||lines.querySelector('input');
      return flag(input,'Not enough stock to reserve this order. Reduce the quantity or choose another product.');
    }
    if (!amountDue) delete order.awaitingPayment;
    db.orders.unshift(order);
    if (giftAmount) {
      card.value -= giftAmount;
      order.giftCardPayment = {id:card.id,code:card.name,amount:giftAmount};
      db.transactions.unshift({id:uid('TXN'),kind:'gift-redemption',orderId:order.id,contactId:order.contactId,
        amount:giftAmount,method:'Gift card',status:'Captured',date:today(),reference:card.name});
    }
    if (amountDue) db.transactions.unshift({id:uid('TXN'),orderId:order.id,contactId:order.contactId,amount:amountDue,
      method:order.payment,status:'Pending',date:today(),reference:uid('DEMO')});
    saveData();closeDrawer();renderCurrent();toast('Order created and stock reserved');
  };
}

function products(){return`${heading('COMMERCE · CATALOG','Products','Manage your catalog, pricing and inventory.',actionButton('Add product','plus','add-product'))}<div class="grid kpi-grid">${kpi('Catalog products',db.products.length,String(db.products.length),'package','2 added','this month')}${kpi('Inventory units',db.products.reduce((s,p)=>s+p.stock,0),db.products.reduce((s,p)=>s+p.stock,0).toLocaleString(),'boxes','Healthy','across catalog')}${kpi('Low stock',db.products.filter(p=>p.stock>0&&p.stock<20).length,String(db.products.filter(p=>p.stock>0&&p.stock<20).length),'triangle-alert','Needs review','under 20 units')}${kpi('Out of stock',db.products.filter(p=>!p.stock).length,String(db.products.filter(p=>!p.stock).length),'package-x','Restock','to recover sales')}</div><div class="card table-card enter-item"><div class="table-toolbar"><div class="input-wrap"><i data-lucide="search"></i><input id="product-search" placeholder="Search products or SKU..."></div><select id="product-category" class="filter-select"><option>All categories</option>${[...new Set(db.products.map(p=>p.category))].map(x=>`<option>${esc(x)}</option>`).join('')}</select><span class="table-count">${db.products.length} products</span></div><div id="products-table">${productTable('','All categories')}</div></div>`}
function recordImage(record){
  const image=db.media?.find(item=>item.id===record.imageId);
  return image?`<img class="record-image" src="${esc(image.src)}" alt="${esc(image.alt)}" loading="lazy">`:'';
}
function productTable(q,category){const data=db.products.filter(p=>!p.variantOf&&(!q||`${p.name} ${p.sku}`.toLowerCase().includes(q.toLowerCase()))&&(category==='All categories'||p.category===category));return`<div class="table-scroll"><table><thead><tr><th>Product</th><th>SKU</th><th>Category</th><th>Price</th><th>Inventory</th><th>Status</th><th></th></tr></thead><tbody>${data.map(p=>`<tr data-catalog-id="${esc(p.id)}"><td><div class="product-cell"><span class="product-thumb" style="background:${p.color}">${recordImage(p)||esc(p.name.slice(0,1))}</span><b>${esc(p.name)}</b></div></td><td>${esc(p.sku)}</td><td>${esc(p.category)}</td><td><b>${formatMoney(p.price)}</b></td><td><input class="stock-input" type="number" min="0" value="${p.stock}" readonly aria-label="Available inventory"> <a class="small-link" href="#/inventory">Stock</a></td><td><span class="status-pill status-${statusClass(p.status)}">${esc(p.status)}</span></td><td><button class="table-mini-btn" data-edit-product="${p.id}"><i data-lucide="pencil"></i></button></td></tr>`).join('')||'<tr><td colspan="7" class="empty-row">No products found.</td></tr>'}</tbody></table></div>`}
function bindProducts(){const q=$('#product-search'),cat=$('#product-category'),draw=()=>{$('#products-table').innerHTML=productTable(q.value,cat.value);bindProductRows()};bindSearch(q,draw,cat);bindProductRows()}
function bindProductRows(){$$('[data-edit-product]').forEach(b=>b.addEventListener('click',()=>openProductForm(b.dataset.editProduct)))}
function openProductForm(id){const p=id?db.products.find(x=>x.id===id):null;openDrawer(`<div class="drawer-head"><h2>${p?'Edit product':'Add product'}</h2><button id="drawer-close" class="icon-button"><i data-lucide="x"></i></button></div><form id="product-form"><div class="drawer-body"><div class="field"><label>Product name *</label><input name="name" required value="${esc(p?.name||'')}"></div><div class="form-row"><div class="field"><label>SKU *</label><input name="sku" required value="${esc(p?.sku||'')}" placeholder="SKU-001"></div><div class="field"><label>Category</label><select name="category">${admin.choices('product-categories',p?.category)}</select></div></div><label class="field">Product type<select name="type">${admin.choices('product-types',p?.type)}</select></label><label class="field">Supplier<select name="supplier"><option value="">Unassigned</option>${admin.choices('suppliers',p?.supplier)}</select></label><div class="form-row"><div class="field"><label>Price ($)</label><input name="price" type="number" min="0" step="0.01" value="${p?.price?toUsd(p.price):''}" required></div><div class="field"><label>Stock quantity</label><input name="stock" type="number" min="0" value="${p?.stock??0}" required ${p?'readonly':''}></div></div><div class="form-row"><label class="field">Material / packaging<input name="material" value="${esc(p?.material||'')}"></label><label class="field">Weight (g)<input name="weight" type="number" min="0" value="${p?.weight||''}"></label></div>${imageFields(p,esc)}</div><div class="drawer-actions"><button class="btn btn-primary" style="flex:1">${p?'Save product':'Add product'}</button>${deleteButton('products',p)}</div></form>`);$('#product-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),stock=Number(f.get('stock')),data={imageId:f.get('imageId'),gallery:f.getAll('gallery').filter(id=>id!==f.get('imageId')),modelType:f.get('modelType'),material:f.get('material').trim(),weight:Number(f.get('weight')),name:f.get('name').trim(),sku:f.get('sku').trim(),category:f.get('category')||'Other',type:f.get('type'),supplier:f.get('supplier'),price:fromUsd(f.get('price'),p?.price),stock,status:stock===0?'Out of stock':stock<20?'Low stock':'Active',color:p?.color||'#dcebd2'};if(!data.name||!data.sku||db.products.some(item=>item!==p&&item.sku.toLowerCase()===data.sku.toLowerCase()))return toast('Enter a product name and unique SKU','triangle-alert');
if(p){
  Object.assign(p,data);
  for(const v of db.workspaceData.variants.filter(v=>v.product===p.id)){
    const product=db.products.find(item=>item.id===v.id);
    if(product)Object.assign(product,{name:p.name+' · '+v.option,type:p.type,category:p.category,supplier:p.supplier});
  }
}else{
  const product={id:uid('p'),...data};
  db.products.unshift(product);
  const wh=db.warehouses[0];
  if(wh)adjustStock(product.id,wh.id,stock,Math.min(20,stock),'Opening balance');
}
saveData();closeDrawer();renderCurrent();toast(p?'Product saved':'Product added','package')})}
function customerStats(){
  const stats=new Map();
  for(const order of db.orders){
    const entry=stats.get(order.contactId)||{count:0,total:0,orders:[]};
    entry.count++;
    if(order.status!=='Cancelled'){entry.total+=order.total;entry.orders.push(order)}
    stats.set(order.contactId,entry);
  }
  return stats;
}
function customerRows(stats){
  const sales=c=>stats.get(c.id)?.total||0;
  const term=contactQuery.trim().toLowerCase();
  const list=db.contacts.filter(c=>(contactFilter==='All'||c.status===contactFilter)&&
    (!term||`${c.name} ${c.email}`.toLowerCase().includes(term)))
    .sort((a,b)=>contactSort==='name'?a.name.localeCompare(b.name):contactSort==='spend'?sales(b)-sales(a):b.created.localeCompare(a.created));
  return {count:list.length,html:`<div class="table-scroll"><table><thead><tr><th>Customer</th><th>Orders</th><th>Total spent</th><th>Last order</th><th>Customer type</th><th>Source</th><th></th></tr></thead><tbody>${list.map(c=>{const orders=(stats.get(c.id)?.orders||[]),spent=sales(c),last=[...orders].sort((a,b)=>b.date.localeCompare(a.date))[0];return`<tr><td><div class="person-cell">${avatar(c.name)}<span><b>${esc(c.name)}</b><small>${esc(c.email)}</small></span></div></td><td>${orders.length}</td><td><b>${formatMoney(spent)}</b></td><td>${last?dateLabel(last.date):'—'}</td><td><span class="status-pill ${spent>=1500000?'status-customer':orders.length>1?'status-warm':'status-cold'}">${spent>=1500000?'VIP':orders.length>1?'Repeat':'New'}</span></td><td>${esc(c.source)}</td><td>${editButton('contacts',c)} <button aria-label="View customer" class="table-mini-btn" data-view-customer="${c.id}"><i data-lucide="arrow-up-right"></i></button></td></tr>`}).join('')||'<tr><td colspan="7" class="empty-row">No customers match.</td></tr>'}</tbody></table></div>`};
}
function customers(){
  const stats=customerStats(),rows=customerRows(stats);
  const repeat=db.contacts.filter(c=>stats.get(c.id)?.count>1).length;
  const vip=db.contacts.filter(c=>stats.get(c.id)?.total>=1500000).length;
  const revenue=[...stats.values()].reduce((sum,r)=>sum+r.total,0);
  return`${heading('COMMERCE · CUSTOMER DATA','Customers','A unified view of customer value, loyalty and purchase history.',actionButton('Export customers','download','export-customers','soft')+actionButton('Add customer','plus','add-contact'))}<div class="grid kpi-grid">${kpi('Total customers',db.contacts.length,db.contacts.length,'users-round','12.4%','this month')}${kpi('Repeat buyers',repeat,repeat,'repeat-2','6.8%','of customer base')}${kpi('Lifetime sales',toUsd(revenue),formatMoney(revenue,true),'wallet','18.2%','from ecommerce orders')}${kpi('VIP customers',vip,vip,'crown','Growing',`spend over ${money(1500000)}`)}</div><div class="card table-card enter-item"><div class="table-toolbar"><div class="input-wrap"><i data-lucide="search"></i><input id="contact-search" placeholder="Search customers..." value="${esc(contactQuery)}"></div><select id="contact-filter" class="filter-select"><option>All</option>${['Hot Lead','Warm','Cold','Customer'].map(x=>`<option ${contactFilter===x?'selected':''}>${x}</option>`).join('')}</select><select id="contact-sort" class="filter-select"><option value="new" ${contactSort==='new'?'selected':''}>Newest first</option><option value="name" ${contactSort==='name'?'selected':''}>Name A–Z</option><option value="spend" ${contactSort==='spend'?'selected':''}>Highest spend</option></select><span class="table-count" id="customer-count">${rows.count} customers</span></div><div id="customer-results">${rows.html}</div></div>`;
}
function bindCustomers(){
  const input=$('#contact-search'),filter=$('#contact-filter'),sort=$('#contact-sort');
  const results=$('#customer-results'),stats=customerStats();
  function draw(){
    contactQuery=input.value;contactFilter=filter.value;contactSort=sort.value;
    const rows=customerRows(stats);
    results.innerHTML=rows.html;
    $('#customer-count').textContent=rows.count+' customers';
  }
  bindSearch(input,draw,filter,sort);
  results.onclick=event=>{
    const button=event.target.closest('[data-view-customer]');
    if(button)openCustomer(button.dataset.viewCustomer);
  };
}
function openCustomer(id){const c=contactFor(id),orders=db.orders.filter(o=>o.contactId===id),spent=orders.filter(o=>o.status!=='Cancelled').reduce((s,o)=>s+o.total,0);openDrawer(`<div class="drawer-head"><h2>Customer profile</h2><button id="drawer-close" class="icon-button"><i data-lucide="x"></i></button></div><div class="drawer-body"><div class="contact-hero">${avatar(c.name,'#d9efce')}<div><h3>${esc(c.name)}</h3><p>${esc(c.email)} · ${esc(c.phone)}</p></div></div><div class="customer-stats"><div><b>${orders.length}</b><small>Orders</small></div><div><b>${formatMoney(spent,true)}</b><small>Lifetime spend</small></div><div><b>${orders.length>1?'Repeat':'New'}</b><small>Customer type</small></div></div><div class="detail-section"><h4>Purchase history</h4>${orders.length?orders.map(o=>`<div class="order-history-row"><span><b>#${esc(o.id)}</b><small>${dateLabel(o.date)} · ${o.items.length} product line(s)</small></span><span style="text-align:right"><b>${formatMoney(o.total)}</b><small>${esc(o.status)}</small></span></div>`).join(''):'<small>No orders yet.</small>'}</div><div class="detail-section"><h4>Contact & marketing preferences</h4><div class="detail-grid"><div class="detail-field"><small>Phone</small><b>${esc(c.phone)}</b></div><div class="detail-field"><small>Source</small><b>${esc(c.source)}</b></div><div class="detail-field"><small>Segment</small><b>${spent>=1500000?'VIP customer':orders.length>1?'Repeat buyer':'New customer'}</b></div><div class="detail-field"><small>Owner</small><b>${esc(c.owner)}</b></div></div></div>${editButton('contacts',c)}</div>`)}
function campaigns(){return`${heading('MARKETING · ENGAGEMENT','Campaigns','Create relevant messages and measure the revenue they bring in.',actionButton('Create campaign','plus','add-campaign'))}<div class="grid kpi-grid">${kpi('Campaign revenue',toUsd(db.campaigns.reduce((s,c)=>s+c.revenue,0)),formatMoney(db.campaigns.reduce((s,c)=>s+c.revenue,0),true),'banknote','21.5%','attributed revenue')}${kpi('Messages delivered',db.campaigns.reduce((s,c)=>s+c.sent,0).toLocaleString(),db.campaigns.reduce((s,c)=>s+c.sent,0).toLocaleString(),'send','8.4%','this month')}${kpi('Average open rate',Math.round(db.campaigns.filter(c=>c.sent).reduce((s,c)=>s+c.opens/c.sent,0)/Math.max(1,db.campaigns.filter(c=>c.sent).length)*100),`${Math.round(db.campaigns.filter(c=>c.sent).reduce((s,c)=>s+c.opens/c.sent,0)/Math.max(1,db.campaigns.filter(c=>c.sent).length)*100)}%`,'mail-open','3.2%','vs last month')}${kpi('Scheduled campaigns',db.campaigns.filter(a=>a.status==='Scheduled').length,String(db.campaigns.filter(a=>a.status==='Scheduled').length),'calendar','Upcoming','scheduled sends')}</div><div class="card table-card enter-item"><div class="table-toolbar"><div class="input-wrap"><i data-lucide="search"></i><input id="campaign-search" placeholder="Search campaigns..."></div><select id="campaign-filter" class="filter-select"><option>All campaigns</option>${['Sent','Active','Scheduled','Draft'].map(x=>`<option>${x}</option>`).join('')}</select><span class="table-count">${db.campaigns.length} campaigns</span></div><div id="campaigns-table">${campaignTable('','All campaigns')}</div></div>`}
function campaignTable(q,filter){const data=db.campaigns.filter(c=>(!q||c.name.toLowerCase().includes(q.toLowerCase()))&&(filter==='All campaigns'||c.status===filter));return`<div class="table-scroll"><table><thead><tr><th>Campaign</th><th>Channel</th><th>Status</th><th>Audience</th><th>Open rate</th><th>Clicks</th><th>Revenue</th><th></th></tr></thead><tbody>${data.map(c=>`<tr><td><b>${esc(c.name)}</b><small class="subline">${dateLabel(c.date)}</small></td><td>${esc(c.channel)}</td><td><span class="status-pill status-${statusClass(c.status)}">${esc(c.status)}</span></td><td>${(c.audience||c.sent).toLocaleString()}</td><td>${c.sent?Math.round(c.opens/c.sent*100)+'%':'—'}</td><td>${c.clicks||'—'}</td><td><b>${c.revenue?formatMoney(c.revenue):'—'}</b></td><td>${editButton('campaigns',c)}<button class="table-mini-btn" data-campaign-duplicate="${c.id}" title="Duplicate"><i data-lucide="copy"></i></button></td></tr>`).join('')||'<tr><td colspan="8" class="empty-row">No campaigns match.</td></tr>'}</tbody></table></div>`}
function bindCampaigns(){const q=$('#campaign-search'),f=$('#campaign-filter'),draw=()=>{$('#campaigns-table').innerHTML=campaignTable(q.value,f.value);$$('[data-campaign-duplicate]').forEach(b=>b.onclick=()=>duplicateCampaign(b.dataset.campaignDuplicate))};bindSearch(q,draw,f);$$('[data-campaign-duplicate]').forEach(b=>b.onclick=()=>duplicateCampaign(b.dataset.campaignDuplicate))}
function openCampaignForm(row){openDrawer(`<div class="drawer-head"><h2>Create a campaign</h2><button id="drawer-close" class="icon-button"><i data-lucide="x"></i></button></div><form id="campaign-form"><div class="drawer-body"><div class="field"><label>Campaign name *</label><input name="name" required placeholder="e.g. New season, new favorites"></div><div class="field"><label>Channel</label><select name="channel"><option>Email</option><option>SMS</option></select></div><div class="field"><label>Audience segment</label><select name="segment"><option>All customers</option><option>VIP customers</option><option>Repeat buyers</option><option>Recently active</option><option>New subscribers</option>${(db.savedSegments||[]).map(seg=>`<option>${esc(seg.name)}</option>`).join('')}</select></div><div class="field"><label>Schedule</label><select name="schedule"><option value="Draft">Save as draft</option><option value="Scheduled">Schedule for later</option><option value="Sent">Send now</option></select></div><p class="editor-note">Campaign delivery is simulated in this local demo workspace.</p></div><div class="drawer-actions"><button class="btn btn-primary" style="flex:1">Save campaign</button>${deleteButton('campaigns',row)}</div></form>`);populateEditor('#campaign-form','campaign',row);
$('#campaign-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);const audience=(db.savedSegments||[]).find(seg=>seg.name===f.get('segment'));
const reach=audience?segmentMembers(audience).length:db.contacts.length;
if(row?.status==='Sent'&&f.get('schedule')!=='Sent')return toast('Duplicate a sent campaign to reschedule it','triangle-alert');
const update={name:f.get('name').trim(),channel:f.get('channel'),segment:f.get('segment'),status:f.get('schedule'),audience:row?.status==='Sent'?row.audience:reach,sent:row?.status==='Sent'?row.sent:f.get('schedule')==='Sent'?reach:0,opens:row?.opens||0,clicks:row?.clicks||0,revenue:row?.revenue||0,date:row?.date||today()};
if(row)Object.assign(row,update);
else db.campaigns.unshift({id:uid('m'),...update});saveData();closeDrawer();renderCurrent();toast('Campaign saved','send')})}
function duplicateCampaign(id){const c=db.campaigns.find(x=>x.id===id);if(!c)return;db.campaigns.unshift({...c,id:uid('m'),name:`${c.name} · copy`,status:'Draft',sent:0,opens:0,clicks:0,revenue:0,audience:0,date:today()});saveData();renderCurrent();toast('Campaign duplicated','copy')}
function exportRows(filename,rows){const csv=rows.map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\r\n'),url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);toast('CSV export downloaded','download')}
function exportOrdersCSV(){exportRows(`orders-${today()}.csv`,[['Order','Customer','Total (USD)','Status','Payment','Date','Channel'],...db.orders.map(o=>[o.id,contactFor(o.contactId)?.name,toUsd(o.total),o.status,o.payment,o.date,o.channel])])}
function exportCustomersCSV(){exportRows(`customers-${today()}.csv`,[['Name','Email','Phone','Orders','Lifetime spend (USD)','Source'],...db.contacts.map(c=>[c.name,c.email,c.phone,db.orders.filter(o=>o.contactId===c.id).length,db.orders.filter(o=>o.contactId===c.id&&o.status!=='Cancelled').reduce((s,o)=>s+toUsd(o.total),0).toFixed(2),c.source])])}
function articles(){const count=s=>db.articles.filter(a=>a.status===s).length;return`${heading('CONTENT · STOREFRONT','Articles & blog','Plan, write and publish useful content for your customers.',actionButton('New article','plus','add-article'))}<div class="grid kpi-grid">${kpi('Published',count('Published'),count('Published'),'book-open','2 new','this month')}${kpi('Drafts',count('Draft'),count('Draft'),'file-pen-line','In progress','editorial queue')}${kpi('Scheduled',count('Scheduled'),count('Scheduled'),'calendar-clock','Next up','ready to publish')}${kpi('Article views',db.articles.reduce((s,a)=>s+a.views,0).toLocaleString(),db.articles.reduce((s,a)=>s+a.views,0).toLocaleString(),'eye','12.6%','this month')}</div><div class="card table-card enter-item"><div class="table-toolbar"><div class="input-wrap"><i data-lucide="search"></i><input id="article-search" placeholder="Search article titles..."></div><select id="article-status-filter" class="filter-select"><option>All statuses</option>${['Published','Scheduled','Draft'].map(s=>`<option>${s}</option>`).join('')}</select><span class="table-count">${db.articles.length} articles</span></div><div id="articles-table">${articleTable('','All statuses')}</div></div>`}
function articleTable(q,status){const list=db.articles.filter(a=>(!q||a.title.toLowerCase().includes(q.toLowerCase()))&&(status==='All statuses'||a.status===status));return`<div class="table-scroll"><table><thead><tr><th>Article</th><th>Type</th><th>Category</th><th>Author</th><th>Status</th><th>Views</th><th>Last updated</th><th></th></tr></thead><tbody>${list.map(a=>`<tr><td><div class="article-title-cell">${recordImage(a)}<b>${esc(a.title)}</b><small>${esc(a.excerpt)}</small></div></td><td>${esc(db.workspaceData['article-types'].find(r=>r.id===a.typeId)?.name||'—')}</td><td>${esc(a.category)}</td><td>${esc(a.author)}</td><td><select class="filter-select article-status" data-article-status="${a.id}">${['Draft','Scheduled','Published'].map(s=>`<option ${s===a.status?'selected':''}>${s}</option>`).join('')}</select></td><td>${a.views.toLocaleString()}</td><td>${dateLabel(a.updated)}</td><td><button class="table-mini-btn" data-edit-article="${a.id}"><i data-lucide="pencil"></i></button></td></tr>`).join('')||'<tr><td colspan="8" class="empty-row">No articles match.</td></tr>'}</tbody></table></div>`}
function bindArticles(){const q=$('#article-search'),f=$('#article-status-filter'),draw=()=>{$('#articles-table').innerHTML=articleTable(q.value,f.value);bindArticleRows()};bindSearch(q,draw,f);bindArticleRows()}
function bindArticleRows(){$$('[data-article-status]').forEach(s=>s.addEventListener('change',()=>{const a=db.articles.find(x=>x.id===s.dataset.articleStatus);a.status=s.value;a.updated=today();saveData();renderCurrent();toast('Article status updated','notebook-pen')}));$$('[data-edit-article]').forEach(b=>b.addEventListener('click',()=>openArticleForm(b.dataset.editArticle)))}
function openArticleForm(id){const a=id?db.articles.find(x=>x.id===id):null;openDrawer(`<div class="drawer-head"><h2>${a?'Edit article':'Write an article'}</h2><button id="drawer-close" class="icon-button"><i data-lucide="x"></i></button></div><form id="article-form"><div class="drawer-body"><div class="field"><label>Article type</label><select required name="typeId">${choiceHTML('article-types',a?.typeId)}</select></div><div class="field"><label>Title *</label><input name="title" required value="${esc(a?.title||'')}" placeholder="A story your customers will love"></div><div class="form-row"><div class="field"><label>Category</label><select name="category">${admin.choices('article-categories',a?.category)}</select></div><div class="field"><label>Author</label><select name="author">${['Sang Nguyen','Mai Phuong','An Tran'].map(x=>`<option ${a?.author===x?'selected':''}>${x}</option>`).join('')}</select></div></div><div class="field"><label>Excerpt</label><textarea name="excerpt" placeholder="A short introduction for your article">${esc(a?.excerpt||'')}</textarea></div><div class="field"><label>Article body</label><textarea name="body" style="min-height:150px" placeholder="Start writing your article...">${esc(a?.body||'')}</textarea></div><div class="form-row"><div class="field"><label>Publication status</label><select name="status">${['Draft','Scheduled','Published'].map(s=>`<option ${a?.status===s?'selected':''}>${s}</option>`).join('')}</select></div><div class="field"><label>Publish date</label><input name="updated" type="date" value="${a?.updated||today()}"></div></div></div><div class="drawer-actions"><button class="btn btn-primary" style="flex:1">${a?'Save article':'Save article'}</button>${deleteButton('articles',a)}</div></form>`);$('#article-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),data={typeId:f.get('typeId'),title:f.get('title').trim(),category:f.get('category'),author:f.get('author'),excerpt:f.get('excerpt'),status:f.get('status'),updated:f.get('updated')||today(),views:a?.views||0,body:f.get('body')};if(a)Object.assign(a,data);else db.articles.unshift({id:uid('bl'),...data});saveData();closeDrawer();renderCurrent();toast('Article saved','notebook-pen')})}
function transactions(){const sum=db.transactions.filter(t=>t.status==='Captured').reduce((s,t)=>s+t.amount,0);return`${heading('COMMERCE · PAYMENTS','Transactions','Review payment attempts, captures, refunds and settlement references.','<a class="btn btn-soft" href="#/refunds">Manage returns</a> '+actionButton('Export transactions','download','export-transactions','soft')+attemptButton('Add transaction'))}<div class="grid kpi-grid">${kpi('Captured volume',toUsd(sum),formatMoney(sum,true),'credit-card','12.4%','settled payments')}${kpi('Pending',db.transactions.filter(t=>t.status==='Pending'||t.status==='Authorized').length,String(db.transactions.filter(t=>t.status==='Pending'||t.status==='Authorized').length),'hourglass','Needs review','payment queue')}${kpi('Refunded',db.transactions.filter(t=>t.status==='Refunded').length,String(db.transactions.filter(t=>t.status==='Refunded').length),'undo-2','1.8%','of transactions')}${kpi('Failed',db.transactions.filter(t=>t.status==='Failed').length,String(db.transactions.filter(t=>t.status==='Failed').length),'circle-x','Retry','or contact customer')}</div><div class="card table-card enter-item"><div class="table-toolbar"><div class="input-wrap"><i data-lucide="search"></i><input id="transaction-search" placeholder="Search transaction, order or customer..."></div><select id="transaction-filter" class="filter-select"><option>All statuses</option>${['Captured','Pending','Authorized','Refunded','Failed','Voided'].map(x=>`<option>${x}</option>`).join('')}</select><span class="table-count">${db.transactions.length} transactions</span></div><div id="transactions-table">${transactionTable('','All statuses')}</div></div>`}
function transactionTable(q,status){const list=db.transactions.filter(t=>(!q||`${t.id} ${t.orderId} ${contactFor(t.contactId)?.name} ${t.reference}`.toLowerCase().includes(q.toLowerCase()))&&(status==='All statuses'||t.status===status));return`<div class="table-scroll"><table><thead><tr><th>Transaction</th><th>Order</th><th>Customer</th><th>Payment method</th><th>Reference</th><th>Date</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead><tbody>${list.map(t=>`<tr><td><button class="inline-link" data-transaction="${esc(t.id)}">${esc(t.id)}</button></td><td><button class="inline-link" data-order="${esc(t.orderId)}">#${esc(t.orderId)}</button></td><td>${esc(contactFor(t.contactId)?.name||'Guest')}</td><td>${esc(t.method)}</td><td>${esc(t.reference)}</td><td>${dateLabel(t.date)}</td><td><b>${formatMoney(t.amount)}</b></td><td><span class="status-pill status-${statusClass(t.status)}">${esc(t.status)}</span></td><td><button data-transaction="${esc(t.id)}">Details</button> ${t.status==='Pending'?attemptButton('Edit',t.orderId):''}</td></tr>`).join('')||'<tr><td colspan="9" class="empty-row">No transactions match.</td></tr>'}</tbody></table></div>`}
function bindTransactions(){const q=$('#transaction-search'),f=$('#transaction-filter'),draw=()=>{$('#transactions-table').innerHTML=transactionTable(q.value,f.value);bindTransactionRows()};bindSearch(q,draw,f);bindTransactionRows()}
function bindTransactionRows(){
  bindAttempts();
  $$('[data-transaction]').forEach(button => button.onclick = () => {
    const t = db.transactions.find(row => row.id === button.dataset.transaction);
    openDrawer(`<div class="drawer-head"><h2>${esc(t.id)}</h2><button id="drawer-close" class="btn btn-soft">Close</button></div><div class="drawer-body detail-grid">${Object.entries({Order:t.orderId,Customer:contactFor(t.contactId)?.name||'Guest',Provider:t.method,Merchant:t.merchantReference||'—',Status:t.status,Amount:formatMoney(t.amount),Date:t.date,Reference:t.reference,Return:t.returnId||'—',Reason:t.reason||'—'}).map(([label,value])=>`<div class="detail-field"><small>${label}</small><b>${esc(value)}</b></div>`).join('')}</div>`);
  });
  $$('[data-order]').forEach(button => button.onclick = () => openOrder(button.dataset.order));
}

function exportTransactionsCSV(){exportRows(`transactions-${today()}.csv`,[['Transaction','Order','Customer','Method','Reference','Date','Amount','Status'],...db.transactions.map(t=>[t.id,t.orderId,contactFor(t.contactId)?.name,t.method,t.reference,t.date,t.amount,t.status])])}
function inventory(locations){const total=db.inventory.reduce((s,i)=>s+i.onHand,0),low=db.inventory.filter(i=>i.onHand<=i.reorder).length;return`${heading('COMMERCE · SUPPLY',locations?'Warehouses':'Warehouse inventory',locations?'Manage locations, capacity and stock allocation.':'Monitor available units by product and warehouse.',locations?actionButton('Add warehouse','warehouse','add-warehouse'):'<a class="btn btn-soft" href="#/warehouses">Warehouses</a>')}<div class="grid kpi-grid">${kpi('Units on hand',total,total.toLocaleString(),'boxes','Across locations','available stock')}${kpi('Reserved units',db.inventory.reduce((s,i)=>s+i.reserved,0),db.inventory.reduce((s,i)=>s+i.reserved,0),'package-open','For open orders','pick & pack')}${kpi('Reorder alerts',low,String(low),'triangle-alert','Review now','at or below threshold')}${kpi('Warehouse locations',db.warehouses.length,String(db.warehouses.length),'warehouse','3 regions','fulfillment network')}</div>${locations?`<div data-page-grid class="grid warehouse-grid">${db.warehouses.map(w=>{const stock=db.inventory.filter(i=>i.warehouseId===w.id).reduce((s,i)=>s+i.onHand,0);return`<article class="card warehouse-card"><div class="warehouse-heading"><span class="warehouse-icon"><i data-lucide="warehouse"></i></span><span class="status-pill status-active">${esc(w.code)}</span>${editButton('warehouses',w)}</div><h3>${esc(w.name)}</h3><p>${esc(db.workspaceData['warehouse-statuses'].find(r=>r.id===w.statusId)?.name)}</p><p>${esc(w.city)} · Manager ${esc(w.manager)}</p><div class="warehouse-progress"><span style="width:${Math.min(100,Math.round(stock/w.capacity*100))}%"></span></div><div class="warehouse-meta"><span>${stock} units stocked</span><span>${w.capacity.toLocaleString()} capacity</span></div></article>`}).join('')}</div>`:`<div class="card table-card enter-item" style="margin-top:16px"><div class="table-toolbar"><div class="panel-title">Stock by product & location</div><select id="warehouse-filter" class="filter-select" style="margin-left:auto"><option value="all">All warehouses</option>${db.warehouses.map(w=>`<option value="${w.id}">${esc(w.name)}</option>`).join('')}</select><button class="btn btn-soft" style="height:30px" data-stock-adjust><i data-lucide="sliders-horizontal"></i>Adjust stock</button></div><div id="inventory-table">${inventoryTable('all')}</div></div>`}`}
function inventoryTable(warehouse='all'){const list=db.inventory.filter(i=>warehouse==='all'||i.warehouseId===warehouse);return`<div class="table-scroll"><table><thead><tr><th>Product</th><th>Warehouse</th><th>On hand</th><th>Reserved</th><th>Available</th><th>Reorder point</th><th>Stock health</th><th>Action</th></tr></thead><tbody>${list.map(i=>{const p=db.products.find(x=>x.id===i.productId),w=db.warehouses.find(x=>x.id===i.warehouseId),low=i.onHand<=i.reorder;return`<tr><td><div class="product-cell"><span class="product-thumb" style="background:${p?.color}">${p&&recordImage(p)||esc(p?.name?.slice(0,1)||'P')}</span><span><b>${esc(p?.name||'Product')}</b><small class="subline">${esc(p?.sku||'')}</small></span></div></td><td>${esc(w?.name||'—')}</td><td><input class="stock-input" type="number" min="0" value="${i.onHand}" readonly aria-label="On hand"></td><td>${i.reserved}</td><td><b>${Math.max(0,i.onHand-i.reserved)}</b></td><td>${i.reorder}</td><td><span class="status-pill ${low?'status-low-stock':'status-active'}">${low?'Reorder':'Healthy'}</span></td><td><button class="inline-link" data-stock-index="${db.inventory.indexOf(i)}">Edit</button></td></tr>`}).join('')}</tbody></table></div>`}
function bindInventory(){ $('#inventory-table').onclick=e=>{const b=e.target.closest('[data-stock-index]');if(b)openStockForm(db.inventory[b.dataset.stockIndex])};$('#warehouse-filter').addEventListener('change',e=>drawInventory(e.target.value));$('[data-stock-adjust]').addEventListener('click',()=>openStockForm())}
function drawInventory(value){$('#inventory-table').innerHTML=inventoryTable(value)}
function openStockForm(row){openDrawer(`<div class="drawer-head"><h2>Adjust inventory</h2><button id="drawer-close" class="icon-button"><i data-lucide="x"></i></button></div><form id="stock-form"><div class="drawer-body"><div class="field"><label>Product</label><select name="productId">${db.products.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div><div class="field"><label>Warehouse</label><select name="warehouseId">${db.warehouses.map(w=>`<option value="${w.id}">${esc(w.name)}</option>`).join('')}</select></div><div class="form-row"><div class="field"><label>On hand quantity</label><input name="onHand" type="number" min="0" value="0"></div><div class="field"><label>Reorder point</label><input name="reorder" type="number" min="0" value="10"></div></div><label class="field">Adjustment reason<input name="reason" required maxlength="160"></label><p class="editor-note">This updates demo inventory at the selected location.</p></div><div class="drawer-actions"><button class="btn btn-primary" style="flex:1">Save stock</button>${row&&!row.reserved?'<button type="button" class="btn btn-soft danger-action" id="delete-stock">Delete</button>':''}</div></form>`);
const fields=$('#stock-form').elements;
function populate(){
 const existing=db.inventory.find(i=>i.productId===fields.productId.value&&i.warehouseId===fields.warehouseId.value);
 fields.onHand.value=existing?.onHand??0;fields.reorder.value=existing?.reorder??10;
}
for(const k of ['productId','warehouseId']){
 if(row){fields[k].value=row[k];for(const option of fields[k].options)option.disabled=option.value!==row[k]}
 fields[k].onchange=populate;
}
populate();
$('#delete-stock')?.addEventListener('click',async ()=>{
 if(row.reserved||!await confirmDelete('Remove this stock line and record an adjustment to zero?'))return;
 if(row.onHand&&!adjustStock(row.productId,row.warehouseId,0,row.reorder,'Stock line removed'))return;
 db.inventory.splice(db.inventory.indexOf(row),1);saveData();closeDrawer();renderCurrent();toast('Stock line removed');
});
$('#stock-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),productId=f.get('productId'),warehouseId=f.get('warehouseId');if(!adjustStock(productId,warehouseId,Number(f.get('onHand')),Number(f.get('reorder')),f.get('reason').trim())){toast('Check quantity, reservations and reason','triangle-alert');return}saveData();closeDrawer();renderCurrent();toast('Inventory adjusted','warehouse')})}
function openWarehouseForm(row){openDrawer(`<div class="drawer-head"><h2>Add warehouse</h2><button id="drawer-close" class="icon-button"><i data-lucide="x"></i></button></div><form id="warehouse-form"><div class="drawer-body"><div class="field"><label>Warehouse status</label><select required name="statusId">${choiceHTML('warehouse-statuses',row?.statusId)}</select></div><div class="field"><label>Location name *</label><input name="name" required placeholder="e.g. South fulfillment hub"></div><div class="form-row"><div class="field"><label>Location code</label><input name="code" required placeholder="HCM-02"></div><div class="field"><label>City</label><input name="city" required placeholder="Can Tho"></div></div><div class="form-row"><div class="field"><label>Manager</label><select name="manager">${['Sang Nguyen','Bao Tran','Khoa Le'].map(x=>`<option>${x}</option>`).join('')}</select></div><div class="field"><label>Capacity</label><input name="capacity" type="number" value="1000" min="1"></div></div></div><div class="drawer-actions"><button class="btn btn-primary" style="flex:1">Add location</button>${deleteButton('warehouses',row)}</div></form>`);populateEditor('#warehouse-form','warehouse',row);
$('#warehouse-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);const update={statusId:f.get('statusId'),name:f.get('name').trim(),code:f.get('code').trim(),city:f.get('city').trim(),manager:f.get('manager'),capacity:Number(f.get('capacity'))};
if(!update.code||!update.name||db.warehouses.some(w=>w!==row&&w.code.toLowerCase()===update.code.toLowerCase()))return toast('Use a unique warehouse code','triangle-alert');
if(row)Object.assign(row,update);
else db.warehouses.push({id:uid('wh'),...update});saveData();closeDrawer();renderCurrent();toast('Warehouse saved','warehouse')})}
function loaderPicker(){
  const loader=window.SproutLoader,current=loader.current();
  return `<section class="card panel"><h2 class="panel-title">Loading screen</h2><p class="panel-subtitle">Shown while the workspace opens or switches. Saved in this browser.</p>
    <div class="loader-options" role="radiogroup" aria-label="Loading screen">${loader.variants.filter(item=>!item.story).map(({id,name,note})=>
    `<button type="button" class="loader-option" role="radio" aria-checked="${id===current}" data-loader-choice="${id}"><span class="loader-art" data-loader="${id}">${loader.picture(id)}</span><b>${name}</b><small>${note}</small></button>`).join('')}</div>
    <button type="button" class="btn btn-soft" data-loader-preview><i data-lucide="play"></i>Preview full screen</button>
    <p class="panel-subtitle" id="loader-status" role="status"></p></section>`;
}
function bindLoaderPicker(){
  const loader=window.SproutLoader,choices=$$('[data-loader-choice]');
  for(const button of choices)button.addEventListener('click',()=>{
    if(!loader.set(button.dataset.loaderChoice)){$('#loader-status').textContent='Unable to save. Check browser storage.';return;}
    for(const item of choices)item.setAttribute('aria-checked',String(item===button));
    $('#loader-status').textContent=button.querySelector('b').textContent+' selected.';
  });
  $('[data-loader-preview]').addEventListener('click',()=>loader.show({duration:3600}));
}
function authScenePicker(){
  const current=authStyle();
  return `<section class="card panel"><h2 class="panel-title">Sign-in scene</h2><p class="panel-subtitle">The 3D animation on the sign-in, sign-up and forgot-password pages. Used by the 3D Advance theme and saved in this browser. Staff badge also plays its own loading screens between these pages.</p>
    <div class="loader-options" role="radiogroup" aria-label="Sign-in scene">${authStyles.map(({id,name,note})=>
    `<button type="button" class="loader-option" role="radio" aria-checked="${id===current}" data-scene-choice="${id}"><img class="scene-thumb" src="assets/auth-scenes/${id}.jpg" alt="" loading="lazy" width="360" height="270"><b>${name}</b><small>${note}</small></button>`).join('')}</div>
    <a class="btn btn-soft" href="#/signin"><i data-lucide="eye"></i>Open the sign-in page</a>
    <p class="panel-subtitle" id="scene-status" role="status"></p></section>`;
}
function bindAuthScenePicker(){
  const choices=$$('[data-scene-choice]');
  for(const button of choices)button.addEventListener('click',()=>{
    if(!setAuthStyle(button.dataset.sceneChoice)){$('#scene-status').textContent='Unable to save. Check browser storage.';return;}
    for(const item of choices)item.setAttribute('aria-checked',String(item===button));
    $('#scene-status').textContent=button.querySelector('b').textContent+' selected.'+
      (document.documentElement.dataset.template==='depth'?'':' Switch to the 3D Advance theme to see it.');
  });
}
function settings(){
  return heading('PERSONAL','Settings','Select your preferred workspace appearance.')+
    `<div class="settings-content">${appearance(db.settings.dark)}
    ${loaderPicker()}
    ${authScenePicker()}
    <section class="card panel"><h2 class="panel-title">Account & workspace</h2><div class="ops-links">
    <a class="btn btn-soft" href="#/profile">Profile & security</a>
    ${can('settings.read')?'<a class="btn btn-soft" href="#/workspace-settings">Workspace settings</a>':''}
    <a class="btn btn-soft" href="#/signout">Sign out</a></div></section></div>`;
}
let themeTimer;
function bindSettings(){
  bindLoaderPicker();
  bindAuthScenePicker();
  const toggle=$('#dark-toggle');
  const status=$('#appearance-status');
  toggle.addEventListener('change',()=>{
    const previous=db.settings.dark;
    db.settings.dark=toggle.checked;
    if(!saveData()){
      db.settings.dark=previous;
      toggle.checked=previous;
      status.textContent='Unable to save. Check browser storage.';
      return;
    }
    document.body.classList.add('changing-theme');
    document.body.classList.toggle('dark',toggle.checked);
    window.SproutLoader.setDark(toggle.checked);
    clearTimeout(themeTimer);
    themeTimer=setTimeout(()=>document.body.classList.remove('changing-theme'),520);
    status.textContent=toggle.checked?'Dark mode enabled.':'Light mode enabled.';
  });
}
const {openDispatch, startPacking, fulfillment, movements, dispatch, returns, bindMovements, bindDispatch, bindReturns, adjustStock, reserveOrder, cancelOrder} = logisticsPages({heading, esc, openDrawer, closeDrawer, toast, renderCurrent});
const {canCollect,collectPayment,attemptButton,bindAttempts,payments,bindPayments,paymentProviders,bindProviders} = integrationPage({heading,esc,toast,openDrawer,closeDrawer,renderCurrent});
const showJourney=createJourney({esc,openDrawer,openDispatch,startPacking,collectPayment,openCancellation,openOrder,canCollect});
const admin = adminPages({heading,esc,openDrawer,closeDrawer,renderCurrent,toast});
const access = accessPage({heading,esc,openDrawer,closeDrawer,toast,renderCurrent});
const library=mediaTools({heading,esc,toast,openDrawer,closeDrawer,renderCurrent});
const workspace=workspacePages({heading,esc,openDrawer,closeDrawer,toast,renderCurrent,exportRows});
const audit=auditPage({db,esc,heading,openDrawer,exportRows,can});
startAudit(db,()=>signedAccount()?.name||'Guest',pageNames);
const features=featuresPage({esc,canOpenRoute,initials,account:()=>{
  const actor=signedAccount(),own=actor.id==='u1'?db.profile:actor;
  return {name:own.name,email:own.email,role:actor.role};
}});
const renderers={menu:features.render,'audit-log':audit.render,...admin.routes,...workspace.routes,dashboard,settings,distribution:workspace.routes.distribution,
  roles:access.roles,accounts:access.accounts,permissions:access.permissions,media:library.media,
  articles,products,campaigns,orders,customers,transactions,payments,'payment-providers':paymentProviders,
  refunds:returns,fulfillment,warehouses:()=>inventory(true),inventory:()=>inventory(false),
  'warehouse-import':()=>movements('Receipt'),'warehouse-export':()=>movements('Issue')};
const binders={menu:features.bind,'audit-log':audit.bind,dashboard:initDashboard,settings:bindSettings,accounts:access.bindUsers,roles:access.bindUsers,permissions:access.bindUsers,
  media:library.bindMedia,articles:bindArticles,products:bindProducts,campaigns:bindCampaigns,orders:bindOrders,customers:bindCustomers,
  transactions:bindTransactions,payments:bindPayments,'payment-providers':bindProviders,refunds:bindReturns,fulfillment:bindDispatch,
  inventory:bindInventory,'warehouse-import':()=>bindMovements('Receipt'),'warehouse-export':()=>bindMovements('Issue')};
function renderCurrent(){setRoute()}
let drawerReturnFocus;
function populateEditor(selector,title,row){
  if(!row)return;
  const form=$(selector);
  $('#drawer-title').textContent='Edit '+title;
  form.querySelector('.btn-primary').textContent='Save changes';
  for(const el of form.elements){
    const value=row[el.name==='schedule'?'status':el.name];
    if(value==null||!el.name)continue;
    if(el.tagName==='SELECT'&&![...el.options].some(o=>o.value===value))el.add(new Option(value,value));
    el.value=value;
  }
}
function openDrawer(content){
  const drawer=$('#drawer');
  if(!drawer.classList.contains('open')) drawerReturnFocus=document.activeElement;
  $('#drawer-content').innerHTML=content;
  groupEditorFields(drawer);
  const title=drawer.querySelector('h2');
  if(title){title.id='drawer-title';drawer.setAttribute('aria-labelledby',title.id);}
  drawer.scrollTop=0;drawer.inert=false;
  drawer.classList.add('open');
  $('#drawer-backdrop').classList.add('open');
  lucide.createIcons({root:drawer});
  const close=$('#drawer-close');
  if(close){
    close.setAttribute('aria-label','Close details');
    close.addEventListener('click',closeDrawer);
    close.focus();
  }
  $('#drawer-backdrop').onclick=closeDrawer;
  $$('[data-close-drawer]',drawer).forEach(button=>button.addEventListener('click',closeDrawer));
}
function closeDrawer(){
  const drawer=$('#drawer');
  if(!drawer.classList.contains('open'))return;
  if(drawerReturnFocus?.isConnected)drawerReturnFocus.focus();
  else $('#mobile-menu').focus();
  drawer.classList.remove('open');
  drawer.inert=true;
  $('#drawer-backdrop').classList.remove('open');
}
function openContactForm(id){const c=id?contactFor(id):null,editing=!!c;openDrawer(`<div class="drawer-head"><h2>${editing?'Edit contact':'Add a new contact'}</h2><button id="drawer-close" class="icon-button"><i data-lucide="x"></i></button></div><form id="contact-form"><div class="drawer-body"><div class="field"><label>Full name *</label><input name="name" value="${esc(c?.name||'')}" required minlength="2" placeholder="e.g. Mai Phuong Nguyen"></div><div class="form-row"><div class="field"><label>Email *</label><input type="email" name="email" value="${esc(c?.email||'')}" required placeholder="name@company.vn"></div><div class="field"><label>Phone</label><input name="phone" value="${esc(c?.phone||'')}" placeholder="+84 ..."></div></div><div class="field"><label>Company *</label><select name="companyId" required><option value="">Choose a company</option>${db.companies.map(co=>`<option value="${co.id}" ${c?.companyId===co.id?'selected':''}>${esc(co.name)}</option>`).join('')}</select></div><div class="field"><label>Job title</label><input name="role" value="${esc(c?.role||'')}" placeholder="e.g. Marketing Manager"></div><div class="form-row"><div class="field"><label>Lead status</label><select name="status">${['Hot Lead','Warm','Cold','Customer'].map(x=>`<option ${c?.status===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>Source</label><select name="source">${['Website','Referral','Social','Ads','Event','LinkedIn'].map(x=>`<option ${c?.source===x?'selected':''}>${x}</option>`).join('')}</select></div></div><div class="field"><label>Owner</label><select name="owner">${['Sang Nguyen','Bao Tran','Khoa Le'].map(x=>`<option ${c?.owner===x?'selected':''}>${x}</option>`).join('')}</select></div></div><div class="drawer-actions"><button type="submit" class="btn btn-primary" style="flex:1">${editing?'Save changes':'Create contact'}</button><button type="button" class="btn btn-soft" data-close-drawer>Cancel</button>${deleteButton('contacts',c)}</div></form>`);$('#contact-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),name=f.get('name').trim(),email=f.get('email').trim();if(!name||!email){toast('Name and email are required','circle-alert');return}if(db.contacts.some(x=>x.email.toLowerCase()===email.toLowerCase()&&x.id!==id)){toast('That email is already in your contacts','circle-alert');return}const data={name,email,phone:f.get('phone').trim(),companyId:f.get('companyId'),role:f.get('role').trim(),status:f.get('status'),source:f.get('source'),owner:f.get('owner')};if(editing)Object.assign(c,data);else db.contacts.unshift({id:uid('c'),...data,created:today(),notes:[]});saveData();closeDrawer();if(['contacts','customers'].includes(location.hash.split('/')[1]))renderCurrent();else location.hash='#/customers';toast(editing?'Contact updated':'Contact added','user-round-check')})}
function openLogin(){location.hash='#/signout'}
function updateCounts(){$('#order-count').textContent=can('orders.read')?db.orders.length:''}
function toggleMobileNavigation(open){
  $('#sidebar').classList.toggle('mobile-open',open);
  $('#mobile-menu').setAttribute('aria-expanded',String(open));
  $('#sidebar-shade').hidden=!open;
  $('#sidebar-shade').classList.toggle('open',open);
}
function wireGlobal(){
  document.addEventListener('keydown',event=>{
    if(event.key!=='Tab'||!$('#drawer').classList.contains('open'))return;
    const focusable=$$('#drawer a[href], #drawer button, #drawer input, #drawer textarea, #drawer select')
      .filter(item=>!item.disabled&&item.getClientRects().length);
    if(!focusable.length)return;
    const first=focusable[0], last=focusable.at(-1);
    if(event.shiftKey&&(document.activeElement===first||!$('#drawer').contains(document.activeElement))){
      event.preventDefault();last.focus();
    }else if(!event.shiftKey&&(document.activeElement===last||!$('#drawer').contains(document.activeElement))){
      event.preventDefault();first.focus();
    }
  });

  const enforceAccess=event=>{
    const key=location.hash.replace(/^#\/?/,'').split('?')[0]||'dashboard';
    const permission=mutationPermission(key,event.target);
    if(permission&&!can(permission)){
      event.preventDefault();event.stopImmediatePropagation();
      if(event.type==='change') renderCurrent();
      toast('This role does not allow that action','triangle-alert');
    }
  };
  for(const type of ['click','submit','change']) document.addEventListener(type,enforceAccess,true);
document.addEventListener('click',e=>{const button=e.target.closest('[data-action]');if(button){const actions={'add-contact':()=>openContactForm(),'add-product':()=>openProductForm(),'add-campaign':()=>openCampaignForm(),
'export-orders':exportOrdersCSV,'export-customers':exportCustomersCSV,'export-transactions':exportTransactionsCSV,
'duplicate-campaign':()=>duplicateCampaign(button.dataset.campaign),'add-order':openOrderForm,'add-article':()=>openArticleForm(),'add-warehouse':()=>openWarehouseForm()};actions[button.dataset.action]?.();return}});$('#search-open').addEventListener('click',openSearch);$('#search-modal').addEventListener('click',e=>{if(e.target===$('#search-modal'))closeSearch()});$('#mobile-menu').addEventListener('click',()=>toggleMobileNavigation(!$('#sidebar').classList.contains('mobile-open')));$('#sidebar-shade').addEventListener('click',()=>toggleMobileNavigation(false));$('#notifications').addEventListener('click',()=>toast(can('orders.read')?`${db.orders.filter(o=>o.status==='Pending').length} orders awaiting payment`:'No new notifications','bell'));$('#logout-btn').addEventListener('click',openLogin);document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}if(e.key==='Escape'){closeSearch();closeDrawer();toggleMobileNavigation(false)}});document.addEventListener('mousemove',e=>{if(touchLayout.matches)return;const m=$('#mascot');if(!m)return;const eyes=$$('.mascot-eye',m);eyes.forEach(eye=>{const r=eye.getBoundingClientRect(),dx=Math.max(-1.5,Math.min(1.5,(e.clientX-(r.left+r.width/2))/35)),dy=Math.max(-1.2,Math.min(1.2,(e.clientY-(r.top+r.height/2))/35));eye.style.transform=`translate(${dx}px,${dy}px)`})})}
function openSearch(){if(!$('#login-screen').classList.contains('hidden'))return;$('#search-modal').classList.remove('hidden');const i=$('#global-search');i.value='';searchResults('');i.focus();i.oninput=()=>searchResults(i.value)}function closeSearch(){$('#search-modal').classList.add('hidden')}function searchResults(q){const host=$('#search-results'),term=q.toLowerCase();const rows=[...(can('customers.read')?db.contacts:[]).filter(c=>can('customers.read')&&`${c.name} ${c.email}`.toLowerCase().includes(term)).slice(0,3).map(c=>({label:c.name,sub:'Customer',icon:'user-round',action:()=>{closeSearch();location.hash='#/customers';setTimeout(()=>openCustomer(c.id),50)}})),...$$('.primary-nav [data-route]:not([hidden])').map(link=>link.dataset.route).map(k=>({label:pageNames[k],sub:'Page',icon:'arrow-up-right',action:()=>{closeSearch();location.hash=`#/${k}`}})).filter(r=>r.label.toLowerCase().includes(term)).slice(0,4)];host.innerHTML=rows.slice(0,7).map((r,i)=>`<button class="search-result" data-search-index="${i}"><i data-lucide="${r.icon}"></i><span style="flex:1">${esc(r.label)}</span><small style="color:#a0aaa2">${esc(r.sub)}</small></button>`).join('')||'<div style="padding:16px;color:#909b92;font-size:11px">No matches yet.</div>';lucide.createIcons({root:host});$$('[data-search-index]').forEach((b,i)=>b.onclick=rows[i].action)}
const publicUI=publicPages({esc,toast});
initializeThemes();
window.SproutLoader.setDark(db.settings.dark);
startTelemetry();
$('#copyright-year').textContent=new Date().getFullYear();
$('#template-picker').addEventListener('change',()=>{
  if(location.hash.split('?')[0]==='#/dashboard')setRoute();
});
lucide.createIcons();
initializeThemeScenes();
configureRows({esc,openDrawer,closeDrawer,exportRows,openOrder,openCustomer,removable,
  editable:id=>can('orders.write')&&db.orders.some(o=>o.id===id&&['Pending','Paid','Processing'].includes(o.status))
});
const prepareLists=enhanceLists($('#app-content'));
initializeInterface();
setupRecords({editors:{warehouses:openWarehouseForm,campaigns:openCampaignForm,contacts:r=>openContactForm(r.id),media:library.editMedia},esc,openDrawer,closeDrawer,renderCurrent,toast});
window.addEventListener('hashchange',()=>{$('#toast-region').replaceChildren();closeDrawer();closeSearch();setRoute();});wireGlobal();if(!location.hash)location.hash='#/dashboard';else setRoute();setTimeout(()=>mascotMood('hello'),400);
