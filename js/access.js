import {deleteButton} from './records.js';
import {db, saveData, uid, activeWorkspace} from './mockData.js';

const modules = {
  orders:['orders','order-statuses'],fulfillment:['distribution','fulfillment','returns'],
  billing:['payments','payment-providers','transactions','refunds','reconciliation'],
  inventory:['warehouses','warehouse-statuses','inventory','warehouse-import','warehouse-export'],
  catalog:['products','product-types','product-categories','suppliers','custom-fields','variants'],
  customers:['customers','shipping-addresses'],marketing:['campaigns','offers','coupons','gift-cards'],
  content:['media','articles','article-categories','article-types'],reports:['reports','analytics','tracking','split-tests'],
  settings:['workspace-settings','currencies','workspaces'],access:['accounts','roles','permissions']
};
const labels={orders:'Orders',fulfillment:'Distribution & fulfillment',billing:'Payments & refunds',inventory:'Warehouses',
  catalog:'Product catalog',customers:'Customers & addresses',marketing:'Campaigns & offers',content:'Articles & media',
  reports:'Analytics & reports',settings:'Workspace settings',access:'Accounts & roles'};
const capabilities = Object.entries(modules).flatMap(([key]) => [
  [`${key}.read`,`View ${labels[key]}`],[`${key}.write`,`Manage ${labels[key]}`]
]).concat([['billing.refund','Record refunds'],['billing.payment','Simulate payments'],['reports.export','Export CSV']]);
const presets = {
  'Store manager':['orders','fulfillment','inventory','catalog','customers','billing','reports'],
  'Sales manager':['customers','orders','reports'],
  Marketing:['marketing','customers','content'],
  'Support agent':['customers','orders','fulfillment']
};
db.customPermissions??=[];
for(const item of db.customPermissions)capabilities.push([item.id,item.name]);
const grants = db.accessGrants ??= {};
for (const [role,keys] of Object.entries(presets)) {
  grants[role] ??= keys.flatMap(key => key === 'reports' || key === 'billing' ||
    role === 'Support agent' && ['orders','fulfillment','customers'].includes(key) ||
    role === 'Marketing' && key === 'customers' ? [`${key}.read`] : [`${key}.read`,`${key}.write`]);
}
for(const permissions of Object.values(grants))if(permissions.includes('billing.payment')&&!permissions.includes('billing.read'))permissions.push('billing.read');
db.accessAudit ??= [];
const routeModule = Object.fromEntries(Object.entries(modules).flatMap(([key,routes]) => routes.map(route=>[route,key])));
const previewKey = `sprout-demo-role:${activeWorkspace.id}`;
const sessionKey='sprout-session:'+activeWorkspace.id;
export function signedAccount(){
  const id=sessionStorage.getItem(sessionKey)??'u1';
  return db.userRoles.find(m=>m.id===id&&m.status==='Active');
}
export function signAs(member){
  sessionStorage.setItem(sessionKey,member?.id||'signed-out');
  sessionStorage.removeItem(previewKey);preview='Admin';
}
let preview = 'Admin';
try {const role = sessionStorage.getItem(previewKey);if (Object.hasOwn(grants,role)) preview = role;} catch {}

export function can(permission) {
  const actor=signedAccount();
  const role=actor?.role==='Admin'?preview:actor?.role;
  return role==='Admin'||Boolean(role&&grants[role]?.includes(permission));
}
export function canOpenRoute(route) {
  return !routeModule[route] || can(`${routeModule[route]}.read`);
}

