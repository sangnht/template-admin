import {db} from './mockData.js';

const palette=['#4484ae','#e07b54','#28a68a','#b18040','#8268d8','#ce5477','#bd814d','#6382c6'];
const shapes=['shirt','shirt','bag','cup','tea','audio','bottle','gift'];
export const types={shirt:'T-shirt',bag:'Bag',lamp:'Lamp',bottle:'Bottle',board:'Serving board',gift:'Gift box',candle:'Candle',tea:'Pouch',cup:'Mug',audio:'Earbuds'};
const materials={shirt:'Cotton knit',bag:'Woven canvas',lamp:'Powder-coated steel',bottle:'Stainless steel',board:'Solid wood',gift:'Rigid paperboard',candle:'Wax and glass',tea:'Sealed pouch',cup:'Glazed ceramic',audio:'Matte polymer'};
const angles=['Front','Three-quarter','Back'];
function hash(name){return Array.from(name).reduce((a,c)=>(a*31+c.codePointAt(0))>>>0,7)}
export function portrait(name,company=false){
  const n=hash(name),accent=palette[n%8],hair=['#312643','#583128','#24253e','#483b47'][n%4];
  const skin=['#ffcb97','#f8b184','#de906b'][n%3];
  const style=(n>>6)%4;
  const face=company?`<rect width="64" height="64" rx="16" fill="${accent}"/>
    <g transform="rotate(${n%8*45} 32 32)">${[0,90,180,270].map((a,i)=>`<rect x="29" y="8" width="${10+style}" height="22" rx="${3+style}" fill="${i%2?'#ffebae':'white'}" transform="rotate(${a} 32 32)"/>`).join('')}</g>`:
   `<rect width="64" height="64" fill="${accent}" opacity=".23"/>
    <ellipse cx="32" cy="33" rx="21" ry="${style%2?26:20}" fill="${hair}"/>
    <path d="M5 67Q6 47 32 47T59 67" fill="${accent}"/>
    <rect x="25" y="40" width="14" height="15" rx="6" fill="${skin}"/>
    <rect x="14" y="14" width="36" height="35" rx="16" fill="${skin}"/>
    <path d="${['M11 31Q9 2 34 6Q57 4 52 29L41 16Q29 28 11 31','M11 25Q11 4 33 7T52 29L42 21L38 25L32 17L27 23L21 20Z','M12 30Q8 3 30 6Q52 1 52 24Q34 24 26 16Z','M11 26Q9 4 31 6T53 26L43 24L40 15L37 25Z'][style]}" fill="${hair}"/>
    <g fill="#30263d"><circle cx="25" cy="32" r="2"/><circle cx="39" cy="32" r="2"/></g>
    <path d="M28 40Q32 44 36 40" stroke="#963e43" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${n%3===0?'<g stroke="#312c47" fill="none" stroke-width="1.7"><circle cx="24" cy="32" r="6"/><circle cx="40" cy="32" r="6"/><path d="M30 32h4"/></g>':''}`;
  return `<img class="identity-art ${company?'supplier-art':''}" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'+face+'</svg>')}">`;
}
function modelType(p){
  return p.modelType||shapes[Number(p.id.slice(1))-1]||Object.keys(types).find(k=>p.sku.toLowerCase().includes(k))||'gift';
}
export function imageFields(p,esc){
  const current=modelType(p||{id:'',sku:''});
  const media=db.media;
  return `<fieldset class="product-assets"><legend>Product images</legend>
    <label class="field">Cover image<select name="imageId"><option value="">No cover</option>${media.map(m=>`<option value="${esc(m.id)}" ${m.id===p?.imageId?'selected':''}>${esc(m.name)}</option>`).join('')}</select></label>
    <label class="field">3D preview model<select name="modelType">${Object.entries(types).map(([key,name])=>`<option value="${key}" ${key===current?'selected':''}>${name}</option>`).join('')}</select></label>
    <details><summary>Gallery · Select additional images</summary><div class="media-choices">${media.map(m=>`<label title="${esc(m.name)}"><input type="checkbox" name="gallery" value="${esc(m.id)}" aria-label="${esc(m.name)}" ${p?.gallery?.includes(m.id)?'checked':''}><img loading="lazy" alt="${esc(m.alt)}" src="${esc(m.src)}"></label>`).join('')}</div></details>
  </fieldset>`;
}

