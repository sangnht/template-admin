import {db,today,money,fromUsd} from './mockData.js';
const giftKey='gift-cards';
const amount=(key,value)=>key===giftKey?money(Number(value||0)):Number(value||0)+'% off';
const expiry=date=>date?new Date(date+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'Choose a date';
function state(row){
  return !row.active?'Archived':row.expires&&row.expires<today()?'Expired':!row.value?'Empty':'Valid until';
}
export function rewardCard(key,row,esc,interactive=false){
  if(!['coupons',giftKey].includes(key))return '';
  const gift=key===giftKey;
  const style=[0,1,2].includes(row.styleIndex)?row.styleIndex:0;
  const art=(gift?'gift':'ticket')+['','-sea','-sun'][style];
  const tag=interactive?'button':'div';
  return `<${tag} class="voucher design-${style}" ${interactive?'type="button" data-voucher="'+esc(row.id)+'"':''}>
    <span class="voucher-art" data-model="${art}" aria-hidden="true"><i data-lucide="${gift?'gift':'badge-percent'}"></i></span>
    <span class="voucher-kind">${gift?'Gift card':'Coupon'}</span>
    <strong>${amount(key,row.value)}</strong><b>${esc(row.name||'YOUR-CODE')}</b>
    <small>${state(row)} · ${expiry(row.expires)}</small>
  </${tag}>`;
}
export function showcase(key,esc){
  if(!['coupons',giftKey].includes(key))return '';
  const cards=db.catalogAdmin[key].filter(r=>r.active&&r.expires>=today()&&r.value>0).slice(0,3);
  return cards.length?`<section class="voucher-strip" aria-label="Featured rewards">${cards.map((r,i)=>rewardCard(key,{styleIndex:i,...r},esc,true)).join('')}</section>`:'';
}
export function bindShowcase(){
  for(const button of document.querySelectorAll('[data-voucher]')){
    button.onclick=()=>{
      const row=[...document.querySelectorAll('tr[data-admin-id]')].find(tr=>tr.dataset.adminId===button.dataset.voucher);
      row?.querySelector('[data-row-view]')?.click();
    };
  }
}
export function previewReward(form,key,row,esc){
  if(!['coupons',giftKey].includes(key))return;
  form.insertAdjacentHTML('afterbegin',rewardCard(key,row||{active:true},esc));
  let preview=form.querySelector('.voucher');
  preview.insertAdjacentHTML('afterend',`<label class="field">Card design<select name="design">
    ${['Orchid','Lagoon','Sunset'].map((name,i)=>`<option value="${i}" ${i===row?.styleIndex?'selected':''}>${name}</option>`).join('')}
  </select></label>`);
  function update(){
    const data=Object.fromEntries(new FormData(form));
    if(!preview.classList.contains('design-'+data.design)){
      preview.outerHTML=rewardCard(key,{...row,styleIndex:Number(data.design)},esc);
      preview=form.querySelector('.voucher');
      window.lucide?.createIcons({root:preview});
    }
    preview.querySelector('b').textContent=data.name.trim()||'YOUR-CODE';
    preview.querySelector('strong').textContent=amount(key,key===giftKey?fromUsd(data.value,row?.value):data.value);
    preview.querySelector('small').textContent=state({...data,active:data.active==='Active',value:Number(data.value)})+' · '+expiry(data.expires);
  }
  form.addEventListener('input',update);
}

export function redemptionFeedback(host,coupon,card,discount,giftAmount){
  const signature=[coupon?.id,card?.id,discount,giftAmount].join('|');
  if(host.dataset.signature===signature)return;
  host.dataset.signature=signature;
  host.replaceChildren();
  for(const [record,model,label,value] of [[coupon,'ticket','Coupon savings',discount],[card,'gift','Remaining after payment',card?.value-giftAmount]]){
    if(!record)continue;
    const line=document.createElement('div');
    line.className='reward-applied';
    line.innerHTML=`<span class="voucher-art" data-model="${model}" aria-hidden="true"><i data-lucide="check"></i></span>${label} <b>${amount(giftKey,value)}</b>`;
    host.append(line);
  }
  if(host.childElementCount)window.lucide?.createIcons({root:host});
}
