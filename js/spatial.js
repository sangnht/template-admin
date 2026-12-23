import {drawAuth} from './authScene.js';
import {workflows,warehouseScene} from './warehouseScenes.js';
import {pageFlows,pageScene} from './pageScenes.js';
import {buildDiorama} from './dioramas.js';
import {db} from './mockData.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const compact=matchMedia('(pointer:coarse), (max-width:760px)');
const logistics = /^(inventory|dispatch|movements|warehouse-import|warehouse-export|replenishment)$/;
let current, engine;

// Only one renderer is needed, even when the router replaces the entire page.
export function syncSpatialView(host, route) {
  if (current?.host === host && current?.route === route) return;
  current?.stop();
  current = null;
  if (!host) return;
  const yard = !!pageFlows[route] || logistics.test(route) && !!host.parentElement.querySelector('.table-card');
  const controller = new AbortController();
  const panel = yard ? (pageFlows[route] ? createStory(route) : createHub(route, controller.signal)) : host.querySelector('.scene-depth');
  if (!panel) return;
  if (yard) host.after(panel);
  const stage = yard ? panel.querySelector('.yard-stage') : panel;
  const signal = controller.signal;
  let release;
  current = {host, route, stop() {
    controller.abort();
    release?.();
    if (yard) panel.remove();
    host.classList.remove('has-yard');
  }};
  if (yard) host.classList.add('has-yard');
  panel.setAttribute('aria-busy','true');
  async function start(){
    try {
      const T = await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.min.js');
      if (signal.aborted) return;
      engine ??= new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
      release = route==='auth'?drawAuth(T,engine,stage,signal):draw(T,engine,stage,!!yard,route,signal);
      panel.classList.add('gl-ready');
    } catch (err) {
      if (signal.aborted) return;
      console.warn('Using the lightweight scene instead.',err);
      if (yard) {
        controller.abort();
        panel.remove();
        host.classList.remove('has-yard');
      }
    } finally {
      panel.removeAttribute('aria-busy');
    }
  }
  start();
}

function createStory(route){
  const story=pageFlows[route];
  const panel=document.createElement('section');
  panel.className='yard card story';
  panel.style.setProperty('--flow',story.color);
  panel.setAttribute('aria-label',story.label+' illustration');
  panel.innerHTML=`<div class="yard-info">
    <span class="yard-label">${story.label}</span>
    <p class="yard-note">${story.note}</p>
    <ol class="yard-steps" aria-label="Illustrated workflow">${story.steps.map((label,i)=>`<li><b>${i+1}</b>${label}</li>`).join('')}</ol>
  </div>
  <div class="yard-stage" aria-hidden="true">
    <span class="yard-hint" hidden></span>
    <div class="yard-controls">
      <button type="button" data-viewpoint aria-label="Change camera angle" title="Change camera angle"><svg viewBox="0 0 24 24"><path d="M3 10V5h5 M21 14v5h-5 M4 6a10 10 0 0 1 16 3 M20 18A10 10 0 0 1 4 15"/></svg></button>
      <button type="button" data-pause><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button>
    </div>
  </div>`;
  panel.querySelector('.yard-stage').removeAttribute('aria-hidden');
  return panel;
}

