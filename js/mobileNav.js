// App-style navigation for phones: the bottom tab bar, the header back button and the
// "All features" screen. The sidebar stays the single source of truth for the features.
const $=(s,root=document)=>root.querySelector(s),$$=(s,root=document)=>[...root.querySelectorAll(s)];

// Read the icon names now, before the icon libraries replace the placeholders.
const item=link=>({route:link.dataset.route,label:$('span',link).textContent,icon:$('[data-lucide]',link).dataset.lucide,link});
const overview=item($('.primary-nav a[data-route=dashboard]'));
const groups=$$('.sidebar-group').map(group=>({
  name:$('summary span',group).textContent,
  items:$$('a[data-route]',group).map(item)
}));
groups.find(group=>group.name==='Insights').items.unshift(overview);

let visited=0;
addEventListener('hashchange',()=>visited++);

export function syncMobileNav({route,canOpenRoute,pending}){
  const bar=$('#tabbar');
  let matched=false;
  for(const tab of $$('a[data-tab]',bar)){
    const name=tab.dataset.tab,active=name===route;
    tab.hidden=name!=='menu'&&!canOpenRoute(name);
    matched||=active;
    tab.classList.toggle('active',active);
    if(active)tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');
  }
  // Every other screen is reached through Features, so keep that tab lit.
  $('a[data-tab=menu]',bar).classList.toggle('active',!matched||route==='menu');
  const badge=$('.tab-badge',bar);
  badge.textContent=pending>99?'99+':pending;
  badge.hidden=!pending;
  const back=$('#app-back');
  back.hidden=matched;
  back.onclick=()=>{if(visited)history.back();else location.hash='#/menu'};
}

export function featuresPage({esc,canOpenRoute,account,initials}){
  function render(){
    const {name,role,email}=account();
    const picker=$('#workspace-picker');
    return `<div class="features">
      <h1 class="features-title">All features</h1>
      <a class="card features-account enter-item" href="#/profile">
        <span class="features-avatar">${esc(initials(name))}</span>
        <span><b>${esc(name)}</b><small>${esc(role)} · ${esc(email)}</small></span>
        <i data-lucide="chevron-right"></i>
      </a>
      <div class="features-tools enter-item">
        <label class="features-search"><i data-lucide="search"></i><input type="search" id="feature-query" placeholder="Search features" aria-label="Search features" autocomplete="off"></label>
        <label class="features-workspace">Workspace<select id="feature-workspace" ${picker.disabled?'disabled':''}>${picker.innerHTML}</select></label>
      </div>
      ${groups.map((group,index)=>{
        const items=group.items.filter(entry=>canOpenRoute(entry.route));
        return items.length?`<section class="card features-group enter-item" data-hue="${index%5}">
          <h2>${esc(group.name)}<small>${items.length}</small></h2>
          <div class="features-grid">${items.map(entry=>`<a href="#/${entry.route}"><span class="features-icon"><i data-lucide="${entry.icon}"></i></span><span class="features-label">${esc(entry.label)}</span></a>`).join('')}</div>
        </section>`:'';
      }).join('')}
      <p class="features-empty" role="status" hidden>No feature matches your search.</p>
      <a class="btn btn-soft features-signout" href="#/signout"><i data-lucide="log-out"></i>Sign out</a>
    </div>`;
  }
  function bind(){
    const query=$('#feature-query'),select=$('#feature-workspace'),picker=$('#workspace-picker');
    select.value=picker.value;
    select.onchange=()=>{picker.value=select.value;picker.onchange()};
    query.oninput=()=>{
      const text=query.value.trim().toLowerCase();
      let total=0;
      for(const section of $$('.features-group')){
        const whole=$('h2',section).firstChild.textContent.toLowerCase().includes(text);
        let shown=0;
        for(const link of $$('a',section)){
          link.hidden=!whole&&!link.textContent.toLowerCase().includes(text);
          shown+=!link.hidden;
        }
        section.hidden=!shown;total+=shown;
        $('h2 small',section).textContent=shown;
      }
      $('.features-empty').hidden=total>0;
    };
  }
  return {render,bind};
}
