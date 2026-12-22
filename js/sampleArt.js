// Original vector thumbnails travel with the workspace and need no external host.
const silhouettes={
  shirt:'<path d="M35 19 17 28 6 49 24 58 31 47 29 86H71L69 47 76 58 94 49 83 28 65 19Z"/><path fill="#fff9eb" d="M36 19Q50 38 64 19Z"/><path fill="#fff9eb" opacity=".65" d="M53 42h11v9l-6 3-5-3z"/>',
  bag:'<path d="M36 38V24a14 14 0 0 1 28 0v14" fill="none" stroke-width="5"/><path d="M22 32H78L84 84H16Z"/><path d="M33 47H67V72H33Z" fill="url(#label)"/><circle cx="50" cy="59" r="7"/>',
  cup:'<path d="M71 36C101 30 97 67 68 65" fill="none" stroke-width="8"/><path d="M14 29Q15 83 37 83H54Q76 83 77 29Z"/><ellipse cx="45.5" cy="29" rx="31.5" ry="9" fill="#fff4d8"/><ellipse cx="46" cy="31" rx="25" ry="6" fill="#704332"/><path d="M21 56Q45 67 70 56" fill="none" stroke="#fff7e3" stroke-width="5"/>',
  bottle:'<rect x="37" y="9" width="26" height="15" rx="4" fill="#303d51"/><path d="M37 23H63V32Q72 36 72 44V82Q72 89 65 89H35Q28 89 28 82V44Q28 36 37 32Z"/><path fill="url(#label)" d="M28 46H72V72H28Z"/><path d="M50 50Q35 67 50 67Q65 67 50 50Z"/>',
  lamp:'<path d="M50 43V80" stroke-width="7"/><ellipse cx="50" cy="81" rx="25" ry="6"/><circle cx="50" cy="46" r="13" fill="#ffde83"/><path d="M12 46C13 1 87 1 88 46Z"/><path d="M74 47V69" stroke-width="2"/><circle cx="74" cy="69" r="3"/>',
  gift:'<rect x="17" y="34" width="66" height="51" rx="4"/><rect x="11" y="28" width="78" height="17" rx="3"/><path fill="url(#label)" d="M43 28H57V85H43Z"/><path fill="#ffe7a3" d="M50 28C5 25 37-9 50 28C62-9 95 25 50 28Z"/>',
  board:'<g transform="rotate(29 50 50)"><path d="M43 33V14Q43 4 50 4Q57 4 57 14V33H70Q79 33 79 42V80Q79 89 70 89H30Q21 89 21 80V42Q21 33 30 33Z"/><circle cx="50" cy="16" r="3" fill="#fff"/><path d="M30 40V80H70V40Z" fill="none" stroke="#ffebbd"/></g>',
  candle:'<path d="M48 38Q32 33 52 8Q52 17 60 25Q65 38 48 38Z" fill="#ffb744"/><rect x="21" y="38" width="58" height="48" rx="8"/><ellipse cx="50" cy="39" rx="29" ry="7" fill="#fff3dd"/><path d="M50 39V29"/><rect x="34" y="54" width="32" height="20" rx="3" fill="url(#label)"/>',
  tea:'<path d="M25 13H75L72 32 80 86H20L28 32Z"/><path d="M25 23H75"/><circle cx="50" cy="56" r="19" fill="url(#label)"/><path d="M42 66Q36 46 60 44Q62 64 42 66Z"/>',
  audio:'<rect x="14" y="42" width="72" height="43" rx="18"/><path d="M15 58H85"/><g fill="#fff"><circle cx="32" cy="26" r="12"/><circle cx="68" cy="26" r="12"/></g><path d="M38 30V50M62 30V50" stroke="#fff" stroke-width="8"/>'
};
function renderArt(shape,i,detail=false){
  const colors=['#427d9a','#dc7857','#378574','#ad7444','#6652ac','#d35970','#bd814d','#6382c6'];
  const color=colors[i%colors.length];
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${detail?'22 22 56 56':'0 0 100 100'}" width="320" height="320">
    <defs><linearGradient id="label" x2="1" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#ffe4ab"/></linearGradient>
    <linearGradient id="ink" x2=".95" y2=".6"><stop stop-color="${color}"/><stop offset="1" stop-color="#26354e" stop-opacity=".85"/></linearGradient></defs>
    <rect width="100" height="100" fill="#fffaf6"/><rect width="100" height="100" fill="${color}" opacity=".18"/>
    <circle cx="22" cy="12" r="53" fill="white" opacity=".32"/><ellipse cx="51" cy="86" rx="36" ry="5" fill="#242547" opacity=".13"/>
    <g fill="${color}" stroke="url(#ink)" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">${silhouettes[shape]}</g></svg>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
export function sampleArt(db,goods,range){
  db.media??=[];
  const existing=['shirt','shirt','bag','cup','tea','audio','bottle','gift'];
  const attach=(product,shape,index)=>{
    const image={id:'catalog-art-'+product.id,name:product.sku+'.svg',alt:product.name,src:renderArt(shape,index),sample:true};
    db.media.push(image);
    product.imageId=image.id;product.modelType=shape;
    return image;
  };
  existing.forEach((shape,i)=>{
    const item=db.products.find(p=>p.id==='p'+(i+1));
    if(item&&!item.imageId)attach(item,shape,i);
  });
  return goods.map((p,i)=>attach(p,range[i][3],i+2));
}

// Material detail is stored as a regular library asset for use even without WebGL.
export function seedGallery(db){
  if(db.seedGalleryVersion)return;
  for(const [i,p] of db.products.filter(p=>!p.variantOf).entries()){
    if(!Object.hasOwn(silhouettes,p.modelType)||!db.media.some(m=>m.id==='catalog-art-'+p.id))continue;
    const id='catalog-detail-'+p.id;
    if(!db.media.some(m=>m.id===id)){
      const n=/^p[1-8]$/.test(p.id)?Number(p.id.slice(1))-1:i-6+80;
      db.media.push({id,sample:true,name:p.sku+'-detail.svg',alt:p.name+' · detail',src:renderArt(p.modelType,n,true)});
    }
    p.gallery??=[id];
  }
  db.seedGalleryVersion=1;
}
