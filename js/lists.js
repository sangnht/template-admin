// Keep each table's existing actions and controls intact while paging its rows.
export function enhanceLists(root) {
  const states = new WeakMap();
  function labelFilters() {
    for (const control of root.querySelectorAll('.table-toolbar input, .table-toolbar select')) {
      if (control.closest('label')) continue;
      const host = control.closest('.input-wrap') || control;
      const label = document.createElement('label');
      label.className = 'toolbar-field';
      const title = document.createElement('span');
      title.textContent = control.getAttribute('aria-label') || (control.tagName === 'INPUT' ? 'Search' :
        control.options[0]?.textContent.trim().replace(/^All\s+/i,'') || 'Filter');
      host.before(label);
      label.append(title,host);
    }
  }
  const enhance = () => {
    labelFilters();
    for (const grid of root.querySelectorAll('[data-page-grid]')) {
      if(states.has(grid)) continue;
      const cards = [...grid.children];
      if(!cards.length) continue;
      const controls = document.createElement('div');
      controls.className='list-controls grid-pages';
      controls.innerHTML='<label>Search <input type="search"></label><label>Cards per page <select><option>6</option><option selected>12</option><option>24</option></select></label><button type="button">Previous</button><output aria-live="polite"></output><button type="button">Next</button>';
      let page=1;
      const [previous,next]=controls.querySelectorAll('button');
      const search=controls.querySelector('input');
      if(grid.previousElementSibling?.querySelector('.input-wrap input')) search.closest('label').hidden=true;
      function draw(){
        const size=Number(controls.querySelector('select').value);
        const matches=cards.filter(card=>card.textContent.toLowerCase().includes(search.value.trim().toLowerCase()));
        const pages=Math.max(1,Math.ceil(matches.length/size));
        page=Math.min(page,pages);
        const visible=new Set(matches.slice((page-1)*size,page*size));
        cards.forEach(card=>card.hidden=!visible.has(card));
        previous.disabled=page===1;next.disabled=page===pages;
        controls.querySelector('output').textContent=`${matches.length} results · ${page}/${pages}`;
      }
      controls.oninput=()=>{page=1;draw();};
      previous.onclick=()=>{page--;draw();};
      next.onclick=()=>{page++;draw();};
      states.set(grid,controls);
      grid.after(controls);
      draw();
    }
    for (const body of root.querySelectorAll('table tbody')) {
      const table = body.closest('table');
      const wrapper = table.closest('.table-scroll');
      if(wrapper&&!wrapper.hasAttribute('tabindex'))wrapper.tabIndex=0;
      if (!wrapper || states.has(table) || wrapper.closest('.table-card')?.querySelector('.pagination:not(.shared-pagination)')) continue;
      const rows = [...body.rows].filter(row => !row.querySelector('[colspan]'));

      const controls = document.createElement('div');
      controls.className = 'list-controls';
      const columns = [...(table.tHead?.rows[0]?.cells || [])];
      controls.innerHTML = '<label>Search rows <input type="search"></label><label>Filter column <select></select></label><label>Filter value <select></select></label><label>Rows <select><option>5</option><option selected>10</option><option>20</option><option>50</option></select></label><button type="button">Previous</button><output aria-live="polite"></output><button type="button">Next</button>';
      const [column, value, size] = controls.querySelectorAll('select');
      column.add(new Option('All columns', ''));
      columns.forEach((heading, index) => {
        if (heading.textContent.trim()) column.add(new Option(heading.textContent.trim(), index));
      });
      const search = controls.querySelector('input');
      const query = new URLSearchParams(location.hash.split('?')[1]).get('q');
      if(query) search.value=query;
      const toolbar = wrapper.closest('.table-card')?.querySelector('.table-toolbar');
      if (!query && toolbar?.querySelector('.input-wrap input')) search.closest('label').hidden = true;
      const [previous, next] = controls.querySelectorAll('button');
      const cellValue = cell => !cell ? '' : cell.querySelector('select, input')?.value ?? cell.textContent.trim();
      let page = 1;
      function draw() {
        const query = search.value.trim().toLowerCase();
        const matches = rows.filter(row => {
          const cells = [...row.cells].map(cellValue);
          return cells.join(' ').toLowerCase().includes(query) &&
            (!value.value || cells[Number(column.value)] === value.value);
        });
        const limit = Number(size.value);
        const pages = Math.max(1, Math.ceil(matches.length / limit));
        page = Math.min(page, pages);
        const visible = new Set(matches.slice((page - 1) * limit, page * limit));
        rows.forEach(row => row.hidden = !visible.has(row));
        previous.disabled = page === 1;
        next.disabled = page === pages;
        pagination.querySelector('output').textContent = `${matches.length} results · ${page}/${pages}`;
      }
      column.onchange = () => {
        value.replaceChildren(new Option('All values', ''));
        value.disabled = !column.value;
        if (column.value) {
          const options = new Set(rows.map(row => cellValue(row.cells[Number(column.value)])));
          [...options].sort().forEach(option => { if (option) value.add(new Option(option, option)); });
        }
        page = 1;
        draw();
      };
      controls.oninput = () => { page = 1; draw(); };
      previous.onclick = () => { page--; draw(); };
      next.onclick = () => { page++; draw(); };
      states.set(table, controls);
      wrapper.before(controls);
      const pagination = document.createElement('div');
      pagination.className = 'list-controls shared-pagination';
      pagination.append(previous,controls.querySelector('output'),next);
      wrapper.after(pagination);
      column.onchange();
    }
  };
  new MutationObserver(enhance).observe(root, {childList: true, subtree: true});
  enhance();
}
