// Compact models are designed for 20–64px targets. All copies share these meshes.
export function createControlModels(T) {
  const geometries = new Map(), materials = new Map(), models = new Map();
  const white=0xfffaff, ink=0x253363, purple=0x5740e6, lilac=0xa29aff, sky=0x58cdff;
  const mint=0x09baa2, amber=0xffa31a, lemon=0xffe48b, red=0xfa554b, rose=0xff85ae;
  function geometry(name){
    if(!geometries.has(name)){
      const shape = new T.Shape();
      shape.moveTo(-.38,-.5);shape.lineTo(.38,-.5);shape.quadraticCurveTo(.5,-.5,.5,-.38);
      shape.lineTo(.5,.38);shape.quadraticCurveTo(.5,.5,.38,.5);
      shape.lineTo(-.38,.5);shape.quadraticCurveTo(-.5,.5,-.5,.38);
      shape.lineTo(-.5,-.38);shape.quadraticCurveTo(-.5,-.5,-.38,-.5);
      const factories={
        tile:()=>new T.ExtrudeGeometry(shape,{depth:.88,bevelThickness:.06,bevelSize:.04,bevelSegments:3,curveSegments:4}).center(),
        sphere:()=>new T.SphereGeometry(.5,20,12),
        wheel:()=>new T.CylinderGeometry(.5,.5,1,28),
        hoop:()=>new T.TorusGeometry(.42,.085,10,32),
        cone:()=>new T.ConeGeometry(.5,1,12)
      };
      geometries.set(name,factories[name]());
    }
    return geometries.get(name);
  }
  function get(name){
    if(models.has(name))return models.get(name);
    const root=new T.Group(), details=new T.Group();
    root.add(details);
    function mesh(shape,color,x,y,z,w,h,d,parent=root){
      if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.38,metalness:color===amber ? .29 : .07}));
      const m=new T.Mesh(geometry(shape),materials.get(color));
      m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);
      return m;
    }
    const tile=(...a)=>mesh('tile',...a);
    const ball=(...a)=>mesh('sphere',...a);
    const ring=(c,x,y,z,r,parent)=>mesh('hoop',c,x,y,z,r,r,r,parent);
    const disc=(c,x,y,z,r,depth,parent)=>{
      const m=mesh('wheel',c,x,y,z,r,depth,r,parent);
      m.rotation.x=Math.PI/2;
      return m;
    };
    function stroke(c,x1,y1,x2,y2,z,size=.12,parent=details){
      const m=tile(c,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x1-x2,y1-y2),size,size,parent);
      m.rotation.z=Math.atan2(y2-y1,x2-x1);
    }
    function tick(z){
      stroke(white,-.43,.02,-.13,-.29,z,.17);
      stroke(white,-.13,-.29,.44,.34,z,.17);
    }
    function coin(x,y,z,r){
      disc(amber,x,y,z,r,.24,details);
      ring(lemon,x,y,z+.13,r*.8,details);
      tile(white,x,y,z+.15,.1,r*.51,.08,details);
      tile(white,x,y,z+.15,r*.32,.1,.08,details);
    }
    function parcel(x,y,z,r){
      tile(0xf49530,x,y,z,r,r,r);
      tile(lemon,x,y,z,r*.24,r*1.02,r*1.04);
      tile(white,x+r*.29,y-r*.22,z+r*.53,r*.22,r*.17,.04);
    }
    function person(x,y,z,r,c,p){
      ball(c,x,y-.29*r,z,1.1*r,.81*r,.85*r,p);
      ball(0xffbe77,x,y+.38*r,z,.73*r,.75*r,.74*r,p);
      ball(ink,x,y+.55*r,z-.08*r,.77*r,.52*r,.76*r,p);
    }
    let action='bounce';
    switch(name){
      case 'crown':
        tile(amber,0,-.32,0,1.64,.7,.63);
        for(const i of [-1,0,1]){
          tile(amber,i*.57,.2,0,.51,.55,.54).rotation.z=-i*.29;
          ball(i?rose:lemon,i*.67,i ? .5 : .72,0,.33,.33,.33,details);
        }
        tile(lemon,0,-.59,.33,1.56,.11,.09);
        disc(purple,0,-.18,.37,.37,.13,details);action='stamp';break;
      case 'eye':
        ball(0x3973df,0,0,0,1.92,1.37,.74);
        ball(white,0,0,.21,1.67,1.11,.59);
        disc(ink,0,0,.52,.81,.18,details);
        disc(sky,0,0,.63,.51,.06,details);
        ball(white,.14,.15,.7,.23,.23,.12,details);
        action='blink';break;
      case 'pencil':
        stroke(amber,-.48,-.48,.5,.5,0,.52);
        stroke(rose,.51,.51,.72,.72,0,.51);
        stroke(white,.39,.39,.5,.5,.01,.55);
        stroke(ink,-.76,-.76,-.46,-.46,0,.22);
        stroke(lemon,-.5,-.34,.26,.42,.27,.075);
        action='aim';break;
      case 'trash':
        tile(red,0,-.18,0,1.14,1.26,.74);
        for(const x of [-.23,.23])tile(white,x,-.2,.38,.095,.71,.05);
        tile(rose,0,.56,0,1.48,.21,.86,details);
        tile(red,0,.75,0,.54,.21,.36,details);
        action='bounce';break;
      case 'money':case 'wallet':
        if(name==='wallet'){
          tile(purple,-.1,-.16,0,1.49,1.06,.52);
          tile(lilac,-.15,.28,.27,1.31,.12,.06);
          tile(ink,.45,-.21,.3,.6,.37,.12);
          ball(amber,.33,-.2,.39,.15,.15,.12);
          coin(.35,.52,.12,.79);
        }else{
          for(let j=0;j<3;j++)mesh('wheel',j%2?lemon:amber,-.3,-.65+j*.23,0,1.14,.22,1.14);
          coin(.31,.22,.16,1.32);
        }
        action='flip';break;
      case 'card':
        tile(purple,0,0,0,1.72,1.23,.21);
        tile(lilac,0,.29,.12,1.68,.23,.04);
        tile(lemon,-.46,-.15,.15,.39,.28,.05);
        coin(.51,-.31,.28,.86);action='flip';break;
      case 'people':case 'user':
        if(name==='people')person(.4,.09,-.22,.92,mint,root);
        person(name==='people'?-.28:0,-.03,.18,1.13,purple,details);break;
      case 'target':
        disc(red,0,0,0,1.8,.37);disc(white,0,0,.2,1.39,.09);
        disc(red,0,0,.27,1,.09);disc(white,0,0,.34,.61,.09);
        stroke(ink,0,0,.76,.74,.42,.11);
        tile(amber,.66,.69,.46,.35,.35,.11,details);action='aim';break;
      case 'calendar':case 'file':case 'list':case 'book':
        tile(name==='calendar'?red:purple,0,0,0,1.44,1.62,.31);
        tile(white,0,-.08,.19,1.24,1.23,.09);
        if(name==='calendar'||name==='list'){
          for(const s of [-1,1])tile(ink,.42*s,.76,.16,.16,.39,.21);
          disc(mint,0,-.06,.29,1,.09);tick(.37);
        }else{
          for(let i=0;i<3;i++)tile(i?lilac:purple,i===2?-.16:0,.28-i*.32,.29,i===2 ? .61 : .93,.15,.06,details);
        }
        action='stamp';break;
      case 'chart':case 'grid':
        if(name==='grid'){
          for(let i=0;i<4;i++)tile([purple,sky,mint,lilac][i],(i%2-.5)*.86,(i<2 ? .43 : -.43),0,.72,.72,.5,details);
        }else for(let i=0;i<3;i++){
          const h=.68+i*.49;
          tile([mint,lilac,purple][i],(i-1)*.57,h/2-.77,0,.44,h,.6,details);
        }
        action='rise';break;
      case 'receive':case 'issue':{
        parcel(-.18,-.13,0,1.15);
        const sign=name==='receive'?-1:1;
        const color=sign===-1?mint:red;
        tile(color,.49,.21,.68,.18,1.15,.14,details);
        for(const s of [-1,1])stroke(color,.49,.21+.56*sign,.49+.34*s,.21+.19*sign,.69,.18);
        action='stock-flow';break;
      }
      case 'parcel':parcel(0,0,0,1.32);break;
      case 'stock':parcel(-.44,-.37,.1,.77);parcel(.44,-.37,.1,.77);parcel(0,.45,-.03,.73);break;
      case 'shop':case 'building':
        tile(name==='shop'?0xffefb7:lilac,0,-.14,0,1.49,1.29,1.02);
        tile(ink,.29,-.32,.54,.44,.79,.06);
        tile(sky,-.35,-.24,.54,.53,.49,.06);
        for(let i=0;i<5;i++)tile(i%2?white:name==='shop'?red:purple,(i-2)*.34,.53,.13,.32,.4,1.46,details);
        break;
      case 'bag':
        ring(ink,0,.45,0,.92,details);
        tile(amber,0,-.19,0,1.39,1.23,.79);
        tile(white,0,-.15,.42,.61,.34,.06);
        break;
      case 'ticket':case 'ticket-sea':case 'ticket-sun':
        root.rotation.z=.29;
        tile(name==='ticket'?rose:name==='ticket-sea'?sky:amber,0,0,0,1.82,1.21,.38);
        for(const x of [-.78,.78])for(const y of [-.36,0,.36])tile(white,x,y,.2,.045,.15,.035);
        stroke(ink,-.29,-.38,.29,.38,.27,.105);
        for(const sign of [-1,1])disc(white,sign*.33,-sign*.27,.29,.3,.13,details);
        action='stamp';break;
      case 'gift':case 'gift-sea':case 'gift-sun':
        tile(name==='gift'?purple:name==='gift-sea'?mint:red,0,-.22,0,1.43,1.17,1.15);
        tile(amber,0,-.22,0,.29,1.18,1.21);
        tile(name==='gift'?lilac:name==='gift-sea'?sky:rose,0,.38,0,1.57,.34,1.29,details);
        for(const s of [-1,1])ring(amber,s*.25,.67,0,.53,details);break;
      case 'truck':
        tile(ink,0,-.38,0,1.76,.24,.78);
        tile(mint,-.32,.16,0,1.09,.91,.86);
        tile(amber,.55,-.01,0,.6,.68,.74);
        tile(ink,.59,.1,.4,.4,.27,.05);
        for(const s of [-1,1]){disc(ink,s*.55,-.49,.32,.49,.24);disc(white,s*.55,-.49,.46,.21,.05)}
        action='travel';break;
      case 'mail':case 'send':
        tile(name==='send'?sky:amber,0,0,0,1.69,1.21,.37);
        for(const s of [-1,1])stroke(white,s*.77,.53,0,-.08,.22,.13);
        action='travel';break;
      case 'horn':
        tile(ink,-.27,-.41,0,.3,.75,.31);
        tile(red,-.41,.12,0,.88,.58,.69);
        mesh('cone',0xffc24c,.12,.12,0,1.45,1.39,1.45).rotation.z=Math.PI/2;
        ring(red,.79,.12,0,1.41,details).rotation.y=Math.PI/2;
        mesh('wheel',purple,.8,.12,0,1.13,.04,1.13).rotation.z=Math.PI/2;
        action='sound';break;
      case 'plug':
        for(const x of [-.32,.32])tile(amber,x,.54,0,.18,.64,.24);
        tile(mint,0,.05,0,1.26,.71,.71);
        tile(sky,0,-.39,0,.65,.27,.48);
        tile(ink,0,-.69,0,.26,.44,.24);
        tile(white,0,.07,.37,.66,.12,.06);
        break;
      case 'gear':
        disc(purple,0,0,0,1.37,.32,details);
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4;
          tile(purple,Math.cos(a)*.74,Math.sin(a)*.74,0,.36,.34,.35,details).rotation.z=a;
        }
        disc(sky,0,0,.18,.79,.08,details);disc(ink,0,0,.24,.44,.09,details);
        action='spin';break;
      case 'search':
        ring(sky,-.18,.21,0,1.27,details);
        stroke(ink,.27,-.25,.82,-.82,.05,.26);action='aim';break;
      case 'robot':case 'support':
        ball(white,0,0,0,1.77,1.56,1.37);
        ball(ink,0,0,.38,1.58,1.15,.86);
        for(const s of [-1,1]){
          ball(mint,s*.26,.05,.77,.18,.31,.12,details);
          ball(purple,s*.83,0,0,.36,.69,.76);
        }
        if(name==='support')stroke(amber,.83,-.19,.36,-.53,.6,.14);
        else ball(amber,0,.82,0,.32,.32,.32);
        action='blink';break;
      case 'tag':
        tile(red,0,0,0,1.65,1,.33).rotation.z=.47;
        disc(0xffefb7,-.46,-.22,.22,.27,.08);
        stroke(white,.1,-.2,.45,.45,.21,.14);break;
      case 'clock':
        disc(amber,0,0,0,1.78,.39);disc(white,0,0,.21,1.41,.09);
        stroke(ink,0,0,0,.56,.3,.13);stroke(ink,0,0,.42,-.2,.3,.13);
        action='spin';break;
      case 'alert':case 'cancel':case 'ok':case 'plus':
        disc(name==='ok'?mint:name==='plus'?purple:red,0,0,0,1.75,.4);
        if(name==='ok')tick(.24);
        else if(name==='alert'){tile(white,0,.17,.25,.21,.75,.08);disc(white,0,-.46,.26,.25,.09)}
        else{
          tile(white,0,0,.23,1.05,.19,.09,details);
          tile(white,0,0,.23,.19,1.05,.09,details);
          if(name==='cancel')root.rotation.z=Math.PI/4;
        }
        action='stamp';break;
      case 'prev':case 'next':case 'download':case 'return':{
        const sign=name==='prev'||name==='return'?-1:1;
        for(const s of [-1,1])stroke(name==='return'?red:purple,-.31*sign,.65*s,.37*sign,0,0,.37);
        if(name==='download'){root.rotation.z=-Math.PI/2;tile(ink,.79,0,0,.17,1.54,.25)}
        if(name==='return')tile(red,.36,0,0,.93,.28,.29);
        action='travel';break;
      }
      case 'media':
        tile(purple,0,0,0,1.72,1.19,.78);tile(ink,-.25,.63,0,.67,.31,.54);
        disc(ink,0,0,.46,1.02,.34);disc(sky,0,0,.67,.74,.08);
        disc(white,-.14,.14,.74,.22,.05,details);break;
      default:parcel(0,0,0,1.3);
    }
    const base=root.rotation.z;
    const model={root,pose(t,press){
      const lift=Math.sin(t*Math.PI),osc=Math.sin(t*Math.PI*2);
      root.rotation.set(.25+.14*osc,(name==='horn'?-.66:-.34)+.43*osc,base+.055*osc);
      root.position.set(0,lift*.1,0);
      root.scale.setScalar(1+.065*lift-.12*press);
      if(action==='flip')details.rotation.y=t*Math.PI*2;
      if(action==='bounce')details.position.y=.18*lift;
      if(action==='rise')details.scale.y=1+.2*lift;
      if(action==='spin')details.rotation.z=-t*2*Math.PI;
      if(action==='travel')root.position.x=(name==='prev'||name==='return'?-1:1)*.18*osc;
      if(action==='stamp')details.scale.setScalar(1+.22*lift);
      if(action==='sound')root.rotation.z=.18+.2*osc;
      if(action==='blink')details.scale.y=1-.92*Math.pow(lift,12);
      if(action==='stock-flow')details.position.y=(name==='receive'?-1:1)*.19*osc;
      if(action==='aim')details.position.x=.12*osc;
    }};
    models.set(name,model);
    return model;
  }
  return {get,dispose(){for(const obj of [...materials.values(),...geometries.values()])obj.dispose()}};
}
