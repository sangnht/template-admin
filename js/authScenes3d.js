import {db} from './mockData.js';
// Selectable stages for the account pages in the 3D theme. authScene.js keeps the original courier.
export const authStyles=[
  {id:'story',name:'Staff badge',note:'Print your badge, tap in, get a new one'},
  {id:'courier',name:'Space courier',note:'The original robot courier in orbit'},
  {id:'island',name:'Commerce island',note:'A floating shop with deliveries circling it'},
  {id:'network',name:'Global network',note:'Orders travelling around a living globe'},
  {id:'vault',name:'Secure vault',note:'A shield and lock that react to the form'}
];
const storageKey='sprout-auth-scene';
export function authStyle(){
  let saved;try{saved=localStorage.getItem(storageKey)}catch{}
  return authStyles.some(item=>item.id===saved)?saved:'story';
}
export function setAuthStyle(id){
  try{localStorage.setItem(storageKey,id);return true}catch{return false}
}

const captions={
  signin:['Welcome back','Your business kept moving while you were away.'],
  signup:['Start something great','Fill in the form and watch your space come alive.'],
  forgot:['We have got you','A few quick steps and you are back in.'],
  magic:['No password needed','A one-time link is all it takes.'],
  verify:['Check your inbox','Open the link and you are in.'],
  code:['One more check','Enter the six-digit code to continue.']
};
const chapters={
  signup:['Get your staff badge','It prints as you fill in the form.'],
  signin:['Tap in for the day','Your badge opens the office gate.'],
  forgot:['Get a new badge','Lost your way in? We will reissue it.'],
  magic:['Sign in with a link','We send a one-time pass to your inbox.'],
  verify:['Your pass has arrived','Open the link and the door is yours.'],
  code:['One more check','Type the code shown on the phone.']
};
const pageOf=auth=>({signup:'signup','forgot-password':'forgot',account:'forgot','magic-link':'magic','magic-verify':'verify','two-step':'code'})[auth]||'signin';
const TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
// Overshooting ease for parts that pop into place.
const pop=v=>{const t=clamp(v)-1;return 1+2.7*t*t*t+1.7*t*t};

function makeKit(T,scene){
  const geometries=new Map(),materials=new Map(),textures=[];
  const shared=(key,make)=>geometries.get(key)||geometries.set(key,make()).get(key);
  function material(color,{glow=0,opacity=1,flat=false,metal=.12,rough=.34}={}){
    const key=[color,glow,opacity,flat,metal,rough].join();
    if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,flatShading:flat,
      emissive:glow?color:0,emissiveIntensity:glow,transparent:opacity<1,opacity,depthWrite:opacity>=1}));
    return materials.get(key);
  }
  function group(parent=scene,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
  function mesh(parent,geometry,color,x=0,y=0,z=0,options){
    const m=new T.Mesh(geometry,typeof color==='object'?color:material(color,options));m.position.set(x,y,z);parent.add(m);return m;
  }
  const unitBox=()=>shared('box',()=>new T.BoxGeometry());
  const unitBall=()=>shared('ball',()=>new T.SphereGeometry(1,28,20));
  function box(parent,color,x,y,z,w,h,d,options){const m=mesh(parent,unitBox(),color,x,y,z,options);m.scale.set(w,h,d);return m}
  function ball(parent,color,x,y,z,r,options){const m=mesh(parent,unitBall(),color,x,y,z,options);m.scale.setScalar(r);return m}
  const cylinder=(parent,color,x,y,z,top,bottom,height,sides=32,options)=>mesh(parent,shared(['cyl',top,bottom,height,sides].join(),()=>new T.CylinderGeometry(top,bottom,height,sides)),color,x,y,z,options);
  const ring=(parent,color,radius,tube,x=0,y=0,z=0,arc=TAU,options)=>mesh(parent,shared(['ring',radius,tube,arc].join(),()=>new T.TorusGeometry(radius,tube,12,72,arc)),color,x,y,z,options);
  function slab(parent,color,shape,depth,x=0,y=0,z=0,options){
    const geometry=new T.ExtrudeGeometry(shape,{depth,bevelThickness:.07,bevelSize:.07,bevelSegments:4,curveSegments:24}).translate(0,0,-depth/2);
    geometries.set(geometry.uuid,geometry);return mesh(parent,geometry,color,x,y,z,options);
  }
  function roundRect(w,h,r){
    const s=new T.Shape(),x=-w/2,y=-h/2;
    s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
  }
  // A canvas-textured plane for labels and dashboard cards.
  function label(parent,w,h,draw,x=0,y=0,z=0){
    const canvas=document.createElement('canvas');canvas.width=Math.round(w*220);canvas.height=Math.round(h*220);
    const ctx=canvas.getContext('2d');draw(ctx,canvas.width,canvas.height);
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;textures.push(texture);
    const paint=new T.MeshBasicMaterial({map:texture,transparent:true,side:T.DoubleSide});materials.set(texture.uuid,paint);
    const geometry=new T.PlaneGeometry(w,h);geometries.set(geometry.uuid,geometry);
    const plane=mesh(parent,geometry,paint,x,y,z);
    plane.userData.redraw=next=>{ctx.clearRect(0,0,canvas.width,canvas.height);next(ctx,canvas.width,canvas.height);texture.needsUpdate=true};
    return plane;
  }
  const card=(parent,icon,value,accent,x,y,z)=>label(parent,1.7,.66,(c,w,h)=>{
    c.fillStyle='#fffffff2';c.beginPath();c.roundRect(4,4,w-8,h-8,34);c.fill();
    c.fillStyle=accent;c.beginPath();c.arc(72,h/2,40,0,TAU);c.fill();
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='white';c.font='bold 44px system-ui';c.fillText(icon,72,h/2+2);
    c.fillStyle='#1d2150';c.font='800 52px system-ui';c.fillText(value,(w+108)/2,h/2+2);
  },x,y,z);
  function key(parent,color=0xffc13d){
    const g=group(parent);
    ring(g,color,.34,.12,-.42,0,0,TAU,{metal:.55,rough:.25});
    box(g,color,.3,0,0,.9,.18,.18,{metal:.55});box(g,color,.46,-.21,0,.14,.3,.18,{metal:.55});box(g,color,.69,-.17,0,.14,.24,.18,{metal:.55});
    return g;
  }
  function envelope(parent){
    const g=group(parent);
    slab(g,0xffffff,roundRect(1,.66,.1),.08);
    for(const sign of [-1,1])box(g,0x6964ff,sign*.23,.1,.13,.56,.055,.03).rotation.z=sign*.52;
    return g;
  }
  // Specks that fly outwards when the visitor presses Boost or the form is submitted.
  function burst(colors,count=46){
    const bits=Array.from({length:count},(_,i)=>box(scene,colors[i%colors.length],0,0,0,.11,.18,.04,{glow:.35}));
    return strength=>bits.forEach((bit,i)=>{
      const u=1-strength,a=i*2.4,r=(1.6+(i%7)*.34)*(1-(1-u)*(1-u));
      bit.visible=strength>.01;
      bit.position.set(r*Math.cos(a),r*Math.sin(a)*.85+.5-u*u*1.4,2+Math.sin(i*5)*.8);
      bit.rotation.set(u*9+i,u*7,a);bit.scale.set(.11*strength+.03,.18*strength+.03,.04);
    });
  }
  function dispose(){
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
  }
  return {T,group,mesh,box,ball,cylinder,ring,slab,roundRect,label,card,key,envelope,burst,material,dispose};
}

