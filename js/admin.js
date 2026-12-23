import {showcase,bindShowcase,previewReward} from './rewards.js';
import {signedAccount} from './access.js';
import {deleteButton} from './records.js';
import {db, saveData, uid, workspaces, activeWorkspace, money, toUsd, fromUsd} from './mockData.js';

export function adminPages({heading, esc, openDrawer, closeDrawer, renderCurrent, toast}) {
  const definitions = {
    carriers:['Shipping carriers',[['name','Carrier name'],['service','Service level'],['days','Transit days','number'],['fee','Base rate (USD)','money']],[['GHN','Standard',3,25000],['Viettel Post','Express',2,35000],['GHTK','Economy',4,19000]]],
    suppliers: ['Suppliers', [['name','Supplier'],['email','Email','email'],['phone','Phone','tel'],['leadTime','Lead time (days)','number']], [['Saigon Craft Supply','orders@example.com','0900000101',4],['Hanoi Packaging','sales@example.com','0900000102',7]]],
    coupons: ['Coupons', [['name','Code'],['value','Discount (%)','number'],['expires','Expires','date']], [['WELCOME10',10,'2027-12-31']]],
    'gift-cards': ['Gift cards', [['name','Code'],['value','Balance (USD)','money'],['expires','Expires','date']], [['DEMO-GIFT-500',500000,'2027-12-31']]],
    'article-categories': ['Article categories', [['name','Category']], []],
    'product-categories': ['Product categories', [['name','Category']], []],
    'product-types': ['Product types', [['name','Type']], [['Physical product'],['Digital product'],['Bundle']]],
    workspaces: ['Workspaces', [['name','Workspace'],['slug','Tenant identifier']], [['Nova Studio','nova-studio']]]
  };
  db.catalogAdmin ??= {};
  for (const [key,[,fields,seed]] of Object.entries(definitions)) {
    const examples = key === 'article-categories' ? [...new Set(db.articles.map(a => a.category))].map(name => [name])
      : key === 'product-categories' ? [...new Set(db.products.map(p => p.category))].map(name => [name]) : seed;
    db.catalogAdmin[key] ??= examples.map(values => ({id:uid(key),active:true,
      ...Object.fromEntries(fields.map(([id],i) => [id,values[i]]))}));
  }
  db.catalogAdmin.workspaces = workspaces;
  db.profile ??= {name:'Sang Nguyen',email:'sangnht3005@yahoo.com',twoFactor:false};
  function choices(key,current) {
    const names = db.catalogAdmin[key].filter(item => item.active).map(item => item.name);
    if (current && !names.includes(current)) names.push(current);
    return names.map(name => `<option ${name === current ? 'selected' : ''}>${esc(name)}</option>`).join('');
  }
  const rewards={coupons:'coupon','gift-cards':'gift card'};
  function render(key) {
    const [title,fields] = definitions[key];
    return heading('MANAGEMENT',title,key === 'workspaces' ? 'Workspace metadata preview. Each workspace has its own local demo data.' : '',
      `<button class="btn btn-primary" id="new-admin-record">Add ${rewards[key]||'record'}</button>`) +
      showcase(key,esc)+`<div class="card table-card"><div class="table-scroll"><table><thead><tr>
      ${fields.map(([,label]) => `<th>${esc(label)}</th>`).join('')}<th>Status</th><th></th></tr></thead><tbody>
      ${db.catalogAdmin[key].map(row => `<tr data-admin-id="${esc(row.id)}">${fields.map(([field,,type]) => `<td>${esc(type === 'money' ? money(row[field]) : row[field])}</td>`).join('')}
      <td>${row.active ? 'Active' : 'Archived'}</td><td><button class="btn btn-soft" data-admin-edit="${esc(row.id)}">Edit</button></td></tr>`).join('')}
      </tbody></table></div></div>`;
  }
  function bind(key) {
    bindShowcase();
    const rows = db.catalogAdmin[key];
    document.querySelector('#new-admin-record').onclick = () => edit(key);
    document.querySelectorAll('[data-admin-edit]').forEach(button => {
      button.onclick = () => edit(key,rows.find(row => row.id === button.dataset.adminEdit));
    });
  }
  function edit(key,row) {
    const [title,fields] = definitions[key];
    openDrawer(`<div class="drawer-head"><h2>${rewards[key]?(row?'Edit ':'Add ')+rewards[key]:esc(title)}</h2><button class="btn btn-soft" id="drawer-close">Close</button></div>
      <form id="admin-record" class="drawer-body">${fields.map(([id,label,type='text']) => `
      <label class="field">${esc(label)}<input name="${id}" type="${type === 'money' ? 'number' : type}" value="${esc((type === 'money' && row ? toUsd(row[id]) : row?.[id]) ?? '')}" required
      ${type === 'number' ? 'min="0" step="1"' : type === 'money' ? 'min="0" step="0.01"' : ''} ${key === 'coupons' && id === 'value' ? 'max="100"' : ''}></label>`).join('')}
      <label class="field">Status<select name="active"><option>Active</option><option ${row?.active === false ? 'selected' : ''}>Archived</option></select></label>
      <button class="btn btn-primary">Save</button> ${deleteButton(key,row)}</form>`);
    previewReward(document.querySelector('#admin-record'),key,row,esc);
    document.querySelector('#admin-record').onsubmit = event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const values = Object.fromEntries(fields.map(([id,,type]) => [id,type === 'money' ? fromUsd(data.get(id),row?.[id]) : type === 'number' ? Number(data.get(id)) : data.get(id).trim()]));
      if (!values.name || db.catalogAdmin[key].some(item => item.id !== row?.id &&
        item.name.toLowerCase() === values.name.toLowerCase())) return toast('Enter a unique name or code','triangle-alert');
      if (key === 'workspaces' && (!/^[a-z0-9-]+$/.test(values.slug) ||
        db.catalogAdmin[key].some(item => item.id !== row?.id && item.slug === values.slug))) return toast('Enter a unique tenant identifier using lowercase letters, digits or hyphens','triangle-alert');
      if(key==='suppliers'&&row)db.products.filter(p=>p.supplier===row.name).forEach(p=>p.supplier=values.name);
      if (key.endsWith('-categories') || key === 'product-types') {
        const records = key === 'article-categories' ? db.articles : db.products;
        const field = key === 'product-types' ? 'type' : 'category';
        if (row && row.name !== values.name) records.filter(record => record[field] === row.name)
          .forEach(record => {record[field] = values.name;});
      }
      const update = {...values,active:data.get('active') === 'Active'};
      if(rewards[key])update.styleIndex=Number(data.get('design'));
      if (key === 'workspaces' && row?.id === activeWorkspace.id && !update.active) return toast('Switch workspace before archiving this one','triangle-alert');
      if (row) Object.assign(row,update);
      else db.catalogAdmin[key].push({id:uid(key),...update});
      saveData();closeDrawer();renderCurrent();toast('Record saved');
    };
  }
  function profile() {
    const profile=signedAccount().id==='u1'?db.profile:signedAccount();
    return heading('ACCOUNT','Profile & security','Personal preferences and two-step verification preview.') +
      `<form id="account-profile" class="card panel">
      <label class="field">Full name<input name="name" required value="${esc(profile.name)}"></label>
      <label class="field">Email<input name="email" type="email" required value="${esc(profile.email)}"></label>
      <label><input name="twoFactor" type="checkbox" ${profile.twoFactor?'checked':''}> Enable demo two-step sign-in</label>
      <p class="panel-subtitle">The demo uses code 123456. Production verification requires an identity service.</p>
      <button class="btn btn-primary">Save profile</button> <a class="btn btn-soft" href="#/signout">Sign out</a></form>`;
  }
  function bindProfile() {
    document.querySelector('#account-profile').onsubmit = event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const account=signedAccount(),name=form.get('name').trim(),email=form.get('email').trim().toLowerCase();
      if(!name||db.userRoles.some(a=>a!==account&&a.email.toLowerCase()===email))return toast('Use a unique email and enter a name','triangle-alert');
      const updates={name,email,twoFactor:form.has('twoFactor')};
      Object.assign(account,updates);
      if(account.id==='u1')Object.assign(db.profile,updates);
      saveData();renderCurrent();toast('Profile saved');
    };
  }
  const routes = Object.fromEntries(Object.keys(definitions).filter(key=>key!=='carriers').map(key => [key,() => render(key)]));
  const binders = Object.fromEntries(Object.keys(definitions).filter(key=>key!=='carriers').map(key => [key,() => bind(key)]));
  return {routes:{...routes,profile},binders:{...binders,profile:bindProfile},choices};
}
