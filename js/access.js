import {deleteButton} from './records.js';
import {db, saveData, uid, activeWorkspace} from './mockData.js';

const modules = {
  orders:['orders'], fulfillment:['fulfillment','carriers','operations-team','dispatch','returns'], billing:['payments','payment-providers','transactions','reconciliation'],
  inventory:['replenishment','inventory','movements','warehouse-import','warehouse-export'],
  catalog:['media','products','product-types','product-categories','suppliers'],
  customers:['sales-team','customers','contacts','companies','pipeline'], support:['support-team','tickets','tasks'],
  marketing:['marketing-team','campaigns','segments','automations','carts','email','articles','article-categories','coupons','gift-cards'],
  reports:['reports','analytics-team','management-team'], ai:['ai'], settings:['settings','integrations','workspaces'], access:['users']
};
const labels = {orders:'Orders',fulfillment:'Fulfillment & returns',billing:'Payments & transactions',inventory:'Inventory',
  catalog:'Catalog & suppliers',customers:'Customers & sales',support:'Support & tasks',marketing:'Marketing',
  reports:'Reports',ai:'AI studio',settings:'Workspace settings',access:'Users & roles'};
const capabilities = Object.entries(modules).flatMap(([key]) => [
  [`${key}.read`,`View ${labels[key]}`],[`${key}.write`,`Manage ${labels[key]}`]
]).concat([['billing.refund','Record refunds'],['billing.payment','Simulate payments'],['reports.export','Export CSV']]);
const presets = {
  'Store manager':['orders','fulfillment','inventory','catalog','customers','billing','reports'],
  'Sales manager':['customers','orders','reports','support'],
  Marketing:['marketing','customers','ai'],
  'Support agent':['support','customers','orders','fulfillment']
};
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
let preview = 'Admin';
try {const role = sessionStorage.getItem(previewKey);if (Object.hasOwn(grants,role)) preview = role;} catch {}

export function can(permission) {
  return preview === 'Admin' || (grants[preview] || []).includes(permission);
}
export function canOpenRoute(route) {
  return !routeModule[route] || can(`${routeModule[route]}.read`);
}

