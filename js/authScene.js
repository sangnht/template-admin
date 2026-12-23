import {authStyle,drawAuthStage} from './authScenes3d.js';
// The authentication routes share the same canvas, camera and character rig.
export function drawAuth(T,renderer,stage,signal){
  const style=authStyle();
  if(style!=='courier')return drawAuthStage(style,T,renderer,stage,signal);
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
  // The pilot rides a courier pod. Its contrail follows the nozzle in world space.
  const ship=group(world),orbit=group(world);
  ship.add(bot);bot.scale.setScalar(.58);bot.position.set(-.15,.57,0);
  const pod=group(ship,0,-.23,0);
  ball(pod,white,.05,0,0,2.12,.74,.91);
  ball(pod,0xff5738,1.43,.015,0,.86,.605,.76);
  ball(pod,0x4647dc,-.2,-.24,.22,1.72,.53,.87);
  for(const z of [-1,1]){
    const fin=rounded(pod,0xff664d,-1.36,.12,z*.44,.48,1.06,.17,.2);
    fin.rotation.z=.64;
    for(let i=0;i<3;i++)ball(pod,mint,-.56+.48*i,-.18,z*.99,.115,.115,.085,true);
  }
  const nozzle=mesh(pod,new T.CylinderGeometry(.47,.4,.52,32),navy,-1.97,0,0);
  nozzle.rotation.z=Math.PI/2;
  mesh(pod,new T.TorusGeometry(.39,.075,12,36),mint,-2.22,0,0,true).rotation.y=Math.PI/2;
  const flame=group(pod,-2.17,0,0);
  ball(flame,0xff712d,-.67,0,0,.84,.34,.32,true);
  ball(flame,0xffec79,-.38,0,.15,.62,.23,.24,true);
  const saturn=group(orbit,2.26,2.48,-4);
  ball(saturn,0xff8161,0,0,0,.81);
  for(let i=0;i<3;i++)mesh(saturn,new T.TorusGeometry(1.04+i*.115,.046,8,60),[gold,0xffcd84,white][i],0,0,0).rotation.x=1.32;
  saturn.rotation.z=.39;
  const planet=group(orbit,-1,-7.3,-6);
  ball(planet,0x4842bf,0,0,0,5.35);
  mesh(planet,new T.TorusGeometry(5.36,.035,8,128),0x61f4ff,0,0,0,true);
  const skyline=group(planet);
  const box=new T.BoxGeometry();
  for(let i=0;i<64;i++){
    const block=group(skyline);block.rotation.z=i*Math.PI/32;
    const h=.22+.68*(.5+.5*Math.sin(i*13.7)),w=.23+.21*(i%3)/2;
    mesh(block,box,[0x4331b0,0x9179ff,0x4867da,0x302697][i%4],0,5.15+h/2,0).scale.set(w,h,.45);
    for(let j=0;j<Math.floor(h*5);j++)mesh(block,box,j%2?mint:0xffeda0,0,5.27+j*.19,.24,true).scale.set(w*.55,.068,.02);
  }
  // Batch static city blocks and lights by material; rotate the entire skyline as one.
  const batches=new Map();
  skyline.updateMatrixWorld(true);
  const local=new T.Matrix4().copy(skyline.matrixWorld).invert();
  skyline.traverse(o=>{
    if(!o.isMesh)return;
    if(!batches.has(o.material))batches.set(o.material,[]);
    batches.get(o.material).push(new T.Matrix4().multiplyMatrices(local,o.matrixWorld));
  });
  skyline.clear();
  for(const [material,matrices] of batches){
    const batch=new T.InstancedMesh(box,material,matrices.length);
    matrices.forEach((m,i)=>batch.setMatrixAt(i,m));
    skyline.add(batch);
  }
  const flightPath=group(world);
  const trails=Array.from({length:75},(_,i)=>{
    const streak=mesh(flightPath,box,[0x91eaff,0xffffff,0xf4a7ff][i%3],0,0,-5+i%3,true);
    streak.rotation.z=.23;return streak;
  });
  const cargo=Array.from({length:3},(_,i)=>{
    const g=group(orbit);
    rounded(g,[0xff9754,0xff4b83,0x36c8c2][i],0,0,0,.54,.48,.55,.07);
    rounded(g,0xffedb5,0,0,0,.11,.55,.58,.03);
    rounded(g,0xffedb5,0,0,0,.58,.095,.59,.03);return g;
  });
  const stars=Array.from({length:27},(_,i)=>{
    const s=group(orbit),c=[mint,gold,white,0xbcb5ff][i%4];
    if(i%4===0){
      ball(s,c,0,0,0,.055,.21,.055,true);ball(s,c,0,0,0,.16,.055,.055,true);
    }else ball(s,c,0,0,0,i%3?.047:.11);
    return s;
  });
  // Sign-up adds balloons; password recovery adds a key and a flying envelope.
  const balloons=group(world),recovery=group(world),key3d=group(recovery),mail=group(recovery);
  const balloonSet=[0xff6f91,0xffd45c,0x56f8bb,0x6ab8ff].map((c,i)=>{
    const g=group(balloons);ball(g,c,0,0,0,.36,.45,.36);mesh(g,box,white,0,-.78,0).scale.set(.018,.66,.018);return g;
  });
  mesh(key3d,new T.TorusGeometry(.3,.11,12,32),gold,-.42,0,0);
  rounded(key3d,gold,.24,0,0,.95,.17,.2,.07);rounded(key3d,gold,.46,-.2,0,.14,.3,.2,.05);rounded(key3d,gold,.68,-.17,0,.14,.24,.2,.05);
  rounded(mail,white,0,0,0,1.12,.74,.16,.09);
  for(const sign of [-1,1])mesh(mail,box,blue,sign*.25,.11,.11,true).scale.set(.62,.055,.03),mail.children.at(-1).rotation.z=sign*.5;
  let joining=0,recovering=0;
  const screen=stage.closest('#login-screen'),host=stage.parentElement;
  const compact=matchMedia('(pointer:coarse), (max-width:760px)');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const pause=stage.querySelector('.auth-pause'),boost=stage.querySelector('.auth-boost');
  stage.prepend(canvas);canvas.setAttribute('aria-hidden','true');
  let roll=0,distance=0,tilt=0,x=0,y=0,cover=0,mode=0,burst=0,time=0,last=0,raf=0,paused=false,visible=true;
  const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal});
  function frame(now){
    raf=0;
    if(signal.aborted||!visible||document.hidden)return;
    if(!paused&&!motion.matches&&now-last<1000/(compact.matches&&!burst?30:60)-1){wake();return}
    const dt=Math.min(.05,(now-last)/1000);last=now;
    const still=motion.matches||paused,blend=still?1:1-Math.exp(-dt*8);
    if(!still)time+=dt;
    if(motion.matches){time=0;x=y=0}
    mode+=((host.dataset.auth==='signup'?1:0)-mode)*blend;
    joining+=((host.dataset.auth==='signup'?1:0)-joining)*blend;
    recovering+=((['forgot-password','magic-link','account'].includes(host.dataset.auth)?1:0)-recovering)*blend;
    cover+=((screen.querySelector('input[type=password]:focus')?1:0)-cover)*blend;
    burst=still?0:Math.max(0,burst-dt*.68);
    const jump=Math.sin(Math.PI*burst),wave=Math.sin(time*2.1);
    if(!still)roll=Math.max(0,roll-dt*.72);
    const loop=roll>0?Math.PI*2*(1-roll*roll*(3-2*roll)):0;
    distance+=still?0:dt*(.31+jump*3.7);
    tilt+=(x*.12-tilt)*blend;
    ship.position.set(.26+.31*Math.sin(time*1.1)+jump*.48,.08+.31*wave-y*.35+jump*.42,0);
    ship.rotation.set(.06+tilt+loop,.22-.4*mode,.23+.09*Math.cos(time*2)+tilt+jump*.24);
    ship.scale.setScalar(.97+.15*jump);
    bot.position.y=.57+wave*.046;
    flame.scale.x=.69+.14*Math.sin(time*21)+jump*1.8;
    skyline.rotation.z=distance*.26;
    planet.position.x=-1.35+mode*2.7;
    saturn.position.set(2.18-4.36*mode,2.44+wave*.15+.6*Math.sin(Math.PI*mode),-4);
    saturn.rotation.z=.39+wave*.13;
    flightPath.rotation.z=.075*wave;
    trails.forEach((line,i)=>{
      const u=(i*.618+distance*(1+i%4*.23))%1;
      line.position.x=6-12*u;
      line.position.y=(i*4.81%10)-5+line.position.x*.23;
      line.scale.set(.02+(i%4)*.015+jump*(.24+i%6*.28),.012+(i%3)*.005,.01);
    });
    cargo.forEach((g,i)=>{
      const a=i*2.094+distance*.75;
      g.position.set(3.07*Math.cos(a),2.1*Math.sin(a)+.26,-2);
      g.rotation.set(.31,time*.63+i,.3*Math.cos(a));
    });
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
    stars.forEach((s,i)=>{
      const a=i*2.4+time*.066+mode*.58,r=2.5+(i%5)*.21+jump*.48;
      s.position.set(r*Math.cos(a),.91*r*Math.sin(a),Math.sin(a*3)*.8-.7);
      s.rotation.z=a+time*.4;s.scale.setScalar(.8+.24*Math.sin(i+time*2)+jump*.6);
    });
    balloons.visible=joining>.01;recovery.visible=recovering>.01;
    balloonSet.forEach((g,i)=>{
      const u=(i*.27+time*.085)%1;
      g.position.set([-2.5,-1.6,1.7,2.6][i]+.18*Math.sin(time*1.4+i),-4.4+9*u,i%2?1:-1.5);
      g.rotation.z=.12*Math.sin(time*1.7+i);g.scale.setScalar(joining);
    });
    key3d.position.set(-1.9,2.05+.18*wave,.8);key3d.rotation.set(.1,time*1.5,.45);key3d.scale.setScalar(recovering*1.15);
    mail.position.set(2.05*Math.cos(time*.7),-1.9+.5*Math.sin(time*1.4),1.6);mail.rotation.set(.1,.35*Math.sin(time),.16*Math.cos(time*.7));
    mail.scale.setScalar(recovering);
    renderer.render(scene,camera);
    if(!still)wake();
  }
  function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(frame)}
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio,compact.matches?1.25:1.65);
    if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
    renderer.setSize(w,h,false);
    const half=Math.max(3.85,3.36*w/h);
    Object.assign(camera,{left:-half,right:half,top:half*h/w,bottom:-half*h/w});camera.updateProjectionMatrix();wake();
  }
  listen(screen,'pointermove',e=>{
    if(motion.matches||paused||e.pointerType!=='mouse')return;
    const r=stage.getBoundingClientRect();
    x=Math.max(-1,Math.min(1,2*(e.clientX-r.left)/r.width-1));y=Math.max(-1,Math.min(1,2*(e.clientY-r.top)/r.height-1));
  });
  listen(screen,'pointerleave',()=>{x=y=0});
  function launch(){
    if(motion.matches)return;
    paused=false;burst=roll=1;update();
  }
  listen(canvas,'click',launch);listen(boost,'click',launch);
  for(const type of ['focusin','focusout','input'])listen(screen,type,wake);
  const transition=new MutationObserver(()=>{burst=1;wake()});
  transition.observe(host,{attributes:true,attributeFilter:['data-auth']});
  const size=new ResizeObserver(resize);size.observe(stage);
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()});observer.observe(stage);
  function update(){
    pause.hidden=boost.hidden=motion.matches;
    pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Play animation':'Pause animation');wake();
  }
  listen(pause,'click',()=>{paused=!paused;update()});listen(motion,'change',update);
  listen(document,'visibilitychange',wake);listen(canvas,'webglcontextrestored',resize);
  resize();update();
  return ()=>{
    cancelAnimationFrame(raf);size.disconnect();observer.disconnect();transition.disconnect();canvas.remove();
    const geo=new Set();scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)geo.add(o.geometry)});
    geo.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());renderer.renderLists.dispose();
  };
}
