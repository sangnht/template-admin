// Content, insight and administration scenes.
export default {
  articles(k,cycle){
    const {slab,C,palette,box,wheel,at,belt,person,walk,card,show}=k;
    // Sheets roll off a printing press and appear on the newsstand.
    box(slab,C.purple,-5.4,1.05,0,3.6,2.1,2.3);box(slab,C.ink,-5.4,2.25,0,3.8,.3,2.5);
    const rollers=[-6.4,-4.4].map(x=>{const g=at(x,2.75,0);wheel(g,C.steel,0,0,0,1.1,2.3,1.1);box(g,C.yellow,0,0,1.18,.2,1,.06);return g});
    belt(-3.4,2.6,0);
    const sheets=[0,1,2,3].map(i=>{const g=at(0,.93,0);box(g,C.white,0,0,0,1.25,.07,1.6);box(g,palette[i],0,.05,-.45,1,.02,.45);for(let j=0;j<3;j++)box(g,C.ink,0,.05,.05+j*.25,1,.02,.09);return g});
    box(slab,C.ink,5.9,2,-1.4,4.8,3.3,.22);
    const stand=Array.from({length:6},(_,i)=>card(k.world,palette[i],4.4+(i%3)*1.5,2.75-Math.floor(i/3)*1.5,-1.2,1.2,1.25));
    const writer=person(C.mint,0,2.6);
    cycle(8,(u,t)=>{
      rollers.forEach((g,i)=>g.rotation.z=(i?1:-1)*t*2.6);
      sheets.forEach((s,i)=>{const v=(u+i/4)%1;s.position.x=-3+5.4*v;s.position.y=.93+1.6*k.ramp(v,.8,1);s.rotation.x=1.2*k.ramp(v,.75,1);show(s,k.fade(v))});
      stand.forEach((c,i)=>show(c,1+.16*Math.pow(Math.max(0,Math.sin(t*1.8-i*1.05)),6)));
      walk(writer,4.6*Math.sin(t*.55),2.7,t);writer.rotation.y=Math.cos(t*.55)>0?.8:-.8;
    });
  },
  'article-types'(k,cycle){
    const {slab,C,box,cyl,cone,at,label,line,show,ramp}=k;
    // The same blocks rearrange into a news, a guide and a video layout.
    const names=['NEWS','GUIDE','VIDEO'];
    box(slab,C.ink,0,2.5,-1.6,6.4,4.6,.25);box(slab,C.white,0,2.5,-1.42,6,4.2,.08);
    const layouts=[[[0,3.9,5.2,.8],[-1.45,2.2,2.3,2],[1.35,2.8,2.5,.6],[1.35,1.7,2.5,.9]],
      [[0,4,5.2,.6],[-2.2,2.9,.8,.8],[.5,2.9,4.2,.8],[.5,1.4,4.2,1.4]],
      [[0,2.9,5.2,2.5],[-1.9,.95,1.4,.6],[0,.95,1.4,.6],[1.9,.95,1.4,.6]]];
    const blocks=[C.purple,C.mint,C.orange,C.pink].map(hue=>{const g=at(0,0,-1.2);box(g,hue,0,0,0,1,1,.14);return g});
    const play=at(0,2.9,-1);k.wheel(play,C.white,0,0,0,1.4,.1,1.4);cone(play,C.ink,.08,0,.14,.7,.7,.3).rotation.z=-Math.PI/2;
    const tabs=names.map((name,i)=>{const g=at(5.8,3.8-i*1.3,0);box(g,C.steel,0,0,0,2.6,.95,.4);const lit=at(0,0,0,g);box(lit,C.purple,0,0,.05,2.7,1.05,.42);label(g,name,0,0,.3,2.2,.6);return{g,lit}});
    const pencil=at();cyl(pencil,C.yellow,0,0,0,.35,2.2);cone(pencil,C.ink,0,-1.3,0,.35,.45).rotation.x=Math.PI;cyl(pencil,C.pink,0,1.2,0,.37,.3);
    cycle(12,(u,t)=>{
      const n=Math.floor(u*3);
      blocks.forEach((b,i)=>{const [x,y,w,h]=layouts[n][i];b.position.x+=(x-b.position.x)*.1;b.position.y+=(y-b.position.y)*.1;b.scale.x+=(w-b.scale.x)*.1;b.scale.y+=(h-b.scale.y)*.1});
      show(play,n===2?1+.1*Math.sin(t*5):.001);
      tabs.forEach((tab,i)=>{tab.lit.visible=i===n;tab.g.position.x=i===n?5.3:5.8});
      pencil.position.set(-4.6+.5*Math.sin(t*4),1.6+.9*Math.sin(t*1.3),.4);pencil.rotation.z=-.5;
    });
  },
  'article-categories'(k,cycle){
    const {slab,C,box,at,label,person,ramp,show}=k;
    // Folders fly into the drawer that matches their topic.
    const topics=[['STYLE',C.pink],['RECIPES',C.orange],['TRAVEL',C.mint]];
    box(slab,C.ink,3.6,2.3,-1.6,4.4,4.6,1.8);
    const drawers=topics.map(([name,hue],i)=>{const g=at(3.6,3.7-i*1.45,-.7);box(g,C.pale,0,0,0,3.9,1.2,.14);label(g,name,0,.1,.1,2.6,.55,{fg:'#303b69'});box(g,hue,0,-.4,.1,1.4,.14,.1);for(const s of [-1,1])box(g,hue,s*1.9,0,-.7,.1,1,1.4);return g});
    for(let i=0;i<4;i++)box(slab,C.white,-6,.15+i*.2,.6,2.6,.16,2);
    const folders=topics.map(([,hue])=>{const g=at();box(g,hue,0,0,0,1.8,1.3,.14);box(g,hue,-.45,.78,0,.8,.3,.14);box(g,C.white,0,.1,.09,1.2,.7,.02);return g});
    const librarian=person(C.purple,-3.4,-.6,1.2);
    cycle(12,(u,t)=>{
      const n=Math.floor(u*3),f=u*3-n;
      drawers.forEach((d,i)=>d.position.z=-.7+(i===n?1.4*ramp(f,.05,.3)*(1-ramp(f,.8,.98)):0));
      folders.forEach((g,i)=>{const v=ramp(f,.3,.75);g.position.set(-6+9.6*v,1.8+2.6*Math.sin(Math.PI*v)+(3.7-n*1.45-1.8)*v,.6);g.rotation.z=.4*Math.sin(v*6);show(g,i===n&&f<.8?ramp(f,.05,.2):.001)});
      librarian.rotation.y=.6*Math.sin(t*1.4);
    });
  },
  media(k,cycle){
    const {slab,C,palette,box,cyl,wheel,sphere,at,line,person,show}=k;
    // Camera on a tripod shoots a model; frames develop along a film line.
    for(const [a,b] of [[-7,-6],[-5,-6]])line(slab,C.ink,a,0,b,2.4,.6,.16);
    const cam=at(-6,2.9,.6);box(cam,C.ink,0,0,0,2,1.4,1.2);box(cam,C.purple,-.4,.9,0,.8,.45,.8);k.cone(cam,C.steel,1.3,0,0,1.2,.9).rotation.z=Math.PI/2;
    const model=person(C.pink,-1.6,0,1.4);box(slab,C.white,-.4,2.2,-2,3.6,4.4,.14);
    const flash=at(-5.2,4.3,.6);sphere(flash,C.cream,0,0,0,1,1,1);
    line(slab,C.ink,1.6,4.3,8.4,4.3,-1,.08);
    const prints=[0,1,2,3].map(i=>{const g=at(2.4+i*1.7,3.3,-1);box(g,C.ink,0,.95,0,.14,.3,.14);box(g,C.white,0,0,0,1.45,1.7,.08);box(g,palette[i],0,.14,.06,1.2,1.15,.03);sphere(g,C.yellow,.3,.4,.1,.34,.34,.08);k.cone(g,C.leaf,-.15,-.08,.1,.9,.6,.08);return g});
    const reel=at(5,1,1.6);wheel(reel,C.ink,0,0,0,2,.5,2);for(let i=0;i<6;i++)wheel(reel,C.pale,.62*Math.cos(i*1.047),.62*Math.sin(i*1.047),.28,.4,.05,.4);
    cycle(8,(u,t)=>{
      const n=Math.floor(u*4),f=u*4-n;
      show(flash,f<.18?1.6*Math.sin(Math.PI*f/.18):.001);model.rotation.y=n*.7-1+.3*k.ramp(f,.2,1);
      prints.forEach((p,i)=>{show(p,i<n?1:i===n?k.ramp(f,.2,.6):.001);p.rotation.z=.08*Math.sin(t*2+i)});
      reel.rotation.z=-t*1.5;
    });
  },
  analytics(k,cycle){
    const {C,palette,box,sphere,wheel,at,line,label,person,walk,show}=k;
    const slab=at(0,-.55,0,k.slab),screen=at(0,-.55,0);
    // A live dashboard wall: streaming line, gauge needle and a spinning share ring.
    box(slab,C.ink,0,2.6,-2,15.4,4.8,.3);
    box(slab,C.white,-4,2.6,-1.8,6.4,4,.08);box(slab,C.white,2.4,2.6,-1.8,5,4,.08);
    const points=Array.from({length:9},()=>{const g=at(0,0,0,screen);sphere(g,C.purple,0,0,0,.36,.36,.36);return g});
    const rods=Array.from({length:8},()=>{const g=at(0,0,0,screen);box(g,C.purple,0,0,0,1,.12,.08);return g});
    for(let i=0;i<9;i++)wheel(slab,i<3?C.red:i<6?C.yellow:C.mint,2.4-1.9*Math.cos(i*Math.PI/8),1.9+1.9*Math.sin(i*Math.PI/8),-1.6,.48,.1,.48);
    const needle=at(2.4,1.9,-1.45,screen);box(needle,C.ink,-.75,0,0,1.6,.16,.1);wheel(slab,C.ink,2.4,1.9,-1.45,.55,.2,.55);
    label(slab,'CONVERSION',2.4,1.1,-1.7,2.8,.45,{fg:'#303b69'});
    const donut=at(6.3,2.6,-1.6,screen);for(let i=0;i<12;i++){const a=i*Math.PI/6;box(donut,palette[Math.floor(i/3)],.95*Math.cos(a),.95*Math.sin(a),0,.52,.45,.25).rotation.z=a+Math.PI/2}
    const analyst=person(C.orange,0,1.6,1.1);
    cycle(9,(u,t)=>{
      const pos=points.map((p,i)=>{const x=-6.7+i*.68,y=2.3+i*.12+.8*Math.sin(t*1.6+i*.8);p.position.set(x,y,-1.6);return[x,y]});
      rods.forEach((r,i)=>{const [x1,y1]=pos[i],[x2,y2]=pos[i+1];r.position.set((x1+x2)/2,(y1+y2)/2,-1.65);r.scale.x=Math.hypot(x2-x1,y2-y1);r.rotation.z=Math.atan2(y2-y1,x2-x1)});
      needle.rotation.z=-Math.PI*(.5+.32*Math.sin(t*.9));donut.rotation.z=-t*.8;
      walk(analyst,-5+9*(.5+.5*Math.sin(t*.45)),1.8,t);analyst.rotation.y=Math.PI*.85;
    });
  },
  reports(k,cycle){
    const {slab,C,palette,box,wheel,at,desk,person,card,label,ramp,show}=k;
    // Pages print, stack into a bound report and the manager signs it off.
    desk(-5.8,0,3.4,C.steel);box(slab,C.ink,-5.8,1.9,0,2.4,1,1.5);box(slab,C.mint,-5,2.15,.77,.25,.18,.05);
    desk(0,.4,3.4,C.purple);
    const pages=Array.from({length:4},(_,i)=>card(k.world,palette[i+1],0,0,0,1.5,1.9));
    const cover=at(0,0,.4);box(cover,C.orange,0,0,0,2.1,.18,1.7);label(cover,'Q4 REPORT',0,.11,0,1.8,.5).rotation.x=-Math.PI/2;
    const boss=person(C.mint,5.6,-.4,1.35);desk(5.6,1.4,2.8,C.ink);const sign=k.tick(k.world,5.6,4,0,1.6);
    cycle(10,(u,t)=>{
      pages.forEach((p,i)=>{const v=ramp(u,.04+i*.11,.2+i*.11);p.position.set(-5.8+5.8*v,2.4+2*Math.sin(Math.PI*v)-.85*v+i*.06*v,.3);p.rotation.x=-Math.PI/2*ramp(v,.6,1);show(p,u>.03+i*.11&&u<.56?1:.001)});
      const bound=ramp(u,.55,.6),go=ramp(u,.68,.86);
      cover.position.set(5.6*go,1.65+1.6*Math.sin(Math.PI*go),.4+1*go);show(cover,bound*(1-ramp(u,.96,1)));
      show(sign,1.6*ramp(u,.87,.91)*(1-ramp(u,.97,1)));boss.position.y=u>.86?.25*Math.abs(Math.sin(t*6)):0;
    });
  },
  tracking(k,cycle){
    const {slab,C,box,sphere,ring,cone,at,label,ramp,show}=k;
    // A visitor's cursor crosses a web page laid on the floor; every click is counted.
    box(slab,C.ink,-2.6,.08,0,11.6,.12,7);box(slab,C.white,-2.6,.17,.3,11.2,.08,6.2);
    for(let i=0;i<3;i++)sphere(slab,[C.red,C.yellow,C.mint][i],-7.8+i*.5,.22,-3.15,.3,.1,.3);
    const spots=[[-6.2,-1.6,C.purple],[-.6,-.6,C.mint],[-4.6,1.8,C.orange],[1,2,C.pink]];
    const buttons=spots.map(([x,z,hue])=>{const g=at(x,.35,z);box(g,hue,0,0,0,2.2,.25,1);return g});
    const cursor=at();cone(cursor,C.ink,0,0,0,.8,1.3).rotation.set(Math.PI,0,-.5);
    const ripple=at();ring(ripple,C.red,0,0,0,1.6).rotation.x=Math.PI/2;
    const counts=spots.map(([,,hue],i)=>{const g=at(4.6+i*1.2,0,-1);box(g,hue,0,.5,0,.85,1,.85);return g});
    label(slab,'CLICKS',6.4,.3,.6,3,.7,{fg:'#303b69'}).rotation.x=-Math.PI/2;
    cycle(12,(u,t)=>{
      const n=Math.floor(u*4),f=u*4-n,[x,z]=spots[n],[px,pz]=spots[(n+3)%4],m=ramp(f,0,.55);
      cursor.position.set(px+(x-px)*m+.3,1.4-.55*Math.sin(Math.PI*ramp(f,.55,.75)),pz+(z-pz)*m);
      buttons.forEach((b,i)=>b.position.y=.35-(i===n&&f>.6&&f<.75?.14:0));
      ripple.position.set(x,.55,z);show(ripple,f>.62?(f-.62)*3*(1-ramp(f,.85,1)):.001);
      counts.forEach((c,i)=>c.scale.y=.4+i*.15+1.1*(i<n?1:i===n?ramp(f,.65,.9):0));
    });
  },
  'split-tests'(k,cycle){
    const {slab,C,box,sphere,wheel,cyl,ring,at,label,ramp,show}=k;
    // Version A and version B race; the winner takes the trophy.
    for(const [z,hue] of [[-1.8,C.purple],[1.6,C.orange]]){box(slab,hue,-.6,.05,z,13.4,.08,2.2);for(let x=-6;x<5;x+=1.4)box(slab,C.white,x,.1,z,.6,.02,.1)}
    for(let i=0;i<14;i++)box(slab,i%2?C.ink:C.white,5.4+(i%2)*.0,.1,-3+i*.46,.45,.04,.46);
    const racers=[['A',C.purple,-1.8],['B',C.orange,1.6]].map(([name,hue,z])=>{const g=at(-7,0,z);box(g,hue,0,1.2,0,1.9,1.5,.35);box(g,C.white,0,1.2,.2,1.55,1.15,.04);label(g,name,0,1.2,.25,1,1,{fg:'#303b69'});for(const x of [-.65,.65])wheel(g,C.ink,x,.4,0,.7,.5,.7);return g});
    const trophy=at(7.3,0,0);cyl(trophy,C.ink,0,.25,0,1.6,.5);cyl(trophy,C.yellow,0,.9,0,.35,.9);cyl(trophy,C.yellow,0,1.8,0,1.4,1.2);for(const s of [-1,1])ring(trophy,C.yellow,s*.85,1.85,0,.9);
    cycle(10,(u,t)=>{
      const a=-7+11.6*ramp(u,.06,.72),b=-7+11.6*ramp(u,.06,.9)*.9;
      racers[0].position.set(a,0,-1.8);racers[1].position.set(b,0,1.6);
      racers.forEach((r,i)=>r.position.y=u<.72?.1*Math.abs(Math.sin(t*9+i*2)):0);
      if(u>.76)racers[0].position.y=.7*Math.abs(Math.sin(t*6));
      trophy.rotation.y=t;show(trophy,u>.72?1+.35*ramp(u,.72,.82):.8);
    });
  },
  accounts(k,cycle){
    const {slab,C,box,at,desk,person,walk,label,ramp,show}=k;
    // A new teammate walks in, gets a badge and their workstation lights up.
    const desks=[-1.4,2.4,6.2].map((x,i)=>{desk(x,-1.6,2.6,C.steel);box(slab,C.ink,x,2.35,-1.8,1.9,1.35,.14);const on=at(x,2.35,-1.7);box(on,[C.mint,C.sky,C.pink][i],0,0,0,1.7,1.15,.04);return on});
    person(C.mint,-1.4,-2.9,1);person(C.sky,2.4,-2.9,1);
    box(slab,C.purple,-5.6,1,-.6,2,2,1.4);label(slab,'INVITE',-5.6,1.4,.12,1.7,.55);
    const badge=at();box(badge,C.white,0,0,0,.95,1.25,.08);box(badge,C.orange,0,.38,.06,.8,.3,.03);k.sphere(badge,C.skin,0,-.05,.06,.42,.42,.1);
    const rookie=person(C.orange,-8,1.6,1.1);const done=k.tick(k.world,6.2,4.1,-1.6,1.1);
    cycle(11,(u,t)=>{
      const x=u<.34?-8+2.4*ramp(u,0,.2):-5.6+11.8*ramp(u,.5,.8);
      walk(rookie,x,u<.5?1.6:1.6-2*ramp(u,.7,.82),u>.2&&u<.5?0:t);rookie.rotation.y=u>.8?Math.PI:.6;show(rookie,1.1*ramp(u,.01,.05)*(1-ramp(u,.96,1)));
      const give=ramp(u,.26,.44);badge.position.set(-5.6+.3*give+(x+5.3)*ramp(u,.5,.52),2.2+1.2*Math.sin(Math.PI*give)+(u>.5?.0:0),-.2+2.2*give);if(u>.5)badge.position.set(x+.6,1.4,u>.7?1.9-2*ramp(u,.7,.82):1.9);show(badge,u>.24?.9:.001);
      desks[0].visible=desks[1].visible=true;desks[2].visible=u>.83;show(done,1.1*ramp(u,.84,.9)*(1-ramp(u,.96,1)));
    });
  },
  roles(k,cycle){
    const {slab,C,box,cyl,cone,sphere,at,line,person,label,ramp,show}=k;
    // An org chart: each person receives the hat that goes with their role.
    const seats=[[0,2.4,-1.8,C.purple,'ADMIN'],[-5,.8,.6,C.mint,'MANAGER'],[5,.8,.6,C.orange,'STAFF']];
    for(const [x,h,z,hue,name] of seats){box(slab,C.pale,x,h/2,z,2.6,h,1.8);box(slab,hue,x,h+.06,z,2.8,.12,2);label(slab,name,x,h/2,z+.92,2.3,.55,{fg:'#303b69'})}
    line(slab,C.ink,0,.2,-5,.2,-.4,.14);line(slab,C.ink,0,.2,5,.2,-.4,.14);
    const people=seats.map(([x,h,z,hue])=>{const g=person(hue,x,z,1.05);g.position.y=h;return g});
    const crown=at();cyl(crown,C.yellow,0,0,0,.95,.3);for(let i=-1;i<=1;i++)cone(crown,C.yellow,i*.32,.34,0,.28,.45);
    const helmet=at();sphere(helmet,C.mint,0,0,0,1,.7,1);box(helmet,C.white,0,-.12,0,1.2,.14,1.2);
    const cap=at();sphere(cap,C.red,0,0,0,.95,.55,.95);box(cap,C.red,0,-.08,.55,.7,.1,.55);
    const hats=[crown,helmet,cap];
    cycle(9,(u,t)=>{
      hats.forEach((hat,i)=>{const [x,h,z]=seats[i],land=ramp(u,.06+i*.28,.24+i*.28);hat.position.set(x,h+2.65+3*(1-land),z);hat.rotation.y=(1-land)*8;show(hat,u>.04+i*.28?1-ramp(u,.96,1):.001);
        people[i].position.y=h+(land>=1?.22*Math.abs(Math.sin(t*5+i))*(1-ramp(u,.36+i*.28,.44+i*.28)):0)});
    });
  },
  permissions(k,cycle){
    const {slab,C,box,cyl,ring,sphere,at,person,walk,label,ramp,show}=k;
    // The barrier only lifts after the key checks out.
    box(slab,C.purple,0,1,-1.4,1.2,2,1.2);
    const arm=at(.2,1.8,-.6);for(let i=0;i<8;i++)box(arm,i%2?C.white:C.red,0,0,.4+i*.55,.28,.3,.56);
    cyl(slab,C.ink,0,2.8,-1.8,.3,2);box(slab,C.ink,0,4.1,-1.8,1.9,1,.5);
    const red=at(-.45,4.1,-1.5),green=at(.45,4.1,-1.5);sphere(red,C.red,0,0,0,.6,.6,.4);sphere(green,0x32ffaa,0,0,0,.6,.6,.4);
    const key=at();ring(key,C.yellow,-.7,0,0,1.3);box(key,C.yellow,.4,0,0,1.4,.24,.2);for(const x of [.7,1])box(key,C.yellow,x,-.3,0,.18,.4,.2);
    const lock=at(-5.6,1.6,-1.4);box(lock,C.orange,0,0,0,2.2,1.9,.8);const shackle=at(0,1.2,0,lock);ring(shackle,C.steel,0,0,0,1.7);
    const guard=person(C.ink,2,-1.4,1.15);const visitor=person(C.mint,0,0,1.1);
    label(slab,'ACCESS',5.8,1.4,-1.4,3,.9,{bg:'#303b69'});
    cycle(9,(u,t)=>{
      const x=-7+4.6*ramp(u,.02,.24)+9.6*ramp(u,.62,.94);walk(visitor,x,1.4,u>.24&&u<.62?0:t);visitor.rotation.y=.7;show(visitor,1.1*k.fade(u));
      key.position.set(x+.9+1.6*ramp(u,.28,.4),2.2,1.4-1.6*ramp(u,.28,.4));key.rotation.x=Math.PI*2*ramp(u,.38,.5);show(key,u>.26&&u<.56?1:.001);
      const open=ramp(u,.5,.62)*(1-ramp(u,.9,.98));arm.rotation.x=-1.4*open;green.visible=u>.48&&u<.94;red.visible=!green.visible;
      shackle.position.y=1.2+.5*open;guard.rotation.y=-.6*ramp(u,.24,.32)*(1-ramp(u,.9,1));
    });
  },
  profile(k,cycle){
    const {slab,C,palette,box,sphere,ring,cyl,cone,at,label,ramp,show}=k;
    // An ID card turns, achievements orbit it and the profile bar fills.
    cyl(slab,C.pale,-1.6,.2,0,4.6,.4);
    const badge=at(-1.6,2.6,0);box(badge,C.purple,0,0,0,3,3.8,.25);
    for(const s of [-1,1]){const face=at(0,0,s*.15,badge);face.rotation.y=s<0?Math.PI:0;sphere(face,C.skin,0,.8,0,1.1,1.15,.2);sphere(face,C.ink,0,1.25,.02,1.2,.55,.2);sphere(face,C.mint,0,-.2,0,1.8,.9,.2);box(face,C.white,0,-1,.05,2.3,.22,.06);box(face,C.pale,0,-1.4,.05,1.6,.18,.06)}
    const awards=[C.yellow,C.orange,C.pink,C.sky].map(hue=>{const g=at();k.wheel(g,hue,0,0,0,.9,.18,.9);box(g,C.white,0,0,.11,.36,.36,.05).rotation.z=Math.PI/4;return g});
    box(slab,C.ink,5,1.4,.6,5.4,.8,.4);const bar=at(2.5,1.4,.83);box(bar,C.mint,2.5,0,0,5,.55,.08);
    label(slab,'PROFILE STRENGTH',5,2.5,.6,5,.6,{fg:'#303b69'});const done=k.tick(k.world,5,3.9,.6,1.4);
    cycle(9,(u,t)=>{
      badge.rotation.y=Math.PI*2*ramp(u,.02,.3);badge.position.y=2.6+.12*Math.sin(t*2);
      awards.forEach((g,i)=>{const a=t*1.1+i*Math.PI/2;g.position.set(-1.6+2.9*Math.sin(a),2.6+.7*Math.sin(a*2),1.7*Math.cos(a));show(g,ramp(u,.3+i*.07,.36+i*.07))});
      bar.scale.x=Math.max(.001,.25+.75*ramp(u,.55,.82));show(done,1.4*ramp(u,.83,.88)*(1-ramp(u,.96,1)));
    });
  },
  workspaces(k,cycle){
    const {slab,C,box,cyl,cone,ring,at,label,ramp,show}=k;
    // Flip the switch and a different store rises into the spotlight.
    const stores=[['NOVA',-5.4,C.purple],['LOTUS',0,C.pink],['NEW',5.4,C.mint]].map(([name,x,hue],i)=>{
      cyl(slab,C.pale,x,.12,-.6,4,.24);const g=at(x,0,-.6);
      if(i<2){box(g,C.white,0,1,0,2.8,2,2);box(g,hue,0,2.2,0,3.1,.45,2.3);label(g,name,0,1.45,1.02,2.3,.6,{fg:'#303b69'});box(g,C.ink,0,.5,1.02,.7,1,.04)}
      else{for(const s of [-1,1])for(const d of [-1,1])box(g,C.steel,s*1.3,1,d*.9,.14,2,.14);box(g,hue,0,2.1,0,2.9,.16,2.1);box(g,C.white,0,.7,0,1.8,1.2,1.4);label(g,'+',0,3,0,1.2,1.2,{fg:'#08baa5'})}
      const halo=at(x,.32,-.6);ring(halo,hue,0,0,0,5).rotation.x=Math.PI/2;return{g,halo,x};
    });
    box(slab,C.ink,0,.3,2.8,8,.6,.8);
    const knob=at(-5.4,.9,2.8);cyl(knob,C.orange,0,0,0,1,.7);
    cycle(12,(u,t)=>{
      const n=Math.floor(u*3),f=u*3-n,from=stores[(n+2)%3].x;
      knob.position.x=from+(stores[n].x-from)*ramp(f,0,.25);
      stores.forEach((s,i)=>{const lift=i===n?ramp(f,.2,.45):i===(n+2)%3?1-ramp(f,0,.25):0;s.g.position.y=1.1*lift;s.g.rotation.y=i===n?.25*Math.sin(t*2):0;show(s.halo,lift>.05?.6+.4*lift:.001)});
    });
  },
  'workspace-settings'(k,cycle){
    const {slab,C,box,cyl,at,person,label,line,ramp,show}=k;
    // The storefront gets repainted, renamed and switched on.
    box(slab,C.white,-1,1.8,-1.6,7,3.6,1.2);box(slab,C.ink,-1,1,-.95,1.6,2,.1);for(const x of [-3.2,1.2])box(slab,C.sky,x,1.3,-.95,1.6,1.3,.08);
    const awnings=[C.purple,C.orange,C.mint].map(hue=>{const g=at(-1,2.55,-.6);for(let i=-7;i<=7;i++)box(g,i%2?C.white:hue,i*.48,0,0,.48,.45,.9);return g});
    const signs=['STUDIO','MARKET','OUTLET'].map(name=>{const g=at(-1,3.5,-.9);label(g,name,0,0,0,3.6,.7,{bg:'#303b69'});return g});
    for(const s of [-1,1])line(slab,C.brown,-6.2+s*.6,0,-6.2,3.4,0,.18);for(let i=1;i<5;i++)box(slab,C.brown,-6.2,i*.62,0,1.1-i*.18,.1,.14);
    const painter=person(C.yellow,-5.6,0,.85);const roller=at();box(roller,C.steel,0,-.5,0,.1,1,.1);const tips=[C.purple,C.orange,C.mint].map(hue=>{const g=at(0,0,0,roller);k.wheel(g,hue,0,0,0,.45,1,.45);return g});
    const toggles=[0,1,2].map(i=>{box(slab,C.ink,5.8,3.2-i*1.1,-.8,2.6,.85,.3);const on=at(5.8,3.2-i*1.1,-.62);box(on,C.mint,0,0,0,2.4,.66,.06);const knob=at(5.2,3.2-i*1.1,-.45);k.wheel(knob,C.white,0,0,0,.72,.2,.72);return{on,knob}});
    cycle(12,(u,t)=>{
      const n=Math.floor(u*3),f=u*3-n;
      awnings.forEach((a,i)=>{a.visible=i===n;a.scale.x=Math.max(.001,ramp(f,.02,.3))});
      signs.forEach((s,i)=>{s.visible=i===n;s.rotation.x=(1-ramp(f,.3,.5))*Math.PI/2});
      tips.forEach((tip,i)=>tip.visible=i===n);
      painter.position.y=1.1;roller.position.set(-4.6+.5*Math.sin(t*4),2.6+.35*Math.sin(t*2),.2);roller.rotation.z=-.9;
      toggles.forEach((s,i)=>{const on=ramp(f,.45+i*.14,.55+i*.14);s.on.visible=on>.5;s.knob.position.x=5.2+1.2*on});
    });
  },
  'audit-log'(k,cycle){
    const {slab,C,box,wheel,cyl,at,belt,label,card,ramp,show}=k;
    // Every change rides under the stamp, gets a time, and lands in the archive.
    belt(-8,3,.8);
    wheel(slab,C.ink,-5,3.2,-1.6,3,.3,3);wheel(slab,C.white,-5,3.2,-1.4,2.6,.08,2.6);for(let i=0;i<12;i++)wheel(slab,C.ink,-5+1.05*Math.sin(i*.524),3.2+1.05*Math.cos(i*.524),-1.34,.12,.04,.12);
    const hands=[[.7,.14,C.red],[1,.08,C.ink]].map(([len,w,hue])=>{const g=at(-5,3.2,-1.28);box(g,hue,0,len/2,0,w,len,.04);return g});
    const stamp=at(-.8,3.6,.8);cyl(stamp,C.brown,0,.7,0,.5,1);cyl(stamp,C.brown,0,1.3,0,.95,.35);box(stamp,C.red,0,0,0,1.6,.4,1.2);
    for(const s of [-1,1])box(slab,C.steel,-.8+s*1.3,1.8,-.2,.2,3.6,.2);
    const slips=[0,1,2].map(()=>{const g=at();box(g,C.white,0,0,0,1.5,.08,1.2);for(let j=0;j<3;j++)box(g,C.steel,-.1,.06,-.35+j*.3,1,.02,.08);const mark=at(.35,.07,.2,g);cyl(mark,C.red,0,0,0,.55,.04);return{g,mark}});
    box(slab,C.purple,6,1.6,0,3,3.2,2);const drawer=at(6,2.3,1.05);box(drawer,C.pale,0,0,0,2.5,1,.14);label(drawer,'ARCHIVE',0,0,.1,2.2,.55,{fg:'#303b69'});
    cycle(9,(u,t)=>{
      hands[0].rotation.z=-t*.5;hands[1].rotation.z=-t*3;
      let press=0,open=0;
      slips.forEach((s,i)=>{const v=(u*1+i/3)%1,x=-7.4+9.6*ramp(v,0,.3)*.69+9.6*.31*ramp(v,.45,.72),fly=ramp(v,.75,.95);
        s.g.position.set(x+(6-x)*fly,.95+2.6*Math.sin(Math.PI*fly*.8),.8+.3*fly);s.mark.visible=v>.38;show(s.g,k.fade(v));
        if(v>.3&&v<.45)press=Math.sin(Math.PI*(v-.3)/.15);if(v>.72)open=Math.max(open,Math.sin(Math.PI*(v-.72)/.28))});
      stamp.position.y=3.6-2.45*press;drawer.position.z=1.05+1.1*open;
    });
  },
  settings(k,cycle){
    const {slab,C,box,cyl,sphere,wheel,at,line,label,ramp,show,person}=k;
    // A mixing console: sliders, dials and a day/night switch being tuned.
    box(slab,C.ink,-2.4,.55,.2,11,1.1,4.6);box(slab,C.steel,-2.4,1.15,.2,10.6,.1,4.2);
    const sliders=[0,1,2,3].map(i=>{const x=-6.8+i*1.2;box(slab,C.ink,x,1.23,.2,.18,.06,3);const g=at(x,1.45,0);box(g,[C.mint,C.orange,C.pink,C.sky][i],0,0,0,.75,.4,.45);return g});
    const dials=[0,1].map(i=>{const x=-1.2+i*2.2;const g=at(x,1.5,-.7);cyl(g,C.white,0,0,0,1.5,.6);box(g,C.purple,0,.33,-.45,.18,.08,.6);return g});
    const keys=[0,1,2].map(i=>{const g=at(-1.4+i*1.4,1.4,1.4);box(g,[C.yellow,C.mint,C.red][i],0,0,0,1,.4,.8);return g});
    box(slab,C.ink,6,3,-1.4,3.6,1.7,.4);const day=at(6,3,-1.18),night=at(6,3,-1.17);box(day,C.sky,0,0,0,3.3,1.4,.03);box(night,0x232354,0,0,0,3.3,1.4,.03);
    const orb=at(5.1,3,-.95);sphere(orb,C.yellow,0,0,0,1.15,1.15,.5);
    const moon=at(5.1,3,-.93);sphere(moon,C.white,0,0,0,1.15,1.15,.5);sphere(moon,0x232354,.3,.2,.2,.8,.8,.4);
    label(slab,'THEME',6,1.7,-1.4,2.4,.55,{fg:'#303b69'});const user=person(C.orange,4.4,1.4,1.2);
    cycle(10,(u,t)=>{
      sliders.forEach((s,i)=>s.position.z=.2+1.2*Math.sin(u*Math.PI*4+i*1.6)*(u<.4?1:.3));
      dials.forEach((d,i)=>d.rotation.y=(i?-1:1)*Math.PI*2*ramp(u,.33,.66));
      keys.forEach((key,i)=>key.position.y=1.4-.2*(u>.66&&Math.floor(t*3)%3===i?1:0));
      const dark=ramp(u,.66,.76)*(1-ramp(u,.94,1));night.visible=moon.visible=dark>.5;day.visible=orb.visible=!night.visible;
      orb.position.x=moon.position.x=5.1+1.8*dark;user.rotation.y=-.9+.4*Math.sin(t*2);
    });
  }
};