let renderer,stop;
function buildModel(T,type,color){
  const root=new T.Group(),cream=0xfff2d4,ink=0x26344e,brass=0xe3ae56;
  function part(geo,c,x,y,z){
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.42,metalness:c===brass ? .6 : .04,side:T.DoubleSide}));
    m.position.set(x,y,z);root.add(m);return m;
  }
  const box=(c,x,y,z,w,h,d)=>part(new T.BoxGeometry(w,h,d),c,x,y,z);
  const cylinder=(c,x,y,z,r,h,r2=r)=>part(new T.CylinderGeometry(r,r2,h,64),c,x,y,z);
  const ring=(c,x,y,z,r,d)=>part(new T.TorusGeometry(r,d,14,56),c,x,y,z);
  const ball=(c,x,y,z,w,h,d)=>{const b=part(new T.SphereGeometry(1,40,24),c,x,y,z);b.scale.set(w,h,d);return b};
  function solid(points,d,c){
    const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    return part(new T.ExtrudeGeometry(path,{depth:d,bevelThickness:.045,bevelSize:.04,bevelSegments:5}),c,0,0,-d/2);
  }
  switch(type){
    case 'shirt':
      solid([[-.5,1],[-.28,1],[-.18,.85],[0,.79],[.18,.85],[.28,1],[.5,1],[1.19,.63],[.96,.12],[.64,.27],[.69,-1],[-.69,-1],[-.64,.27],[-.96,.12],[-1.19,.63]],.22,color);
      box(cream,.32,.32,.16,.31,.29,.028);box(color,.32,.4,.18,.28,.025,.025);
      break;
    case 'bag':
      for(const z of [-.28,.28])ring(ink,0,.58,z,.44,.065);
      solid([[-.8,.55],[.8,.55],[.97,-.88],[-.97,-.88]],.68,color);
      box(cream,0,-.18,.395,1.1,.67,.05);break;
    case 'bottle':
      cylinder(color,0,-.23,0,.57,1.57);cylinder(color,0,.69,0,.32,.28,.57);
      cylinder(ink,0,.98,0,.35,.29);cylinder(cream,0,-.23,0,.576,.69);break;
    case 'cup':
      ring(color,.73,.02,0,.46,.105);
      cylinder(color,-.13,0,0,.81,1.43,.63);cylinder(cream,-.13,.72,0,.8,.035);
      cylinder(0x603624,-.13,.74,0,.72,.015);break;
    case 'lamp':
      cylinder(ink,0,-1,0,.73,.13);cylinder(brass,0,-.25,0,.055,1.5);
      ball(0xffcd54,0,.36,0,.29,.29,.29);part(new T.SphereGeometry(.93,48,26,0,2*Math.PI,0,Math.PI/2),color,0,.29,0);break;
    case 'gift':
      box(color,0,-.18,0,1.65,1.32,1.48);box(color,0,.45,0,1.78,.3,1.57);
      box(brass,0,-.1,0,.25,1.54,1.61);box(brass,0,.58,0,1.8,.075,.23);
      for(const s of [-1,1])ring(brass,s*.24,.78,0,.24,.065);break;
    case 'audio':
      ball(cream,0,-.45,0,1.04,.56,.69);ball(ink,0,-.39,.69,.047,.047,.03);
      for(const s of [-1,1]){ball(cream,.47*s,.68,0,.37,.32,.34);cylinder(cream,.61*s,.34,0,.12,.68);ball(ink,s*.47,.7,.31,.16,.09,.044)}break;
    case 'board':
      solid([[-.17,1.21],[.17,1.21],[.17,.68],[.73,.54],[.73,-1.07],[-.73,-1.07],[-.73,.54],[-.17,.68]],.18,0xc48454);
      for(let i=-2;i<=2;i++)box(0xb77946,i*.25,-.26,.14,.022,1.5,.01);break;
    case 'candle':
      cylinder(color,0,-.25,0,.81,1.46);cylinder(cream,0,.49,0,.8,.02);cylinder(ink,0,.58,0,.025,.2);
      ball(0xff9a21,0,.81,0,.135,.27,.13);break;
    default:
      solid([[-.62,1],[.62,1],[.6,.61],[.82,-1],[-.82,-1],[-.6,.61]],.58,color);box(cream,0,.81,0,1.34,.07,.7);box(cream,0,-.15,.35,.92,.85,.025);
  }
  return root;
}