// Commerce island: the shop opens for sign-in, the town grows for sign-up, a key is found for recovery.
function island(k,scene){
  const world=k.group(scene,0,-.35,0),land=k.group(world);
  k.cylinder(land,0x6fd6a0,0,-.25,0,3.25,3.05,.5,48);
  k.cylinder(land,0x3fa877,0,-.56,0,3.05,2.9,.14,48);
  k.cylinder(land,0x7b64c9,0,-1.55,0,2.85,.55,1.85,9,{flat:true});
  k.cylinder(land,0x5a46a8,0,-2.75,0,.55,.05,.6,7,{flat:true});
  const rocks=[[-3.2,-1.4,.5,.32],[3.25,-1.9,-.4,.24],[1.9,-2.9,.8,.18],[-2.1,-2.6,-.6,.22]].map(([x,y,z,r])=>k.ball(world,0x6b55b8,x,y,z,r,{flat:true}));
  const road=k.ring(land,0x45507d,2.55,.27,0,.015,0);road.rotation.x=-Math.PI/2;road.scale.z=.08;
  for(let i=0;i<22;i++){const a=i*TAU/22;k.box(land,0xffffff,2.55*Math.cos(a),.05,2.55*Math.sin(a),.05,.02,.24).rotation.y=-a}

  const shop=k.group(land,0,0,-.25);
  k.box(shop,0xfff0d4,0,.85,0,2.25,1.7,1.5);
  k.box(shop,0x5b55d6,0,1.79,0,2.45,.2,1.7);k.box(shop,0x4a44bd,0,1.98,0,1.9,.2,1.25);
  for(let i=0;i<8;i++){
    const slat=k.box(shop,i%2?0xffffff:0xff6b7d,-.98+i*.28,1.34,.9,.28,.09,.46);slat.rotation.x=.45;
  }
  const windows=[-.65,.65].map(x=>k.box(shop,0xffd976,x,.72,.76,.56,.62,.04,{glow:.65}));
  const shutters=[-.65,.65].map(x=>k.box(shop,0x8b86c9,x,1.03,.8,.62,.02,.04));
  k.box(shop,0x2a2466,0,.5,.755,.52,1,.02);
  const hinge=k.group(shop,-.26,.5,.79);k.box(hinge,0x2fbf8f,.26,0,0,.52,1,.06);k.ball(hinge,0xffd45c,.42,0,.06,.045);
  k.label(shop,1.7,.38,(c,w,h)=>{
    c.fillStyle='#ffffff';c.beginPath();c.roundRect(2,2,w-4,h-4,30);c.fill();
    c.fillStyle='#2b2680';c.font='800 50px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('caitunho CRM',w/2,h/2+2);
  },0,2.32,.66);

  const trees=[[-1.85,.55],[1.8,.75],[-1.3,-1.6],[1.55,-1.45]].map(([x,z],i)=>{
    const tree=k.group(land,x,0,z);
    k.cylinder(tree,0x8a5a3b,0,.22,0,.07,.09,.45,8);
    for(let j=0;j<3;j++)k.cylinder(tree,[0x23996a,0x2fb57c,0x52d399][j],0,.55+j*.27,0,0,.42-j*.08,.45,7,{flat:true});
    tree.scale.setScalar(.85+i%2*.2);return tree;
  });
  const truck=k.group(land);
  k.box(truck,0x5b55d6,-.12,.38,0,.62,.42,.42);k.box(truck,0xffffff,.33,.31,0,.28,.3,.4);k.box(truck,0x8fd0ff,.45,.36,0,.05,.14,.32,{glow:.3});
  const wheels=[-.3,.3].flatMap(x=>[-.22,.22].map(z=>{const w=k.cylinder(truck,0x171b3a,x,.13,z,.11,.11,.08,16);w.rotation.x=Math.PI/2;return w}));
  const coins=Array.from({length:6},()=>{const g=k.group(world);const c=k.cylinder(g,0xffc13d,0,0,0,.2,.2,.07,24,{metal:.6,rough:.25});c.rotation.x=Math.PI/2;k.ring(g,0xffe08a,.13,.022,0,0,.045);return g});
  const clouds=Array.from({length:4},(_,i)=>{const g=k.group(world);for(const [x,y,r] of [[0,0,.3],[.32,-.04,.22],[-.3,-.06,.2]])k.ball(g,0xffffff,x,y,0,r,{glow:.18});g.scale.setScalar(.8+i%2*.35);return g});

  const grow=k.group(land),town=[[-2.15,-.55,0x4fc3f7],[2.15,-.45,0xff9d5c],[.2,-2.05,0xef6fa0]].map(([x,z,color])=>{
    const g=k.group(grow,x,0,z);k.box(g,color,0,.45,0,.62,.9,.62);k.box(g,0xffffff,0,.95,0,.7,.1,.7);
    for(const y of [.3,.62])for(const dx of [-.15,.15])k.box(g,0xfff3b0,dx,y,.315,.14,.16,.02,{glow:.6});
    return g;
  });
  const balloons=[0xff6f91,0xffd45c,0x56f8bb,0x6ab8ff,0xbd8bff].map(color=>{
    const g=k.group(world),b=k.ball(g,color,0,0,0,.27);b.scale.set(.27,.34,.27);k.box(g,0xffffff,0,-.62,0,.012,.55,.012);return g;
  });
  const recovery=k.group(world),key=k.key(recovery),mail=k.envelope(recovery);
  const celebrate=k.burst([0xffd45c,0xff6f91,0x56f8bb,0x6ab8ff]);
  const grown=[0,0,0];

  return s=>{
    const {time,w,dt}=s;
    world.position.y=-.35+.13*Math.sin(time*1.1);
    world.rotation.y=.2*Math.sin(time*.32)+s.x*.45;
    world.rotation.x=.04+s.y*.1;
    const a=time*.62;truck.position.set(2.55*Math.cos(a),0,2.55*Math.sin(a));truck.rotation.y=-a-Math.PI/2;
    wheels.forEach(wheel=>wheel.rotation.y=time*7);
    hinge.rotation.y=-1.6*w.signin*(.5+.5*Math.sin(time*1.2))*(1-s.peek);
    shutters.forEach(shutter=>{const h=.02+.66*s.peek;shutter.scale.y=h;shutter.position.y=1.06-h/2});
    windows.forEach((pane,i)=>pane.scale.y=.62*(1+.03*Math.sin(time*3+i)));
    trees.forEach((tree,i)=>tree.rotation.z=.04*Math.sin(time*1.7+i));
    coins.forEach((coin,i)=>{
      const b=i*TAU/6+time*.28;
      coin.position.set(3.3*Math.cos(b),.9+.55*Math.sin(b*2+time)+i%2*.5,1.9*Math.sin(b));
      coin.rotation.y=time*2+i;coin.scale.setScalar(.75+.45*w.signin);
    });
    clouds.forEach((cloud,i)=>{const b=i*1.6+time*.12;cloud.position.set(3.55*Math.cos(b),[2.5,1.55,-1.2,3][i],2.2*Math.sin(b))});
    rocks.forEach((rock,i)=>{rock.position.y+=Math.sin(time*1.4+i*2)*dt*.12;rock.rotation.y=time*.4+i});
    town.forEach((building,i)=>{
      grown[i]+=((s.filled>i?1:0)-grown[i])*(1-Math.exp(-dt*5));
      building.scale.setScalar(Math.max(.001,w.signup*(.28+.72*pop(grown[i]))));
    });
    grow.visible=w.signup>.01;
    balloons.forEach((balloon,i)=>{
      const u=(i*.21+time*.075)%1;
      balloon.position.set([-3,-1.7,2.9,1.9,-2.4][i]+.2*Math.sin(time*1.3+i),-3.4+7.6*u,i%2?1.2:-1);
      balloon.rotation.z=.12*Math.sin(time*1.6+i);balloon.scale.setScalar(w.signup*Math.min(1,Math.sin(Math.PI*u)*3));
    });
    recovery.visible=w.forgot>.01;
    key.position.set(.1*Math.sin(time),3.25+.18*Math.sin(time*2),.5);key.rotation.set(0,time*1.5,.35);key.scale.setScalar(w.forgot*(1.05+.3*(s.filled>0)));
    mail.position.set(2.8*Math.cos(time*.75),1.5+.55*Math.sin(time*1.5),2*Math.sin(time*.75)+.4);mail.rotation.z=.16*Math.cos(time*.75);mail.scale.setScalar(w.forgot);
    celebrate(s.burst);
  };
}