export function accessPage({heading,esc,openDrawer,closeDrawer,toast,renderCurrent}) {
  const roles = () => ['Admin',...Object.keys(grants)];
  const roleOptions = current => roles().map(role => `<option ${role===current?'selected':''}>${esc(role)}</option>`).join('');
  const audit = (action,detail) => db.accessAudit.unshift({id:uid('AUD'),date:new Date().toLocaleString(),actor:signedAccount()?.name||db.profile.name,action,detail});
  function table(headers,rows){
    return `<section class="card table-card"><div class="table-scroll"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div></section>`;
  }
  function accounts(){
    return heading('ADMINISTRATION','Accounts','Assign one role to each account and manage access to this workspace.',
      '<button class="btn btn-primary" id="member-create">Add account</button>')+
      table(['Account','Email','Role','Status','Last active','Actions'],db.userRoles.map(m=>`<tr><td>${esc(m.name)}</td><td>${esc(m.email)}</td><td>${esc(m.role)}</td><td>${esc(m.status)}</td><td>${esc(m.lastActive)}</td><td><button class="btn btn-soft" data-member="${esc(m.id)}">Edit</button></td></tr>`));
  }
  function roleList(){
    return heading('ADMINISTRATION','Roles','Control what each role can see and change. Administrator access is built in.',
      '<button class="btn btn-primary" id="role-create">Add role</button>')+
      (signedAccount()?.role==='Admin'?`<section class="card panel"><label class="field">Preview a role<select id="role-preview">${roleOptions(preview)}</select></label></section>`:'')+
      table(['Role','Accounts','Permissions','Actions'],roles().map(r=>`<tr><td>${esc(r)}</td><td>${db.userRoles.filter(m=>m.role===r).length}</td><td>${r==='Admin'?'All':grants[r].length}</td><td>${r==='Admin'?'System role':`<button class="btn btn-soft" data-role-edit="${esc(r)}">Edit permissions</button>`}</td></tr>`));
  }
  function permissions(){
    return heading('ADMINISTRATION','Permissions','Inspect role assignments or add custom permissions for your workspace.',
      '<button class="btn btn-primary" id="permission-create">Add permission</button>')+
      table(['Permission','Assigned roles','Actions'],capabilities.map(([id,name])=>`<tr><td>${esc(name)}<small class="subline">${esc(id)}</small></td>
      <td>${roles().filter(r=>r==='Admin'||grants[r].includes(id)).map(r=>esc(r)).join(' · ')}</td><td><button class="btn btn-soft" data-permission="${esc(id)}">Edit assignments</button></td></tr>`))+
      '<h2 class="panel-title">Access history</h2>'+table(['Date','Actor','Action','Details'],db.accessAudit.map(a=>`<tr>${[a.date,a.actor,a.action,a.detail].map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`));
  }
  function editPermission(id){
    const custom=db.customPermissions.find(c=>c.id===id),name=capabilities.find(c=>c[0]===id)?.[1];
    openDrawer(`<div class="drawer-head"><h2>${id?'Edit':'New'} permission</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
      <form id="permission-form" class="drawer-body"><label class="field">Permission name<input name="name" value="${esc(name||'')}" required maxlength="75" ${id&&!custom?'readonly':''}></label>
      <p class="panel-subtitle">System permissions control the demo. Custom permissions are labels for your own integrations.</p>
      ${roles().slice(1).map(r=>`<label class="permission-option"><input type="checkbox" name="roles" value="${esc(r)}" ${grants[r].includes(id)?'checked':''}>${esc(r)}</label>`).join('')}
      <button class="btn btn-primary">Save permission</button> ${custom?'<button type="button" class="btn danger-action" id="remove-permission">Delete</button>':''}</form>`);
    const remove=document.querySelector('#remove-permission');
    if(remove)remove.onclick=()=>{
      if(!confirm('Delete permission and remove it from every role?'))return;
      db.customPermissions.splice(db.customPermissions.indexOf(custom),1);capabilities.splice(capabilities.findIndex(c=>c[0]===id),1);
      for(const r of Object.keys(grants))grants[r]=grants[r].filter(v=>v!==id);
      audit('Permission deleted',name);saveData();closeDrawer();renderCurrent();toast('Changes saved');
    };
    document.querySelector('#permission-form').onsubmit=e=>{
      e.preventDefault();const f=new FormData(e.target),label=f.get('name').trim(),key=id||uid('custom');
      if(!label||capabilities.some(([k,n])=>k!==key&&n.toLowerCase()===label.toLowerCase()))return toast('Enter a unique permission name','triangle-alert');
      if(!id){db.customPermissions.push({id:key,name:label});capabilities.push([key,label])}
      if(custom){custom.name=label;capabilities.find(c=>c[0]===id)[1]=label}
      for(const role of roles().slice(1)){
        const set=new Set(grants[role]);
        if(f.getAll('roles').includes(role)){
          set.add(key);
          if(key.endsWith('.write'))set.add(key.replace('.write','.read'));
          if(key==='billing.payment'||key==='billing.refund')set.add('billing.read');
          if(key==='reports.export')set.add('reports.read');
        }else{
          set.delete(key);
          if(key.endsWith('.read'))for(const k of set)if(k.startsWith(key.split('.')[0]+'.'))set.delete(k);
        }
        grants[role]=[...set];
      }
      audit('Permission saved',label);saveData();closeDrawer();renderCurrent();toast('Changes saved');
    };
  }
  function setPreview(role) {
    preview = role;
    try {sessionStorage.setItem(previewKey,role);} catch {}
    closeDrawer();
    if (role !== 'Admin') location.hash = '#/dashboard';
    renderCurrent();
  }
  function bindUsers() {
    document.querySelector('#role-preview')?.addEventListener('change',event=>setPreview(event.target.value));
    document.querySelector('#permission-create')?.addEventListener('click',()=>editPermission());
    document.querySelectorAll('[data-permission]').forEach(b=>b.onclick=()=>editPermission(b.dataset.permission));
    document.querySelector('#role-create')?.addEventListener('click',()=>editRole());
    document.querySelector('#member-create')?.addEventListener('click',()=>editMember());
    document.querySelectorAll('[data-role-edit]').forEach(button=>button.onclick=()=>editRole(button.dataset.roleEdit));
    document.querySelectorAll('[data-member]').forEach(button=>button.onclick=()=>editMember(db.userRoles.find(member=>member.id===button.dataset.member)));
  }
  function editRole(role) {
    openDrawer(`<div class="drawer-head"><h2>${esc(role || 'New role')}</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
      <form class="drawer-body" id="role-form">
      ${role?'': '<label class="field">Role name<input name="name" required maxlength="45"></label>'}
      <fieldset><legend>Allowed actions</legend>${capabilities.map(([key,label])=>`<label class="permission-option"><input type="checkbox" name="permission" value="${key}" ${grants[role]?.includes(key)?'checked':''}> ${esc(label)}</label>`).join('')}</fieldset>
      <button class="btn btn-primary">Save role</button> ${role&&!Object.hasOwn(presets,role)?'<button type="button" class="btn btn-soft danger-action" id="delete-role">Delete</button>':''}</form>`);
    const remove=document.querySelector('#delete-role');
    if(remove)remove.onclick=()=>{
      if(db.userRoles.some(m=>m.role===role)||role===preview)return toast('Reassign members and exit preview first','triangle-alert');
      if(!confirm('Delete '+role+'?'))return;
      delete grants[role];audit('Role deleted',role);saveData();closeDrawer();renderCurrent();toast('Changes saved');
    };
    document.querySelector('#role-form').onsubmit = event => {
      event.preventDefault();
      if (!can('access.write')) return;
      const form=new FormData(event.currentTarget), name=role||form.get('name').trim();
      if (!name || ['__proto__','constructor','prototype'].includes(name.toLowerCase()) ||
          !role && roles().some(item=>item.toLowerCase()===name.toLowerCase())) return toast('Choose a unique role name','triangle-alert');
      const selected = new Set(form.getAll('permission'));
      for (const permission of [...selected]) {
        if (permission.endsWith('.write')) selected.add(permission.replace('.write','.read'));
      }
      if (selected.has('billing.refund')) {selected.add('fulfillment.read');selected.add('billing.read');}
      if (selected.has('billing.payment')) selected.add('billing.read');
      if (selected.has('reports.export')) selected.add('reports.read');
      grants[name]=[...selected];
      audit(role?'Role updated':'Role created',`${name} · ${selected.size} permissions`);
      saveData();closeDrawer();renderCurrent();toast('Changes saved');
    };
  }
  function editMember(member) {
    openDrawer(`<div class="drawer-head"><h2>${member?'Edit member':'Add demo member'}</h2><button id="drawer-close" class="btn btn-soft">Close</button></div>
      <form class="drawer-body" id="member-form">
      <label class="field">Name<input name="name" value="${esc(member?.name||'')}" required></label>
      <label class="field">Email<input type="email" name="email" value="${esc(member?.email||'')}" required></label>
      <label class="field">Role<select name="role">${roleOptions(member?.role||'Support agent')}</select></label>
      <label class="field">Status<select name="status">${['Active','Invited','Suspended'].map(s=>`<option ${s===(member?.status||'Invited')?'selected':''}>${s}</option>`).join('')}</select></label>
      <button class="btn btn-primary">Save member</button> ${deleteButton('userRoles',member)}</form>`);
    document.querySelector('#member-form').onsubmit = event => {
      event.preventDefault();
      if (!can('access.write')) return;
      const update=Object.fromEntries(new FormData(event.currentTarget));
      update.name=update.name.trim();update.email=update.email.trim().toLowerCase();
      if(!update.name||db.userRoles.some(item=>item.id!==member?.id&&item.email.toLowerCase()===update.email)) return toast('Enter a name and a unique email','triangle-alert');
      if(member?.role==='Admin'&&member.status==='Active'&&(update.role!=='Admin'||update.status!=='Active')&&
        !db.userRoles.some(item=>item.id!==member.id&&item.role==='Admin'&&item.status==='Active')) return toast('Keep at least one active administrator','triangle-alert');
      if(member?.id===signedAccount()?.id&&(update.status!=='Active'||update.role!==member.role))return toast('Use a different administrator to change your own access','triangle-alert');
      if(member?.id==='u1')Object.assign(db.profile,{name:update.name,email:update.email});
      const previous=member?`${member.role} / ${member.status}`:'New';
      if(member) Object.assign(member,update);else db.userRoles.push({id:uid('u'),...update,lastActive:'Never'});
      audit('Member updated',`${update.email} · ${previous} → ${update.role} / ${update.status}`);
      saveData();closeDrawer();renderCurrent();toast('Changes saved');
    };
  }
  function previewBanner() {
    return preview==='Admin'?'':`<div class="card panel access-preview">Previewing ${esc(preview)} <button class="btn btn-soft" id="exit-role-preview">Exit preview</button></div>`;
  }
  function bindPreview() {
    document.querySelector('#exit-role-preview')?.addEventListener('click',()=>setPreview('Admin'));
  }
  return {accounts,roles:roleList,permissions,bindUsers,previewBanner,bindPreview,isPreview:()=>preview!=='Admin'};
}

