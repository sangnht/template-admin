// Small, route-specific models share the renderer, materials and geometry cache.
export function buildDiorama(route, kit) {
  const {T,root,group,box,sphere,part,wheel,parcel,batch}=kit;
  const ink=0x283364,blue=0x5845de,lilac=0xa399ff,sky=0x7bddff,teal=0x0bc6ad;
  const cream=0xfff7db,white=0xffffff,gold=0xffb324,red=0xff6449,pink=0xff89b0;
  const colors=[blue,teal,red,gold,lilac], animations=[];
  const add=fn=>animations.push(fn);
  const cyl=(p,...args)=>part(p,'tire',...args);
  const hoop=(p,c,x,y,z,r)=>part(p,'ring',c,x,y,z,r,r,r);
  const node=(x=0,y=0,z=0)=>group(root,x,y,z);
  function float(obj,range=.12,delay=0){
    const y=obj.position.y;
    add((t,k)=>obj.position.y=y+range*Math.sin(t*2.4+delay)+.24*k);
    return obj;
  }
  function link(p,c,a,b,r=.065){
    const start=new T.Vector3(...a),end=new T.Vector3(...b),mid=start.clone().lerp(end,.5);
    const rod=cyl(p,c,...mid.toArray(),r,start.distanceTo(end),r);
    rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());
    return rod;
  }
  function coin(x,y,z,size=1){
    const g=float(node(x,y,z),.16,x);
    g.scale.setScalar(size);
    wheel(g,gold,0,0,0,1.22,.24,1.22);
    for(const side of [-1,1]){
      hoop(g,cream,0,0,.13*side,.94);
      box(g,cream,0,0,.15*side,.11,.61,.04);
      box(g,cream,0,0,.15*side,.43,.1,.04);
    }
    add((t,k)=>g.rotation.y=t*1.2+k*.8);
  }
  function check(p,x,y,z,scale=1){
    const g=group(p,x,y,z);g.scale.setScalar(scale);
    wheel(g,teal,0,0,0,1,.2,1);
    link(g,white,[-.27,.01,.13],[-.07,-.18,.13],.09);
    link(g,white,[-.07,-.18,.13],[.28,.21,.13],.09);
    return g;
  }
  function person(p,x,y,z,c,size=1){
    const g=group(p,x,y,z);g.scale.setScalar(size);
    sphere(g,c,0,.56,0,1.25,1.12,.94);
    sphere(g,0xffbe8b,0,1.4,0,1.04,1.08,1.04);
    sphere(g,ink,0,1.63,-.1,1.09,.82,1.05);
    for(const s of [-1,1])sphere(g,ink,s*.19,1.39,.48,.09,.13,.07);
    add((t,k)=>g.rotation.y=.28*Math.sin(t*1.65+x)+k*.4);
    return g;
  }
  function sheet(p,x,y,z,c=blue){
    const g=group(p,x,y,z);
    box(g,white,0,0,0,2.15,2.65,.15);
    box(g,c,0,.7,.1,1.73,.74,.06);
    for(let i=0;i<3;i++)box(g,i===0?ink:lilac,i===2?-.27:0,.04-i*.39,.11,i===2?1.18:1.73,.14,.08);
    return g;
  }
  function gear(p,x,y,z,c,size=1){
    const g=group(p,x,y,z);g.scale.setScalar(size);
    wheel(g,c,0,0,0,1.4,.37,1.4);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      box(g,c,.76*Math.cos(a),.76*Math.sin(a),0,.35,.32,.33).rotation.z=a;
    }
    wheel(g,cream,0,0,.21,.77,.14,.77);wheel(g,ink,0,0,.3,.38,.1,.38);
    batch(g);
    add((t,k)=>g.rotation.z=(x>0?-1:1)*(t*.64+k));
  }
  function screen(p,x,y,z){
    const g=group(p,x,y,z);
    box(g,ink,0,0,0,3.5,2.2,.28);
    box(g,0xe6efff,0,0,.16,3.2,1.85,.06);
    box(g,lilac,0,-1.31,0,.42,.52,.3);
    box(g,blue,0,-1.58,0,1.79,.16,.8);
    return g;
  }
  function bars(p,x,y,z,width=1){
    for(let i=0;i<5;i++){
      const g=group(p,x+i*.55*width,y,z);
      const h=[.8,1.42,1.14,1.94,2.6][i]*width;
      box(g,[teal,blue,lilac,teal,blue][i],0,h/2,0,.4*width,h,.59*width);
      add((t,k)=>g.scale.y=.92+.14*Math.sin(t*2.4-i*.94)+k*.16);
    }
  }
  function bag(p,x,y,z,c,s){
    const g=group(p,x,y,z);g.scale.setScalar(s);
    hoop(g,ink,0,1.53,0,.97);
    box(g,c,0,.79,0,1.61,1.59,.84);
    box(g,cream,0,.83,.432,.71,.47,.05);
    return g;
  }
  function envelope(p,x,y,z,s){
    const g=group(p,x,y,z);g.scale.setScalar(s);
    box(g,0xffb438,0,0,0,2.55,1.56,.4);
    for(const side of [-1,1])link(g,cream,[side*1.25,.74,.23],[0,-.1,.23],.095);
    return g;
  }
  function storefront(){
    box(root,cream,0,1.17,-.38,3.55,2.25,1.82);
    box(root,blue,0,2.34,-.38,3.81,.23,2.02);
    box(root,ink,-.59,1,.56,1.94,1.47,.09);
    box(root,sky,-.59,1,.62,1.76,1.29,.05);
    box(root,blue,1,.93,.57,1.01,1.84,.1);
    sphere(root,gold,1.27,.96,.68,.15,.15,.13);
    for(let i=0;i<9;i++){
      const x=(i-4)*.43,c=i%2?white:red;
      box(root,c,x,2.14,.89,.43,.15,1.03).rotation.x=.32;
      wheel(root,c,x,1.97,1.35,.43,.19,.43);
    }
    bag(root,-1.13,.1,1.06,teal,.62);
    parcel(root,-.26,.08,1.07,.65);
  }
  function robot(){
    const head=float(node(0,1.92,0));
    sphere(head,white,0,0,0,3.18,2.37,2.36);
    sphere(head,ink,0,0,.58,2.67,1.78,1.45);
    for(const s of [-1,1]){
      const eye=group(head,s*.47,.07,1.26);
      sphere(eye,teal,0,0,0,.26,.45,.16);
      add(t=>eye.scale.y=.15+.85*Math.min(1,Math.abs(Math.sin(t*1.3))*12));
      sphere(head,blue,s*1.48,0,0,.57,1.15,1.14);
    }
    cyl(root,blue,0,.34,0,1.61,.51,1.61);
    if(route==='ai'){
      const ring=hoop(head,teal,0,1.32,0,1.56);
      ring.rotation.x=Math.PI/2;
      const orb=group(head);
      sphere(orb,gold,0,0,0,.4,.4,.4);
      add(t=>orb.position.set(.78*Math.cos(t*2),1.33,.78*Math.sin(t*2)));
    }else{
      link(head,blue,[1.56,0,.32],[1.28,-.63,1.1],.12);
      link(head,blue,[1.28,-.63,1.1],[.61,-.63,1.28],.12);
      sphere(head,gold,.59,-.63,1.28,.44,.29,.29);
      if(route==='tickets')float(check(root,-1.5,2.86,.52,.82));
    }
  }
  function lock(){
    hoop(root,ink,0,2.11,0,1.76);
    box(root,blue,0,1.12,0,2.57,1.92,1.13);
    wheel(root,gold,0,1.3,.61,.63,.13,.63);
    box(root,gold,0,.96,.63,.22,.41,.12);
    if(route==='profile'||route==='signup'||route==='sign-up')float(check(root,1.15,2.21,.69,1.05));
    else if(route.includes('forgot'))coin(-1.22,2.15,.62,.73);
  }
  // The plinth anchors the different objects in the same miniature world.
  cyl(root,0x8d91e4,0,-.07,0,4.58,.22,3.32);
  cyl(root,0xe1e8ff,0,.05,0,4.62,.09,3.37);
  switch(route){
    case 'dashboard':case 'reports':case 'analytics-team':{
      if(route==='dashboard'){bars(root,-1.38,.1,0,1.17);coin(-.92,2.58,.3,1.15)}
      else{
        const display=screen(root,0,1.75,-.32);
        bars(display,-1.26,-.78,.35,.61);
        if(route==='reports')coin(1.43,1.03,.82,.91);
        else{
          const lens=float(node(.96,1.48,.82));
          hoop(lens,blue,0,0,0,1.19);
          link(lens,ink,[.42,-.42,0],[1,-1,0],.19);
        }
      }
      break;
    }
    case 'products':case 'product-categories':case 'product-types':case 'suppliers':case 'companies':case 'workspaces':{
      if(route==='products'||route==='suppliers'){
        storefront();
        if(route==='products')coin(-.7,3.04,0,.78);
        else float(parcel(root,.92,2.47,-.29,.76));
      }else if(route.startsWith('product-')){
        for(let i=0;i<3;i++){
          const x=(i-1)*1.19,h=[1.58,2.34,1.84][i];
          const g=float(node(x,h/2+.35,0),.13,i);
          if(route==='product-types'){
            box(g,colors[i],0,0,0,1,1.65,.28);
            wheel(g,white,0,.48,.16,.31,.06,.31);
            box(g,cream,0,-.26,.17,.7,.18,.06);
            g.rotation.z=(i-1)*-.23;
          }else bag(g,0,-.82,0,colors[i],.7);
        }
      }else{
        for(let i=0;i<3;i++){
          const h=[1.82,3,2.3][i],x=(i-1)*1.22;
          box(root,[blue,white,teal][i],x,h/2,0,1.18,h,1.53);
          for(let j=.54;j<h-.19;j+=.55)for(const s of [-1,1])box(root,i===1?blue:cream,x+s*.25,j,.78,.28,.28,.04);
        }
        if(route==='workspaces')float(check(root,.26,2.12,1,1.22));
        else coin(1.29,2.95,.45,.7);
      }
      break;
    }
    case 'orders':case 'returns':case 'operations-team':{
      box(root,ink,0,.67,0,4.18,.42,1.63);
      for(let i=0;i<9;i++)wheel(root,lilac,(i-4)*.44,.65,.83,.31,.09,.31);
      for(const x of [-1.4,1.4])box(root,blue,x,.31,0,.28,.62,1.1);
      for(let i=0;i<3;i++){
        const cargo=parcel(root,0,.89,0,1.13);
        add(t=>{
          const phase=(t*.17+i/3)%1;
          cargo.position.x=(phase-.5)*(route==='returns'?-4.8:4.8);
          cargo.scale.setScalar(1.13*Math.min(1,phase*8,(1-phase)*8));
        });
      }
      if(route==='orders')float(check(root,.2,2.77,0,1.12));
      else if(route==='returns')coin(0,2.82,0,.92);
      else gear(root,0,2.51,0,teal,.67);
      break;
    }
    case 'carts':{
      for(const x of [-.94,.94])wheel(root,ink,x,.42,.6,.6,.23,.6);
      box(root,blue,0,.81,0,2.84,.19,1.54);
      for(const s of [-1,1]){
        for(let i=-3;i<=3;i++)box(root,blue,i*.44,1.31,s*.72,.1,.98,.1);
        box(root,blue,0,1.8,s*.72,2.98,.14,.14);
      }
      link(root,ink,[-1.32,.86,.71],[-1.87,2.36,.71],.15);
      parcel(root,-.47,.94,0,1.07);
      float(bag(root,.59,1.2,0,red,.95));
      break;
    }
    case 'gift-cards':case 'coupons':{
      if(route==='gift-cards'){
        box(root,blue,0,1.07,0,2.5,1.94,1.94);
        box(root,gold,0,1.07,0,.36,1.97,1.97);
        const lid=float(node(0,2.29,0),.18);
        box(lid,lilac,0,0,0,2.73,.42,2.12);
        box(lid,gold,0,0,0,.37,.46,2.16);
        for(const side of [-1,1]){
          const bow=hoop(lid,gold,side*.49,.46,0,.93);
          bow.scale.y=.5;bow.rotation.z=side*.42;
        }
      }else{
        const ticket=float(node(0,1.58,0));
        ticket.rotation.z=.25;
        box(ticket,red,0,0,0,3.52,1.97,.34);
        for(let i=-2;i<=2;i++)box(ticket,cream,-1.06,i*.39,.19,.08,.2,.04);
        for(const s of [-1,1])hoop(ticket,white,.28+s*.54,-s*.36,.21,.43);
        link(ticket,white,[-.14,-.72,.24],[.69,.72,.24],.12);
      }
      break;
    }
    case 'transactions':case 'reconciliation':{
      const card=node(-.18,1.5,-.1);card.rotation.z=.15;
      box(card,blue,0,0,0,3.5,2.23,.27);
      box(card,lilac,0,.58,.15,3.5,.35,.05);
      box(card,gold,-1.06,-.06,.16,.57,.42,.06);
      for(let i=0;i<4;i++)box(card,white,-1.21+i*.65,-.7,.16,.43,.1,.05);
      if(route==='transactions')coin(1.27,2.4,.67,1.2);
      else float(check(root,1.2,1.04,.68,1.5));
      break;
    }
    case 'contacts':case 'customers':case 'segments':case 'users':case 'management-team':{
      for(const i of [-1,1,0]){
        const g=person(root,i*1.28,.12,i===0 ? .54 : -.36,[teal,blue,red][i+1],i===0?1.22:.94);
        if(route==='segments')float(g,.17,i*2);
      }
      if(route==='users')float(check(root,1.24,2.3,.52,.95));
      if(route==='customers'||route==='management-team'){
        const crown=float(node(0,2.7,.56));
        for(const i of [-1,0,1])part(crown,'cone',gold,i*.33,.15,0,.43,.59,.46);
        box(crown,gold,0,0,0,1.04,.23,.49);
      }
      if(route==='contacts')float(envelope(root,1.17,2.4,.4,.52));
      break;
    }
    case 'ai':case 'tickets':case 'support-team':robot();break;
    case 'marketing-team':case 'campaigns':{
      const horn=float(node(-.14,1.9,0));
      box(horn,ink,-.58,-.78,0,.48,1.62,.6);
      box(horn,blue,-.83,0,0,1.23,1.03,1.03);
      const bell=part(horn,'cone',white,-.02,0,0,2.16,2.84,2.16);
      bell.rotation.z=Math.PI/2;
      hoop(horn,red,1.37,0,0,2.13).rotation.y=Math.PI/2;
      cyl(horn,blue,1.4,0,0,1.98,.07,1.98).rotation.z=Math.PI/2;
      sphere(horn,gold,1.46,0,0,.77,.72,.72);
      horn.rotation.y=-.45;
      add(t=>horn.rotation.z=.24+.1*Math.sin(t*3));
      if(route==='marketing-team')float(envelope(root,-1.24,2.69,0,.52));
      break;
    }
    case 'email':{
      const letter=float(sheet(root,0,1.99,-.28,teal),.28);
      letter.scale.setScalar(.83);
      envelope(root,0,1.23,.37,1.26);
      float(check(root,1.42,2.27,.78,.91));
      break;
    }
    case 'articles':case 'article-categories':case 'media':case 'tasks':{
      if(route==='media'){
        const camera=node(0,1.33,0);
        box(camera,blue,0,0,0,3.26,1.94,1.28);
        box(camera,lilac,-.36,1.08,0,1.37,.46,.88);
        wheel(camera,ink,0,0,.68,1.78,.62,1.78);
        wheel(camera,sky,0,0,1.01,1.36,.1,1.36);
        wheel(camera,blue,0,0,1.09,.93,.11,.93);
        sphere(camera,white,-.22,.24,1.15,.26,.26,.1);
        const flash=group(camera,1.05,.6,.72);
        box(flash,cream,0,0,0,.56,.34,.18);
        add((t,k)=>flash.scale.setScalar(1+.36*Math.pow(Math.max(0,Math.cos(t*2)),22)+k*.3));
      }else{
        if(route==='article-categories')for(const s of [-1,1])sheet(root,s*.78,1.48,-.46,s===1?gold:red).rotation.z=-s*.22;
        const page=sheet(root,0,1.5,.12,route==='tasks'?red:blue);
        if(route==='tasks'){
          for(const x of [-.6,.6])hoop(page,ink,x,1.29,0,.39).rotation.y=Math.PI/2;
          float(check(root,.96,1.15,.61,1.19));
        }else{
          const pen=float(node(1.09,1.52,.57));
          pen.rotation.z=-.45;
          cyl(pen,gold,0,0,0,.29,2.04,.29);
          part(pen,'cone',ink,0,-1.19,0,.28,.42,.28).rotation.x=Math.PI;
          cyl(pen,pink,0,1.08,0,.3,.22,.3);
        }
      }
      break;
    }
    case 'settings':case 'maintenance':case 'automations':case 'integrations':case '500':{
      if(route==='integrations'||route==='automations'){
        const pts=[[-1.44,.91,0],[-.3,2.59,.1],[1.45,1.57,.21]];
        for(let i=0;i<2;i++)link(root,ink,pts[i],pts[i+1],.14);
        pts.forEach(([x,y,z],i)=>{
          const hub=node(x,y,z);
          box(hub,colors[i],0,0,0,1,1,.91);
          wheel(hub,white,0,0,.5,.5,.1,.5);
          add(t=>hub.rotation.z=Math.sin(t*2+i)*.24);
        });
        const packet=node();sphere(packet,gold,0,0,0,.36,.36,.36);
        const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
        add(t=>packet.position.copy(path.getPoint((t*.35)%1)));
        if(route==='automations')gear(root,.1,.83,.91,blue,.64);
      }else{
        gear(root,-.63,1.32,0,blue,1.27);
        gear(root,.96,2.26,0,route==='settings'?teal:red,.84);
      }
      break;
    }
    case 'sales-team':case 'pipeline':{
      for(const i of [-1,0,1]){
        const h=[1.23,1.92,.79][i+1];
        box(root,[teal,blue,lilac][i+1],i*1.17,h/2,0,1.13,h,1.37);
      }
      if(route==='pipeline')coin(0,2.73,0,1);
      else{
        const cup=float(node(0,2.14,0),.08);
        cyl(cup,gold,0,.47,0,.85,.72,.85);
        for(const s of [-1,1])hoop(cup,gold,s*.48,.53,0,.53);
        cyl(cup,ink,0,.01,0,.76,.2,.76);
      }
      break;
    }
    case '404':{
      const globe=float(node(0,1.63,0));
      sphere(globe,lilac,0,0,0,2.6,2.6,2.6);
      const orbit=hoop(globe,teal,0,0,0,3.82);
      orbit.rotation.x=1.43;orbit.rotation.y=.47;
      for(const x of [-.4,.4])for(const sign of [-1,1])
        link(globe,ink,[x-.14,.18*sign,1.23],[x+.14,-.18*sign,1.23],.08);
      break;
    }
    default:lock();
  }
  batch(root);
  return (t,k)=>{for(const animate of animations)animate(t,k)};
}