// Global network: orders arrive for sign-in, people join for sign-up, a pin locates the account for recovery.
function network(k,scene){
  const {T}=k,world=k.group(scene),globe=k.group(world);
  k.ball(globe,0x23206e,0,0,0,2.05,{glow:.22,rough:.55});
  k.ball(world,0x6c7bff,0,0,0,2.24,{opacity:.1,glow:.9});
  const spot=(lat,lon,r)=>new T.Vector3(r*Math.cos(lat)*Math.sin(lon),r*Math.sin(lat),r*Math.cos(lat)*Math.cos(lon));
  for(let i=0;i<420;i++){
    const y=1-2*(i+.5)/420,lon=i*2.39996;
    // Clumped noise leaves "oceans" between the dotted "continents".
    if(Math.sin(lon*1.7)+Math.sin(y*7+lon*.6)<-.25)continue;
    k.ball(globe,0x7df3d8,0,0,0,.028,{glow:.8}).position.copy(spot(Math.asin(y),lon,2.07));
  }
  const cities=[[.6,.2],[.15,1.35],[-.45,.7],[.35,-1.2],[-.2,-.35],[.75,2.6],[-.6,-2.3],[.1,3.5]].map(([lat,lon])=>spot(lat,lon,2.09));
  const beacons=cities.map((at,i)=>{
    const g=k.group(globe);g.position.copy(at);g.lookAt(at.clone().multiplyScalar(2));
    k.ball(g,i%2?0xffd45c:0xff7aa8,0,0,.02,.075,{glow:.9});
    return k.ring(g,i%2?0xffd45c:0xff7aa8,.13,.014,0,0,.02,TAU,{glow:.8,opacity:.75});
  });
  const links=[[0,1],[1,2],[0,3],[3,4],[4,2],[5,1],[6,3],[7,5]].map(([a,b])=>{
    const middle=cities[a].clone().add(cities[b]).normalize().multiplyScalar(2.05+cities[a].distanceTo(cities[b])*.42);
    const curve=new T.QuadraticBezierCurve3(cities[a],middle,cities[b]);
    const tube=new T.TubeGeometry(curve,40,.015,6);
    const line=new T.Mesh(tube,k.material(0x8fd8ff,{glow:.9,opacity:.6}));globe.add(line);
    return {curve,tube,packet:k.ball(globe,0xffffff,0,0,0,.065,{glow:1})};
  });
  const halo=k.group(world);halo.rotation.x=1.25;halo.rotation.y=.25;
  k.ring(halo,0xa79bff,3,.012,0,0,0,TAU,{glow:.8,opacity:.65});k.ring(halo,0x56f8bb,3.32,.008,0,0,0,TAU,{glow:.8,opacity:.4});
  const cards=[['$','+$1,240','#1fb57a'],['✓','12 orders','#6b50da'],['★','4.9','#ff8a5c']].map(([icon,value,color])=>k.card(world,icon,value,color,0,0,0));
  const people=[0xff8a5c,0x2fd3b5,0xef6fa0].map((color,i)=>{
    const g=k.group(world,[-2.55,0,2.55][i],[-1.75,-2.75,-1.75][i],1.6);
    k.ring(g,color,.52,.045,0,0,0,TAU,{glow:.5});k.ball(g,0x1d2066,0,0,-.08,.49);
    k.ball(g,0xffd3ad,0,.12,.34,.19);const body=k.ball(g,color,0,-.24,.28,.3);body.scale.set(.3,.21,.2);
    return g;
  });
  const recovery=k.group(world),pin=k.group(recovery);
  k.ball(pin,0xff5d6c,0,.42,0,.34,{glow:.2});k.cylinder(pin,0xff5d6c,0,.05,0,.27,0,.5,24);k.ball(pin,0xffffff,0,.45,.31,.12);
  const mail=k.envelope(recovery),lens=k.group(recovery);
  k.ring(lens,0xffffff,.55,.09);k.ball(lens,0x9fe4ff,0,0,0,.5,{opacity:.28}).scale.set(.5,.5,.06);
  k.box(lens,0xffc13d,.6,-.62,0,.17,.75,.17).rotation.z=.77;
  const stars=Array.from({length:40},(_,i)=>k.ball(scene,[0xffffff,0x9fe4ff,0xffd45c][i%3],Math.sin(i*12.9)*5.5,Math.sin(i*7.3)*5,-3-Math.abs(Math.sin(i*3.1))*3,.035,{glow:1}));
  const celebrate=k.burst([0x56f8bb,0x8fd8ff,0xffd45c,0xff7aa8]);
  const joined=[0,0,0];let spin=0;

  return s=>{
    const {time,w,dt}=s;
    world.position.y=.06*Math.sin(time*1.2);
    spin+=dt*(.22+s.burst*2.4);
    globe.rotation.set(.28+s.y*.25,spin+s.x*.7,0);
    halo.rotation.z=time*.12;
    beacons.forEach((beacon,i)=>{const u=(time*.6+i*.29)%1;beacon.scale.setScalar(.5+u*1.8)});
    links.forEach(({curve,tube,packet},i)=>{
      const u=(time*(.28+i%3*.05)+i*.17)%1;
      tube.setDrawRange(0,Math.floor(tube.index.count*clamp(.15+1.3*((time*.2+i*.13)%1))/36)*36);
      curve.getPoint(u,packet.position);packet.scale.setScalar(.04+.05*Math.sin(Math.PI*u));
    });
    cards.forEach((card,i)=>{
      const a=time*.3+i*TAU/3,front=(Math.sin(a)+1)/2;
      card.position.set(2.45*Math.cos(a),[1.75,.2,-1.15][i]+.12*Math.sin(time*2+i),.6+2*Math.sin(a));
      // Cards turn their backs while a password is being typed.
      card.rotation.y=Math.PI*s.peek;
      card.scale.setScalar((.72+.3*front)*(w.signin+.6*w.forgot*(i===0?1:0)));card.visible=card.scale.x>.02;
    });
    people.forEach((person,i)=>{
      joined[i]+=((s.filled>i?1:0)-joined[i])*(1-Math.exp(-dt*5));
      person.scale.setScalar(Math.max(.001,w.signup*(.55+.6*pop(joined[i]))));person.visible=w.signup>.01;
      person.position.y=[-1.75,-2.75,-1.75][i]+.14*Math.sin(time*1.8+i*2);
    });
    recovery.visible=w.forgot>.01;
    pin.position.set(0,2.25+.28*Math.abs(Math.sin(time*2.2)),.9);pin.scale.setScalar(w.forgot);
    mail.position.set(2.9*Math.cos(time*.7),-1.6+.5*Math.sin(time*1.4),1.6+1.2*Math.sin(time*.7));mail.rotation.z=.18*Math.sin(time);mail.scale.setScalar(w.forgot*1.1);
    lens.position.set(-1.45+.75*Math.sin(time*.9),-.2+.8*Math.cos(time*.65),2.65);lens.scale.setScalar(w.forgot);
    stars.forEach((star,i)=>star.scale.setScalar(.02+.025*Math.abs(Math.sin(time*1.5+i))));
    celebrate(s.burst);
  };
}