export function mutationPermission(route,target) {
  if(target.closest('[data-download],[data-action^="export-"]')) return 'reports.export';
  if(target.closest('[data-partial-refund],#refund-form')) return 'billing.refund';
  if(target.closest('#cancel-order-form,#drawer-order-status,#order-delivery')) return 'orders.write';
  if(target.closest('#quick-note,[data-note-save],[data-note-edit],[data-note-delete],[data-edit-contact],#contact-form')) return 'customers.write';
  if(target.closest('#ticket-drawer-status,#ticket-first-reply')) return 'support.write';
  if(target.closest('#payment-simulation,#payment-attempt,[data-attempt],[data-collect]')) return 'billing.payment';
  if(target.closest('[data-order]')) return route==='orders'?null:'orders.read';
  if(target.closest('[data-customer-email],[data-view-customer],[data-open-contact]')) return 'customers.read';
  if(target.closest('[data-transaction],[data-dispatch],[data-ticket-view]')) return null;
  const key = routeModule[route];
  if(!key) return null;
  const mutation = target.closest('form,[data-edit-article],[data-provider],[data-stock-index],[data-move-edit],[data-create-record],[data-update-record],[data-remove-record],#permission-create,[data-permission],#remove-view,[data-record-edit],[data-record-remove],[data-edit-stage],[data-action],[data-task-toggle],[data-task-delete],[data-order-status],[data-deal-stage],[data-edit-deal],[data-edit-product],[data-payment-enabled],[data-campaign-payment],[data-edit-automation],#dark-toggle,[data-stock-adjust],[data-consent],[data-automation],[data-ticket],[data-add-stage],[data-article-status],[data-receive],[data-edit-return],#drawer-order-status,#ticket-drawer-status,#new-return,#new-movement,[data-admin-edit],#new-admin-record,[data-member],[data-role-edit],#role-create,#member-create,[data-campaign-duplicate],[data-ai-regenerate]');
  return mutation ? `${key}.write` : null;
}
