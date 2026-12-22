// A cycle illustrates the operation only. It never changes an inventory record.
export const workflows={
  'warehouse-import':{label:'Receiving dock',steps:['Unload','Scan','Put away'],color:'#087e72'},
  'warehouse-export':{label:'Outbound dock',steps:['Pick','Load','Dispatch'],color:'#b45116'},
  movements:{label:'Stock transfer',steps:['Collect','Transfer','Place'],color:'#5741bf'},
  replenishment:{label:'Shelf replenishment',steps:['Low stock','Lift','Restock'],color:'#995209'}
};

export function warehouseScene(page,kit){
  const {world,group,box,part,wheel,parcel,batch,stage}=kit;
  const ink=0x303b69,steel=0x8495c5,white=0xf6faff,pale=0xc4d4ff,purple=0x5648df,
    mint=0x08baa5,orange=0xff792d,yellow=0xffbf37,windowBlue=0x254678;
  const slab=group(world);
  const inbound=page==='warehouse-import',restock=page==='replenishment';
  const color=inbound?mint:page==='warehouse-export'?orange:restock?yellow:purple;
  const steps=stage.parentElement.querySelectorAll('.yard-steps li');
  let previous=-1;
  function step(index){
    if(index===previous)return;
    previous=index;
    steps.forEach((item,i)=>item.classList.toggle('current',index===i));
  }
  function ramp(t,a,b){
    const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  function arrows(x,z,count,sign){
    const marks=[];
    for(let i=0;i<count;i++){
      const m=group(slab,x+sign*i*1.16,.06,z);
      for(const s of [-1,1])box(m,color,0,0,s*.21,.57,.06,.16).rotation.y=s*sign*.79;
      marks.push(m);
    }
    return t=>marks.forEach((m,i)=>m.scale.setScalar(.95+.18*Math.sin(t*5-i*1.25)));
  }
  box(slab,steel,0,-.49,0,17.7,.6,8.4);
  box(slab,pale,0,-.16,0,17.75,.2,8.46);
  box(slab,white,0,-.06,0,17.6,.1,8.3);
  for(let i=-8;i<9;i++)box(slab,pale,i,.001,0,.025,.014,8.24);
  function rack(x,z,levels,empty){
    const g=group(slab,x,0,z);
    for(const a of [-1,1])for(const b of [-1,1])box(g,ink,a*1.87,levels*.77,b*.89,.14,levels*1.54,.14);
    for(let j=0;j<levels;j++){
      const y=.25+j*1.54;
      box(g,steel,0,y,0,3.84,.14,1.86);
      box(g,color,0,y,.94,3.91,.21,.12);
      for(let i=-1;i<=1;i++)if(j!==empty||i!==0)parcel(g,i*1.2,y+.08,0,1.07);
    }
    batch(g);
  }
  function van(){
    const truck=group(world);
    box(truck,ink,0,.76,0,5.15,.45,2.16);
    box(truck,color,-1.75,1.6,0,1.66,1.94,2.34);
    box(truck,windowBlue,-1.79,1.98,0,1.64,.86,2.39);
    box(truck,color,-1.74,2.48,0,1.81,.24,2.49);
    box(truck,ink,-2.64,.86,0,.14,.21,2.5);
    box(truck,white,.85,1.05,0,3.42,.22,2.37);
    box(truck,white,.85,2.08,-1.1,3.42,2.18,.17);
    box(truck,color,.85,3.21,0,3.58,.19,2.49);
    for(const x of [-.83,2.48])box(truck,color,x,2.16,1.11,.14,2.13,.14);
    for(const s of [-1,1]){
      box(truck,yellow,-2.59,1.18,s*.81,.09,.26,.43);
      for(const x of [-1.7,1.65]){
        wheel(truck,ink,x,.57,1.09*s,1.14,.39,1.14);
        wheel(truck,white,x,.57,1.31*s,.58,.05,.58);
      }
    }
    parcel(truck,-.17,1.18,0,1.08);
    batch(truck);
    return truck;
  }
  let animate;
  if(inbound||page==='warehouse-export'){
    // The same dock has a fixed geographic orientation. Goods enter from
    // the left on receipt and travel back to the truck on issue.
    box(slab,0x556989,-5.69,.01,0,6.14,.025,7.98);
    for(let i=0;i<4;i++)box(slab,white,-8+i*1.45,.03,2.83,.9,.03,.1);
    const truck=van();truck.position.z=.35;
    const bay=group(world,5.59,0,-.68);
    box(bay,steel,0,2.1,-2.39,5.26,4.2,.2);
    box(bay,pale,2.55,2.1,0,.23,4.22,4.91);
    box(bay,ink,-2.53,2.07,2.34,.23,4.14,.24);
    box(bay,ink,-2.53,2.07,-2.36,.23,4.14,.24);
    box(bay,color,0,4.17,0,5.63,.36,5.23);
    for(let x=-2.5;x<2.7;x+=.49)box(bay,white,x,4.39,0,.12,.09,5.04);
    for(let i=-1;i<=1;i++)box(bay,windowBlue,i*1.49,2.97,-2.26,1.24,.87,.1);
    box(bay,ink,0,.94,1,4.9,.31,2.28);
    for(const x of [5.55,7.02])parcel(slab,x,1.12,.35,1.28);
    for(const x of [5.55,7.02])parcel(slab,x,0,2.78,1.1);
    if(!inbound)parcel(slab,7.02,1.11,2.78,1.02);
    batch(bay);
    box(slab,ink,.56,.87,.35,6.88,.34,1.86);
    for(let i=0;i<15;i++)wheel(slab,steel,-2.58+.45*i,1.03,.35,.28,1.94,.28);
    for(const x of [-2,2.55])for(const z of [-.32,1])box(slab,ink,x,.41,z,.2,.82,.2);
    const archX=inbound ? .22 : 1.67;
    for(const z of [-.83,1.51])box(slab,color,archX,1.55,z,.32,3.1,.29);
    box(slab,color,archX,3.13,.35,.45,.35,2.67);
    const scan=group(world,archX,2.75,.35);
    box(scan,inbound?0x32ffee:yellow,0,0,0,.11,.1,2.25);
    if(!inbound){
      box(slab,ink,archX,3.42,.35,.66,.29,.95);
      wheel(slab,white,archX,3.8,.35,.79,.62,.79);
      wheel(slab,orange,archX,3.8,.68,.41,.08,.41);
    }
    const cargo=parcel(world,0,1.18,.35,1.38);
    const move=arrows(inbound?-2.28:2.36,2.63,5,inbound?1:-1);
    animate=t=>{
      const u=(t/8+(inbound ? .29 : .12))%1;
      const off=inbound?1-ramp(u,0,.21):ramp(u,.68,.98);
      const progress=inbound?ramp(u,.22,.84):1-ramp(u,.04,.66);
      const distance=off*2.63;
      const scale=1-off*.86;
      truck.scale.setScalar(scale);
      truck.position.x=-5.42-distance;
      cargo.position.x=-4.13+8.13*progress-(1-progress)*(distance+1.29*(1-scale));
      cargo.position.y=1.18*scale;
      // Hide the loop reset at the ends of the conveyor.
      cargo.scale.setScalar(1.38*scale*Math.min(ramp(u,0,.05),1-ramp(u,.93,1)));
      scan.position.y=2.81-.26*Math.cos(t*6);
      scan.scale.x=Math.abs(cargo.position.x-archX)<.75?3:1;
      move(t);step(inbound?(u<.44?0:u<.61?1:2):(u<.26?0:u<.68?1:2));
    };
  }else{
    const high=restock?3:2;
    rack(5.68,-1.21,high,high-1);
    if(!restock)rack(-5.68,-1.21,2,1);
    else{
      for(const x of [-6.85,-5.38,-3.91]){
        box(slab,0xcc935b,x,.15,-.9,1.42,.29,2.25);
        parcel(slab,x,.3,-.92,1.34);
      }
      parcel(slab,-6.85,1.65,-.92,1.27);
    }
    const machine=group(world);
    box(machine,color,0,.76,0,2.51,.91,1.66);
    box(machine,ink,-.45,1.38,0,1.15,.49,1.45);
    for(const s of [-1,1]){
      for(const x of [-.78,.79])wheel(machine,ink,x,.42,s*.78,.83,.31,.83);
      for(const x of [-.97,.62])box(machine,ink,x,1.85,s*.66,.12,2.19,.12);
      box(machine,steel,1.18,2.14,s*.57,.17,4.21,.17);
    }
    box(machine,color,-.2,2.95,0,1.99,.18,1.71);
    box(machine,windowBlue,.57,2.13,0,.11,1.39,1.29);
    const fork=group(machine,2,0,0);
    box(fork,ink,0,0,0,1.71,.13,1.45);
    const crate=parcel(world,0,0,0,1.08);
    const flow=arrows(-2.62,3.37,6,1);
    batch(machine);
    animate=t=>{
      const u=(t/9+(restock ? .45 : .21))%1;
      const pick=restock ? .37 : 1.88;
      const x=-5.68+11.36*ramp(u,.12,.59);
      const z=-1.21+3.35*(ramp(u,0,.16)-ramp(u,.56,.74));
      const height=pick+(high*1.54-1.2-pick)*ramp(u,restock ? .39 : .22,.62);
      machine.position.set(x-2-8*ramp(u,.81,1),0,z+3.35*ramp(u,.75,.88));
      fork.position.y=height-.08-(height-.36)*ramp(u,.82,.99);
      crate.position.set(x,height,z);
      crate.scale.setScalar(1.08*Math.min(ramp(u,0,.05),1-ramp(u,.95,1)));
      flow(t);step(u<.16?0:u<.7?1:2);
    };
  }
  batch(slab);
  return animate;
}