// Secure vault: the lock idles for sign-in, ticks light up for sign-up, the key opens it for recovery.
function vault(k,scene){
  const {T}=k,world=k.group(scene),floor=k.group(world,0,-2.75,0);
  k.cylinder(floor,0x2b2873,0,0,0,2.5,2.75,.34,6,{flat:true});k.cylinder(floor,0x3b37a0,0,.24,0,1.95,2.1,.16,6,{flat:true});
  const floorRings=[2.15,1.45].map((r,i)=>{const ring=k.ring(floor,i?0x56f8bb:0x8fd8ff,r,.025,0,.34,0,TAU,{glow:1});ring.rotation.x=Math.PI/2;return ring});
  const badge=k.group(world,0,.15,0);
  const shield=scale=>{
    const s=new T.Shape();s.moveTo(0,2.15*scale);
    s.bezierCurveTo(.75*scale,1.7*scale,1.35*scale,1.6*scale,1.85*scale,1.6*scale);
    s.bezierCurveTo(1.85*scale,-.1*scale,1.35*scale,-1.35*scale,0,-2.1*scale);
    s.bezierCurveTo(-1.35*scale,-1.35*scale,-1.85*scale,-.1*scale,-1.85*scale,1.6*scale);
    s.bezierCurveTo(-1.35*scale,1.6*scale,-.75*scale,1.7*scale,0,2.15*scale);return s;
  };
  k.slab(badge,0xdfe4ff,shield(1),.34,0,0,-.2,{metal:.4,rough:.22});
  k.slab(badge,0x5b55d6,shield(.85),.2,0,0,.12,{metal:.3,rough:.25});
  const lock=k.group(badge,0,-.28,.5),shackle=k.group(lock,-.48,.42,0);
  k.ring(shackle,0xf2f4ff,.48,.13,.48,.3,0,Math.PI,{metal:.65,rough:.2});
  for(const x of [0,.96])k.cylinder(shackle,0xf2f4ff,x,.12,0,.13,.13,.4,20,{metal:.65,rough:.2});
  const bodyPaint=new T.MeshStandardMaterial({color:0xffc13d,roughness:.25,metalness:.45});
  k.slab(lock,bodyPaint,k.roundRect(1.62,1.2,.26),.34,0,-.14,0);
  k.ball(lock,0x3a2a10,0,-.02,.25,.16);k.box(lock,0x3a2a10,0,-.25,.25,.11,.38,.06);
  const orbits=[[2.55,0x8fd8ff,.022],[2.95,0xa79bff,.016],[3.3,0x56f8bb,.01]].map(([r,color,tube])=>k.ring(world,color,r,tube,0,.1,0,TAU,{glow:.9,opacity:.55}));
  const sparks=Array.from({length:34},(_,i)=>k.ball(world,[0x56f8bb,0x8fd8ff,0xffd45c,0xffffff][i%4],0,0,0,.05,{glow:1}));
  const ticks=[0,1,2].map(i=>{
    const g=k.group(world,[-2.3,0,2.3][i],[1.55,2.95,1.55][i],.8),on=k.group(g),off=k.ball(g,0x8d8fd0,0,0,0,.34,{opacity:.55});
    k.ball(on,0x1fc98a,0,0,0,.42,{glow:.35});
    k.box(on,0xffffff,-.11,-.04,.42,.1,.24,.06).rotation.z=.75;k.box(on,0xffffff,.08,.02,.42,.1,.42,.06).rotation.z=-.65;
    return {g,on,off,level:0};
  });
  const recovery=k.group(world),key=k.key(recovery),mail=k.envelope(recovery);
  const dome=k.ball(world,0x8fd8ff,0,.1,0,2.5,{opacity:.14,glow:.6});
  const celebrate=k.burst([0x56f8bb,0xffd45c,0x8fd8ff,0xffffff]);

  return s=>{
    const {time,w,dt}=s;
    const shake=s.error*Math.sin(time*46)*.16;
    badge.position.set(shake,.15+.14*Math.sin(time*1.4),0);
    badge.rotation.set(s.y*.18,.3*Math.sin(time*.55)+s.x*.5,shake*.25);
    badge.scale.setScalar(1+.06*s.burst);
    bodyPaint.color.set(0xffc13d).lerp(new T.Color(0xff4d5e),s.error);
    // The key dips into the lock on a six second cycle and the shackle pops open.
    const cycle=(time%6)/6,approach=clamp(cycle/.4),turn=clamp((cycle-.42)/.12),open=clamp((cycle-.54)/.12)*(1-clamp((cycle-.86)/.1));
    const nod=w.signin*Math.pow(Math.max(0,Math.sin(time*1.1)),8)*.5;
    shackle.position.y=.42+(w.forgot*pop(open)*.42+nod*.22+s.burst*.4)*(1-s.peek);
    shackle.rotation.y=w.forgot*open*.7*(1-s.peek);
    dome.visible=s.peek>.02;dome.scale.setScalar(2.55*pop(s.peek)+.01);
    orbits.forEach((orbit,i)=>orbit.rotation.set(1.2+i*.34+.18*Math.sin(time*.4+i),time*(i%2?-.34:.28)+i,time*.12*(i+1)));
    floorRings.forEach((ring,i)=>ring.scale.setScalar(1+.05*Math.sin(time*2+i*2)+s.burst*.25));
    floor.rotation.y=time*.12;
    sparks.forEach((spark,i)=>{
      const a=i*2.4+time*(.2+i%5*.04),r=2.45+(i%6)*.2;
      spark.position.set(r*Math.cos(a),-2.3+((i*.73+time*.3)%4.9),r*Math.sin(a)*.55);
      spark.scale.setScalar(.022+.03*Math.abs(Math.sin(time*2+i)));
    });
    ticks.forEach((tick,i)=>{
      tick.level+=((s.filled>i?1:0)-tick.level)*(1-Math.exp(-dt*6));
      tick.on.scale.setScalar(Math.max(.001,pop(tick.level)));tick.on.visible=tick.level>.02;tick.off.visible=tick.level<.5;
      tick.g.scale.setScalar(Math.max(.001,w.signup));tick.g.visible=w.signup>.01;
      tick.g.position.y=[1.55,2.95,1.55][i]+.12*Math.sin(time*2+i);
    });
    recovery.visible=w.forgot>.01;
    const eased=approach*approach*(3-2*approach);
    key.position.set(-.55-2.5*(1-eased),-.55,1.45-.35*eased);key.rotation.set(turn*Math.PI*.9,0,0);key.scale.setScalar(w.forgot*(1-s.peek));
    mail.position.set(2.45*Math.cos(time*.65),1.9+.35*Math.sin(time*1.6),1+.9*Math.sin(time*.65));mail.rotation.z=.15*Math.sin(time);mail.scale.setScalar(w.forgot);
    celebrate(s.burst);
  };
}

