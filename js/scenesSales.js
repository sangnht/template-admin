// Sales, logistics and finance. Every function returns the length of its cycle in seconds.
export default {
  orders(k,cycle){
    const {slab,C,palette,box,wheel,ring,at,desk,label,show,ramp,add}=k;
    // Shelf → cart → till: goods drop into a moving cart, then a receipt prints.
    for(let j=0;j<2;j++){box(slab,C.steel,-6.4,.9+j*1.3,-2.3,3.6,.14,1.2);for(let i=0;i<3;i++)box(slab,palette[i+j*2],-7.5+i*1.1,1.42+j*1.3,-2.3,.8,.9,.8)}
    for(const x of [-8.1,-4.7])box(slab,C.ink,x,1.4,-2.3,.14,2.8,1.2);
    const cart=at(0,0,.6);
    box(cart,C.purple,0,1.05,0,2.1,.16,1.3);for(const s of [-1,1]){box(cart,C.purple,0,1.45,s*.62,2.1,.65,.08);box(cart,C.purple,s*1.02,1.45,0,.08,.65,1.3)}
    box(cart,C.ink,-1.35,1.9,0,.6,.1,1.2);for(const x of [-.8,.8])for(const s of [-1,1])wheel(cart,C.ink,x,.4,s*.55,.6,.18,.6);
    const goods=[0,1,2].map(i=>{const g=at(-.6+i*.6,1.55,0,cart);box(g,palette[i+1],0,0,0,.55,.7,.7);return g});
    desk(5.6,-.4,3,C.mint);box(slab,C.ink,5,2,-.4,1.3,1.1,.5);box(slab,C.sky,5,2.1,-.12,1,.65,.05);
    const receipt=at(6.5,1.45,-.3);box(receipt,C.white,0,.6,0,.8,1.2,.05);for(let i=0;i<3;i++)box(receipt,C.ink,0,.3+i*.3,.04,.56,.07,.02);
    const done=k.tick(k.world,5.6,3.7,.4,1.5);
    cycle(10,u=>{
      cart.position.x=-5.6+9*ramp(u,.05,.65);
      goods.forEach((g,i)=>{const d=ramp(u,.06+i*.1,.16+i*.1);g.position.y=1.55+2.4*(1-d);show(g,ramp(u,.04+i*.1,.08+i*.1))});
      receipt.scale.y=Math.max(.001,ramp(u,.66,.85));show(done,ramp(u,.86,.92)*(1-ramp(u,.97,1)));
    });
  },
  'order-statuses'(k,cycle){
    const {slab,C,box,cyl,at,sphere,label,ramp,show}=k;
    // One parcel visits three stations; each lamp and flag answers when it arrives.
    const names=['NEW','PACKED','DONE'],hues=[C.sky,C.yellow,C.mint];
    box(slab,C.ink,0,.2,.9,14,.14,.3);
    const stations=hues.map((hue,i)=>{
      const x=-5.6+i*5.6;
      cyl(slab,C.pale,x,.14,.9,3,.28);cyl(slab,C.ink,x-1,1.9,-1.4,.18,3.8);
      const off=at(x-1,4,-1.4),on=at(x-1,4,-1.4);sphere(off,C.steel,0,0,0,.75,.75,.75);sphere(on,hue,0,0,0,.9,.9,.9);
      const flag=at(x-.2,1,-1.4);box(flag,hue,0,0,0,1.6,.8,.08);label(flag,names[i],0,0,.06,1.5,.6,{fg:'#1c2448'});
      return {x,off,on,flag};
    });
    const box1=k.parcel(0,.3,.9,1.5);
    cycle(9,(u,t)=>{
      const leg=Math.min(2,Math.floor(u*3)),inside=u*3-leg;
      box1.position.x=leg?stations[leg-1].x+5.6*ramp(inside,0,.4):stations[0].x;
      box1.position.y=.3+(leg?.9*Math.sin(Math.PI*Math.min(1,inside/.4)):0);
      stations.forEach((s,i)=>{const reached=i<leg||i===leg&&(inside>.4||!leg);s.on.visible=reached;s.off.visible=!reached;s.flag.position.y=1+(reached?1.8*(i===leg?ramp(inside,leg?.4:0,.7):1):0)});
      show(stations[leg].on,1+.15*Math.sin(t*9));
    });
  },
  'shipping-addresses'(k,cycle){
    const {slab,C,palette,box,sphere,cone,ring,at,house,tree,ramp,show,add}=k;
    // A town map: the pin hops from door to door along the streets.
    box(slab,C.steel,0,.02,.3,17,.04,1.2);for(const x of [-2.8,2.8])box(slab,C.steel,x,.03,0,1,.04,8);
    for(let x=-8;x<8.5;x+=1.2)box(slab,C.white,x,.06,.3,.55,.02,.09);
    const spots=[[-5.8,-2],[0,-2.2],[5.8,-1.8],[-.2,2.6]];
    spots.forEach(([x,z],i)=>house(x,z,palette[(i+2)%6],1.05));
    for(const [x,z] of [[-7.6,2.6],[-5,2.9],[5,2.7],[7.4,2.4],[-1.5,-3.2],[4,-3]])tree(x,z,.8);
    const pin=at();sphere(pin,C.red,0,.9,0,1.3,1.3,1.3);sphere(pin,C.white,0,.95,.5,.55,.55,.4);cone(pin,C.red,0,.05,0,1,1.2).rotation.x=Math.PI;
    const waves=[0,1].map(()=>{const g=at();ring(g,C.red,0,0,0,1.4).rotation.x=Math.PI/2;return g});
    const dots=Array.from({length:7},()=>{const d=at();sphere(d,C.purple,0,0,0,.26,.26,.26);return d});
    cycle(12,u=>{
      const n=spots.length,leg=Math.floor(u*n),f=ramp(u*n-leg,.35,.9),from=spots[leg],to=spots[(leg+1)%n];
      const x=from[0]+(to[0]-from[0])*f,z=from[1]+(to[1]-from[1])*f;
      pin.position.set(x,2.5+2.2*Math.sin(Math.PI*f),z+.4);
      waves.forEach((w,i)=>{const v=(u*n*2+i/2)%1;w.position.set(from[0],.12,from[1]+1.1);show(w,(.3+1.4*v)*(1-f))});
      dots.forEach((d,i)=>{const q=(i+1)/8;d.position.set(from[0]+(to[0]-from[0])*q,.2,from[1]+(to[1]-from[1])*q+1);show(d,f>q?1:.001)});
    });
  },
  fulfillment(k,cycle){
    const {slab,C,palette,box,wheel,at,desk,person,label,ramp,show}=k;
    // The packing bench: items go in, flaps close, tape and label, box leaves.
    desk(-1,0,5.2,C.purple);
    for(let i=0;i<3;i++){box(slab,palette[i+1],-7+i*.2,.45+i*.9,-.4,2-i*.3,.85,1.6)}
    const picker=person(C.orange,-1.4,-2.2,1.15),arm=at(-.9,2.6,-.8);box(arm,C.skin,0,0,.6,.24,.24,1.4);
    const carton=at(-1,1.42,.1);
    box(carton,C.brown,0,.08,0,2.4,.14,1.5);box(carton,0xd99a52,0,.6,.75,2.4,1.1,.1);box(carton,0xd99a52,0,.6,-.75,2.4,1.1,.1);
    for(const s of [-1,1])box(carton,0xc08040,s*1.2,.6,0,.1,1.1,1.5);
    const flaps=[-1,1].map(s=>{const hinge=at(s*1.2,1.15,0,carton);box(hinge,0xe4ab62,-s*.6,0,0,1.2,.08,1.5);return[hinge,s]});
    const tape=at(-1.2,1.25,0,carton);box(tape,C.cream,1.2,0,0,2.4,.05,.35);
    const sticker=at(.5,.6,.82,carton);label(sticker,'SHIP',0,0,0,1,.55,{bg:'#ffffff',fg:'#303b69'});
    const items=[0,1,2].map(i=>{const g=at();box(g,palette[i+3],0,0,0,.6,.6,.6);return g});
    k.belt(2,8.4,0,1.2);
    const door=k.truck(C.mint);door.position.set(7,0,-2.6);
    cycle(10,u=>{
      items.forEach((g,i)=>{const d=ramp(u,.04+i*.09,.14+i*.09);g.position.set(-6.6+(5.2+i*.6)*d,3.2+1.4*Math.sin(Math.PI*d)-1.3*d,-.4+.5*d);show(g,u<.45?ramp(u,.02,.06):.001)});
      arm.rotation.x=.35*Math.sin(u*Math.PI*10)*(u<.4?1:0)+.3;
      flaps.forEach(([h,s])=>h.rotation.z=s*2.1*(1-ramp(u,.42,.55)));
      tape.scale.x=Math.max(.001,ramp(u,.56,.66));show(sticker,ramp(u,.66,.7));
      carton.position.x=-1+8.4*ramp(u,.74,.95);show(carton,1-ramp(u,.95,1)+.001);
    });
  },
  distribution(k,cycle){
    const {slab,C,box,cyl,cone,at,sphere,label,add,show}=k;
    // One stock hub feeding web, marketplace, social and retail channels.
    cyl(slab,C.pale,0,.2,0,3.8,.4);box(slab,C.purple,0,1.7,0,2.2,2.8,2);box(slab,C.white,0,3.2,0,2.5,.25,2.3);label(slab,'HUB',0,2,1.02,1.8,.8);
    const channels=[['WEB',-6.6,-2.2,C.sky],['SHOP',6.6,-2.2,C.orange],['SOCIAL',-6,2.5,C.pink],['STORE',6,2.5,C.mint]];
    const stalls=channels.map(([name,x,z,hue])=>{
      const g=at(x,0,z);box(g,C.white,0,.9,0,2.4,1.8,1.4);box(g,hue,0,2.05,0,2.8,.5,1.7);label(g,name,0,2.05,.87,2.3,.45);
      box(g,C.ink,0,.6,.72,.7,1.2,.05);
      const n=20;for(let i=1;i<n;i++)sphere(slab,hue,x*i/n,.08,z*i/n,.18,.08,.18);
      return g;
    });
    const packs=channels.map(([,x,z],i)=>[k.parcel(0,0,0,.8),x,z,i]);
    cycle(8,(u,t)=>{
      packs.forEach(([p,x,z,i])=>{const v=(u+i/4)%1;p.position.set(x*v,.5+2.2*Math.sin(Math.PI*v),z*v);show(p,.8*k.fade(v));
        const landed=v>.88?1+.12*Math.sin((v-.88)*26):1;stalls[i].scale.y=landed});
    });
  },
  customers(k,cycle){
    const {slab,C,palette,box,at,person,walk,tree,label,ring,show}=k;
    // Shoppers arrive at the storefront and leave with bags; hearts mark the ones who return.
    box(slab,C.pink,.4,3.6,-1.6,5.6,.7,1.6);label(slab,'WELCOME',.4,3.6,-.75,4,.55);
    for(const s of [-1,1])box(slab,C.ink,.4+s*2.5,1.65,-1.6,.45,3.3,1.3);
    for(let i=-5;i<=5;i++)box(slab,i%2?C.white:C.orange,.4+i*.5,3.1,-.7,.5,.34,.35);
    const doors=[-1,1].map(s=>{const d=at(.4+s*1.1,1.4,-1.7);box(d,C.sky,0,0,0,2,2.8,.16);return[d,s]});
    for(const x of [-7.6,-6.2,7])tree(x,-2.6);
    const guests=palette.slice(0,5).map((hue,i)=>{const g=person(hue,0,0,.95),bag=at(.62,.85,.1,g);k.box(bag,palette[(i+2)%6],0,0,0,.5,.55,.3);ring(bag,C.ink,0,.36,0,.36);return[g,bag,i]});
    const hearts=[0,1,2].map(()=>{const h=at();k.sphere(h,C.red,-.18,.1,0,.45,.45,.3);k.sphere(h,C.red,.18,.1,0,.45,.45,.3);box(h,C.red,0,-.08,0,.38,.38,.26).rotation.z=Math.PI/4;return h});
    cycle(12,(u,t)=>{
      doors.forEach(([d,s])=>d.position.x=.4+s*(1.1+.8*Math.max(0,Math.sin(t*2))));
      guests.forEach(([g,bag,i])=>{const v=(u+i/5)%1;walk(g,-8+16*v,.7+(i%2)*1.4,t,i);bag.visible=v>.55;show(g,.95*k.fade(v));g.rotation.y=.55});
      hearts.forEach((h,i)=>{const v=(u*3+i/3)%1;h.position.set(3+i*1.1,2.5+2.4*v,.8);show(h,k.fade(v))});
    });
  },
  payments(k,cycle){
    const {slab,C,box,wheel,at,desk,label,cyl,ramp,show}=k;
    // Card taps the terminal, it approves, coins arc into the bank.
    desk(-5.6,.4,3,C.purple);box(slab,C.ink,-5.6,2.3,.2,1.6,1.9,.55);
    for(let i=0;i<9;i++)box(slab,C.white,-6+(i%3)*.4,2-Math.floor(i/3)*.3,.52,.24,.18,.06);
    const wait=at(-5.6,2.8,.52),ok=at(-5.6,2.8,.54);label(wait,'• • •',0,0,0,1.3,.65,{bg:'#62c8ff'});label(ok,'PAID',0,0,0,1.3,.65,{bg:'#08baa5'});
    const card=at();box(card,C.yellow,0,0,0,1.6,1,.1);box(card,C.ink,0,.2,.07,1.6,.22,.02);box(card,C.cream,-.45,-.18,.07,.35,.25,.02);
    box(slab,C.white,5.6,1.2,-.8,4.2,2.4,2.2);box(slab,C.mint,5.6,2.55,-.8,4.7,.34,2.6);
    k.cone(slab,C.mint,5.6,3.4,-.8,5.6,1.35,3.2).rotation.y=Math.PI/8;
    for(let i=0;i<4;i++)box(slab,C.steel,4.1+i,1.2,.42,.32,2.4,.3);
    const waves=[0,1,2].map(i=>{const g=at(-5.6,3.9,.5);k.ring(g,C.sky,0,0,0,.5+i*.45);return g});
    const coins=Array.from({length:5},()=>k.coin(.95));
    cycle(9,(u,t)=>{
      const tap=ramp(u,.05,.2)*(1-ramp(u,.3,.42));
      card.position.set(-8+2.2*tap,3.6-.7*tap,.9);card.rotation.z=.3*(1-tap);
      waves.forEach((w,i)=>show(w,u>.18&&u<.36?.6+.4*Math.sin(t*10-i*1.3):.001));
      ok.visible=u>.36;wait.visible=!ok.visible;
      coins.forEach((c,i)=>{const v=ramp(u,.5+i*.06,.72+i*.06);c.position.set(-4.6+9*v,2.4+2.4*Math.sin(Math.PI*v),.8);c.rotation.y=v*9;show(c,v>0&&v<1?1:.001)});
    });
  },
  transactions(k,cycle){
    const {slab,C,box,cyl,at,line,label,card,ramp,show}=k;
    // A ledger turns pages while a scale checks the money against the receipt.
    box(slab,C.purple,-5,.2,0,5.4,.3,3.6);for(const s of [-1,1])box(slab,C.white,-5+s*1.3,.45,0,2.45,.2,3.3);
    for(const s of [-1,1])for(let i=0;i<5;i++)box(slab,s<0?C.ink:C.steel,-5+s*1.3,.57,-1.2+i*.55,1.8,.03,.1);
    const page=at(-5,.6,0);box(page,C.cream,1.25,0,0,2.4,.04,3.2);
    cyl(slab,C.ink,2.6,1.7,0,.3,3.4);cyl(slab,C.ink,2.6,.15,0,2.2,.3);
    const beam=at(2.6,3.5,0);box(beam,C.yellow,0,0,0,5.4,.18,.18);
    const pans=[-1,1].map(s=>{const g=at();line(g,C.ink,-.8,0,0,1.5,0,.06);line(g,C.ink,.8,0,0,1.5,0,.06);k.cyl(g,C.steel,0,0,0,2,.16);return[g,s]});
    const money=[0,1,2].map(i=>k.coin(.8,pans[0][0]));money.forEach((c,i)=>{c.rotation.x=Math.PI/2;c.position.y=.2+i*.2});
    card(pans[1][0],C.sky,0,.75,0,1.2,1.3);
    const stamp=at(6.6,0,.6);label(stamp,'MATCHED',0,3,0,2.8,.8,{bg:'#08baa5'});
    cycle(9,(u,t)=>{
      page.rotation.z=Math.PI*ramp(u,.05,.28);
      money.forEach((c,i)=>show(c,ramp(u,.3+i*.08,.34+i*.08)));
      const tilt=.22*(1-ramp(u,.3,.62))-.02*Math.sin(t*3)*(u>.62?1:0);
      beam.rotation.z=tilt;pans.forEach(([g,s])=>g.position.set(2.6+s*2.6*Math.cos(tilt),2+s*2.6*Math.sin(tilt),0));
      show(stamp,ramp(u,.68,.74)*(1-ramp(u,.96,1)));
    });
  },
  refunds(k,cycle){
    const {slab,C,box,ring,at,house,person,line,belt,label,ramp,show}=k;
    // The parcel travels back, gets inspected, and the money returns to the buyer.
    house(-6.8,-.6,C.orange,1.3);belt(-4.6,3.4,.9);
    box(slab,C.purple,5.8,1.2,-1,3.4,2.4,1.8);label(slab,'RETURNS',5.8,1.9,-.08,2.8,.55);
    const inspector=person(C.mint,1,-1.2,1.1),lens=at();ring(lens,C.ink,0,0,0,1.5);line(lens,C.ink,.4,-.4,.95,-.95,0,.18);
    const pack=k.parcel(0,.9,.9,1.3);const seal=k.tick(k.world,1,3.6,.9,1.2);
    const coins=Array.from({length:4},()=>k.coin(.85));
    cycle(10,(u,t)=>{
      pack.position.x=u<.55?-4.2+5.2*ramp(u,.04,.34):1+4.6*ramp(u,.55,.68);
      show(pack,1.3*ramp(u,.02,.06)*(1-ramp(u,.66,.7)));
      lens.position.set(1+.8*Math.sin(t*3),2.3+.3*Math.cos(t*3),1.7);show(lens,u>.34&&u<.55?1:.001);
      show(seal,u>.5&&u<.66?1.2:.001);
      coins.forEach((c,i)=>{const v=ramp(u,.66+i*.05,.86+i*.05);c.position.set(5-11.6*v,2.8+2*Math.sin(Math.PI*v),.6);c.rotation.y=t*5;show(c,v>0&&v<1?1:.001)});
    });
  },
  'payment-providers'(k,cycle){
    const {slab,C,box,cyl,sphere,at,line,label,show,ramp}=k;
    // Gateways plug into the store one after another and start passing payments.
    box(slab,C.ink,0,1.2,1.6,3,2.4,1.2);label(slab,'STORE',0,1.7,2.22,2.4,.6);
    const names=['CARD','WALLET','BANK','COD'],hues=[C.purple,C.pink,C.mint,C.orange];
    const nodes=names.map((name,i)=>{
      const x=-6.6+i*4.4;
      box(slab,hues[i],x,1.3,-2.4,2.6,2.6,1);label(slab,name,x,1.5,-1.88,2.2,.7);
      const plug=at(x,.35,-1);cyl(plug,C.yellow,0,0,0,.8,.5);for(const s of [-1,1])box(plug,C.steel,s*.18,.4,0,.12,.4,.12);
      const wire=at();const dx=x*.82;
      for(let j=1;j<14;j++)sphere(wire,hues[i],dx*(1-j/14)+x*0,.12,-1.4+2.9*j/14,.2,.12,.2);
      const light=at(x,3.1,-2.4);sphere(light,0x32ffbb,0,0,0,.55,.55,.55);
      const pulse=at();sphere(pulse,C.white,0,0,0,.42,.42,.42);
      return {x,plug,wire,light,pulse};
    });
    cycle(12,(u,t)=>{
      nodes.forEach((n,i)=>{
        const on=ramp(u,i*.2,i*.2+.1);
        n.plug.position.z=-.3-1.4*on;n.wire.visible=on>.9;show(n.light,on>.9?1+.15*Math.sin(t*6+i):.001);
        const v=(t*.55+i*.25)%1;n.pulse.position.set(n.x*.82*(1-v),.35+Math.sin(Math.PI*v),-1.4+2.9*v);show(n.pulse,on>.9?k.fade(v):.001);
      });
    });
  },
  currencies(k,cycle){
    const {slab,C,box,cyl,at,label,desk,person,show}=k;
    // Giant currency coins ride an exchange carousel beside a rate board.
    cyl(slab,C.pale,-2,.25,0,8,.5);cyl(slab,C.purple,-2,.6,0,1.2,.6);
    const symbols=[['$',C.mint],['₫',C.orange],['€',C.purple],['¥',C.pink]];
    const coins=symbols.map(([symbol,hue])=>{const g=at();k.wheel(g,C.yellow,0,0,0,2,.3,2);k.wheel(g,hue,0,0,.17,1.55,.06,1.55);label(g,symbol,0,0,.22,1.2,1.2);return g});
    box(slab,C.ink,5.8,2.4,-2,4.4,3,.3);
    const rows=['USD 25,500','EUR 28,000','SGD 19,500'].map((text,i)=>{const g=at(5.8,3.3-i*.9,-1.8);label(g,text,0,0,0,3.8,.75,{bg:'#f6faff',fg:'#303b69'});return g});
    desk(5.8,1.8,3,C.mint);person(C.yellow,5.8,.6,1.1);
    cycle(12,(u,t)=>{
      coins.forEach((g,i)=>{const a=(u+i/4)*Math.PI*2;g.position.set(-2+3.6*Math.sin(a),2+.3*Math.sin(t*2+i),2*Math.cos(a));show(g,.85+.25*Math.cos(a))});
      rows.forEach((g,i)=>g.scale.y=Math.abs(Math.cos(Math.PI*Math.min(1,Math.max(0,(u*3%1)*3-i*.4)))));
    });
  },
  warehouses(k,cycle){
    const {slab,C,box,at,sphere,cone,label,tree,show}=k;
    // Three sites on a map with trucks shuttling stock between them.
    box(slab,C.steel,0,.02,1,15,.04,1.1);for(let x=-7;x<=7;x+=1.1)box(slab,C.white,x,.06,1,.5,.02,.08);
    const sites=[['HCM',-5.8,3.6,C.purple],['DAD',0,2.6,C.orange],['HAN',5.8,3.2,C.mint]];
    const pins=sites.map(([name,x,w,hue])=>{
      box(slab,C.white,x,1,-1.4,w,2,2.2);box(slab,hue,x,2.15,-1.4,w+.3,.35,2.5);label(slab,name,x,1.45,-.28,1.8,.6,{fg:'#303b69'});
      for(let i=-1;i<=1;i++)box(slab,C.ink,x+i*w*.28,.45,-.27,w*.2,.9,.06);
      const pin=at(x,0,-1.4);sphere(pin,hue,0,.55,0,.8,.8,.8);cone(pin,hue,0,0,0,.6,.8).rotation.x=Math.PI;return pin;
    });
    for(const x of [-2.9,2.9])tree(x,-2.6,.9);
    const fleet=[k.truck(C.purple),k.truck(C.mint)];
    cycle(12,(u,t)=>{
      fleet.forEach((v,i)=>{const p=(u+i*.5)%1,back=p>.5,f=back?2-2*p:2*p;v.position.set(-5.8+11.6*f,0,1+(i?1.3:0));v.rotation.y=back?Math.PI:0});
      pins.forEach((p,i)=>p.position.y=3.3+.5*Math.abs(Math.sin(t*2.2+i*1.4)));
    });
  },
  'warehouse-statuses'(k,cycle){
    const {slab,C,box,cyl,sphere,at,label,person,walk,show}=k;
    // Each bay opens or shuts and its beacon changes with the status.
    const states=[['OPEN',C.mint],['BUSY',C.yellow],['CLOSED',C.red]];
    const bays=[-5.6,0,5.6].map((x,i)=>{
      box(slab,C.ink,x,1.6,-1.8,4.2,3.2,.3);for(const s of [-1,1])box(slab,C.purple,x+s*2.1,1.7,-1.4,.35,3.4,.8);box(slab,C.purple,x,3.55,-1.4,4.6,.4,.9);
      for(let j=0;j<3;j++)k.parcel(x-1+j,.0,-1.3,.8);
      const shutter=at(x,3.3,-.85);for(let j=0;j<7;j++)box(shutter,j%2?C.pale:C.steel,0,-.22-j*.42,0,3.8,.4,.1);
      const lamps=states.map(([name,hue])=>{const g=at(x,4.15,-1.3);sphere(g,hue,0,0,0,.8,.8,.8);label(g,name,0,-.62,.52,2,.45,{bg:'#303b69'});return g});
      return {shutter,lamps};
    });
    const manager=person(C.orange,0,2.2,1.05);
    cycle(12,(u,t)=>{
      const turn=Math.floor(u*3);
      bays.forEach((b,i)=>{const state=(i+turn)%3;b.lamps.forEach((g,j)=>{g.visible=j===state});
        const target=[.12,.55,1][state];b.shutter.scale.y+=(target-b.shutter.scale.y)*.08});
      walk(manager,-5.6+11.2*k.ramp(u,0,1),2.3,t);manager.rotation.y=.7;
    });
  }
};
