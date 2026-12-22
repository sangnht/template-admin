if(window.gsap){gsap.registerPlugin(ScrollTrigger,Flip)}
const compact=matchMedia('(pointer:coarse), (max-width:760px)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function countUp(el,end,{prefix='',suffix='',decimals=0,duration=1.2}={}){
  if(!el)return;
  const number=new Intl.NumberFormat('en-US',{minimumFractionDigits:decimals,maximumFractionDigits:decimals});
  const value={n:0};
  function paint(n){
    const text=prefix+number.format(n)+suffix;
    if(el.textContent!==text)el.textContent=text;
  }
  if(!window.gsap||reduced.matches){paint(end);return}
  let last=0;
  const tween=gsap.to(value,{n:Number(end),duration:compact.matches ? .65 : duration,ease:'power2.out',
    onUpdate(){
      if(!el.isConnected){tween.kill();return}
      const now=performance.now();
      if(compact.matches&&now-last<32)return;
      last=now;paint(value.n);
    },onComplete:()=>paint(end)});
}
function enterCascade(selector='.enter-item'){if(!window.gsap||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const theme=document.documentElement.dataset.template;
if(compact.matches){
  // Avoid compositing an entire multi-screen table as one animated texture.
  document.querySelectorAll(selector).forEach((el,i)=>{
    if(el.matches('.table-card,.company-grid')||i>4)return;
    el.animate([{opacity:.6,transform:'translateY(6px)'},{opacity:1,transform:'none'}],
      {duration:220,delay:i*24,easing:'ease-out',fill:'backwards'});
  });
  return;
}
if(theme==='depth'||theme==='motion'){
  const start=theme==='depth'?{transformPerspective:950,rotationX:-14,z:-55,y:13}:{scale:.94,rotation:-1.6,y:18};
  gsap.fromTo(selector,{...start,opacity:0},{rotationX:0,rotation:0,z:0,y:0,opacity:1,scale:1,duration:.58,stagger:.045,ease:theme==='depth'?'power3.out':'back.out(1.8)',clearProps:'transform,opacity'});
  return;
}
gsap.fromTo(selector,{y:16,opacity:0,scale:.985},{y:0,opacity:1,scale:1,duration:.55,stagger:.06,ease:'back.out(1.35)',clearProps:'all'})}
function fillBars(){if(window.gsap&&!matchMedia('(prefers-reduced-motion: reduce)').matches)gsap.fromTo('.funnel-fill',{scaleX:0,transformOrigin:'left center'},{scaleX:1,duration:.9,stagger:.08,ease:document.documentElement.dataset.template==='motion'?'bounce.out':'power3.out'})}
function mascotMood(mood='hello'){const m=document.querySelector('.mascot');if(!m||!window.gsap||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const poses={hello:{rotation:5,y:-4},happy:{rotation:-7,y:-11,scale:1.1},saved:{rotation:3,y:-5},idle:{rotation:0,y:0,scale:1}};gsap.to(m,{...poses[mood]||poses.idle,duration:.38,ease:'back.out(2)',yoyo:mood==='hello'||mood==='happy'||mood==='saved',repeat:mood==='hello'?1:0})}
function celebrate(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;if(window.confetti){const end=Date.now()+850;const colors=['#c9f178','#ff937d','#a798ed','#ffd77c','#85d5a0'];(function frame(){confetti({particleCount:4,angle:60,spread:65,origin:{x:0,y:.72},colors});confetti({particleCount:4,angle:120,spread:65,origin:{x:1,y:.72},colors});if(Date.now()<end)requestAnimationFrame(frame)})()}mascotMood('happy')}
function transitionGrid(selector){const cards=gsap.utils.toArray(selector);if(!cards.length)return;const state=Flip.getState(cards);document.querySelector('.company-grid')?.classList.toggle('compact-grid');Flip.from(state,{duration:.45,ease:'power2.inOut',stagger:.015})}
export {countUp,enterCascade,fillBars,mascotMood,celebrate,transitionGrid};
