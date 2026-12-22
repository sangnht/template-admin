// Tables and card grids share the same range, page size and keyboard controls.
const pageSizes=new Map();
function createPager(container, grid, items, matches) {
  const nav=document.createElement('nav');
  nav.className='list-controls pager '+(grid?'grid-pages':'shared-pagination');
  nav.setAttribute('aria-label',grid?'Card pages':'Table pages');
  const sizes=grid?[6,12,24,48]:[5,10,20,50];
  nav.innerHTML=`<label class="page-size">Per page<select>${sizes.map((n,i)=>`<option ${i===1?'selected':''}>${n}</option>`).join('')}</select></label>
    <output aria-live="polite"></output>
    <div class="page-steps"><button type="button" data-step="-1" aria-label="Previous page">Previous</button>
    <span class="page-numbers"></span><button type="button" data-step="1" aria-label="Next page">Next</button></div>`;
  container.after(nav);
  const limit=nav.querySelector('select'),numbers=nav.querySelector('.page-numbers');
  const [previous,next]=nav.querySelectorAll('button');
  const key=location.hash.split('?')[0]+'|'+(grid?container.className:container.querySelector('thead')?.textContent);
  if(pageSizes.has(key))limit.value=pageSizes.get(key);
  let page=1;
  function draw(to=1){
    const list=items.filter(matches),size=Number(limit.value),pages=Math.max(1,Math.ceil(list.length/size));
    page=Math.min(pages,Math.max(1,to));
    const first=(page-1)*size,visible=new Set(list.slice(first,first+size));
    items.forEach(item=>{item.hidden=!visible.has(item)});
    previous.disabled=page===1;
    next.disabled=page===pages;
    nav.querySelector('output').textContent=list.length?`${first+1}–${first+visible.size} of ${list.length}`:'0 results';
    const start=Math.max(1,Math.min(page-1,pages-2));
    const choices=Array.from({length:Math.min(3,pages)},(_,i)=>start+i);
    const focused=numbers.contains(document.activeElement);
    if(numbers.childElementCount!==choices.length){
      numbers.innerHTML=choices.map(()=>'<button type="button"></button>').join('');
    }
    choices.forEach((n,i)=>{
      const button=numbers.children[i];
      if(button.dataset.page!==String(n)){
        button.dataset.page=n;
        button.textContent=n;
      }
      button.setAttribute('aria-label','Page '+n+' of '+pages);
      button.classList.toggle('active',page===n);
      if(page===n)button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    });
    if(focused)numbers.querySelector('.active')?.focus({preventScroll:true});
    if(nav.dataset.page && nav.dataset.page!==String(page) && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      const direction=page>Number(nav.dataset.page)?1:-1;
      [...visible].slice(0,6).forEach((item,i)=>item.animate([
        {opacity:.55,transform:'perspective(720px) rotateX('+direction*7+'deg) translateY('+direction*6+'px)'},
        {opacity:1,transform:'none'}
      ],{duration:260,delay:i*24,easing:'ease-out'}));
    }
    nav.dataset.page=page;
  }
  nav.onclick=e=>{
    const target=e.target.closest('button');
    if(!target||target.disabled)return;
    draw(target.dataset.page?Number(target.dataset.page):page+Number(target.dataset.step));
    if(target.disabled)numbers.querySelector('.active')?.focus({preventScroll:true});
  };
  limit.onchange=()=>{pageSizes.set(key,limit.value);draw()};
  draw();
  return ()=>draw();
}

export function enhanceLists(root){
  const seen=new WeakSet();
  function enhance(){
    for(const grid of root.querySelectorAll('[data-page-grid]')){
      if(seen.has(grid))continue;
      const cards=[...grid.children];
      if(!cards.length)continue;
      seen.add(grid);
      const search=document.createElement('input');
      search.type='search';
      if(!grid.previousElementSibling?.querySelector('.input-wrap input')){
        const controls=document.createElement('div');
        controls.className='list-controls grid-search';
        const label=document.createElement('label');
        label.append('Search cards',search);
        controls.append(label);grid.before(controls);
      }
      search.oninput=createPager(grid,true,cards,card=>{
        const text=card.matches('.media-card')?[...card.querySelectorAll(':scope > b,:scope > p')].map(el=>el.textContent).join(' '):card.textContent;
        return text.toLowerCase().includes(search.value.trim().toLowerCase());
      });
    }
    for(const body of root.querySelectorAll('table tbody')){
      const table=body.closest('table'),wrapper=table.closest('.table-scroll');
      if(!wrapper||seen.has(table))continue;
      seen.add(table);
      if(!wrapper.hasAttribute('tabindex'))wrapper.tabIndex=0;
      const rows=[...body.rows].filter(row=>!row.querySelector('[colspan]'));
      const controls=document.createElement('div');
      controls.className='list-controls list-filters';
      controls.innerHTML='<label>Search rows<input type="search"></label><label>Filter column<select></select></label><label>Filter value<select></select></label>';
      const [column,value]=controls.querySelectorAll('select');
      column.add(new Option('All columns',''));
      [...(table.tHead?.rows[0]?.cells||[])].forEach((heading,index)=>{
        if(heading.textContent.trim())column.add(new Option(heading.textContent.trim(),index));
      });
      const search=controls.querySelector('input');
      const query=new URLSearchParams(location.hash.split('?')[1]).get('q');
      if(query)search.value=query;
      if(!query&&wrapper.closest('.table-card')?.querySelector('.table-toolbar .input-wrap input'))search.closest('label').hidden=true;
      const cellValue=cell=>cell?.querySelector('select, input')?.value??cell?.textContent.trim()??'';
      wrapper.before(controls);
      const reset=createPager(wrapper,false,rows,row=>{
        const cells=[...row.cells].map(cellValue);
        return cells.join(' ').toLowerCase().includes(search.value.trim().toLowerCase())&&
          (!value.value||cells[Number(column.value)]===value.value);
      });
      column.onchange=()=>{
        value.replaceChildren(new Option('All values',''));
        value.disabled=!column.value;
        if(column.value){
          const options=new Set(rows.map(row=>cellValue(row.cells[Number(column.value)])));
          [...options].sort().forEach(option=>{if(option)value.add(new Option(option,option))});
        }
        reset();
      };
      search.oninput=reset;
      value.onchange=reset;
      column.onchange();
    }
  }
  new MutationObserver(records=>{
    if(records.some(record=>[...record.addedNodes].some(n=>n.nodeType===1&&
      (n.matches('table,tbody,[data-page-grid]')||n.querySelector('table,[data-page-grid]')))))enhance();
  }).observe(root,{childList:true,subtree:true});
  enhance();
}