function createHub(route,signal){
  const panel = document.createElement('section');
  panel.className='yard card';
  const flow=workflows[route];
  if(flow)panel.style.setProperty('--flow',flow.color);
  panel.setAttribute('aria-label','Warehouse operations');
  panel.innerHTML=`<div class="yard-info">
    <label class="yard-label" for="yard-location">${flow?.label || (route==='inventory'?'Inventory network':'Delivery network')}</label>
    <select id="yard-location"></select>
    <div class="yard-metrics" aria-live="polite"></div>
    <div class="yard-caption"></div>
    ${flow?`<ol class="yard-steps" aria-label="Illustrated workflow">${flow.steps.map((label,i)=>`<li><b>${i+1}</b>${label}</li>`).join('')}</ol>`:''}
  </div>
  <div class="yard-stage">
    <span class="yard-hint" hidden></span>
    <div class="yard-controls">
      <button type="button" data-viewpoint aria-label="Change camera angle" title="Change camera angle"><svg viewBox="0 0 24 24"><path d="M3 10V5h5 M21 14v5h-5 M4 6a10 10 0 0 1 16 3 M20 18A10 10 0 0 1 4 15"/></svg></button>
      <button type="button" data-pause><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button>
    </div>
  </div>`;
  const select = panel.querySelector('select');
  select.add(new Option('All warehouses','all'));
  for (const w of db.warehouses) select.add(new Option(w.name,w.id));
  const filter = route==='inventory' && document.querySelector('#warehouse-filter');
  const cards = route==='inventory' ? [...document.querySelectorAll('.warehouse-card')] : [];
  cards.forEach((card,i)=>{
    const warehouse=db.warehouses[i];
    if(!warehouse)return;
    card.setAttribute('role','button');
    card.tabIndex=0;
    card.setAttribute('aria-label','Filter by '+warehouse.name);
    function activate(){
      select.value=select.value===warehouse.id?'all':warehouse.id;
      select.dispatchEvent(new Event('change'));
    }
    card.addEventListener('click',e=>{if(!e.target.closest('button'))activate()},{signal});
    card.addEventListener('keydown',e=>{
      if(e.target!==card)return;
      if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}
    },{signal});
    signal.addEventListener('abort',()=>{
      for(const attr of ['role','tabindex','aria-label','aria-pressed'])card.removeAttribute(attr);
    });
  });
  const matches = id => select.value==='all' || select.value===id;
  function update(){
    cards.forEach((card,i)=>card.setAttribute('aria-pressed',String(select.value===db.warehouses[i]?.id)));
    let metrics;
    if (route==='dispatch') {
      const shipments = db.orders.flatMap(o=>o.shipments||[]).filter(s=>matches(s.warehouse));
      metrics=['allocated','shipped','delivered'].map((state,i)=>[
        ['Allocated','In transit','Delivered'][i],shipments.filter(s=>s.state===state).length
      ]);
    } else if (route==='inventory'||route==='replenishment') {
      const rows=db.inventory.filter(r=>matches(r.warehouseId));
      const total=key=>rows.reduce((n,r)=>n+r[key],0);
      const low=rows.filter(r=>r.onHand-r.reserved<=r.reorder);
      metrics=route==='replenishment'?[['Low stock',low.length],['Out of stock',low.filter(r=>r.onHand===r.reserved).length],
        ['Suggested',low.reduce((n,r)=>n+Math.max(0,r.reorder*2-r.onHand+r.reserved),0)]]
        :[['On hand',total('onHand')],['Reserved',total('reserved')],['Available',total('onHand')-total('reserved')]];
    } else {
      const moves=(db.stockMovements||[]).filter(m=>matches(m.to)||matches(m.from));
      const inbound=route==='warehouse-import';
      const records=moves.filter(m=>m.type===(inbound?'Receipt':'Issue'));
      metrics=route.startsWith('warehouse-')?[
        [inbound?'Receipts':'Issues',records.length],
        [inbound?'Units in':'Units out',records.reduce((n,m)=>n+m.quantity,0)],
        ['Products',new Set(records.map(m=>m.productId)).size]
      ]:['Receipt','Issue','Transfer'].map((key,i)=>[['Received','Issued','Transferred'][i],
        moves.filter(m=>m.type===key).reduce((n,m)=>n+m.quantity,0)]);
    }
    panel.querySelector('.yard-metrics').replaceChildren(...metrics.map(([label,value])=>{
      const cell=document.createElement('div'), num=document.createElement('strong');
      num.textContent=value.toLocaleString('en-US');
      cell.append(num,label);
      return cell;
    }));
    const warehouse=db.warehouses.find(w=>w.id===select.value);
    panel.querySelector('.yard-caption').textContent=warehouse
      ? warehouse.code+'  ·  '+warehouse.city
      : flow?'All locations · Workflow preview':'Select a truck to explore its warehouse';
  }
  if(filter)select.value=filter.value;
  select.onchange=()=>{
    update();
    if(filter && filter.value!==select.value){
      filter.value=select.value;
      filter.dispatchEvent(new Event('change'));
    }
  };
  if(filter)filter.addEventListener('change',()=>{
    if(filter.value!==select.value){
      select.value=filter.value;
      select.dispatchEvent(new Event('change'));
    }
  },{signal});
  update();
  return panel;
}