// Staff badge: sign-up prints it from what is typed, sign-in taps it at the office gate, recovery reissues it.
function story(k,scene,renderer){
  const {T}=k,world=k.group(scene),floorY=-2.45;
  k.cylinder(world,0xb9bff5,0,floorY-.16,0,3.05,3.15,.3,64);
  k.cylinder(world,0xdfe3ff,0,floorY+.02,0,2.75,2.75,.08,64);
  const rings=[2.3,1.75].map((r,i)=>{const ring=k.ring(world,i?0x56f8bb:0x8d86ff,r,.02,0,floorY+.08,0,TAU,{glow:.8});ring.rotation.x=Math.PI/2;return ring});

  // The badge. Its own materials carry a clipping plane so it can slide out of the printer.
  const clip=new T.Plane(new T.Vector3(0,1,0),100),clipped=renderer.localClippingEnabled;
  renderer.localClippingEnabled=true;
  const badge=k.group(world),flip=k.group(badge);
  const plastic=new T.MeshStandardMaterial({color:0xffffff,roughness:.3,metalness:.1,clippingPlanes:[clip]});
  k.slab(flip,plastic,k.roundRect(2.3,3.1,.22),.08);
  const face=k.label(flip,2.24,3.04,()=>{},0,0,.13),back=k.label(flip,2.24,3.04,(c,w,h)=>{
    c.fillStyle='#5b55d6';c.beginPath();c.roundRect(0,0,w,h,44);c.fill();
    c.fillStyle='white';c.textAlign='center';c.font='800 54px system-ui';c.fillText('caitunho CRM',w/2,h/2);
    c.font='600 26px system-ui';c.fillText('STAFF ACCESS',w/2,h/2+52);
  },0,0,-.13);
  back.rotation.y=Math.PI;
  for(const paint of [face.material,back.material])paint.clippingPlanes=[clip];
  const lanyard=k.group(badge,0,1.55,0);
  k.box(lanyard,0x8d93b8,0,.12,0,.42,.26,.14,{metal:.6});
  for(const sign of [-1,1])k.box(lanyard,0x6964ff,sign*.2,.53,-.04,.15,.78,.04).rotation.z=-sign*.48;

  function paintBadge(mode,info){
    face.userData.redraw((c,w,h)=>{
      const locked=mode==='locked',accent=locked?'#8b8fa8':'#5b55d6';
      const text=(value,y,font,color)=>{c.font=font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';
        let out=value;while(out.length>3&&c.measureText(out).width>w-60)out=out.slice(0,-2)+'…';c.fillText(out,w/2,y)};
      const bar=(y,width)=>{c.fillStyle='#dfe2f3';c.beginPath();c.roundRect((w-width)/2,y-11,width,22,11);c.fill()};
      c.fillStyle='#ffffff';c.beginPath();c.roundRect(0,0,w,h,44);c.fill();
      c.fillStyle=accent;c.beginPath();c.roundRect(0,0,w,h*.2,[44,44,0,0]);c.fill();
      text('caitunho CRM',h*.09,'800 46px system-ui','#fff');text('STAFF BADGE',h*.155,'700 22px system-ui','#ffffffcc');
      c.fillStyle=locked?'#d9dbe8':'#e6e8ff';c.beginPath();c.arc(w/2,h*.35,h*.11,0,TAU);c.fill();
      const initials=info.name.trim().split(/\s+/).filter(Boolean).slice(-2).map(part=>part[0].toUpperCase()).join('');
      if(initials&&!locked)text(initials,h*.355,'800 60px system-ui',accent);
      else{c.fillStyle='#aab0d8';c.beginPath();c.arc(w/2,h*.325,30,0,TAU);c.fill();c.beginPath();c.ellipse(w/2,h*.415,54,38,0,Math.PI,TAU);c.fill()}
      if(info.name.trim())text(info.name.trim(),h*.525,'800 40px system-ui','#1d2150');else bar(h*.525,250);
      if(info.email.trim())text(info.email.trim(),h*.61,'600 26px system-ui','#5a5f86');else bar(h*.61,320);
      if(info.password)text('•'.repeat(Math.min(info.password,14)),h*.69,'800 40px system-ui','#1d2150');else bar(h*.69,200);
      // Barcode
      c.fillStyle='#1d2150';for(let x=70,i=0;x<w-70;i++){const bw=3+(i*7%5)*2;c.fillRect(x,h*.76,bw,h*.09);x+=bw+5}
      const stamp={locked:['LOCKED','#e0475b'],ready:['✓ APPROVED','#1fae78'],new:['✓ NEW BADGE','#1fae78']}[mode];
      if(stamp){c.save();c.translate(w/2,h*.92);c.rotate(-.05);c.strokeStyle=stamp[1];c.lineWidth=6;c.beginPath();c.roundRect(-150,-32,300,64,16);c.stroke();text2(stamp[0],stamp[1]);c.restore()}
      function text2(value,color){c.font='800 34px system-ui';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(value,0,2)}
    });
  }

  // Badge printer, used by sign-up and recovery.
  const printer=k.group(world,0,floorY,0),slotY=floorY+1.04;
  k.slab(printer,0x4b46c4,k.roundRect(3.1,.94,.2),.9,0,.53,0);
  k.box(printer,0x171b4a,0,1,0,2.55,.06,.3);
  const lamp=k.ball(printer,0x56f8bb,1.2,.55,.55,.08,{glow:1});
  k.box(printer,0x8d86ff,-.35,.5,.53,1.6,.12,.04);

  // Office gate, used by sign-in.
  const gate=k.group(world,0,floorY,-.35);
  for(const x of [-1.95,1.95]){k.slab(gate,0x4b46c4,k.roundRect(.5,1.75,.16),.6,x,.92,0);k.ball(gate,0x8d86ff,x,1.92,0,.14,{glow:.5})}
  const doors=[-1,1].map(sign=>{const door=k.group(gate);k.box(door,0x9fd8ff,0,.85,0,1.6,1.3,.06,{opacity:.45});k.box(door,0xffffff,0,1.52,0,1.6,.07,.09);return {door,sign}});
  const reader=k.group(gate,1.95,1.25,.42);
  k.box(reader,0x171b4a,0,0,0,.36,.5,.1);
  const lights=[0x8fd8ff,0x36e29a,0xff4d5e].map(color=>k.box(reader,color,0,.09,.07,.22,.16,.03,{glow:1}));

  // The courier robot works the front desk.
  const bot=k.group(world,2.15,floorY+.08,1.15),head=k.group(bot,0,1.12,0);
  k.slab(head,0xf8f6ff,k.roundRect(1.02,.74,.34),.5);k.slab(head,0x151a40,k.roundRect(.82,.52,.24),.05,0,-.01,.34);
  const eyes=[-.19,.19].map(x=>k.ball(head,0x76ffea,x,.02,.43,.07,{glow:1}));
  for(const sign of [-1,1]){
    k.ball(head,0x6964ff,sign*.56,0,0,.14);
    const leaf=k.ball(head,sign>0?0x56f8bb:0x98ed49,sign*.15,.55,0,.1);leaf.scale.set(.09,.2,.09);leaf.rotation.z=-sign*.95;
  }
  k.ball(bot,0xf8f6ff,0,.48,0,.36).scale.set(.38,.36,.32);k.box(bot,0x6964ff,0,.48,.3,.3,.18,.06);
  for(const x of [-.17,.17])k.ball(bot,0x6964ff,x,.09,.04,.13).scale.set(.15,.1,.2);
  const hands=[-1,1].map(sign=>{const hand=k.group(bot,sign*.52,.5,.1);k.ball(hand,0xf8f6ff,0,0,0,.15);return {hand,sign}});

  const mail=k.envelope(world);
  // The phone receives the magic link and shows the sign-in code.
  const phone=k.group(world),portal=k.group(world,0,.35,-.9);
  k.slab(phone,0x1d2150,k.roundRect(1.62,2.94,.24),.14);
  const screenFace=k.label(phone,1.48,2.74,()=>{},0,0,.16);
  const portalRings=[1.95,2.3].map((r,i)=>k.ring(portal,i?0x56f8bb:0x8d86ff,r,.035,0,0,0,TAU,{glow:.9,opacity:.8}));
  const motes=Array.from({length:18},(_,i)=>k.ball(world,[0xffd45c,0x56f8bb,0x8d86ff][i%3],0,0,0,.06,{glow:1}));
  function paintPhone(mode,info){
    screenFace.userData.redraw((c,w,h)=>{
      const text=(value,x,y,font,color)=>{c.font=font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(value,x,y)};
      const round=(x,y,bw,bh,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,bw,bh,r);c.fill()};
      round(0,0,w,h,34,'#f4f5ff');round(w/2-60,14,120,24,12,'#1d2150');
      text(mode==='code'?'Security code':'Inbox',w/2,92,'800 38px system-ui','#1d2150');
      if(mode==='code'){
        const digits=info.code.slice(0,6);
        text('123456',w/2,205,'800 56px ui-monospace,monospace','#5b55d6');text('Your demo code',w/2,262,'600 22px system-ui','#6c7098');
        for(let i=0;i<6;i++){const x=24+i*(w-48)/6,bw=(w-48)/6-8;round(x,330,bw,62,10,digits[i]?'#1fae78':'#dfe2f3');if(digits[i])text(digits[i],x+bw/2,362,'800 30px system-ui','#fff')}
      }else if(mode==='empty'){
        for(let i=0;i<3;i++)round(26,160+i*96,w-52,74,16,'#e4e6f7');
        text('Waiting for your email…',w/2,480,'600 22px system-ui','#6c7098');
      }else{
        round(20,150,w-40,330,26,'#ffffff');c.fillStyle='#5b55d6';c.beginPath();c.arc(w/2,222,44,0,TAU);c.fill();text('✦',w/2,224,'700 46px system-ui','#fff');
        text('caitunho CRM',w/2,296,'800 28px system-ui','#1d2150');text('Your sign-in link',w/2,336,'600 23px system-ui','#6c7098');
        round(46,376,w-92,68,34,'#1fae78');text('Open link',w/2,411,'800 27px system-ui','#fff');
        text('Valid for 10 minutes',w/2,520,'600 20px system-ui','#6c7098');
      }
      for(let i=0;i<3;i++)round(26+i*96,h-58,74,22,11,'#dfe2f3');
    });
  }
  let phoneDrawn='';
  const celebrate=k.burst([0xffd45c,0xff6f91,0x56f8bb,0x6ab8ff]);
  let printed=.3,drawn='',recoverAt=0,complete=false,party=0;

  return s=>{
    const {time,w,dt,form}=s;
    world.rotation.y=.09*Math.sin(time*.4)+s.x*.22;world.rotation.x=.03+s.y*.06;
    rings.forEach((ring,i)=>ring.scale.setScalar(1+.035*Math.sin(time*2+i*2)+s.burst*.12));

    recoverAt=w.forgot<.05?0:recoverAt+dt;
    const t=recoverAt%9,valid=s.filled>0;
    // Recovery: the old badge sinks into the printer, a new one comes out and leaves by mail.
    const reissuing=w.forgot>.5&&valid;
    const retire=reissuing?clamp((t-1.8)/1.1):0,renew=reissuing?clamp((t-3.2)/1.8):0,send=reissuing?clamp((t-6.2)/1.6):0;
    const full=s.filled>=3;
    if(w.signup>.6&&full&&!complete)party=1;complete=w.signup>.6&&full;party=Math.max(0,party-dt*.55);

    let mode='plain';
    if(w.forgot>.5)mode=renew>0?'new':'locked';else if(w.signup>.5&&full)mode='ready';
    const info=w.forgot>.5?{name:form.name,email:form.email,password:0}:form;
    const signature=[mode,info.name,info.email,info.password].join('|');
    if(signature!==drawn){drawn=signature;paintBadge(mode,info)}

    const target=[.3,.56,.76,1][Math.min(3,s.filled)];
    printed+=((w.signup>.5?target:1)-printed)*(1-Math.exp(-dt*4));
    if(s.dt===0)printed=w.signup>.5?target:1;

    // Where the badge is on each page, blended while the pages change over.
    const outY=slotY+1.6,sunk=slotY-1.65;
    let y=0,x=0,z=0,scale=1,cut=false;
    const link=Math.max(w.magic,w.verify,w.code);
    // Magic link: the pass leaves the badge, flies across and lands on the phone.
    const flight=(time%4)/4,travel=clamp((flight-.12)/.58),arrived=flight>.7;
    if(link>Math.max(w.signin,w.signup,w.forgot)){
      x=-1.35;y=.35+.12*Math.sin(time*1.6);scale=.68*w.magic;
    }else if(w.signup>=w.signin&&w.signup>=w.forgot){
      y=sunk+(outY-sunk)*printed+(full?.28*party+.06*Math.sin(time*2):0);cut=!full||printed<.98;
    }else if(w.signin>=w.forgot){
      const c=(time%5.5)/5.5,reach=clamp((c-.3)/.18)*(1-clamp((c-.72)/.16)),ease=reach*reach*(3-2*reach);
      x=1.55*ease;y=.42+.1*Math.sin(time*1.6)-1.4*ease;z=.8*ease;scale=.95-.55*ease;
    }else{
      if(renew>0){y=sunk+(outY-sunk)*renew;cut=renew<.99}
      else{y=outY+.08*Math.sin(time*2)+(sunk-outY)*retire;cut=retire>0}
      if(send>0){y=outY+send*1.1;x=send*send*3.2;scale=1-.8*send;cut=false}
    }
    const shake=s.error*Math.sin(time*42)*.18;
    badge.position.set(x+shake,y,z);badge.scale.setScalar(scale);
    badge.rotation.set(0,.12*Math.sin(time*.9),shake*.3+(w.signin>.5?.03*Math.sin(time*1.3):0));
    flip.rotation.y=Math.PI*s.peek;
    clip.constant=cut?-(slotY+world.position.y):100;
    lanyard.visible=!cut&&w.signin>.5;

    const rise=pop(Math.max(w.signup,w.forgot));
    printer.visible=Math.max(w.signup,w.forgot)>.02;printer.position.y=floorY-(1-rise)*1.4;
    printer.position.x=s.dt&&cut?Math.sin(time*55)*.012:0;
    lamp.visible=!cut||Math.sin(time*12)>0;

    gate.visible=w.signin>.02&&link<.9;gate.position.y=floorY-(1-pop(w.signin))*2.2;
    const c=(time%5.5)/5.5,granted=w.signin>.6&&s.error<.05&&c>.48&&c<.92;
    const open=Math.max(s.burst,clamp((c-.5)/.1)*(1-clamp((c-.86)/.08)))*(s.error>.05?0:1);
    doors.forEach(({door,sign})=>{door.position.x=sign*(.82+1.05*open);door.scale.x=1-.75*open});
    lights[0].visible=!granted&&s.error<.05;lights[1].visible=granted;lights[2].visible=s.error>=.05;

    const blink=1-.9*Math.pow(Math.max(0,Math.sin(time*1.63)),80);
    eyes.forEach(eye=>eye.scale.set(.055,.1*blink,.03));
    bot.position.y=floorY+.08+Math.abs(Math.sin(time*2.2))*.05+party*.25*Math.abs(Math.sin(time*9));
    bot.rotation.y=-.45+s.x*.25;
    head.rotation.set(s.y*.12,s.error*Math.sin(time*36)*.4+s.x*.25,.05*Math.sin(time*1.7));
    hands.forEach(({hand,sign})=>{
      const wave=sign>0&&granted?.5+.14*Math.sin(time*8):party*.45;
      hand.position.set(sign*(.52*(1-s.peek)+.2*s.peek),.5+wave*(1-s.peek)+.62*s.peek,.1+.45*s.peek);
    });

    const linking=w.magic>.5;
    mail.visible=linking?travel>0&&travel<1:send>.05;
    if(linking){
      mail.position.set(-1.35+2.6*travel,.35+Math.sin(Math.PI*travel)*1.7-.5*travel,.7);
      mail.scale.setScalar(.35+.5*Math.sin(Math.PI*travel));mail.rotation.z=.45*Math.cos(Math.PI*travel);
    }else{
      mail.position.set(badge.position.x,badge.position.y,.6);mail.scale.setScalar(clamp(send*2.4)*(1-clamp((send-.85)/.15))*1.3);mail.rotation.z=.2*send;
    }
    motes.forEach((mote,i)=>{
      const lag=travel-i*.025;
      if(linking){
        mote.visible=lag>0&&travel<1;
        mote.position.set(-1.35+2.6*lag,.35+Math.sin(Math.PI*lag)*1.7-.5*lag+.12*Math.sin(i*9+time*8),.6);
        mote.scale.setScalar(.065*(1-i/20));
      }else{
        const a=i*TAU/18+time*.5,r=2.15+.18*Math.sin(time*2+i);
        mote.visible=w.verify>.5||w.code>.5;
        mote.position.set(r*Math.cos(a),.35+r*Math.sin(a),-.7);mote.scale.setScalar(.035+.035*Math.abs(Math.sin(time*2+i)));
      }
    });
    const phoneShown=pop(link),focus=Math.max(w.verify,w.code);
    phone.visible=link>.02;phone.scale.setScalar(Math.max(.001,phoneShown*(.72+.28*focus)));
    phone.position.set(1.3*w.magic/Math.max(.001,w.magic+focus),-.15+.3*focus+.09*Math.sin(time*1.4),.3);
    phone.rotation.set(s.y*.12,-.3*w.magic+.16*Math.sin(time*.8)*focus+s.x*.2,shake*.3+(linking&&arrived?Math.sin(time*40)*.035*(1-clamp((flight-.7)/.15)):0));
    portal.visible=focus>.02;
    portalRings.forEach((ring,i)=>{ring.scale.setScalar(Math.max(.001,pop(focus)*(1+.04*Math.sin(time*2.4+i*2)+s.burst*.3)));ring.rotation.z=time*(i?-.3:.3)});
    if(link>.02){
      const mode=w.code>.5?'code':w.verify>.5||arrived&&form.email.includes('@')?'mail':'empty';
      const key=mode+'|'+form.code;
      if(key!==phoneDrawn){phoneDrawn=key;paintPhone(mode,form)}
    }
    badge.visible=scale>.02;
    celebrate(Math.max(s.burst*.8,party));
  };
}

