// Catalog and marketing scenes. Every function registers a cycle of its own length.
export default {
  products(k,cycle){
    const {slab,C,palette,box,wheel,ring,sphere,at,belt,person,walk,show}=k;
    // Photo booth: goods ride in, the camera flashes, then they reach the shelves.
    belt(-8,3.4,.6);box(slab,C.white,-1.2,1.7,-1.3,3.6,3.4,.16);
    for(const s of [-1,1]){box(slab,C.ink,-1.2+s*2.2,1.5,1.9,.12,3,.12);box(slab,C.yellow,-1.2+s*2.2,3.1,1.7,.95,.7,.2)}
    const camera=at(-1.2,3.55,.6);box(camera,C.ink,0,0,0,1.3,.72,.8);wheel(camera,C.sky,0,-.05,.45,.6,.2,.6);box(camera,C.purple,0,.5,0,.5,.3,.5);
    const flash=at(-1.2,2.55,.6);sphere(flash,C.white,0,0,0,1,1,1);
    for(const s of [-1,1])box(slab,C.ink,6+s*1.6,1.75,-.6,.15,3.5,1.4);
    for(let j=0;j<3;j++){box(slab,C.steel,6,.45+j*1.15,-.6,3.3,.12,1.4);for(let i=-1;i<=1;i++)box(slab,palette[(i+j+6)%6],6+i*.95,.87+j*1.15,-.6,.62,.72,.72)}
    const goods=[0,1,2,3].map(i=>{const g=at(0,.87,.6);if(i%2){k.cyl(g,palette[i],0,.55,0,.8,1.1);k.cyl(g,C.white,0,1.2,0,.35,.25)}else{box(g,palette[i],0,.48,0,1,.95,.8);ring(g,C.ink,0,1.05,0,.62)}return g});
    const helper=person(C.purple,4.4,2.4);
    cycle(12,(u,t)=>{
      goods.forEach((g,i)=>{const v=(u+i/4)%1;g.position.x=-7.6+10.6*v;show(g,k.fade(v));g.rotation.y=Math.abs(g.position.x+1.2)<1.2?t*2:0});
      show(flash,1.1*Math.pow(Math.max(0,Math.cos(t*Math.PI*2/3)),30));
      walk(helper,4.6+1.8*Math.sin(t*.8),2.5,t);helper.rotation.y=Math.cos(t*.8)>0?.7:-.7;
    });
  },
  variants(k,cycle){
    const {slab,C,box,cyl,wheel,at,label,ramp,show}=k;
    // One shirt turns on its stand, changing colour and size.
    const hues=[C.purple,C.mint,C.orange,C.pink];
    cyl(slab,C.pale,0,.25,0,3.6,.5);cyl(slab,C.ink,0,1,0,.25,1.2);
    const stand=at(0,0,0);
    const shirts=hues.map(hue=>{const g=at(0,2.3,0,stand);box(g,hue,0,0,0,1.8,2.1,.6);for(const s of [-1,1])box(g,hue,s*1.2,.6,0,.9,.6,.55).rotation.z=-s*.55;cyl(g,C.white,0,1.05,0,.7,.12);return g});
    hues.forEach((hue,i)=>{const x=-7.4+i*1.55;cyl(slab,C.steel,x,.55,1.4,1.2,1.1);cyl(slab,hue,x,1.15,1.4,1.05,.12)});
    const brush=at();box(brush,C.brown,0,.6,0,.18,1.2,.18);box(brush,C.white,0,-.1,0,.5,.3,.3);
    const sizes=['S','M','L','XL'].map((name,i)=>{const g=at(3.4+i*1.5,0,0);box(g,C.white,0,.5,0,1.2,1,1.2);box(g,C.ink,0,1.06,0,1.3,.14,1.3);label(g,name,0,.5,.62,1,.8,{fg:'#303b69'});return g});
    cycle(12,(u,t)=>{
      const n=Math.floor(u*4),f=u*4-n;
      shirts.forEach((s,i)=>{s.visible=i===n});stand.rotation.y=Math.PI*2*ramp(f,0,.35);
      sizes.forEach((s,i)=>{s.position.y=i===n?1.2*Math.sin(Math.PI*ramp(f,.2,.9)):0;show(shirts[i],.85+i*.08)});
      brush.position.set(-7.4+n*1.55,2.2+.5*Math.abs(Math.sin(t*5)),1.4);brush.rotation.z=.25*Math.sin(t*5);
    });
  },
  'custom-fields'(k,cycle){
    const {slab,C,box,ring,at,label,line,ramp,show}=k;
    // Blank fields on a spec sheet fill in, then a tag is tied to the product.
    box(slab,C.ink,-3.2,2.5,-1.6,7,4.6,.25);box(slab,C.white,-3.2,2.5,-1.42,6.6,4.2,.08);
    const rows=[['MATERIAL','LINEN'],['WEIGHT','230 g'],['ORIGIN','HỘI AN']].map(([name,value],i)=>{
      const y=3.7-i*1.2;label(slab,name,-5.1,y,-1.34,2,.5,{fg:'#303b69'});box(slab,C.pale,-2,y,-1.35,3.6,.75,.05);
      const fill=at(-3.8,y,-1.3);box(fill,C.mint,1.8,0,0,3.6,.75,.03);const text=at(-2,y,-1.25);label(text,value,0,0,0,2.6,.6);return{fill,text};
    });
    const item=k.parcel(4.6,0,.4,2.4);
    const tag=at(5.9,3.4,1.7);line(tag,C.ink,0,0,0,-.6,0,.06);box(tag,C.yellow,0,-1.3,0,1.5,1.5,.12);ring(tag,C.ink,0,-.75,.1,.35);label(tag,'INFO',0,-1.4,.1,1.3,.6,{fg:'#303b69'});
    const cursor=at();k.cone(cursor,C.orange,0,0,0,.45,.8).rotation.z=.6;
    cycle(9,(u,t)=>{
      rows.forEach((r,i)=>{const f=ramp(u,.08+i*.2,.2+i*.2)*(1-ramp(u,.95,1));r.fill.scale.x=Math.max(.001,f);show(r.text,f>.95?1:.001)});
      const i=Math.min(2,Math.floor(Math.max(0,u-.08)/.2));cursor.position.set(-3.6+3.4*ramp((u-.08-i*.2)/.12,0,1),3.3-i*1.2,-.8);
      tag.rotation.z=.25*Math.sin(t*2.4);show(tag,ramp(u,.7,.8)*(1-ramp(u,.96,1)));item.rotation.y=.25*Math.sin(t);
    });
  },
  'product-types'(k,cycle){
    const {slab,C,box,cyl,sphere,cone,at,label,line,show}=k;
    // A sorter drops each shape down its chute into the matching bin.
    const kinds=[['BOXED',-5,C.orange],['ROUND',0,C.pink],['TALL',5,C.mint]];
    box(slab,C.purple,0,4.3,-1,2.8,1.2,1.6);label(slab,'SORT',0,4.3,-.18,2.2,.7);
    kinds.forEach(([name,x,hue])=>{
      line(slab,C.steel,0,3.6,x*.9,1.9,-1,.35);
      for(const s of [-1,1])box(slab,hue,x+s*1.4,.75,0,.18,1.5,2.4);box(slab,hue,x,.75,-1.2,2.8,1.5,.18);box(slab,hue,x,.55,1.2,2.8,1.1,.18);label(slab,name,x,.55,1.32,2.4,.6);
    });
    const items=Array.from({length:9},(_,i)=>{const type=i%3,g=at(),hue=kinds[type][2];
      if(type===0)box(g,hue,0,0,0,.9,.9,.9);else if(type===1)sphere(g,hue,0,0,0,1,1,1);else cyl(g,hue,0,0,0,.65,1.4);return[g,type,i]});
    cycle(12,(u,t)=>{
      items.forEach(([g,type,i])=>{const v=(u+i/9)%1,x=kinds[type][1];
        const slide=k.ramp(v,.12,.45),drop=k.ramp(v,.45,.56);
        g.position.set(x*.9*slide+x*.1*drop,v<.12?6-12*v:4.6-2.2*slide-1.6*drop,v<.45?-.7:-.7+drop*(i%2));
        g.rotation.set(v<.45?t*2:0,0,v<.45?t*2:0);show(g,k.fade(v))});
    });
  },
  'product-categories'(k,cycle){
    const {slab,C,box,wheel,at,label,ramp,show}=k;
    // A robot carries each colour-coded box to the aisle that bears its name.
    const aisles=[['HOME',C.purple],['APPAREL',C.pink],['FOOD',C.orange],['TRAVEL',C.mint]];
    const shelves=aisles.map(([name,hue],i)=>{
      const x=-6.6+i*4.4;
      for(const s of [-1,1])box(slab,C.ink,x+s*1.7,1.6,-2.2,.16,3.2,1.2);for(let j=0;j<2;j++)box(slab,C.steel,x,.5+j*1.3,-2.2,3.5,.14,1.2);
      box(slab,hue,x,3.6,-2.2,3.6,.75,.3);label(slab,name,x,3.6,-2.02,3.2,.62);
      for(let n=0;n<2;n++)box(slab,hue,x-.8+n*1.6,.97,-2.2,.9,.8,.9);
      const slot=at(x,2.27,-2.2);box(slot,hue,0,0,0,1,.9,.9);return{x,slot,hue};
    });
    const robot=at(0,0,1.6);box(robot,C.white,0,.85,0,1.5,.9,1.1);box(robot,C.ink,0,1.45,0,.8,.3,.7);for(const x of [-.55,.55])wheel(robot,C.ink,x,.35,.6,.6,.2,.6);
    const loads=shelves.map(s=>{const g=at(0,2,0,robot);box(g,s.hue,0,0,0,1,.9,.9);return g});
    cycle(12,u=>{
      const n=Math.floor(u*4),f=u*4-n,target=shelves[n].x;
      robot.position.x=target*ramp(f,.05,.45)*(1-ramp(f,.75,1));
      robot.position.z=1.6-1.6*ramp(f,.45,.6)*(1-ramp(f,.7,.8));
      loads.forEach((l,i)=>l.visible=i===n&&f<.62);
      shelves.forEach((s,i)=>show(s.slot,i<n||i===n&&f>=.62?1:.001));
    });
  },
  suppliers(k,cycle){
    const {slab,C,box,cyl,sphere,at,person,label,ramp,show}=k;
    // Makers' workshop smokes, the truck delivers crates, buyer and maker shake on it.
    box(slab,C.orange,-6,1.3,-1.4,4,2.6,2.2);for(let i=0;i<3;i++)k.cone(slab,C.purple,-7.3+i*1.3,3,-1.4,1.7,.9,2.6).rotation.y=Math.PI/4;
    box(slab,C.ink,-4.6,3.6,-2,.6,2,.6);label(slab,'MAKERS',-6.3,1.7,-.28,2.8,.6);
    const smoke=[0,1,2,3].map(()=>{const g=at();sphere(g,C.pale,0,0,0,.8,.7,.8);return g});
    const lorry=k.truck(C.mint);
    const crates=[0,1,2].map(()=>k.parcel(0,0,0,1));
    box(slab,C.purple,6.4,.1,.4,3.6,.2,3);
    const maker=person(C.orange,4.6,-1.6,1.1),buyer=person(C.purple,6.6,-1.6,1.1);
    const hand=at(5.6,1.4,-1.5);box(hand,C.skin,0,0,0,1.4,.22,.25);const done=k.tick(k.world,5.6,3.8,-1.4,1.2);
    cycle(10,(u,t)=>{
      smoke.forEach((g,i)=>{const v=(t*.35+i/4)%1;g.position.set(-4.6+v*1.2,4.6+v*1.6,-2);show(g,(.4+v)*(1-v))});
      lorry.position.set(-6+8.5*ramp(u,.05,.45),0,1.6);
      crates.forEach((c,i)=>{const v=ramp(u,.48+i*.08,.62+i*.08);c.position.set(2+4.4*v,1.3+1.8*Math.sin(Math.PI*v)-1.1*v+(v>=1?i*.95:0),v>=1?.4:1.6-1.2*v);if(v>=1)c.position.y=.2+i*.95;show(c,u>.46?1:.001)});
      const shake=ramp(u,.76,.82)*(1-ramp(u,.96,1));show(hand,shake);hand.position.y=1.4+.2*Math.sin(t*9)*shake;show(done,1.2*shake);
    });
  },
  campaigns(k,cycle){
    const {slab,C,palette,box,wheel,ring,at,person,show,cone}=k;
    // A megaphone broadcasts envelopes to an audience that cheers when they land.
    box(slab,C.ink,-6.6,1,0,.6,2,.6);box(slab,C.steel,-6.6,.2,0,2,.4,2);
    const horn=at(-6.4,2.6,0);cone(horn,C.pink,.3,0,0,1.9,2.4).rotation.z=Math.PI/2;box(horn,C.white,-1.05,0,0,.6,.75,.75);box(horn,C.ink,-.75,-.65,0,.24,.8,.24);
    const waves=[0,1,2].map(()=>{const w=at(-4.6,2.9,0);ring(w,C.pink,0,0,0,1).rotation.y=Math.PI/2;return w});
    const crowd=[0,1,2,3].map(i=>person(palette[(i+1)%6],3.2+i*1.55,i%2?1.5:-.9,.9));
    const mails=Array.from({length:5},(_,i)=>{const g=at();box(g,C.white,0,0,0,1.1,.74,.1);for(const s of [-1,1])box(g,C.purple,s*.25,.12,.07,.66,.09,.03).rotation.z=-s*.55;return g});
    cycle(6,(u,t)=>{
      horn.rotation.z=.2+.08*Math.sin(t*5);show(horn,1+.06*Math.max(0,Math.sin(t*5)));
      waves.forEach((w,i)=>{const v=(t/2+i/3)%1;w.position.x=-4.8+2.2*v;show(w,(.5+1.8*v)*(1-k.ramp(v,.75,1)))});
      mails.forEach((m,i)=>{const v=(u+i/5)%1,to=crowd[i%4].position;m.position.set(-4.8+(to.x+4.8)*v,2.8+2.1*Math.sin(Math.PI*v)-.2*v,to.z*v);m.rotation.z=Math.sin(t*3+i)*.3;show(m,k.fade(v))});
      crowd.forEach((g,i)=>g.position.y=.55*Math.pow(Math.max(0,Math.sin(t*3.1-i*1.4)),3));
    });
  },
  offers(k,cycle){
    const {slab,C,box,sphere,at,person,label,line,ring,ramp,show}=k;
    // A giant price tag drops, the price is slashed and balloons lift off.
    const tag=at(-3.4,0,0);box(tag,C.red,0,0,0,4.4,2.6,.4);ring(tag,C.white,-1.7,.8,.25,.5);
    const full=at(.2,0,.22,tag),sale=at(.2,0,.24,tag);label(full,'$40',0,0,0,2.8,1.5);label(sale,'$28',0,0,0,3,1.6,{fg:'#ffdf5a'});
    const slash=at(.2,0,.3,tag);line(slash,C.white,-1.2,-.5,1.2,.5,0,.22);
    const balloons=[['-30%',C.purple],['-20%',C.mint],['SALE',C.orange],['-15%',C.pink]].map(([text,hue],i)=>{const g=at();sphere(g,hue,0,0,0,1.6,1.9,1.6);line(g,C.ink,0,-.9,0,-2,0,.04);label(g,text,0,0,.85,1.2,.6);return g});
    const fans=[person(C.sky,2.4,2,1),person(C.yellow,4.2,2.6,.9),person(C.pink,6,1.8,1)];
    box(slab,C.ink,-3.4,.15,0,5,.3,1.2);
    cycle(9,(u,t)=>{
      const drop=ramp(u,.02,.2);tag.position.y=7-5*drop+(drop>=1?.12*Math.sin(t*5):0);tag.rotation.z=.08*Math.sin(t*2);
      const cut=ramp(u,.34,.44);slash.scale.x=Math.max(.001,cut);full.visible=u<.52;sale.visible=slash.visible=u>=.34;full.visible=u<.52;sale.visible=u>=.52;slash.visible=u>=.34&&u<.52;
      balloons.forEach((b,i)=>{const v=ramp(u,.56+i*.05,.95+i*.01);b.position.set(1+i*2+.3*Math.sin(t*2+i),1.6+3.2*v,-1.4);show(b,u>.55?1-ramp(u,.96,1):.001)});
      fans.forEach((f,i)=>f.position.y=u>.55?.6*Math.abs(Math.sin(t*5+i)):0);
    });
  },
  coupons(k,cycle){
    const {slab,C,box,ring,at,label,person,line,ramp,show}=k;
    // Scissors clip a coupon off the printed strip and it drops into the basket.
    box(slab,C.purple,-6.4,1.4,-.4,2.8,2.8,2);box(slab,C.ink,-4.95,2.4,-.4,.12,.3,1.6);label(slab,'PRINT',-6.4,1.9,.62,2.2,.6);
    const strip=at(-4.9,2.4,-.4);for(let i=0;i<3;i++){box(strip,C.yellow,1+i*2,0,0,1.9,1.1,.1);label(strip,'SAVE',1+i*2,0,.07,1.5,.6,{fg:'#303b69'})}
    for(let y=1.8;y<3.2;y+=.28)box(slab,C.ink,-.95,y,-.3,.07,.14,.07);
    const blades=[-1,1].map(s=>{const g=at(-.95,3.9,.1);box(g,C.steel,0,-.7,0,.18,1.6,.1);ring(g,C.red,0,.45,0,.75);return[g,s]});
    const clipped=at();box(clipped,C.orange,0,0,0,1.9,1.1,.12);label(clipped,'-10%',0,0,.08,1.5,.7);
    for(const s of [-1,1])box(slab,C.mint,3.4+s*1.5,.6,.8,.14,1.2,2);box(slab,C.mint,3.4,.6,1.75,3,1.2,.14);box(slab,C.mint,3.4,.6,-.15,3,1.2,.14);
    const shopper=person(C.pink,6.6,.6,1.2);
    cycle(8,(u,t)=>{
      strip.scale.x=Math.max(.001,ramp(u,.02,.34)*(1-.34*ramp(u,.52,.56)));
      const snip=u>.36&&u<.56;blades.forEach(([g,s])=>{g.rotation.z=s*(snip?.5*Math.abs(Math.sin(t*9)):.5);g.position.y=3.9-.6*ramp(u,.34,.4)*(1-ramp(u,.6,.7))});
      const fall=ramp(u,.55,.8);clipped.position.set(.1+3.3*fall,2.4+1.6*Math.sin(Math.PI*fall)-1.6*fall,-.3+1.1*fall);clipped.rotation.z=fall*1.1;show(clipped,u>.53?1-ramp(u,.94,1):.001);
      shopper.position.y=u>.8?.5*Math.abs(Math.sin(t*7)):0;
    });
  },
  'gift-cards'(k,cycle){
    const {slab,C,palette,box,sphere,ring,at,person,label,ramp,show}=k;
    // The lid pops, a gift card rises in confetti and the lucky person jumps.
    box(slab,C.purple,0,1.1,0,3.4,2.2,3);box(slab,C.yellow,0,1.1,1.52,.55,2.2,.06);
    const lid=at(0,2.35,0);box(lid,C.pink,0,0,0,3.8,.45,3.4);box(lid,C.yellow,0,.26,0,.55,.1,3.4);for(const s of [-1,1])ring(lid,C.yellow,s*.5,.62,0,.9);
    const gift=at(0,2,0);box(gift,C.mint,0,0,0,3,1.8,.14);box(gift,C.white,-.8,.35,.1,.7,.5,.04);label(gift,'$20',.3,-.2,.1,1.8,.9);
    const confetti=Array.from({length:26},(_,i)=>{const g=at();box(g,palette[i%6],0,0,0,.26,.14,.05);return g});
    const happy=person(C.orange,-5.4,1,1.3),friend=person(C.sky,5.4,1,1.3);
    cycle(8,(u,t)=>{
      const open=ramp(u,.3,.42)*(1-ramp(u,.9,.98));
      lid.position.set(2.6*open,2.35+1.3*Math.sin(Math.PI*open*.8),0);lid.rotation.z=-.7*open+(u<.3?.06*Math.sin(t*22)*ramp(u,.15,.28):0);
      gift.position.y=2+2.2*ramp(u,.38,.58)*(1-ramp(u,.9,.98));gift.rotation.y=.35*Math.sin(t*2);show(gift,open);
      const burst=ramp(u,.36,.8);confetti.forEach((c,i)=>{const a=i*2.4,r=1+(i%5)*.9;c.position.set(Math.cos(a)*r*burst*1.6,2.6+3*Math.sin(Math.PI*burst*(.6+(i%3)*.15)),Math.sin(a)*r*burst*.7);c.rotation.set(t*3+i,t*2,i);show(c,burst>0&&burst<1?1:.001)});
      happy.position.y=u>.42&&u<.9?.8*Math.abs(Math.sin(t*6)):0;friend.position.y=u>.5&&u<.9?.5*Math.abs(Math.sin(t*6+1.5)):0;
    });
  }
};
