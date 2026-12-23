import {money,toUsd,formatUsd} from './mockData.js';
// All dashboard series use the same non-cancelled order population.
export function advanceDashboard({orders,months,channels,esc,formatMoney,canOpenRoute,contactFor,orderLabel,topProducts,kpi,stock,pending,db,create}) {
  const byMonth=new Map(months.map(d=>[d.toISOString().slice(0,7),{sales:0,count:0}]));
  for(const order of orders){
    const item=byMonth.get(order.date.slice(0,7));
    if(item){item.sales+=order.total;item.count++}
  }
  const series=[...byMonth.values()], current=series.at(-1), previous=series.at(-2);
  const delta=previous.sales?(current.sales/previous.sales-1)*100:null;
  const month=months.at(-1).toLocaleString('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
  const compare=delta===null?'No sales last month':`<strong class="${delta<0?'decline':''}">${delta>0?'+':''}${delta.toFixed(1)}%</strong> vs last month`;
  const recent=canOpenRoute('orders')?db.orders.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5):[];
  const mix=channels.slice(0,5);
  if(channels.length>5)mix.push(['Other',channels.slice(5).reduce((sum,c)=>sum+c[1],0)]);
  const link=(route,label)=>canOpenRoute(route)?`<a href="#/${route}">${label} ↗</a>`:'';
  const total=orders.reduce((sum,o)=>sum+o.total,0);
  return `<section class="page-heading v3-hero enter-item"><div>
    <div class="eyebrow">3D Advance Dashboard V3</div>
    <p>${esc(db.brand.name)} · Sales in ${month}</p>
    <h1 title="${money(current.sales)}">${formatMoney(current.sales,true)}</h1>
    <div class="v3-change">${compare}</div></div>
    <div class="heading-actions">${create}${link('reports','View reports')}</div></section>
    <div class="grid kpi-grid v3-metrics">
    ${kpi('Total orders',orders.length,orders.length,'shopping-bag',formatMoney(total,true),'in sales','','orders')}
    ${kpi('Customers',db.contacts.length,db.contacts.length,'users-round',new Set(orders.map(o=>o.contactId)).size,'buyers','','customers')}
    ${kpi('To fulfill',pending,pending,'truck','Ready','for dispatch','','fulfillment')}
    ${kpi('Low stock',stock,stock,'boxes','Check','inventory levels','','inventory')}</div>
    <div class="v3-grid">
    <section class="card panel enter-item"><div class="v3-head"><h2 class="panel-title">Sales trends</h2>
    <div class="v3-switch"><button aria-pressed="true">Revenue</button><button aria-pressed="false">Orders</button></div></div>
    <div class="v3-head"><span id="v3-summary" aria-live="polite"></span><select id="v3-range" aria-label="Period"><option value="12">12 months</option><option value="6">6 months</option><option value="3">3 months</option></select></div>
    <div class="v3-plot"><canvas id="v3-line" data-series='${JSON.stringify(series)}' aria-label="Monthly sales trend"></canvas></div></section>
    <section class="card panel enter-item"><div class="v3-head"><h2 class="panel-title">Orders by channel</h2><small>All time</small></div>
    ${orders.length?`<div class="v3-ring"><canvas id="v3-mix" aria-label="Order distribution by channel"></canvas><b>${orders.length}<small>Orders</small></b></div>
    ${mix.map(([name,count],i)=>`<div class="v3-source" data-count-value="${count}"><i style="background:${['#7764ec','#20babe','#ffa454','#ee739e','#5189cb','#88bd58'][i]}"></i><span>${esc(name)}</span><b>${count}</b><small>${(count/orders.length*100).toFixed(1)}%</small></div>`).join('')}`:'No orders yet'}</section>
    ${recent.length?`<section class="card panel enter-item"><div class="v3-head"><h2 class="panel-title">Recent orders</h2>${link('orders','All orders')}</div>
    ${recent.map(o=>`<button class="v3-order" data-recent="${esc(o.id)}"><span><b>${esc(contactFor(o.contactId)?.name||'Guest')}</b><small>${esc(o.id)} · ${esc(o.date)}</small></span><span class="v3-state" data-state="${esc(o.status)}">${esc(orderLabel(o))}</span><b>${formatMoney(o.total,true)}</b></button>`).join('')}</section>`:''}
    <section class="card panel enter-item v3-top"><div class="v3-head"><h2 class="panel-title">Top products</h2>${link('products','Catalog')}</div>${topProducts(true)||'No product sales yet'}</section></div>`;
}

export function bindAdvance({months,chartRefs,openOrder}){
  const line=document.querySelector('#v3-line'),range=document.querySelector('#v3-range');
  const buttons=[...document.querySelectorAll('.v3-switch button')];
  const series=JSON.parse(line.dataset.series);
  document.querySelectorAll('[data-recent]').forEach(btn=>btn.onclick=()=>openOrder(btn.dataset.recent));
  const options=()=>({responsive:true,maintainAspectRatio:false,animation:{duration:360},plugins:{legend:{display:false},tooltip:{displayColors:false,padding:10}}});
  let chart,metric=0;
  const label=v=>metric?v.toLocaleString('en-US'):formatUsd(v,true);
  function update(){
    const start=-Number(range.value);
    const data=series.slice(start).map(x=>metric?x.count:toUsd(x.sales));
    const labels=months.slice(start).map(d=>d.toLocaleString('en-US',{month:'short',timeZone:'UTC'}));
    document.querySelector('#v3-summary').textContent=label(data.reduce((sum,n)=>sum+n,0))+(metric?' orders':' revenue');
    const empty=!series.slice(start).some(item=>item.count);
    line.parentNode.classList.toggle('v3-empty',empty);
    if(!window.Chart){line.parentNode.textContent=labels.map((m,i)=>m+' '+label(data[i])).join(' · ');return}
    if(chart){
      chart.data.labels=labels;chart.data.datasets[0].data=data;chart.update();return;
    }
    const opts=options();
    opts.interaction={intersect:false,mode:'index'};
    opts.plugins.tooltip.callbacks={label:c=>label(c.raw)};
    opts.scales={x:{grid:{display:false},ticks:{maxRotation:0}},y:{beginAtZero:true,border:{display:false},ticks:{maxTicksLimit:6,precision:0,callback:v=>label(v)}}};
    chart=new Chart(line,{type:'line',data:{labels,datasets:[{data,fill:true,cubicInterpolationMode:'monotone'}]},options:opts});
    chartRefs.push(chart);
  }
  buttons.forEach((btn,i)=>btn.onclick=()=>{
    metric=i;buttons.forEach(b=>b.setAttribute('aria-pressed',b===btn));update();
  });
  range.onchange=update;update();
  const ring=document.querySelector('#v3-mix');
  if(ring&&!window.Chart)ring.hidden=true;
  if(ring&&window.Chart){
    const rows=[...document.querySelectorAll('.v3-source')];
    chartRefs.push(new Chart(ring,{type:'doughnut',data:{labels:rows.map(r=>r.querySelector('span').textContent),datasets:[{data:rows.map(r=>Number(r.dataset.countValue))}]},options:{...options(),cutout:'73%',layout:{padding:12}}}));
  }
}
