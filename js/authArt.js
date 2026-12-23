// Illustrated scenes for the account pages (the 3D theme draws its own stage in authScene.js).
const text=(x,y,size,fill,value)=>`<text x="${x}" y="${y}" font-family="system-ui,sans-serif" font-size="${size}" font-weight="800" text-anchor="middle" fill="${fill}">${value}</text>`;
const spark=(x,y,size,delay)=>`<g transform="translate(${x} ${y}) scale(${size})"><path class="aa-spark" style="--d:${delay}s" d="M0-9Q1-1 9 0Q1 1 0 9Q-1 1-9 0Q-1-1 0-9z" fill="#ffd45c"/></g>`;
const chip=(x,y,delay,width,color,glyph,label)=>`<g transform="translate(${x} ${y})"><g class="aa-float" style="--d:${delay}s"><rect x="${-width/2}" y="-19" width="${width}" height="38" rx="13" fill="var(--aa-card)"/><circle cx="${-width/2+20}" r="10" fill="${color}"/>${text(-width/2+20,4,11,'#fff',glyph)}${text(13,4,11,'var(--aa-ink)',label)}</g></g>`;

// The mascot. Its eyes follow the form and its hands cover them while a password is typed.
const mascot=(x,y,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})"><ellipse cy="74" rx="58" ry="9" fill="var(--aa-shadow)"/>
  <g class="aa-mascot"><g class="aa-breathe">
    <path d="M0-38v-26" stroke="#28a066" stroke-width="7" stroke-linecap="round"/>
    <path class="aa-leaf aa-leaf-left" d="M0-52C-34-46-44-66-40-84-18-85 0-72 0-52z" fill="#8fe3a6"/>
    <path class="aa-leaf aa-leaf-right" d="M0-60C0-86 18-100 40-97 44-76 28-60 0-60z" fill="#5fd08a"/>
    <rect x="-48" y="-40" width="96" height="104" rx="40" fill="#ffcf70" stroke="#26342c" stroke-width="3.5"/>
    <g class="aa-eyes"><circle cx="-18" r="10" fill="#fff"/><circle cx="18" r="10" fill="#fff"/><g class="aa-pupils"><circle cx="-18" r="5.5" fill="#26342c"/><circle cx="18" r="5.5" fill="#26342c"/><circle cx="-16" cy="-2" r="1.8" fill="#fff"/><circle cx="20" cy="-2" r="1.8" fill="#fff"/></g></g>
    <circle cx="-30" cy="17" r="6" fill="#ff8f8f" opacity=".75"/><circle cx="30" cy="17" r="6" fill="#ff8f8f" opacity=".75"/>
    <path class="aa-smile" d="M-11 20q11 13 22 0" fill="none" stroke="#26342c" stroke-width="3.5" stroke-linecap="round"/>
    <circle class="aa-oh" cy="25" r="6" fill="#26342c"/>
    <g class="aa-hand aa-hand-left"><ellipse cx="-50" cy="34" rx="15" ry="17" fill="#ffb84d" stroke="#26342c" stroke-width="3"/></g>
    <g class="aa-hand aa-hand-right"><ellipse cx="50" cy="34" rx="15" ry="17" fill="#ffb84d" stroke="#26342c" stroke-width="3"/></g>
  </g></g>
  <path d="M-24 64v8m48-8v8" stroke="#26342c" stroke-width="12" stroke-linecap="round"/></g>`;

const cloud=(x,y,scale,speed)=>`<g transform="translate(${x} ${y}) scale(${scale})"><path class="aa-drift" style="--t:${speed}s" d="M0 20a14 14 0 0 1 16-19 19 19 0 0 1 35 3 11 11 0 0 1 2 16z" fill="var(--aa-cloud)"/></g>`;
const hills=`<path d="M-200 330Q-40 270 90 318T330 300T560 322V620H-200z" fill="var(--aa-hill)"/><path d="M-200 368Q0 330 150 360T560 352V620H-200z" fill="var(--aa-ground)"/>`;
const sky=`<g class="aa-day"><g transform="translate(316 58)"><g class="aa-rays" stroke="#ffc83d" stroke-width="4" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(a=>`<path d="M0-34v9" transform="rotate(${a})"/>`).join('')}</g><circle r="19" fill="#ffc83d"/></g></g>
  <g class="aa-night"><path d="M322 36a27 27 0 1 0 17 45 23 23 0 0 1-17-45z" fill="#ffe9a8"/>${spark(40,40,.7,0)}${spark(122,82,.45,-.5)}${spark(206,28,.6,-.9)}${spark(268,120,.4,-.2)}${spark(24,150,.5,-1.2)}</g>
  ${cloud(20,64,1,9)}${cloud(196,100,.7,7)}`;

const scenes={
  // Sign in: the shop lights up and the day's numbers come in.
  signin:{caption:['Welcome back','Your shop kept selling while you were away.'],art:`${sky}${hills}
    <g transform="translate(34 190)"><rect y="34" width="118" height="116" rx="8" fill="var(--aa-wall)"/>
      <rect x="14" y="70" width="42" height="42" rx="5" fill="var(--aa-window)"/><path d="M35 70v42M14 91h42" stroke="var(--aa-wall)" stroke-width="3"/>
      <rect x="70" y="74" width="34" height="76" rx="5" fill="#2fae72"/><circle cx="77" cy="113" r="3" fill="#fff"/>
      <g class="aa-sway">${[0,1,2,3,4,5,6].map(i=>`<path d="M${-6+i*18.5} 36h18.5v17a9.25 9.25 0 0 1-18.5 0z" fill="${i%2?'#fff':'#ff6f61'}"/>`).join('')}</g>
      <rect x="22" y="8" width="74" height="24" rx="8" fill="var(--aa-card)"/>${text(59,25,13,'var(--aa-ink)','OPEN')}</g>
    ${mascot(248,318,1.05)}
    ${chip(250,160,0,126,'#27a567','$','+$1,240')}${chip(92,136,-.8,124,'#6b50da','✓','12 orders')}${chip(300,222,-1.4,96,'#ff8a5c','★','4.9')}
    ${spark(188,210,.8,-.3)}${spark(336,282,.6,-.9)}`},
  // Sign up: every filled field grows the plant and lights a step.
  signup:{caption:['Grow with caitunho CRM','Fill in the form and watch your shop take root.'],art:`${sky}${hills}
    <g class="aa-balloons">${[[48,'#ff6f91',0],[86,'#6b8cff',-1.3],[318,'#ffb627',-2.1],[282,'#2fbfa5',-.7]].map(([x,c,d])=>`<g transform="translate(${x} 0)"><g class="aa-rise" style="--d:${d*2}s"><path d="M0 18q-8 18 0 36t0 34" fill="none" stroke="var(--aa-line)" stroke-width="1.6"/><ellipse rx="17" ry="21" fill="${c}"/><ellipse cx="-6" cy="-7" rx="4" ry="7" fill="#fff" opacity=".45"/></g></g>`).join('')}</g>
    <g transform="translate(96 338)">
      <path d="M-34 0h68l-10 52h-48z" fill="#e8794f"/><rect x="-40" y="-9" width="80" height="16" rx="6" fill="#ff9466"/>
      <g class="aa-grow aa-grow-0"><path d="M0-8v-30" stroke="#28a066" stroke-width="6" stroke-linecap="round"/><path d="M0-32c-20 2-28-10-26-22 14-2 26 8 26 22zM0-36c0-16 12-26 26-24 2 14-10 24-26 24z" fill="#8fe3a6"/></g>
      <g class="aa-grow aa-grow-1"><path d="M0-38v-32" stroke="#28a066" stroke-width="5" stroke-linecap="round"/><path d="M0-58c-18 4-30-6-30-18 14-4 28 4 30 18zM0-64c2-16 14-24 28-20 0 14-12 22-28 20z" fill="#5fd08a"/></g>
      <g class="aa-grow aa-grow-2"><path d="M0-70v-28" stroke="#28a066" stroke-width="4" stroke-linecap="round"/><path d="M0-94c-16 2-24-8-22-18 12-2 22 6 22 18zM0-96c0-12 10-22 22-20 2 12-8 20-22 20z" fill="#8fe3a6"/></g>
      <g class="aa-grow aa-grow-3"><g transform="translate(0 -108)">${[0,60,120,180,240,300].map(a=>`<ellipse cy="-12" rx="7" ry="12" fill="#ff7aa8" transform="rotate(${a})"/>`).join('')}<circle r="8" fill="#ffd45c"/></g></g>
    </g>
    ${mascot(244,318,1.05)}
    <g transform="translate(180 168)">${[0,1,2].map(i=>`<g class="aa-step aa-step-${i}" transform="translate(${(i-1)*62} 0)"><circle r="15"/>${text(0,5,13,'currentColor',i+1)}</g>`).join('<path d="M-46 0h30M16 0h30" stroke="var(--aa-line)" stroke-width="3" stroke-dasharray="3 5"/>')}</g>
    <g class="aa-confetti">${[[30,'#ff6f91'],[72,'#ffd45c'],[128,'#6b8cff'],[176,'#2fbfa5'],[224,'#ff8a5c'],[268,'#a98dff'],[308,'#ffd45c'],[340,'#ff6f91']].map(([x,c],i)=>`<g transform="translate(${x} 0)"><rect class="aa-fall" style="--d:${-i*.55}s" width="7" height="12" rx="2" fill="${c}"/></g>`).join('')}</g>`},
  // Forgot password: the mascot hunts for the key while the recovery mail flies off.
  forgot:{caption:['No worries','We will help you find your way back in.'],art:`${sky}${hills}
    <path class="aa-trail" d="M34 236C70 100 214 96 318 168" fill="none" stroke="var(--aa-line)" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 12"/>
    <g class="aa-mail"><rect x="-27" y="-18" width="54" height="36" rx="6" fill="var(--aa-card)" stroke="#6b8cff" stroke-width="3"/><path d="M-25-15L0 5l25-20" fill="none" stroke="#6b8cff" stroke-width="3" stroke-linejoin="round"/></g>
    <g transform="translate(96 318)"><g class="aa-lock"><path d="M-20-6v-16a20 20 0 0 1 40 0v16" fill="none" stroke="var(--aa-line)" stroke-width="10" stroke-linecap="round"/><rect x="-34" y="-10" width="68" height="56" rx="12" fill="#7c8cf8"/><circle cy="12" r="8" fill="#fff"/><path d="M0 16v13" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g></g>
    <g transform="translate(96 222)"><g class="aa-key"><circle class="aa-halo" r="30" fill="#ffd45c" opacity=".25"/><g fill="none" stroke="#ffb627" stroke-width="8" stroke-linecap="round"><circle cx="-12" r="11"/><path d="M0 0h30M20 0v12M30 0v9"/></g></g></g>
    ${mascot(244,318,1.05)}
    <g transform="translate(290 334)"><g class="aa-search"><circle r="25" fill="#bfe6ff" fill-opacity=".45" stroke="var(--aa-ink)" stroke-width="7"/><path d="M18 18l20 22" stroke="var(--aa-ink)" stroke-width="10" stroke-linecap="round"/><path d="M-13-5a14 14 0 0 1 9-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g></g>
    ${[[190,200,0],[316,238,-.7],[168,250,-1.3]].map(([x,y,d])=>`<g transform="translate(${x} ${y})"><g class="aa-float" style="--d:${d}s">${text(0,0,30,'#ff8a5c','?')}</g></g>`).join('')}
    ${spark(140,176,.7,-.4)}${spark(344,196,.6,-1)}`},
  // Magic link: the mascot waves a wand and a one-time link flies off to the phone.
  magic:{caption:['No password needed','A one-time link is on its way to you.'],art:`${sky}${hills}
    <path class="aa-trail" d="M106 302C120 150 250 130 292 220" fill="none" stroke="var(--aa-line)" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 12"/>
    <g transform="translate(292 288)"><rect x="-36" y="-66" width="72" height="132" rx="15" fill="#2b2a5c"/><rect x="-29" y="-57" width="58" height="114" rx="9" fill="var(--aa-card)"/>
      <g class="aa-ping"><circle cy="-14" r="14" fill="#6b50da"/>${text(0,-8,16,'#fff','✦')}<rect x="-20" y="10" width="40" height="14" rx="7" fill="#2fae72"/></g></g>
    <g class="aa-link"><rect x="-27" y="-18" width="54" height="36" rx="6" fill="var(--aa-card)" stroke="#8d6cf0" stroke-width="3"/><path d="M-25-15L0 5l25-20" fill="none" stroke="#8d6cf0" stroke-width="3" stroke-linejoin="round"/></g>
    ${mascot(96,318,1.05)}
    <g transform="translate(162 332)"><g class="aa-wand"><path d="M0 0l34-46" stroke="var(--aa-ink)" stroke-width="7" stroke-linecap="round"/><g transform="translate(40 -54)">${spark(0,0,1.7,0)}</g></g></g>
    ${spark(150,196,.9,-.3)}${spark(206,240,.6,-.8)}${spark(182,150,.7,-1.2)}${spark(250,178,.5,-.5)}${spark(60,214,.6,-1)}`},
  // Verify: the letter is open, the button glows and an hourglass counts the ten minutes.
  verify:{caption:['Check your inbox','Open the link and you are in.'],art:`${sky}${hills}
    <g transform="translate(122 234)"><g class="aa-float"><rect x="-72" y="-30" width="144" height="100" rx="12" fill="#8d6cf0"/>
      <rect x="-56" y="-78" width="112" height="112" rx="10" fill="var(--aa-card)"/><circle cy="-52" r="12" fill="#6b50da"/>${text(0,-47,13,'#fff','✦')}
      <rect x="-34" y="-30" width="68" height="7" rx="3.5" fill="var(--aa-line)"/><g class="aa-cta"><rect x="-36" y="-10" width="72" height="24" rx="12" fill="#2fae72"/>${text(0,6,12,'#fff','Open link')}</g>
      <path d="M-72-18L0 32l72-50v76q0 12-12 12H-60q-12 0-12-12z" fill="#a58cff"/></g></g>
    <g transform="translate(300 196)"><circle r="30" fill="var(--aa-card)"/><circle class="aa-countdown" r="30" pathLength="100" fill="none" stroke="#ffab2e" stroke-width="6" transform="rotate(-90)"/><g class="aa-hourglass"><path d="M-10-14h20L-10 14h20z" fill="#ffab2e" stroke="var(--aa-ink)" stroke-width="3" stroke-linejoin="round"/></g></g>
    ${mascot(268,318,1.05)}
    <g transform="translate(46 330)"><g class="aa-float" style="--d:-1s"><circle r="21" fill="#2fae72"/><path d="M-9 0l6 7 12-13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></g>
    ${spark(44,190,.8,-.4)}${spark(214,160,.9,-.9)}${spark(196,300,.6,-.2)}${spark(340,262,.6,-1.3)}`}
};
const sceneFor=page=>({signup:'signup','forgot-password':'forgot',account:'forgot','magic-link':'magic','magic-verify':'verify','two-step':'verify'})[page]||'signin';
const calm=matchMedia('(prefers-reduced-motion: reduce)');

export function syncAuthArt(host){
  const stage=host.querySelector('.auth-stage');
  if(!stage)return;
  const name=sceneFor(host.dataset.auth),{caption,art}=scenes[name];
  if(stage.dataset.scene!==name){
    stage.dataset.scene=name;
    stage.querySelector('.aa-scene')?.remove();
    stage.insertAdjacentHTML('afterbegin',`<div class="aa-scene"><svg viewBox="0 0 360 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${art}</svg>
      <p class="aa-caption"><b>${caption[0]}</b><span>${caption[1]}</span></p></div>`);
  }
  // The two-step code shares the verify picture but asks for something else.
  const [title,note]=host.dataset.auth==='two-step'?['One more check','Enter the six-digit code to continue.']:caption;
  stage.querySelector('.aa-caption b').textContent=title;stage.querySelector('.aa-caption span').textContent=note;
  // The form was just replaced, so clear whatever the last one set.
  delete stage.dataset.peek;delete stage.dataset.error;stage.dataset.filled=0;stage.style.removeProperty('--look-x');stage.style.removeProperty('--look-y');
  if(host.dataset.artBound)return;
  host.dataset.artBound='1';
  const look=(x,y)=>{stage.style.setProperty('--look-x',x.toFixed(2));stage.style.setProperty('--look-y',y.toFixed(2))};
  const typing=()=>host.querySelector('input:focus:not([type=password])');
  function update(){
    const inputs=[...host.querySelectorAll('.auth-form input')],field=typing();
    stage.dataset.filled=inputs.filter(input=>input.value.trim()&&input.checkValidity()).length;
    if(host.querySelector('input[type=password]:focus'))stage.dataset.peek='1';else delete stage.dataset.peek;
    // Eyes track the caret across the focused field.
    if(field)look(Math.max(-1,Math.min(1,field.value.length/13-1)),1);
  }
  for(const type of ['input','focusin','focusout'])host.addEventListener(type,()=>requestAnimationFrame(update));
  host.addEventListener('pointermove',event=>{
    if(calm.matches||typing()||event.pointerType!=='mouse')return;
    const box=stage.getBoundingClientRect(),clamp=v=>Math.max(-1,Math.min(1,v));
    look(clamp((event.clientX-box.x-box.width/2)/(box.width/2)),clamp((event.clientY-box.y-box.height*.7)/(box.height/2)));
  });
  host.querySelector('.auth-pause').addEventListener('click',event=>{
    const paused=stage.classList.toggle('aa-paused'),button=event.currentTarget;
    button.textContent=paused?'▶':'Ⅱ';button.setAttribute('aria-label',paused?'Play animation':'Pause animation');
  });
  // A form error makes the mascot shake its head.
  let calmDown;
  new MutationObserver(()=>{
    if(!host.querySelector('.public-error')?.textContent)return;
    clearTimeout(calmDown);delete stage.dataset.error;void stage.offsetWidth;stage.dataset.error='1';
    calmDown=setTimeout(()=>delete stage.dataset.error,900);
  }).observe(host.querySelector('.auth-pane'),{subtree:true,childList:true,characterData:true});
  requestAnimationFrame(update);
}
