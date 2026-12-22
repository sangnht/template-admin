import {deleteButton,editButton} from './records.js';
import {db, saveData, uid} from './mockData.js';
import {can} from './access.js';

export function mediaTools({heading, esc, toast, openDrawer,closeDrawer,renderCurrent}) {
  db.media ??= [];
  function media() {
    return heading('CATALOG','Media library','Upload product and article images for the current workspace.')+
      `<form id="media-upload" class="card panel"><label class="field">Image (JPEG, PNG, WebP · up to 350 KB)<input name="file" type="file" accept="image/jpeg,image/png,image/webp" required></label>
      <label class="field">Alternative text<input name="alt" required maxlength="160"></label><button class="btn btn-primary">Upload image</button></form>
      <template id="media-target-options"><option value="">Choose a product or article</option>${db.products.map(p=>`<option value="product:${esc(p.id)}">Product · ${esc(p.name)}</option>`).join('')}
      ${db.articles.map(a=>`<option value="article:${esc(a.id)}">Article · ${esc(a.title)}</option>`).join('')}</template>
      <div data-page-grid class="grid company-grid">${db.media.map(item=>`<article class="card panel media-card"><img src="${esc(item.src)}" alt="${esc(item.alt)}" loading="lazy"><b>${esc(item.name)}</b><p>${esc(item.alt)}</p>${editButton('media',item)}
      <form data-media-link="${esc(item.id)}"><label class="field">Use image for<select name="record" data-options="media-target-options" required></select></label><button class="btn btn-soft">Assign image</button></form>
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
      if(form.hasAttribute('aria-busy'))return;
      const reader=new FileReader();
      form.setAttribute('aria-busy','true');
      reader.onloadend=()=>form.removeAttribute('aria-busy');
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
      if (!can(kind==='product'?'catalog.write':'content.write')) return toast('Your role cannot open that page','triangle-alert');
      const record=(kind==='product'?db.products:db.articles).find(item=>item.id===id);
      if (!record) return;
      record.imageId=form.dataset.mediaLink;saveData();toast('Image assigned');
    });
  }

  return {media,editMedia,bindMedia};
}