export function accessPage({heading,esc,openDrawer,closeDrawer,toast,renderCurrent}) {
  const roles = () => ['Admin',...Object.keys(grants)];
  const roleOptions = current => roles().map(role => `<option ${role===current?'selected':''}>${esc(role)}</option>`).join('');
  const audit = (action,detail) => db.accessAudit.unshift({id:uid('AUD'),date:new Date().toLocaleString(),actor:db.profile.name,action,detail});
  function users() {
    return heading('ADMINISTRATION','Users & permissions','Manage workspace members, role permissions and audit history.',
      '<button class="btn btn-soft" id="role-create">New role</button><button class="btn btn-primary" id="member-create">Add member</button>')+
      `<section class="card panel"><label class="field">Preview workspace as<select id="role-preview">${roleOptions(preview)}</select></label>
      <p class="panel-subtitle">Preview controls this browser session. Production authorization requires server enforcement.</p></section>
      <section class="card table-card"><div class="table-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead><tbody>
      ${db.userRoles.map(member=>`<tr><td>${esc(member.name)}</td><td>${esc(member.email)}</td><td>${esc(member.role)}</td><td>${esc(member.status)}</td>
        <td><button class="btn btn-soft" data-member="${esc(member.id)}">Edit</button></td></tr>`).join('')}</tbody></table></div></section>
      <section class="card panel"><h2 class="panel-title">Permission matrix</h2><div class="table-scroll"><table><thead><tr><th>Permission</th>${roles().map(role=>`<th>${role==='Admin'?'Admin':`<button class="inline-link" data-role-edit="${esc(role)}">${esc(role)}</button>`}</th>`).join('')}</tr></thead>
      <tbody>${capabilities.map(([key,label])=>`<tr><td>${esc(label)}</td>${roles().map(role=>`<td>${role==='Admin'||grants[role].includes(key)?'Allowed':'—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
      <section class="card panel"><h2 class="panel-title">Access audit</h2><div class="table-scroll"><table><thead><tr><th>Date</th><th>Actor</th><th>Action</th><th>Details</th></tr></thead><tbody>
      ${db.accessAudit.map(row=>`<tr>${[row.date,row.actor,row.action,row.detail].map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')||'<tr><td colspan="4">No permission changes recorded.</td></tr>'}</tbody></table></div></section>`;
  }
  function setPreview(role) {
    preview = role;
    try {sessionStorage.setItem(previewKey,role);} catch {}
    closeDrawer();
    if (role !== 'Admin') location.hash = '#/dashboard';
    renderCurrent();
  }
  function bindUsers() {
    document.querySelector('#role-preview').onchange = event => setPreview(event.target.value);
    document.querySelector('#role-create').onclick = () => editRole();
    document.querySelector('#member-create').onclick = () => editMember();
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
      delete grants[role];audit('Role deleted',role);saveData();closeDrawer();renderCurrent();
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
      grants[name]=[...selected];
      audit(role?'Role updated':'Role created',`${name} · ${selected.size} permissions`);
      saveData();closeDrawer();renderCurrent();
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
      const previous=member?`${member.role} / ${member.status}`:'New';
      if(member) Object.assign(member,update);else db.userRoles.push({id:uid('u'),...update,lastActive:'Never'});
      audit('Member updated',`${update.email} · ${previous} → ${update.role} / ${update.status}`);
      saveData();closeDrawer();renderCurrent();
    };
  }
  function previewBanner() {
    return preview==='Admin'?'':`<div class="card panel access-preview">Previewing ${esc(preview)} <button class="btn btn-soft" id="exit-role-preview">Exit preview</button></div>`;
  }
  function bindPreview() {
    document.querySelector('#exit-role-preview')?.addEventListener('click',()=>setPreview('Admin'));
  }
  return {users,bindUsers,previewBanner,bindPreview,isPreview:()=>preview!=='Admin'};
}

export function mutationPermission(route,target) {
  if(target.closest('[data-action^="export-"]')) return 'reports.export';
  if(target.closest('[data-partial-refund],#refund-form')) return 'billing.refund';
  if(target.closest('#cancel-order-form,#drawer-order-status,#order-delivery')) return 'orders.write';
  if(target.closest('#quick-note,[data-note-save],[data-note-edit],[data-note-delete],[data-edit-contact],#contact-form')) return 'customers.write';
  if(target.closest('#ticket-drawer-status,#ticket-first-reply')) return 'support.write';
  if(target.closest('#payment-simulation')) return 'billing.payment';
  if(target.closest('[data-order]')) return route==='orders'?null:'orders.read';
  if(target.closest('[data-customer-email],[data-view-customer],[data-open-contact]')) return 'customers.read';
  if(target.closest('[data-transaction],[data-dispatch],[data-ticket-view]')) return null;
  const key = routeModule[route];
  if(!key) return null;
  const mutation = target.closest('form,#remove-view,[data-record-edit],[data-record-remove],[data-edit-stage],[data-action],[data-task-toggle],[data-task-delete],[data-order-status],[data-deal-stage],[data-edit-deal],[data-edit-product],[data-payment-enabled],[data-campaign-payment],[data-edit-automation],#dark-toggle,[data-stock-adjust],[data-consent],[data-automation],[data-ticket],[data-add-stage],[data-article-status],[data-receive],[data-edit-return],#drawer-order-status,#ticket-drawer-status,#new-return,#new-movement,[data-admin-edit],#new-admin-record,[data-member],[data-role-edit],#role-create,#member-create,[data-campaign-duplicate],[data-ai-regenerate]');
  return mutation ? `${key}.write` : null;
}
