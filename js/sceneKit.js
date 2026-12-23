// Props and timing shared by the page scenes. Each scene composes its own story from these.
export function makeKit(base){
  const {T,world,group,box,sphere,part,wheel,batch}=base;
  const C={ink:0x303b69,steel:0x8495c5,white:0xf6faff,pale:0xc4d4ff,mint:0x08baa5,orange:0xff792d,
    yellow:0xffbf37,pink:0xff7fa8,sky:0x62c8ff,skin:0xffbe8b,red:0xf0525c,purple:0x5648df,brown:0x97633f,
    leaf:0x22b879,cream:0xffedb8};
  const palette=[C.purple,C.mint,C.orange,C.yellow,C.pink,C.sky];
  const slab=group(world),moving=[];
  const clamp=v=>Math.min(1,Math.max(0,v));
  const ramp=(u,a,b)=>{const x=clamp((u-a)/(b-a));return x*x*(3-2*x)};
  const loop=(t,period,offset=0)=>(((t/period+offset)%1)+1)%1;
  // Shrinks an object at both ends of its path so the reset is never seen.
  const fade=u=>Math.max(.001,Math.min(ramp(u,0,.08),1-ramp(u,.92,1)));
  const show=(object,scale)=>object.scale.setScalar(Math.max(.001,scale));
  const add=fn=>moving.push(fn);

  box(slab,C.steel,0,-.49,0,17.7,.6,8.4);
  box(slab,C.pale,0,-.16,0,17.75,.2,8.46);
  box(slab,C.white,0,-.06,0,17.6,.1,8.3);

  const at=(x=0,y=0,z=0,parent=world)=>group(parent,x,y,z);
  const cyl=(p,c,x,y,z,d,h)=>part(p,'tire',c,x,y,z,d,h,d);
  const cone=(p,c,x,y,z,w,h,d=w)=>part(p,'cone',c,x,y,z,w,h,d);
  const ring=(p,c,x,y,z,s)=>part(p,'ring',c,x,y,z,s,s,s);
  // A rod between two points in the x/y plane at depth z.
  function line(p,c,x1,y1,x2,y2,z=0,thick=.12){
    const rod=box(p,c,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),thick,thick);
    rod.rotation.z=Math.atan2(y2-y1,x2-x1);return rod;
  }
  function label(p,text,x,y,z,w,h,{bg=null,fg='#ffffff'}={}){
    const canvas=document.createElement('canvas');
    canvas.width=256;canvas.height=Math.max(32,Math.round(256*h/w));
    const ctx=canvas.getContext('2d');
    if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,canvas.height)}
    ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
    const size=Math.min(canvas.height*.72,canvas.width*1.5/Math.max(1,text.length));
    ctx.font=`800 ${size}px sans-serif`;ctx.fillText(text,canvas.width/2,canvas.height/2+size*.06);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}));
    mesh.position.set(x,y,z);p.add(mesh);return mesh;
  }
  function person(shirt,x=0,z=0,size=1,parent=world){
    const g=group(parent,x,0,z);g.scale.setScalar(size);
    for(const s of [-1,1])box(g,C.ink,s*.22,.35,0,.26,.7,.3);
    sphere(g,shirt,0,1.18,0,1,1.15,.78);
    sphere(g,C.skin,0,2.05,0,.78,.8,.78);
    sphere(g,C.ink,0,2.29,-.07,.82,.52,.8);
    batch(g);return g;
  }
  const walk=(g,x,z,t,phase=0)=>g.position.set(x,.13*Math.abs(Math.sin(t*6+phase)),z);
  function parcel(x,y,z,size=1,parent=world){return base.parcel(parent,x,y,z,size)}
  function belt(from,to,z,y=.72){
    const length=to-from,mid=(from+to)/2;
    box(slab,C.ink,mid,y-.17,z,length,.3,1.5);
    for(let x=from+.3;x<to;x+=.55)wheel(slab,C.steel,x,y,z,.3,1.56,.3);
    for(const x of [from+.3,mid,to-.3])box(slab,C.ink,x,(y-.3)/2,z,.2,y-.3,1.2);
  }
  function desk(x,z,w,color,parent=slab){
    box(parent,color,x,.62,z,w,1.24,1.7);box(parent,C.white,x,1.32,z,w+.25,.18,1.95);
  }
  function house(x,z,roof,size=1,parent=slab){
    const g=group(parent,x,0,z);g.scale.setScalar(size);
    box(g,C.white,0,.8,0,1.8,1.6,1.6);
    cone(g,roof,0,2.1,0,2.6,1.1,2.3).rotation.y=Math.PI/8;
    box(g,C.ink,-.3,.45,.82,.45,.9,.08);box(g,C.sky,.45,1,.82,.5,.5,.08);
    batch(g);return g;
  }
  function tree(x,z,size=1){
    box(slab,C.brown,x,.5*size,z,.2*size,size,.2*size);
    sphere(slab,C.leaf,x,1.45*size,z,1.2*size,1.6*size,1.2*size);
  }
  function truck(color,parent=world){
    const g=group(parent);
    box(g,C.ink,0,.55,0,3,.3,1.3);box(g,C.white,-.5,1.35,0,2,1.35,1.4);
    box(g,color,1.05,1.1,0,1,1.1,1.35);box(g,C.sky,1.2,1.35,0,.75,.45,1.38);
    for(const x of [-1,1])for(const s of [-1,1])wheel(g,C.ink,x,.4,s*.68,.8,.25,.8);
    batch(g);return g;
  }
  function coin(size=1,parent=world){
    const g=group(parent);
    wheel(g,C.yellow,0,0,0,size,.2*size,size);
    for(const s of [-1,1])wheel(g,C.cream,0,0,.11*size*s,.6*size,.05,.6*size);
    return g;
  }
  function tick(parent,x,y,z,size=1,color=C.mint){
    const g=group(parent,x,y,z);g.scale.setScalar(size);
    wheel(g,color,0,0,0,1,.18,1);
    line(g,C.white,-.28,.02,-.08,-.2,.12,.14);line(g,C.white,-.08,-.2,.3,.22,.12,.14);
    return g;
  }
  function card(parent,color,x,y,z,w,h){
    const g=group(parent,x,y,z);
    box(g,C.white,0,0,0,w,h,.1);box(g,color,0,h*.22,.07,w*.8,h*.36,.03);
    for(let i=0;i<2;i++)box(g,C.ink,-w*.08*i,-h*(.12+.2*i),.07,w*(.8-.16*i),h*.07,.03);
    batch(g);return g;
  }
  return {...base,C,palette,slab,moving,add,clamp,ramp,loop,fade,show,at,cyl,cone,ring,line,label,person,walk,parcel,belt,desk,house,tree,truck,coin,tick,card};
}
