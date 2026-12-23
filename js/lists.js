import {selection} from './rowTools.js';
import {prepareTable,prepareGrid} from './listUI.js';
// Tables and card grids share the same range, page size and keyboard controls.
const pageSizes=new Map();
function createPager(container, grid, items, matches, windowed=null) {
  const nav=document.createElement('nav');
  nav.className='list-controls pager '+(grid?'grid-pages':'shared-pagination');
  nav.setAttribute('aria-label',grid?'Card pages':'Table pages');
  const sizes=grid?[6,12,24,48]:[5,10,20,50];
  nav.innerHTML=`<label class="page-size"><select aria-label="Items per page">${sizes.map((n,i)=>`<option value="${n}" ${i===1?'selected':''}>${n} / page</option>`).join('')}</select></label>
    <output aria-live="polite"></output>
    <div class="page-steps"><button type="button" data-step="-1" aria-label="Previous page">Previous</button>
    <span class="page-numbers"></span><button type="button" data-step="1" aria-label="Next page">Next</button></div>`;
  container.after(nav);
  const limit=nav.querySelector('select'),numbers=nav.querySelector('.page-numbers');
  const [previous,next]=nav.querySelectorAll('button');
  const key=location.hash.split('?')[0]+'|'+(grid?container.className:container.querySelector('thead')?.textContent);
  if(pageSizes.has(key))limit.value=pageSizes.get(key);
  const showSelection=selection(container,items,grid);
  let page=1;
  function draw(to=1){
    const list=items.filter(item=>{
      const match=matches(item);
      item.toggleAttribute('data-filtered',!match);
      return match;
    }),size=Number(limit.value),pages=Math.max(1,Math.ceil(list.length/size));
    page=Math.min(pages,Math.max(1,to));
    const first=(page-1)*size,visible=new Set(list.slice(first,first+size));
    if(windowed)windowed.mount([...visible]);
    else for(const item of items){
      const hide=!visible.has(item);
      if(item.hidden!==hide)item.hidden=hide;
    }
    showSelection(visible,first);
    for(const title of container.querySelectorAll('[data-section-title]')){
      const count=[...visible].filter(row=>row.dataset.area===title.dataset.sectionTitle).length;
      title.hidden=!count;
    }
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
      const compact=matchMedia('(pointer:coarse), (max-width:760px)').matches;
      const direction=page>Number(nav.dataset.page)?1:-1;
      [...visible].slice(0,compact?2:6).forEach((item,i)=>item.animate([
        {opacity:.55,transform:compact?'translateY(4px)':'perspective(720px) rotateX('+direction*7+'deg) translateY('+direction*6+'px)'},
        {opacity:1,transform:'none'}
      ],{duration:compact?170:260,delay:i*24,easing:'ease-out'}));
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
  if(grid)draw();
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
      const windowed=prepareGrid(grid);
      const search=document.createElement('input');
      search.type='search';
      if(!grid.previousElementSibling?.querySelector('.input-wrap input')){
        const controls=document.createElement('div');
        controls.className='list-controls grid-search';
        const label=document.createElement('label');
        label.append('Search cards',search);
        controls.append(label);grid.before(controls);
      }
      const keywords=new WeakMap();
      search.oninput=createPager(grid,true,cards,card=>{
        const term=search.value.trim().toLowerCase();
        if(!term)return true;
        if(!keywords.has(card)){
          const parts=card.matches('.media-card')?card.querySelectorAll(':scope > b,:scope > .row-name,:scope > p'):
            [...card.children].filter(el=>!el.matches('.card-tools'));
          keywords.set(card,[...parts].map(el=>el.textContent).join(' ').toLowerCase());
        }
        return keywords.get(card).includes(term);
      },windowed);
    }
    for(const body of root.querySelectorAll('table tbody')){
      const table=body.closest('table'),wrapper=table.closest('.table-scroll');
      if(!wrapper||seen.has(table))continue;
      seen.add(table);
      if(!wrapper.hasAttribute('tabindex'))wrapper.tabIndex=0;
      const rows=[...body.rows].filter(row=>!row.querySelector('[colspan]'));
      const windowed=prepareTable(table,rows);
      const library=table.closest('.permission-library');
      if(library){
        const input=library.querySelector('#permission-query'),group=library.querySelector('#permission-group'),role=library.querySelector('#permission-role');
        const empty=body.insertRow(),cell=empty.insertCell();
        cell.colSpan=table.tHead.rows[0].cells.length;cell.className='empty-row';cell.textContent='No permissions match these filters.';
        const draw=createPager(wrapper,false,rows,row=>{
          const matchesRole=!role.selectedIndex||[...row.querySelectorAll('.assigned-roles span')].some(el=>el.textContent===role.value);
          return matchesRole&&(!group.selectedIndex||row.dataset.area===group.value)&&
            (row.dataset.area+' '+row.querySelector('.record-primary').textContent).toLowerCase().includes(input.value.trim().toLowerCase());
        });
        const reset=()=>{draw();empty.hidden=rows.some(row=>!row.hidden)};
        input.oninput=group.onchange=role.onchange=reset;
        reset();
        continue;
      }
      const controls=document.createElement('div');
      controls.className='list-controls list-filters';
      controls.innerHTML='<label>Search rows<input type="search"></label><label>Filter column<select></select></label><label>Filter value<select></select></label>';
      const [column,value]=controls.querySelectorAll('select');
      column.add(new Option('All columns',''));
      [...(table.tHead?.rows[0]?.cells||[])].forEach((heading,index)=>{
        if(!heading.matches('.actions-heading,.index-col,.select-col')&&heading.textContent.trim())column.add(new Option(heading.textContent.trim(),index));
      });
      const searchable=[...column.options].slice(1).map(option=>Number(option.value));
      const read=(row,index)=>cellValue(windowed?windowed.cell(row,index):row.cells[index]);
      const search=controls.querySelector('input');
      const query=new URLSearchParams(location.hash.split('?')[1]).get('q');
      if(query)search.value=query;
      const toolbar=wrapper.closest('.table-card')?.querySelector('.table-toolbar:has(.input-wrap input)');
      if(!query&&toolbar){
        search.closest('label').hidden=true;
        // Native search can replace a whole table while the toolbar stays mounted.
        toolbar.querySelector('[data-column-filters]')?.remove();
        controls.dataset.columnFilters='';
        toolbar.insertBefore(controls,toolbar.querySelector('.table-count'));
      }
      const cellValue=cell=>{
        if(!cell||cell.matches('.actions-cell,.index-col,.select-col'))return '';
        const field=cell.querySelector('select,input');
        if(field?.type==='checkbox')return field.checked?'Enabled':'Disabled';
        return field?.selectedOptions?.[0]?.textContent??field?.value??cell.textContent.trim();
      };
      if(!controls.isConnected)wrapper.before(controls);
      const empty=body.insertRow();
      const placeholder=body.querySelector('tr:not(:last-child) [colspan]')?.parentElement;
      if(placeholder)placeholder.remove();
      const message=empty.insertCell();
      message.colSpan=table.tHead.rows[0].cells.length;
      message.className='empty-row';
      message.textContent=placeholder?.textContent.trim()||'No matching records. Try a different search or filter.';
      let since=0;
      const period=wrapper.closest('.table-card')?.querySelector('.audit-period');
      const redraw=createPager(wrapper,false,rows,row=>{
        if(since){
          const date=row.dataset.eventDate;
          const time=Date.parse(date.length===10&&date.includes('-')?date+'T00:00:00':date);
          if(!Number.isFinite(time)||time<since)return false;
        }
        if(value.value&&read(row,Number(column.value))!==value.value)return false;
        const term=search.value.trim().toLowerCase();
        return !term||searchable.map(index=>read(row,index)).join(' ').toLowerCase().includes(term);
      },windowed);
      const reset=()=>{redraw();empty.hidden=rows.some(r=>!r.hasAttribute("data-filtered"))};
      period?.addEventListener('change',e=>{
        const days=Number(e.target.value),start=new Date();
        start.setHours(0,0,0,0);
        since=days?start.setDate(start.getDate()-days+1):0;
        reset();
      });
      table.addEventListener('change',event=>{
        if(event.target.matches('.check-page,.check-row'))return;
        if(column.value){
          const previous=value.value;
          column.onchange();
          if([...value.options].some(o=>o.value===previous))value.value=previous;
          reset();
        }
      });
      column.onchange=()=>{
        value.replaceChildren(new Option('All values',''));
        value.disabled=!column.value;
        if(column.value){
          const options=new Set(rows.map(row=>read(row,Number(column.value))));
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
  return enhance;
}