const builders={story,island,network,vault};

export function drawAuthStage(style,T,renderer,stage,signal){
  const canvas=renderer.domElement,scene=new T.Scene();
  const camera=new T.PerspectiveCamera(30,1,.1,100);
  const key=new T.DirectionalLight(0xfff1dc,2.2),rim=new T.DirectionalLight(0x8fe0ff,1.8);
  key.position.set(-4,7,7);rim.position.set(5,3,-4);
  scene.add(key,rim,new T.HemisphereLight(0xf1f4ff,0x6a5fd0,1.7));
  const kit=makeKit(T,scene),update=builders[style](kit,scene,renderer),clipping=renderer.localClippingEnabled;
  const host=stage.parentElement,screen=stage.closest('#login-screen');
  const compact=matchMedia('(pointer:coarse), (max-width:760px)');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const pause=stage.querySelector('.auth-pause'),boost=stage.querySelector('.auth-boost');
  const caption=document.createElement('p');caption.className='auth-caption';
  stage.dataset.style=style;stage.prepend(canvas);stage.append(caption);canvas.setAttribute('aria-hidden','true');
  const state={time:0,dt:0,x:0,y:0,peek:0,error:0,burst:0,filled:0,form:{name:'',email:'',password:0,code:''},w:{signin:0,signup:0,forgot:0,magic:0,verify:0,code:0}};
  let page,px=0,py=0,peeking=false,shake=0,burst=0,last=0,raf=0,paused=false,visible=true,first=true;
  const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal});
  function readForm(){
    const inputs=[...host.querySelectorAll('.auth-form input')];
    state.filled=inputs.filter(input=>input.value.trim()&&input.checkValidity()).length;
    peeking=!!host.querySelector('input[type=password]:focus');
    const value=name=>host.querySelector(`.auth-form input[name=${name}]`)?.value||'';
    const email=value('email'),member=db.userRoles.find(m=>m.email.toLowerCase()===email.trim().toLowerCase());
    // Recovery pages without a form keep the details already on the badge.
    if(inputs.length)state.form={code:value('code'),email:email||state.form.email,password:value('password').length,name:value('name')||(pageOf(host.dataset.auth)==='signup'?'':member?.name||'')};
    const next=pageOf(host.dataset.auth);
    if(next!==page){
      page=next;stage.dataset.page=page;
      const [title,note]=(style==='story'?chapters:captions)[page];
      caption.innerHTML=`<b>${title}</b><span>${note}</span>`;
    }
    wake();
  }
  function frame(now){
    raf=0;
    if(signal.aborted||!visible||document.hidden)return;
    const still=motion.matches||paused;
    if(!still&&now-last<1000/(compact.matches&&!burst?30:60)-1){wake();return}
    const dt=Math.min(.05,(now-last)/1000);last=now;
    // A still frame jumps straight to the current state.
    const blend=still||first?1:1-Math.exp(-dt*6);first=false;
    state.dt=still?0:dt;state.time+=state.dt;
    if(motion.matches){state.time=2;px=py=0}
    state.x+=(px-state.x)*blend;state.y+=(py-state.y)*blend;
    state.peek+=((peeking?1:0)-state.peek)*blend;
    // Only the badge story has its own link and code pages; the other stages reuse their sign-in look there.
    const shown=style!=='story'&&['magic','verify','code'].includes(page)?'signin':page;
    for(const name in state.w)state.w[name]+=((shown===name?1:0)-state.w[name])*blend;
    shake=still?0:Math.max(0,shake-dt*1.3);state.error=shake;
    burst=still?0:Math.max(0,burst-dt*.6);state.burst=burst;
    update(state);
    renderer.render(scene,camera);
    if(!still)wake();
  }
  function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio,compact.matches?1.25:1.65);
    if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    renderer.setSize(w,h,false);
    const aspect=w/h,tall=!compact.matches||h>360;
    camera.aspect=aspect;
    // Fit a radius of about four units, leaving room for the caption on tall stages.
    const distance=(tall?({story:3.35,island:3.85,network:3.85}[style]||3.5):3.35)/Math.tan(Math.PI/12)/Math.min(1,aspect);
    camera.position.set(0,distance*.2,distance);camera.lookAt(0,style==='story'?(tall?.05:-.45):tall?.45:0,0);camera.updateProjectionMatrix();wake();
  }
  listen(screen,'pointermove',e=>{
    if(motion.matches||paused||e.pointerType!=='mouse')return;
    const r=stage.getBoundingClientRect();
    px=clamp(2*(e.clientX-r.left)/r.width-1,-1,1);py=clamp(2*(e.clientY-r.top)/r.height-1,-1,1);
  });
  listen(screen,'pointerleave',()=>{px=py=0});
  function launch(){if(motion.matches)return;paused=false;burst=1;sync()}
  listen(canvas,'click',launch);listen(boost,'click',launch);
  for(const type of ['focusin','focusout','input'])listen(host,type,()=>requestAnimationFrame(readForm));
  listen(host,'submit',launch);
  const changes=new MutationObserver(records=>{
    if(records.some(r=>r.target.closest?.('.public-error')&&r.target.textContent))shake=1;
    readForm();
  });
  changes.observe(host.querySelector('.auth-pane'),{subtree:true,childList:true});
  changes.observe(host,{attributes:true,attributeFilter:['data-auth']});
  const size=new ResizeObserver(resize);size.observe(stage);
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()});observer.observe(stage);
  function sync(){
    pause.hidden=boost.hidden=motion.matches;
    pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Play animation':'Pause animation');wake();
  }
  listen(pause,'click',()=>{paused=!paused;sync()});listen(motion,'change',sync);
  listen(document,'visibilitychange',wake);listen(canvas,'webglcontextrestored',resize);
  readForm();resize();sync();
  return ()=>{
    cancelAnimationFrame(raf);size.disconnect();observer.disconnect();changes.disconnect();
    renderer.localClippingEnabled=clipping;
    canvas.remove();caption.remove();delete stage.dataset.style;delete stage.dataset.page;
    kit.dispose();bodyCleanup(scene);renderer.renderLists.dispose();
  };
}
// Geometries and materials created outside the kit (tubes, the lock body) are released here.
function bodyCleanup(scene){
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
}