export function mountGallery(product,esc){
  stop?.();
  const host=document.querySelector('#product-gallery');
  const entries=[...new Set([product.imageId,...(product.gallery||[])])].map(id=>db.media.find(m=>m.id===id)).filter(Boolean);
  const type=modelType(product);
  host.innerHTML=`<div class="product-view" aria-busy="true"><img alt="${esc(product.name)}" ${entries.length?'src="'+esc(entries[0].src)+'"':'hidden'}></div>
    <div class="view-options">${entries.map((m,i)=>`<button type="button" aria-label="${esc(m.alt)}" aria-pressed="${!i}"><img src="${esc(m.src)}" alt=""></button>`).join('')}</div>
    <p class="model-help" role="status">Preparing sample views…</p>`;
  const view=host.querySelector('.product-view'),image=view.querySelector('img'),options=host.querySelector('.view-options'),help=host.querySelector('.model-help');
  let disposed=false,root,scene,camera,canvas,yaw=-.52,pitch=.23,zoom=1,drag;
  const ac=new AbortController(),signal=ac.signal;
  const observer=new MutationObserver(()=>{if(!host.isConnected||!host.closest('#drawer.open'))dispose()});
  observer.observe(document.querySelector('#drawer'),{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
  function dispose(){
    disposed=true;observer.disconnect();ac.abort();
    root?.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});
    if(canvas?.parentElement===view)canvas.remove();
    if(stop===dispose)stop=null;
  }
  stop=dispose;
  function select(b){
    options.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(b===el)));
    host.closest('#drawer').scrollTop=0;
    image.hidden=false;view.classList.remove('is-live');if(canvas)canvas.hidden=true;
    image.src=b.querySelector('img').src;image.alt=b.getAttribute('aria-label');
    help.textContent=b.dataset.angle?'Illustrative render · '+types[type]:image.alt;
  }
  options.querySelectorAll('button').forEach(b=>b.onclick=()=>select(b));
  function draw(){
    root.rotation.set(pitch,yaw,0,'YXZ');camera.zoom=zoom;camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  async function load(){
    const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.min.js');
    if(disposed)return;
    renderer??=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setSize(600,600,false);canvas=renderer.domElement;
    scene=new T.Scene();camera=new T.OrthographicCamera(-1.72,1.72,1.72,-1.72,.1,50);camera.position.z=7;
    const light=new T.DirectionalLight(0xfff5df,2.7);light.position.set(-4,6,4);
    const edge=new T.DirectionalLight(0xa3dfff,2);edge.position.set(3,3,-5);
    root=buildModel(T,type,product.previewColor||palette[hash(product.name)%8]);
    scene.add(root,light,edge,new T.HemisphereLight(0xffffff,0xb2b8dc,1.7));
    for(const [i,angle] of [0,-.64,Math.PI].entries()){
      yaw=angle;pitch=i===1 ? .37 : .12;draw();
      const b=document.createElement('button');b.type='button';b.dataset.angle=angles[i];b.setAttribute('aria-label',angles[i]);
      b.innerHTML=`<img alt="" src="${canvas.toDataURL()}">`;b.onclick=()=>select(b);options.append(b);
    }
    canvas.hidden=true;canvas.tabIndex=0;canvas.setAttribute('aria-label','Rotate preview with arrow keys or drag');
    view.append(canvas);
    const live=document.createElement('button');live.type='button';live.textContent='3D';live.setAttribute('aria-label','Interactive 3D preview');options.prepend(live);
    live.onclick=()=>{
      options.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===live)));
      host.closest('#drawer').scrollTop=0;
      view.classList.add('is-live');image.hidden=true;canvas.hidden=false;
      help.textContent='Sample model · Drag or use arrow keys to rotate';
      yaw=-.52;pitch=.23;zoom=1;draw();
    };
    const tools=document.createElement('div');tools.className='model-tools';
    tools.innerHTML='<button aria-label="Zoom out">−</button><button aria-label="Reset view">Reset</button><button aria-label="Zoom in">+</button>';
    view.append(tools);
    tools.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      const change=[...tools.children].indexOf(b)-1;
      if(change)zoom=Math.min(2,Math.max(.55,zoom+.15*change));
      else{yaw=-.52;pitch=.23;zoom=1}
      draw();
    };
    const rotate=(dx,dy)=>{yaw+=dx;pitch=Math.max(-1.5,Math.min(1.5,pitch+dy));draw()};
    canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]},{signal});
    canvas.addEventListener('lostpointercapture',()=>drag=null,{signal});
    canvas.addEventListener('pointermove',e=>{if(drag){rotate((e.clientX-drag[0])*.014,(e.clientY-drag[1])*.014);drag=[e.clientX,e.clientY]}},{signal});
    canvas.addEventListener('keydown',e=>{
      if(!e.key.startsWith('Arrow'))return;e.preventDefault();
      rotate(({ArrowLeft:-.2,ArrowRight:.2})[e.key]||0,({ArrowUp:-.2,ArrowDown:.2})[e.key]||0);
    },{signal});
    help.textContent='Select an image or explore the sample 3D model.';
    if(!entries.length)live.click();
    else if(document.activeElement?.id==='drawer-close')host.closest('#drawer').scrollTop=0;
  }
  // Building the 3D preview blocks the main thread; let the panel finish sliding first.
  Promise.allSettled(document.querySelector('#drawer').getAnimations().map(a=>a.finished)).then(load).catch(()=>{if(!disposed)help.textContent='3D preview requires WebGL and Three.js.'})
    .finally(()=>view.removeAttribute('aria-busy'));
}
export function productSpecs(product){
  const shape=modelType(product);
  return [['Supplier',product.supplier],['Type',product.type],['Sample model',types[shape]],['Material / packaging',product.material||materials[shape]],['Weight',product.weight?product.weight+' g':'—']];
}
