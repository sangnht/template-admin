// The authentication routes share the same canvas, camera and character rig.
export function drawAuth(T,renderer,stage,signal){
  const canvas=renderer.domElement,scene=new T.Scene();
  const camera=new T.OrthographicCamera(-4,4,4,-4,.1,100);
  camera.position.set(0,1.4,15);camera.lookAt(0,0,0);
  const key=new T.DirectionalLight(0xfff3de,2.45),rim=new T.DirectionalLight(0x95e9ff,3);
  key.position.set(-5,8,6);rim.position.set(4,5,-6);
  scene.add(key,rim,new T.HemisphereLight(0xe9f1ff,0xa39cff,1.9));
  const mint=0x56f8bb,white=0xf8f6ff,navy=0x111534,blue=0x6964ff,gold=0xffad30;
  const sphere=new T.SphereGeometry(1,40,24),mats=new Map();
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  function mesh(parent,geo,c,x,y,z,lit=false){
    const id=c+'-'+lit;
    if(!mats.has(id))mats.set(id,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.27,metalness:c===gold ? .42 : .08}));
    const m=new T.Mesh(geo,mats.get(id));parent.add(m);m.position.set(x,y,z);return m;
  }
  function ball(parent,c,x,y,z,w,h=w,d=w,lit=false){
    const m=mesh(parent,sphere,c,x,y,z,lit);m.scale.set(w,h,d);return m;
  }
  function rounded(parent,c,x,y,z,w,h,d,r){
    const a=w/2-r,b=h/2-r,s=new T.Shape();
    s.moveTo(-a,-h/2);s.lineTo(a,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-b);
    s.lineTo(w/2,b);s.quadraticCurveTo(w/2,h/2,a,h/2);s.lineTo(-a,h/2);
    s.quadraticCurveTo(-w/2,h/2,-w/2,b);s.lineTo(-w/2,-b);s.quadraticCurveTo(-w/2,-h/2,-a,-h/2);
    const bevel=Math.min(.14,d*.36);
    return mesh(parent,new T.ExtrudeGeometry(s,{depth:d-2*bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:6,curveSegments:12}).center(),c,x,y,z);
  }
  const world=group(scene),bot=group(world,0,.02),head=group(bot,0,.49);
  rounded(head,white,0,0,0,2.98,2.14,1.72,.91);
  rounded(head,navy,0,-.035,.86,2.67,1.72,.35,.78);
  const eyes=group(head,0,0,1.06),hands=[],leaves=[];
  for(const sign of [-1,1]){
    ball(eyes,0x76ffea,sign*.57,.04,0,.115,.255,.055,true);
    ball(eyes,white,sign*.57-.02,.176,.05,.045,.052,.018,true);
    ball(head,0xff809e,sign*.94,-.25,1.04,.15,.063,.032,true);
    ball(head,blue,sign*1.59,0,0,.29,.55,.54);
    ball(head,mint,sign*1.79,0,.05,.13,.34,.32);
    const leaf=ball(head,sign===1?mint:0x98ed49,sign*.32,1.61,0,.22,.51,.22);
    leaf.rotation.z=-sign*1.01;leaves.push(leaf);
    const hand=group(bot,sign*1.24,-.98,.28);
    ball(hand,blue,0,-.21,0,.31,.25,.34);
    ball(hand,white,0,.1,0,.37,.45,.4);
    ball(hand,white,-sign*.27,.02,.12,.18,.21,.21);
    hands.push(hand);
    ball(bot,blue,sign*.46,-1.84,.08,.4,.23,.51);
  }
  mesh(head,new T.TorusGeometry(.19,.035,10,32,Math.PI),mint,0,-.19,1.08,true).rotation.z=Math.PI;
  ball(head,mint,0,1.34,0,.06,.22,.06);
  ball(bot,white,0,-1.08,0,1.04,.94,.81);
  rounded(bot,blue,0,-1.09,.78,.78,.46,.11,.2);
  for(let i=0;i<3;i++)ball(bot,mint,(i-1)*.19,-1.08,.86,.055,.055,.04,true);
  const platform=group(world,0,-2.53,0);platform.rotation.x=.15;
  for(const [y,r,h,c] of [[0,1.94,.21,blue],[.13,1.89,.065,mint],[.23,1.84,.16,white]]){
    mesh(platform,new T.CylinderGeometry(r,r,h,72),c,0,y,0);
  }
  const shadow=ball(platform,0xb6b4ed,0,.31,0,1.24,.025,.76);
  const halo=mesh(world,new T.TorusGeometry(3.16,.021,8,144),0xafaaff,0,0,-3.6,true);
  halo.rotation.set(1.18,.12,-.3,'ZXY');
  const orbit=group(world);
  const pass=group(orbit,-2.47,1.32,.14),gift=group(orbit,2.33,-1.29,.86);
  rounded(pass,gold,0,0,0,.92,.75,.29,.18);
  mesh(pass,new T.TorusGeometry(.28,.082,16,40),white,0,.42,0);
  ball(pass,navy,0,.05,.17,.095);ball(pass,navy,0,-.06,.17,.055,.11,.04);
  rounded(gift,0xff6956,0,0,0,1.02,.87,.95,.1);
  rounded(gift,0xff8b73,0,.33,0,1.13,.2,1.05,.075);
  rounded(gift,gold,0,0,.04,.21,.99,1.04,.04);
  for(const sign of [-1,1])mesh(gift,new T.TorusGeometry(.18,.06,12,32),gold,sign*.17,.62,0).rotation.z=sign*.6;
  const stars=Array.from({length:27},(_,i)=>{
    const s=group(orbit),c=[mint,gold,white,0xbcb5ff][i%4];
    if(i%4===0){
      ball(s,c,0,0,0,.055,.21,.055,true);ball(s,c,0,0,0,.16,.055,.055,true);
    }else ball(s,c,0,0,0,i%3?.047:.11);
    return s;
  });
  const screen=stage.closest('#login-screen'),host=stage.parentElement;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const pause=stage.querySelector('button');
  stage.prepend(canvas);canvas.setAttribute('aria-hidden','true');
  let x=0,y=0,cover=0,mode=0,burst=0,time=0,last=0,raf=0,paused=false,visible=true;
  const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal});
  function frame(now){
    raf=0;
    if(signal.aborted||!visible||document.hidden)return;
    if(!paused&&!motion.matches&&now-last<1000/65){wake();return}
    const dt=Math.min(.05,(now-last)/1000);last=now;
    const still=motion.matches||paused,blend=still?1:1-Math.exp(-dt*8);
    if(!still)time+=dt;
    if(motion.matches){time=0;x=y=0}
    mode+=((host.dataset.auth==='signup'?1:0)-mode)*blend;
    cover+=((screen.querySelector('input[type=password]:focus')?1:0)-cover)*blend;
    burst=still?0:Math.max(0,burst-dt*1.18);
    const jump=Math.sin(Math.PI*burst),wave=Math.sin(time*2.1);
    bot.position.y=wave*.105+jump*.36;
    bot.rotation.y=-.18+.36*mode+x*.23+Math.sin(mode*Math.PI)*.52;
    head.rotation.z=.055*Math.sin(time*1.5)+.11*jump;
    head.rotation.x=-.05+y*.14;
    eyes.position.x=x*.14;eyes.position.y=-y*.1;
    eyes.scale.y=still?1:1-.95*Math.pow(Math.max(0,Math.sin(time*1.63)),90);
    hands.forEach((hand,i)=>{
      const sign=i?1:-1,raised=i?1-mode:mode;
      hand.position.set(sign*((1.19+.63*raised)*(1-cover)+.63*cover),(-1.1+raised*(1.07+wave*.21))*(1-cover)+cover*.5,.56+cover*.99);
      hand.rotation.z=-sign*((.4+raised*.34*Math.sin(time*4))*(1-cover)+cover*.12);
      leaves[i].rotation.z=-sign*(1+wave*.09+jump*.3);
    });
    shadow.scale.x=1.19-wave*.12-jump*.26;
    pass.position.y=1.25+wave*.16+mode*.36;pass.rotation.set(.2,time*.56,-.36);
    gift.position.y=-1.12+mode*2.63-wave*.11;gift.rotation.set(.3,-.42+wave*.25,.18+mode*.32);
    gift.position.x=2.47+mode*.12;gift.scale.setScalar(.85+mode*.11);
    halo.rotation.z=-.34+mode*.72+wave*.055;
    stars.forEach((s,i)=>{
      const a=i*2.4+time*.066+mode*.58,r=2.5+(i%5)*.21+jump*.48;
      s.position.set(r*Math.cos(a),.91*r*Math.sin(a),Math.sin(a*3)*.8-.7);
      s.rotation.z=a+time*.4;s.scale.setScalar(.8+.24*Math.sin(i+time*2)+jump*.6);
    });
    renderer.render(scene,camera);
    if(!still)wake();
  }
  function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(w,h,false);
    const half=Math.max(3.85,3.36*w/h);
    Object.assign(camera,{left:-half,right:half,top:half*h/w,bottom:-half*h/w});camera.updateProjectionMatrix();wake();
  }
  listen(screen,'pointermove',e=>{
    if(motion.matches||paused)return;
    const r=stage.getBoundingClientRect();
    x=Math.max(-1,Math.min(1,2*(e.clientX-r.left)/r.width-1));y=Math.max(-1,Math.min(1,2*(e.clientY-r.top)/r.height-1));
  });
  listen(screen,'pointerleave',()=>{x=y=0});
  listen(canvas,'click',()=>{burst=1;wake()});
  for(const type of ['focusin','focusout','input'])listen(screen,type,wake);
  const transition=new MutationObserver(()=>{burst=1;wake()});
  transition.observe(host,{attributes:true,attributeFilter:['data-auth']});
  const size=new ResizeObserver(resize);size.observe(stage);
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()});observer.observe(stage);
  function update(){
    pause.hidden=motion.matches;
    pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Play animation':'Pause animation');wake();
  }
  listen(pause,'click',()=>{paused=!paused;update()});listen(motion,'change',update);
  listen(document,'visibilitychange',wake);listen(canvas,'webglcontextrestored',resize);
  resize();update();
  return ()=>{
    cancelAnimationFrame(raf);size.disconnect();observer.disconnect();transition.disconnect();canvas.remove();
    const geo=new Set();scene.traverse(o=>{if(o.geometry)geo.add(o.geometry)});
    geo.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());renderer.renderLists.dispose();
  };
}
