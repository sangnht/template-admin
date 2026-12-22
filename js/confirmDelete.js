// Use a modal so the user can review the consequences before committing changes.
export function confirmDelete(message){
  if(document.documentElement.dataset.template!=='depth'||!window.HTMLDialogElement)return window.confirm(message);
  return new Promise(resolve=>{
    const dialog=document.createElement('dialog');
    dialog.className='delete-dialog';
    dialog.setAttribute('aria-labelledby','delete-title');
    dialog.setAttribute('aria-describedby','delete-reason');
    dialog.innerHTML=`<div class="delete-emblem" aria-hidden="true"><i data-lucide="trash-2"></i></div>
      <h2 id="delete-title">Confirm removal</h2><p id="delete-reason"></p>
      <div><button type="button" class="btn btn-soft" autofocus>Cancel</button><button type="button" class="btn confirm-remove">Remove</button></div>`;
    dialog.querySelector('p').textContent=message;
    const [cancel,remove]=dialog.querySelectorAll('button');
    cancel.onclick=()=>dialog.close();
    remove.onclick=()=>dialog.close('remove');
    const abort=()=>dialog.close();
    const url=location.href;
    window.addEventListener('hashchange',abort);
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    dialog.onclose=()=>{
      window.removeEventListener('hashchange',abort);
      dialog.remove();
      resolve(dialog.returnValue==='remove'&&location.href===url);
    };
    document.body.append(dialog);
    window.lucide?.createIcons({root:dialog});
    dialog.showModal();
  });
}
