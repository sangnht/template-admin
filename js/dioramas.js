// Small, route-specific models share the renderer, materials and geometry cache.
export function buildDiorama(route, kit) {
  route=({'audit-log':'tasks',distribution:'carriers',analytics:'analytics-team','order-statuses':'tasks','shipping-addresses':'contacts',
    refunds:'returns',currencies:'payments','custom-fields':'product-types',variants:'product-categories',warehouses:'suppliers',
    'warehouse-statuses':'operations-team',offers:'coupons','article-types':'article-categories',tracking:'sales-team',
    'split-tests':'reconciliation','workspace-settings':'workspaces',accounts:'users',roles:'management-team',permissions:'profile',
    'magic-link':'email'})[route]||route;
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

    }
  }
  function lock(){
    hoop(root,ink,0,2.11,0,1.76);
    box(root,blue,0,1.12,0,2.57,1.92,1.13);
    wheel(root,gold,0,1.3,.61,.63,.13,.63);
    box(root,gold,0,.96,.63,.22,.41,.12);
    if(route==='profile')float(check(root,1.15,2.21,.69,1.05));

  }
  // The plinth anchors the different objects in the same miniature world.
  cyl(root,0x8d91e4,0,-.07,0,4.58,.22,3.32);
  cyl(root,0xe1e8ff,0,.05,0,4.62,.09,3.37);
  switch(route){
    case 'management-team':{
      const leader=person(root,0,1.86,0,blue,.74);
      for(const i of [-1,0,1]){
        const member=person(root,i*1.3,.08,.36,colors[i+2],.6);
        link(root,ink,[0,1.78,0],[i*1.3,1.18,.36],.072);
        const dot=node();
        sphere(dot,gold,0,0,0,.24,.24,.24);
        add(t=>{
          const a=(t*.45+(i+1)/3)%1;
          dot.position.set(i*1.3*a,1.78-.6*a,.36*a);
          member.position.y=.08+.14*Math.pow(a,5);
        });
      }
      float(leader,.07);break;
    }
    case 'users':case 'signup':case 'sign-up':{
      const badge=node(0,1.67,0);
      box(badge,white,0,0,0,3.26,2.14,.2);
      box(badge,blue,0,.89,.13,3.26,.4,.1);
      person(badge,-.79,-.68,.19,teal,.61);
      for(const j of [0,1])box(badge,j?lilac:ink,.62,.3-.36*j,.15,1.25,.13,.05);
      if(route==='users')float(check(root,1.13,1.01,.43,.98));
      else{
        const plus=float(node(1.13,1.01,.43));
        wheel(plus,teal,0,0,0,1.07,.2,1.07);
        for(const a of [0,Math.PI/2])box(plus,white,0,0,.15,.17,.68,.07).rotation.z=a;
      }
      add(t=>badge.rotation.z=.09*Math.sin(t*2));break;
    }
    case 'pipeline':{
      for(let i=0;i<3;i++){
        const r=3.15-i*.72;
        cyl(root,[blue,lilac,teal][i],0,2.5-i*.71,0,r,.54,r);
      }
      const lead=node();sphere(lead,gold,0,0,0,.59,.59,.59);
      add(t=>{const u=t*.35%1;lead.position.set(.52*Math.sin(u*6.28),3.2-u*2.83,1.61-u*.93)});
      break;
    }
    case 'reconciliation':{
      for(const i of [-1,1]){
        const ledger=sheet(root,.91*i,1.68,0,i<0?blue:teal);
        ledger.scale.setScalar(.78);
        add(t=>ledger.position.y=1.68+i*.38*Math.max(0,Math.sin(t*1.6)));
      }
      const matched=check(root,0,1.24,.6);
      add(t=>matched.scale.setScalar(1.17-.75*Math.max(0,Math.sin(t*1.6))));
      break;
    }
    case 'returns':{
      parcel(root,0,.12,0,1.76);
      const arrow=node(0,2.15,0);
      const arc=new T.Mesh(new T.TorusGeometry(1.05,.115,8,32,Math.PI*1.28),new T.MeshStandardMaterial({color:teal}));
      arrow.add(arc);arc.rotation.z=-.38;
      part(arrow,'cone',teal,-.92,-.67,0,.55,.65,.55).rotation.z=-2.72;
      add(t=>arrow.rotation.z=.35*Math.sin(t*2));
      coin(1.11,1.1,1,.76);break;
    }
    case 'operations-team':{
      parcel(root,0,.12,0,1.72);
      for(const x of [-1.42,1.42])box(root,blue,x,1.46,0,.24,2.83,.72);
      box(root,blue,0,2.92,0,3.08,.29,.73);
      const laser=node(0,1.45,1);
      box(laser,teal,0,0,0,2.83,.105,.12);
      for(let i=0;i<8;i++)box(root,ink,-.51+i*.14,.89,.89,i%2 ? .09 : .04,.46,.03);
      add(t=>laser.position.y=1.39+1.04*Math.sin(t*2));break;
    }
    case 'tickets':{
      for(const s of [-1,1]){
        const chat=node(.46*s,1.78-.68*s,-s*.29);
        box(chat,s===1?blue:teal,0,0,0,2.5,1.04,.33);
        box(chat,s===1?blue:teal,s*.77,-.44,0,.42,.42,.24).rotation.z=.78;
        for(let i=0;i<3;i++){
          const dot=group(chat,(i-1)*.51,0,.23);sphere(dot,white,0,0,0,.26,.26,.26);
          add(t=>dot.position.y=.14*Math.sin(t*4-i*1.25+s));
        }
      }
      break;
    }
    case 'marketing-team':{
      const calendar=sheet(root,0,1.62,-.22,red);
      for(const x of [-.65,.65])hoop(calendar,ink,x,1.27,0,.37).rotation.y=Math.PI/2;
      const mail=envelope(root,0,1.04,.57,.69);
      add(t=>{const a=t*.34%1;mail.position.set(-.76+1.98*a,.72+1.36*a,.63);mail.rotation.z=.27*a});
      break;
    }
    case 'article-categories':{
      box(root,blue,0,1.3,-.67,3.32,2.19,.2);
      for(const i of [-1,0,1]){
        const doc=sheet(root,.75*i,1.94,-i*.29,colors[i+1]);
        doc.scale.setScalar(.73);
        add(t=>doc.rotation.z=-i*.25+.13*Math.sin(t*1.75+i));
      }
      box(root,gold,0,.94,.74,3.52,1.62,.28);
      box(root,cream,-.91,1.79,.74,1.7,.39,.28);
      break;
    }
    case 'integrations':{
      for(const s of [-1,1]){
        const plug=node(s*1.11,1.53,0);
        box(plug,s<0?blue:teal,0,0,0,1.09,1.4,1.15);
        box(plug,ink,s*.72,0,0,.56,.52,.52);
        if(s<0)for(const y of [-.31,.31])box(plug,gold,.8,y,0,.64,.18,.27);
        add(t=>plug.position.x=s*(.56+.69*(.5+.5*Math.sin(t*1.8))));
      }
      const connection=check(root,0,2.81,0,.78);
      add(t=>connection.scale.setScalar(.65-.27*Math.sin(t*1.8)));
      break;
    }
    case 'suppliers':{
      for(let i=0;i<4;i++)box(root,0xc68a50,0,.24,(i-1.5)*.56,3.11,.25,.46);
      for(const x of [-.69,.69])parcel(root,x,.39,0,1.31);
      const delivery=parcel(root,0,1.74,0,1.18);
      add(t=>delivery.position.y=1.73+.35*Math.pow(Math.cos(t*1.48),4));break;
    }
    case 'workspaces':{
      for(let i=0;i<3;i++){
        const tab=node();
        box(tab,colors[i],0,0,0,2.39,1.73,.27);
        box(tab,white,0,-.17,.16,2.07,1.11,.07);
        for(const j of [-1,0,1])sphere(tab,cream,j*.22-.65,.64,.18,.11,.11,.11);
        add(t=>{const a=t*.66+i*2.094;tab.position.set(1.02*Math.cos(a),1.66+.43*Math.sin(a),.93*Math.sin(a))});
      }
      break;
    }
    case '500':case 'maintenance':{
      for(let i=0;i<3;i++){
        box(root,ink,0,.59+i*.8,0,3.06,.72,1.76);
        for(let j=0;j<4;j++)box(root,lilac,-1.1+j*.33,.59+i*.8,.9,.17,.32,.05);
        const led=node(1,.59+i*.8,.92);
        sphere(led,route==='500'?red:teal,0,0,0,.32,.32,.13);
        add(t=>led.scale.setScalar(.73+.26*Math.sin(t*3+i)));
      }
      if(route==='maintenance')gear(root,.48,2.5,1,gold,.78);
      else {box(root,red,0,2.97,0,1.92,.24,.24);box(root,red,0,2.97,0,.89,.24,.24).rotation.z=1.57}
      break;
    }
    case 'forgot-password':case 'forgotpassword':{
      const key=float(node(0,1.57,0));
      hoop(key,gold,-.93,0,0,1.42);
      box(key,gold,.59,0,0,1.96,.33,.37);
      for(const x of [.78,1.38])box(key,gold,x,-.28,0,.27,.62,.37);
      add(t=>key.rotation.z=.52+.18*Math.sin(t*2));break;
    }
    case '403':{
      wheel(root,red,0,1.63,0,3,.55);
      box(root,white,0,1.63,.32,2.1,.5,.12);break;
    }
    case '401':{
      person(root,-.41,.15,0,blue,1.39);
      const badge=float(node(.91,1.3,.82));wheel(badge,red,0,0,0,1.37,.18,1.37);
      box(badge,white,0,0,.12,.93,.2,.07);break;
    }
    case 'dashboard':{
      // A floating shop with a moving courier on the front street.
      const land=node(0,.16,0);
      const disk=(color,y,w,h,d)=>cyl(land,color,0,y,0,w,h,d);
      disk(blue,.02,6.9,.34,4.9);
      disk(sky,.18,6.88,.08,4.88);
      disk(white,.27,6.96,.14,4.96);
      disk(0x9699ec,.36,6.78,.06,4.78);
      box(land,ink,0,.4,1.19,5.4,.04,.87);
      for(let x=-2.4;x<2.6;x+=.55)box(land,white,x,.43,1.19,.28,.02,.055);
      const shop=group(land,-.24,.4,-.56);
      box(shop,cream,0,.95,0,3,1.9,1.66);
      box(shop,blue,0,1.96,0,3.22,.21,1.83);
      box(shop,lilac,0,2.1,0,3.05,.1,1.68);
      box(shop,ink,0,.68,.84,2.67,1.34,.08);
      for(const x of [-.88,0,.88]){
        box(shop,sky,x,.72,.91,.76,1.16,.05);
        box(shop,white,x-.12,.82,.95,.08,.5,.03).rotation.z=-.45;
      }
      box(shop,white,0,.05,1,1.06,.1,.39);
      for(let i=-4;i<=4;i++){
        const x=i*.35,c=i%2?cream:red;
        box(shop,c,x,1.76,1,.35,.16,.78).rotation.x=.39;
        sphere(shop,c,x,1.58,1.34,.35,.39,.24);
      }
      const sign=group(shop,0,2.43,0);
      box(sign,blue,0,0,0,1.22,.94,.26);
      box(sign,white,0,-.05,.15,.61,.46,.08);
      hoop(sign,white,0,.18,.15,.33);
      batch(shop);
      for(const [x,z,h] of [[-2.35,-.19,1.48],[1.79,-1.07,1.88],[2.57,-.36,1.27]]){
        cyl(land,ink,x,.78,z,.13,.84,.13);
        sphere(land,teal,x,h*.45+.78,z,.82,h,.82);
        sphere(land,0x66efbe,x-.14,h*.47+.98,z+.13,.54,h*.72,.54);
      }
      parcel(land,1.68,.4,.21,.63);parcel(land,2.28,.4,.34,.42);
      const van=group(land,0,.44,1.46);
      box(van,blue,-.19,.47,0,1.06,.72,.66);
      box(van,gold,.55,.37,0,.46,.53,.62);
      box(van,ink,.59,.51,0,.41,.22,.64);
      box(van,cream,.8,.23,0,.08,.12,.56);
      box(van,white,-.19,.48,.34,.48,.11,.025);
      for(const x of [-.43,.49])for(const z of [-.32,.32]){
        wheel(van,ink,x,.16,z,.33,.11,.33);
        wheel(van,white,x,.16,z,.16,.13,.16);
      }
      batch(van);batch(land);
      const token=float(node(2.4,2.94,.25),.16);
      wheel(token,gold,0,0,0,.95,.19,.95);
      hoop(token,cream,0,0,.1,.76);
      check(token,0,0,.13,.53);
      const shipment=float(parcel(root,-2.72,2.33,.18,.72),.21,2);
      shipment.rotation.z=-.18;
      add((t,k)=>{
        van.position.x=1.67*Math.sin(t*.73);
        van.rotation.y=Math.PI/2*(1-Math.tanh(8*Math.cos(t*.73)));
        token.rotation.y=.44*Math.sin(t*1.6)+k*3;
        shipment.rotation.y=t*.68;
        sign.position.y=2.43+.18*k;
      });
      break;
    }
    case 'reports':case 'analytics-team':{
        const display=screen(root,0,1.75,-.32);
        bars(display,-1.26,-.78,.35,.61);
        if(route==='reports')coin(1.43,1.03,.82,.91);
        else{
          const lens=float(node(.96,1.48,.82));
          hoop(lens,blue,0,0,0,1.19);
          link(lens,ink,[.42,-.42,0],[1,-1,0],.19);
        }
      break;
    }
    case 'products':case 'product-categories':case 'product-types':case 'companies':{
      if(route==='products'){
        storefront();
        coin(-.7,3.04,0,.78);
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
        coin(1.29,2.95,.45,.7);
      }
      break;
    }
    case 'orders':{
      box(root,ink,0,.67,0,4.18,.42,1.63);
      for(let i=0;i<9;i++)wheel(root,lilac,(i-4)*.44,.65,.83,.31,.09,.31);
      for(const x of [-1.4,1.4])box(root,blue,x,.31,0,.28,.62,1.1);
      for(let i=0;i<3;i++){
        const cargo=parcel(root,0,.89,0,1.13);
        add(t=>{
          const phase=(t*.17+i/3)%1;
          cargo.position.x=(phase-.5)*4.8;
          cargo.scale.setScalar(1.13*Math.min(1,phase*8,(1-phase)*8));
        });
      }
      float(check(root,.2,2.77,0,1.12));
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
    case 'payments':{
      box(root,teal,0,1,0,3.5,1.7,1.1);
      box(root,ink,0,1.85,0,2.8,.1,.45);
      box(root,gold,1.2,1,.59,.9,.54,.1);
      const bill=node(0,2.6,0);
      box(bill,teal,0,0,0,2.32,1.2,.14);
      box(bill,cream,0,0,.09,.86,.62,.08);
      add(t=>bill.position.y=2.25+.51*Math.sin(t*2));
      break;
    }
    case 'payment-providers':{
      for(let i=-1;i<=1;i++){
        const card=node(i*1.16,1.68,-Math.abs(i)*.35);
        card.rotation.z=-i*.29;
        box(card,[teal,blue,gold][i+1],0,0,0,1.65,2.25,.24);
        box(card,cream,0,.51,.15,1.32,.27,.05);
        box(card,white,-.27,-.48,.15,.62,.23,.05);
        add(t=>card.position.y=1.65+.22*Math.sin(t*2+i));
      }
      break;
    }
    case 'carriers':{
      const van=node(0,1.17,0);
      box(van,blue,-.55,.32,0,2.45,1.85,1.54);
      box(van,teal,1.23,.06,0,1.12,1.31,1.45);
      box(van,sky,1.27,.36,0,.84,.54,1.49);
      box(van,white,-.6,.35,.8,1.15,.21,.06);
      box(van,gold,1.8,-.19,0,.12,.22,1.28);
      for(const x of [-1.08,1.17])for(const z of [-.68,.68]){
        wheel(van,ink,x,-.54,z,.88,.31,.88);
        wheel(van,cream,x,-.54,z*1.19,.43,.08,.43);
      }
      for(let i=0;i<3;i++){
        const stripe=box(root,lilac,0,.1,1.24,.66,.05,.13);
        add(t=>stripe.position.x=2.1-((t*2+i*1.4)%4.2));
      }
      add((t,k)=>{van.position.y=1.17+.046*Math.sin(t*7);van.position.x=.13*Math.sin(t*2)+k*.26});
      break;
    }
    case 'fulfillment':{
      for(let i=0;i<3;i++){
        const parcel=node((i-1)*1.29,1,0);
        box(parcel,i===1?blue:gold,0,0,0,1.14,1.08,1.12);
        box(parcel,cream,0,0,0,.23,1.11,1.15);
        add(t=>parcel.position.y=1+.36*Math.max(0,Math.sin(t*3-i)));
      }
      check(root,0,2.55,0,1);
      break;
    }
    case 'transactions':{
      const card=node(-.18,1.5,-.1);card.rotation.z=.15;
      box(card,blue,0,0,0,3.5,2.23,.27);
      box(card,lilac,0,.58,.15,3.5,.35,.05);
      box(card,gold,-1.06,-.06,.16,.57,.42,.06);
      for(let i=0;i<4;i++)box(card,white,-1.21+i*.65,-.7,.16,.43,.1,.05);
      coin(1.27,2.4,.67,1.2);
      break;
    }
    case 'contacts':case 'customers':case 'segments':{
      for(const i of [-1,1,0]){
        const g=person(root,i*1.28,.12,i===0 ? .54 : -.36,[teal,blue,red][i+1],i===0?1.22:.94);
        if(route==='segments')float(g,.17,i*2);
      }
      if(route==='customers'){
        const crown=float(node(0,2.7,.56));
        for(const i of [-1,0,1])part(crown,'cone',gold,i*.33,.15,0,.43,.59,.46);
        box(crown,gold,0,0,0,1.04,.23,.49);
      }
      if(route==='contacts')float(envelope(root,1.17,2.4,.4,.52));
      break;
    }
    case 'ai':case 'support-team':robot();break;
    case 'campaigns':{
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
      break;
    }
    case 'email':{
      const letter=float(sheet(root,0,1.99,-.28,teal),.28);
      letter.scale.setScalar(.83);
      envelope(root,0,1.23,.37,1.26);
      float(check(root,1.42,2.27,.78,.91));
      break;
    }
    case 'articles':case 'media':case 'tasks':{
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
    case 'settings':case 'automations':{
      if(route==='automations'){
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
        gear(root,.1,.83,.91,blue,.64);
      }else{
        gear(root,-.63,1.32,0,blue,1.27);
        gear(root,.96,2.26,0,teal,.84);
      }
      break;
    }
    case 'sales-team':{
      for(const i of [-1,0,1]){
        const h=[1.23,1.92,.79][i+1];
        box(root,[teal,blue,lilac][i+1],i*1.17,h/2,0,1.13,h,1.37);
      }
      {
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