function draw(T,renderer,stage,yard,page,signal){
  const canvas=renderer.domElement;
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,120);
  const world=new T.Group();
  scene.add(world);
  const key=new T.DirectionalLight(0xfff1da,2.45);
  key.position.set(-6,13,8);
  scene.add(key,new T.HemisphereLight(0xf5f8ff,0xb2a4eb,1.95));
  const rim=new T.DirectionalLight(0xb3deff,1.25);
  rim.position.set(5,4,-6);
  scene.add(rim);
  const geo = {
    cube:new T.BoxGeometry(), ball:new T.SphereGeometry(.5,24,16),
    tire:new T.CylinderGeometry(.5,.5,1,24), cone:new T.ConeGeometry(.5,1,8),
    ring:new T.TorusGeometry(.5,.064,10,48)
  };
  const materials=new Map();
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group(); parent.add(g);g.position.set(x,y,z);return g;
  };
  function part(parent,shape,color,x,y,z,w,h,d){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({
      color,roughness:.53,metalness:color===gold ? .34 : .04
    }));
    const mesh=new T.Mesh(geo[shape],materials.get(color));
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    parent.add(mesh);
    return mesh;
  }
  const box=(p,...args)=>part(p,'cube',...args);
  const sphere=(p,...args)=>part(p,'ball',...args);
  const wheel=(p,...args)=>{const m=part(p,'tire',...args);m.rotation.x=Math.PI/2;return m};
  const white=0xf9faff,blue=0x5242dc,navy=0x263269,glass=0x214776,teal=0x12c3b4,
    gold=0xffb027,coral=0xff684b,slate=0x8197c8;
  const palette=[blue,coral,teal,gold];
  const shadeMaterial=new T.MeshBasicMaterial({color:0x293166,transparent:true,opacity:.18,depthWrite:false});
  function shadow(p,x,z,w,d){
    const mesh=new T.Mesh(geo.ball,shadeMaterial);
    mesh.scale.set(w,.018,d);mesh.position.set(x,.018,z);p.add(mesh);
  }
  function parcel(p,x,y,z,size){
    const g=group(p,x,y,z);
    g.scale.setScalar(size);
    box(g,0xf29842,0,.5,0,1,1,1);
    box(g,0xffdf96,0,.51,0,.18,1.025,1.02);
    box(g,white,.27,.37,.51,.26,.19,.02);
    return g;
  }
  // Static details share draw calls. Each moving vehicle has a separate batch.
  function batch(parent){
    const groups=new Map();
    for(const m of parent.children){
      if(!m.isMesh||m.material.transparent)continue;
      const key=m.geometry.uuid+m.material.uuid;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(m);
    }
    for(const list of groups.values()){
      if(list.length<2)continue;
      const merged=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
      list.forEach((m,i)=>{m.updateMatrix();merged.setMatrixAt(i,m.matrix);parent.remove(m)});
      parent.add(merged);
    }
  }
  const vehicles=[];
  let route,building,token,mini,animateModel,animateDock,animateDispatch;
  if(yard && pageFlows[page]){
    animateDock=pageScene(page,{T,world,group,box,sphere,part,wheel,parcel,batch,stage});
  }else if(yard && workflows[page]){
    animateDock=warehouseScene(page,{world,group,box,part,wheel,parcel,batch,stage});
  }else if(yard){
    // An island with an asphalt loop, an elevated apron and three loading bays.
    const lot=group(world);
    const pin=group(world);
    part(pin,'ring',coral,0,.45,0,.84,.84,.84);
    part(pin,'cone',coral,0,-.06,0,.58,.65,.58).rotation.x=Math.PI;
    sphere(pin,white,0,.45,0,.64,.64,.14);
    pin.visible=false;
    world.userData.pin=pin;
    box(lot,0x7584cf,0,-.42,0,17.6,.64,10.8);
    box(lot,0xcbd5ff,0,-.17,0,17.65,.24,10.85);
    box(lot,0x53628b,0,-.055,0,17.15,.1,10.36);
    box(lot,0xe3e9ff,0,.055,0,12.35,.12,5.68);
    for(const side of [-1,1]){
      for(let i=-6;i<=6;i++)box(lot,white,i,.005,side*4.08,.48,.01,.058);
      for(let i=-2;i<=2;i++)box(lot,white,side*7.33,.005,i,.058,.01,.48);
    }
    const pathPoints=[];
    for(const [x,z,start] of [[5.7,-2.45,-90],[5.7,2.45,0],[-5.7,2.45,90],[-5.7,-2.45,180]]){
      for(let i=0;i<=6;i++){
        const a=(start+15*i)*Math.PI/180;
        pathPoints.push(new T.Vector3(x+1.58*Math.cos(a),0,z+1.58*Math.sin(a)));
      }
    }
    route=new T.CatmullRomCurve3(pathPoints,true);
    if(page==='dispatch'){
      // A neighborhood route with drop-off points instead of the stockroom.
      building=group(world,0,.13,0);
      box(building,0xb2e6cb,0,0,0,12.32,.08,5.61);
      box(building,0x8799b2,0,.07,.33,12.32,.06,.77);
      const stops=[];
      for(const [i,x] of [-4,0,4].entries()){
        const color=[coral,blue,teal][i],height=[1.56,2.7,1.95][i];
        box(building,white,x,height/2,-1.16,2.65,height,2.11);
        box(building,color,x,height,-1.16,2.86,.26,2.28);
        box(building,navy,x,.55,-.07,.56,1.11,.13);
        for(const side of [-1,1]){
          box(building,glass,x+side*.84,.8,-.06,.54,.68,.12);
          if(i===1)box(building,glass,x+side*.64,1.89,-.06,.86,.62,.12);
        }
        box(building,white,x,.08,1.71,.91,.1,2.16);
        const stop=group(building,x,0,1.75);
        const circle=part(stop,'ring',color,0,.16,0,1.27,1.27,1.27);
        circle.rotation.x=Math.PI/2;
        const delivery=parcel(stop,0,.19,0,.8);
        stops.push({circle,delivery});
        for(const side of [-1,1]){
          const px=x+side*1.44;
          box(building,0x97463a,px,.49,1.74,.16,.87,.16);
          sphere(building,0x21b87a,px,1.12,1.74,.92,1.44,.92);
        }
      }
      animateDispatch=t=>{
        const front=vehicles.find(v=>v.position.z>3.65);
        stops.forEach(({circle,delivery},i)=>{
          const reach=front?Math.max(0,1-Math.abs(front.position.x-(i-1)*4)/2.1):0;
          circle.scale.setScalar(1.2+reach*.68);
          delivery.position.y=.19+reach*.47;
          delivery.rotation.y=.14*Math.sin(t+i)+reach*.72;
        });
      };
    }else{
      building=group(world,-.65,.12,-.68);
      box(building,white,0,1.34,0,8.1,2.68,3.55);
      box(building,0xb5c7eb,0,.21,0,8.17,.42,3.6);
      box(building,blue,0,2.56,0,8.32,.38,3.75);
      box(building,0x9badff,0,2.82,0,8.43,.17,3.86);
      for(let x=-3.8;x<=3.9;x+=.38)box(building,0xcedaff,x,2.92,0,.065,.055,3.8);
      for(const x of [-2.6,0,2.6]){
        box(building,navy,x,.98,1.81,2.05,1.96,.14);
        box(building,slate,x,1.2,1.91,1.75,1.45,.08);
        for(let y=.65;y<1.96;y+=.19)box(building,0xc3d4ef,x,y,1.96,1.74,.048,.03);
        box(building,blue,x,2.1,2.04,2.32,.14,.68);
        for(const side of [-1,1])box(building,gold,x+side*1.05,.29,2.14,.11,.58,.11);
        box(building,0x50f4c0,x+.83,2.32,1.92,.24,.1,.08);
      }
      for(let z=-1.38;z<1.6;z+=.55)box(building,glass,4.06,1.53,z,.04,.91,.46);
      for(const x of [-2.5,0,2.5]){
        box(building,navy,x,3.025,-.24,2.1,.17,1.99);
        for(let i=-1;i<=1;i++)for(const j of [-1,1])box(building,0x425ec3,x+.68*i,3.12,-.24+j*.48,.63,.03,.87);
      }
      const sign=group(building,0,2.75,1.98);
      box(sign,blue,0,0,0,3.05,.8,.13);
      const label=document.createElement('canvas');label.width=512;label.height=128;
      const ctx=label.getContext('2d');
      ctx.fillStyle='white';ctx.font='bold 74px sans-serif';ctx.textAlign='center';ctx.fillText('CAITUNHO',256,98);
      const texture=new T.CanvasTexture(label);
      const plate=new T.Mesh(new T.PlaneGeometry(2.85,.71),new T.MeshBasicMaterial({map:texture,transparent:true}));
      sign.add(plate);plate.position.z=.08;
      const apronShadow=group(lot,0,.12,0);
      shadow(apronShadow,-.28,-.48,10.4,4.42);
      for(const [x,z,h] of [[5.3,-1.8,2.2],[4.24,-1.9,1.57],[5.43,-.52,1.75],[-5.47,-1.9,1.88],[-5.43,-.74,1.35]]){
        shadow(apronShadow,x+.12,z,1.3,1);
        box(lot,0x925b49,x,.52,z,.17,.86,.17);
        sphere(lot,0x159f85,x,h*.63,z,1,h*.96,1);
        sphere(lot,0x38cc97,x-.07,h*.92,z,.82,h*.56,.8);
      }
      for(const [x,z] of [[4,1.2],[4.9,1.2],[4,2.1],[-5.38,1.25],[-5.38,2.08]])parcel(lot,x,.13,z,.77);
      parcel(lot,4,.9,1.2,.7);
      const shelf=group(lot,4.51,.12,-.02);
      for(const x of [-1,1])box(shelf,navy,x,1.52,0,.11,3,.98);
      for(let level=0;level<3;level++){
        box(shelf,gold,0,.18+level,0,2.12,.1,1);
        for(const x of [-.46,.46])parcel(shelf,x,.25+level,0,.81);
      }
      token=group(shelf,0,.5,.59);
      box(token,0x00ffcd,0,0,0,2.12,.09,.09);
    }
    for(let i=0;i<4;i++){
      const truck=group(world),color=palette[i];
      shadow(truck,0,0,2.85,1.46);
      box(truck,navy,0,.35,0,2.45,.28,1.04);
      box(truck,white,-.43,.98,0,1.7,1.11,1.14);
      box(truck,color,-.43,1.54,0,1.72,.065,1.16);
      box(truck,color,.88,.77,0,.82,.96,1.09);
      box(truck,glass,.94,.96,0,.73,.41,1.11);
      box(truck,color,.84,1.2,0,.9,.13,1.14);
      box(truck,navy,1.32,.43,0,.08,.15,1.1);
      for(const s of [-1,1]){
        box(truck,color,-.43,.9,s*.58,1.69,.22,.02);
        box(truck,0xffec94,1.31,.6,.36*s,.04,.14,.19);
        for(const x of [-.84,.86]){
          wheel(truck,0x1c2343,x,.28,.53*s,.55,.2,.55);
          wheel(truck,white,x,.28,.64*s,.27,.025,.27);
        }
      }
      batch(truck);
      vehicles.push(truck);
    }
    batch(building);batch(lot);
  }else{
    mini=group(world);
    shadow(world,0,0,4.85,3.42);
    animateModel=buildDiorama(page,{T,root:mini,group,box,sphere,part,wheel,parcel,batch});
  }
  const panel=stage.parentElement;
  const select=yard && panel.querySelector('select');
  const interactive=!yard && !panel.classList.contains('public-card');
  if(interactive){
    stage.removeAttribute('aria-hidden');
    const pauseButton=document.createElement('button');
    pauseButton.className='model-pause';
    pauseButton.type='button';
    pauseButton.dataset.pause='';
    pauseButton.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg>';
    stage.append(pauseButton);
    canvas.removeAttribute('aria-hidden');
    canvas.setAttribute('role','button');
    canvas.setAttribute('aria-label','Rotate 3D model. Drag or use arrow keys to adjust the view.');
    canvas.title='Drag to rotate · Click to spin';
    canvas.tabIndex=0;
  }else{
    canvas.removeAttribute('role');
    canvas.removeAttribute('tabindex');
    canvas.removeAttribute('title');
    canvas.removeAttribute('aria-label');
    canvas.setAttribute('aria-hidden','true');
  }
  const pause=stage.querySelector('[data-pause]');
  let stopped=reduce.matches, visible=true, frame=0, last=0, time=0;
  let angle=.39, goal=.39, dx=0, dy=0, focus=-1, pulse=0;
  let rotation=0,turn=0,drag=null;
  stage.prepend(canvas);
  const listen=(el,event,fn)=>el.addEventListener(event,fn,{signal});
  function paint(dt){
    if(!stopped)time+=dt;
    angle+=(goal+dx-angle)*(reduce.matches?1:Math.min(1,dt*7));
    const target=animateDock ? 1.24 : yard ? .44 : 1.59;
    camera.position.set(25*Math.sin(angle),target+(yard?13.5:10)+dy,25*Math.cos(angle));
    camera.lookAt(0,target,0);
    if(animateDock)animateDock(time);
    if(token)token.position.y=1.54+1.31*Math.sin(time*1.8);
    if(mini){
      if(!stopped && !drag)rotation+=(turn-rotation)*(1-Math.exp(-dt*5.8));
      mini.rotation.y=rotation+.17*Math.sin(time*1.1);
      mini.position.y=.04+.045*Math.sin(time*2);
      animateModel(time,pulse);
    }
    vehicles.forEach((v,i)=>{
      const u=(i/vehicles.length+time*.035+.12)%1;
      v.position.copy(route.getPointAt(u));
      const tangent=route.getTangentAt(u);
      v.rotation.y=-Math.atan2(tangent.z,tangent.x);
      const chosen=select.selectedIndex>0 && (i%(select.length-1))===select.selectedIndex-1;
      const target=focus===i?1.19:chosen?1.1:1;
      v.scale.setScalar(T.MathUtils.lerp(v.scale.x,target,reduce.matches?1:Math.min(1,dt*10)));
      if(chosen)v.position.y+=pulse;
      const pin=world.userData.pin;
      if(i===0)pin.visible=false;
      if(chosen && !pin.visible && (focus<0 || focus===i)){
        pin.visible=true;
        pin.position.copy(v.position);
        pin.position.y+=2.1+Math.sin(time*3)*.1;
        pin.quaternion.copy(camera.quaternion);
      }
    });
    animateDispatch?.(time);
    pulse*=Math.exp(-dt*6);
    renderer.render(scene,camera);
  }
  const drawer=document.getElementById('drawer');
  let covered=drawer.classList.contains('open');
  const overlay=new MutationObserver(()=>{
    covered=drawer.classList.contains('open');
    if(!covered){last=performance.now();wake()}
  });
  overlay.observe(drawer,{attributes:true,attributeFilter:['class']});
  // Leave the compositor free during inertial scrolling, without changing
  // the user's play/pause setting or accumulating a jump in simulation time.
  let scrollEnd;
  document.addEventListener('scroll',()=>{
    if(!visible||stopped)return;
    clearTimeout(scrollEnd);
    scrollEnd=setTimeout(()=>{scrollEnd=0;last=performance.now();wake()},140);
  },{passive:true,signal});
  function tick(now){
    frame=0;
    if(!visible||document.hidden||signal.aborted||stopped||covered||scrollEnd)return;
    // Ambient drift is slow enough for 30 fps; full rate only while the user is moving the model.
    const fps=!drag&&Math.abs(turn-rotation)<.01&&pulse<.01?30:60;
    if(now-last>=1000/fps-1){
      paint(Math.min(.075,(now-last)/1000));last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function wake(){
    if(visible&&!document.hidden){
      if(stopped){angle=goal;paint(0)}
      else if(!frame)frame=requestAnimationFrame(tick);
    }
  }
  let previousWidth,previousHeight;
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio,compact.matches?(yard?1.15:1.4):1.5);
    if(w===previousWidth&&h===previousHeight&&renderer.getPixelRatio()===ratio)return;
    previousWidth=w;previousHeight=h;
    if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    renderer.setSize(w,h,false);
    const story=yard&&pageFlows[page];
    const half=Math.max(story?10:yard?11.27:page==='dashboard'?3.82:2.48,(story?5.55:yard?5.86:2.34)*w/h);
    Object.assign(camera,{left:-half,right:half,top:half*h/w,bottom:-half*h/w});
    camera.updateProjectionMatrix();
    paint(0);
  }
  function updatePause(){
    if(pause){
      pause.title=stopped?'Play animation':'Pause animation';
      pause.setAttribute('aria-label',pause.title);
      pause.querySelector('path').setAttribute('d',stopped?'M7 5l11 7-11 7z':'M8 5v14M16 5v14');
    }
    wake();
  }
  if(yard){
    const hint=stage.querySelector('.yard-hint');
    const ray=new T.Raycaster();
    listen(canvas,'pointerleave',()=>{hint.hidden=true});
    const pick=e=>{
      if(animateDock)return -1;
      const r=canvas.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      ray.setFromCamera({x:2*x-1,y:1-2*y},camera);
      const hit=ray.intersectObjects([...vehicles,building],true)[0];
      if(!hit)return -1;
      let obj=hit.object;
      while(obj.parent!==world)obj=obj.parent;
      return obj===building?-2:vehicles.indexOf(obj);
    };
    listen(canvas,'pointermove',e=>{
      if(e.pointerType!=='mouse')return;
      focus=pick(e);
      canvas.style.cursor=focus===-1?'default':'pointer';
      hint.hidden=focus===-1 || e.pointerType!=='mouse' || select.length<2;
      if(!hint.hidden){
        hint.textContent=focus===-2?'All warehouses':db.warehouses[focus%db.warehouses.length].code;
        hint.style.left=Math.max(64,Math.min(stage.clientWidth-64,e.offsetX))+'px';
        hint.style.top=Math.max(35,e.offsetY-14)+'px';
      }
      if(stopped||reduce.matches)return;
      dx=(e.offsetX/canvas.clientWidth-.5)*.23;
      dy=(e.offsetY/canvas.clientHeight-.5)*3;
    });
    listen(canvas,'click',e=>{
      const i=pick(e);
      if(i===-1||select.length<2)return;
      select.selectedIndex=i===-2?0:1+i%(select.length-1);
      select.dispatchEvent(new Event('change'));
    });
    if(select)listen(select,'change',()=>{
      focus=-1;
      if(!stopped)pulse=.46;
      wake();
    });
    listen(stage.querySelector('[data-viewpoint]'),'click',()=>{
      goal=goal>0?-.46:.39;
      dx=0;
      wake();
    });
  }else if(interactive){
    const rotateBy=amount=>{
      turn+=amount;
      if(stopped||reduce.matches){rotation=turn;paint(0)}
      else pulse=1;
    };
    listen(canvas,'keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return;
      e.preventDefault();
      rotateBy(e.key==='ArrowLeft'?-.48:e.key==='ArrowRight' ? .48:stopped?Math.PI/2:Math.PI*2);
    });
    listen(canvas,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      drag={start:e.clientX,angle:rotation,id:e.pointerId};
      canvas.setPointerCapture(e.pointerId);
    });
    listen(canvas,'pointermove',e=>{
      if(drag?.id===e.pointerId){
        rotation=turn=drag.angle+(e.clientX-drag.start)*.024;
        if(stopped)paint(0);
        return;
      }
      if(e.pointerType!=='mouse'||stopped)return;
      const r=canvas.getBoundingClientRect();
      dx=((e.clientX-r.left)/r.width-.5)*.8;
      dy=((e.clientY-r.top)/r.height-.5)*6;
    });
    listen(canvas,'pointerup',e=>{
      if(drag?.id!==e.pointerId)return;
      if(Math.abs(e.clientX-drag.start)<5)rotateBy(stopped?Math.PI/2:Math.PI*2);
      drag=null;
    });
    listen(canvas,'lostpointercapture',()=>{drag=null});
    listen(canvas,'pointerleave',()=>{dx=dy=0});
  }else{
    listen(panel,'pointermove',e=>{
      if(reduce.matches)return;
      const r=panel.getBoundingClientRect();
      dx=(e.clientX-r.left)/r.width*1.6-.8;
      dy=((e.clientY-r.top)/r.height-.5)*9;
    });
  }
  if(pause)listen(pause,'click',()=>{stopped=!stopped;updatePause()});
  listen(yard?canvas:panel,'pointerleave',()=>{dx=dy=0;focus=-1});
  listen(document,'visibilitychange',wake);
  listen(reduce,'change',()=>{stopped=reduce.matches;updatePause()});
  listen(canvas,'webglcontextlost',e=>{e.preventDefault();visible=false;(yard?panel:stage).classList.remove('gl-ready')});
  listen(canvas,'webglcontextrestored',()=>{visible=true;(yard?panel:stage).classList.add('gl-ready');resize();wake()});
  const size=new ResizeObserver(resize);
  const viewport=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()});
  size.observe(stage);viewport.observe(stage);
  resize();updatePause();
  return ()=>{
    clearTimeout(scrollEnd);cancelAnimationFrame(frame);
    size.disconnect();viewport.disconnect();overlay.disconnect();
    canvas.remove();
    if(interactive)pause.remove();
    const resources=new Set([...Object.values(geo),...materials.values(),shadeMaterial]);
    scene.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      if(o.geometry)resources.add(o.geometry);
      if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}
    });
    resources.forEach(resource=>resource.dispose());
    renderer.renderLists.dispose();
  };
}
