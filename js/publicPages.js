import {signAs} from './access.js';
import {syncAuthArt} from './authArt.js';
import {track} from './telemetry.js';
import {authStyle} from './authScenes3d.js';
import {db,saveData,uid} from './mockData.js';

const aliases = new Map([
  ['magic-link','magic-link'],['login','signin'],['sign-in','signin'],['signup','signup'],['sign-up','signup'],
  ['forgotpassword','forgot-password'],['forgot-password','forgot-password'],['signin','signin']
]);
const statuses = {
  '401':['Sign in required','Sign in to continue to your workspace.','lock-keyhole','Sign in','signin'],
  '403':['Access restricted','This account does not have permission to open this page.','shield-alert','Go to overview','dashboard'],
  '404':['Page not found','Check the address or return to your workspace.','map-pin-off','Go to overview','dashboard'],
  '500':['Something went wrong','Go back to your workspace and try again.','triangle-alert','Go to overview','dashboard'],
  maintenance:['Under maintenance','The workspace is temporarily unavailable. Try again in a moment.','wrench','Try again','dashboard']
};
const footer = () => `<footer class="site-footer">© ${new Date().getFullYear()} <a href="mailto:sangnht3005@yahoo.com">caitunho CRM</a>. All rights reserved.</footer>`;
const brand = '<a class="brand public-brand" href="#/dashboard"><span class="brand-mark"><i data-lucide="sprout"></i></span><span class="brand-name">caitunho <span>CRM</span></span></a>';
const email = '<label class="field">Email address<input name="email" type="email" autocomplete="email" required></label>';
const password = mode => `<label class="field">Password<input name="password" type="password" autocomplete="${mode}" required ${mode==='new-password'?'minlength="8"':''}></label>`;

export function publicPages({esc,toast}) {
  // In the 3D badge story a short scene bridges one page and the next; click or Escape skips it.
  function chapter(variant){
    if(document.documentElement.dataset.template!=='depth'||authStyle()!=='story')return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    window.SproutLoader.show({variant,duration:2200});
  }
  // The account pages have no settings menu, so they carry their own light / dark switch.
  function themeToggle(screen){
    screen.querySelector('.auth-theme')?.remove();
    const button=document.createElement('button'),dark=Boolean(db.settings.dark);
    button.type='button';button.className='auth-theme';
    button.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
    button.title=button.getAttribute('aria-label');
    button.innerHTML=`<i data-lucide="${dark?'sun':'moon'}"></i>`;
    button.onclick=()=>{
      db.settings.dark=!dark;
      if(!saveData()){db.settings.dark=dark;return toast('Unable to save. Check browser storage.','triangle-alert')}
      document.body.classList.toggle('dark',db.settings.dark);
      window.SproutLoader.setDark(db.settings.dark);
      themeToggle(screen);
      window.lucide?.createIcons({root:screen});
      screen.querySelector('.auth-theme').focus();
    };
    screen.append(button);
  }
  function frame(card,page='account') {
    const screen=document.querySelector('#login-screen');
    document.querySelector('#shell').classList.add('hidden');
    document.body.classList.toggle('dark',Boolean(db.settings.dark));
    screen.classList.remove('hidden');
    if(page!=='status'){
      const depth=document.documentElement.dataset.template==='depth';
      let host=screen.querySelector('.auth-world');
      if(!host||host.querySelector('.scene-depth')!==null!==depth){
        screen.innerHTML=`<main class="public-card card auth-world">
          <section class="auth-stage ${depth?'scene-depth':'scene-art'}" aria-label="caitunho CRM assistant">
            ${depth?`<div class="auth-fallback"><i data-lucide="sprout"></i></div>
            <button type="button" class="auth-boost" hidden><i data-lucide="rocket"></i> Boost</button>
            <button type="button" class="auth-pause" hidden></button>`:'<button type="button" class="auth-pause" aria-label="Pause animation">Ⅱ</button>'}
          </section>
          <section class="auth-pane">${brand}<div class="auth-form"></div></section>
        </main>${footer()}`;
        host=screen.querySelector('.auth-world');
      }
      const pane=host.querySelector('.auth-form'),previous=host.dataset.auth;
      host.dataset.auth=page;
      pane.innerHTML=card;
      if(!depth)syncAuthArt(host);
      if(previous&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        pane.getAnimations().forEach(a=>a.cancel());
        pane.animate([{opacity:0,transform:'perspective(900px) translateY(12px) rotateX(-8deg)'},{opacity:1,transform:'none'}],
          {duration:430,delay:previous==='signup'||page==='signup'?150:0,fill:'backwards',easing:'ease-out'});
      }
    }else screen.innerHTML=`<main class="public-card card">${brand}${card}</main>${footer()}`;
    themeToggle(screen);
    window.lucide?.createIcons({root:screen});
    screen.scrollTop=0;
    screen.querySelector('h1')?.focus({preventScroll:true});
    return screen;
  }
  function status(code) {
    const [title,description,icon,label,target]=statuses[code];
    frame(`<section class="public-status"><span class="public-symbol"><i data-lucide="${icon}"></i></span>
      ${code==='maintenance'?'':`<span class="public-code">${code}</span>`}
      <h1 tabindex="-1">${title}</h1><p>${description}</p>
      <a class="btn btn-primary" href="#/${target}">${label}</a>
      ${target==='signin'?'':'<a class="public-link" href="#/signin">Sign in</a>'}</section>`,'status');
  }
  function verify(member) {
    const screen=frame(`<h1 tabindex="-1">Two-step verification</h1><p>Enter the six-digit demo code <strong>123456</strong>.</p>
      <form id="public-verify"><label class="field">Verification code<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label>
      <output class="public-error" role="alert"></output><button class="btn btn-primary public-submit">Verify and continue</button></form>
      <a class="public-link" href="#/signin">Back to sign in</a>`,'two-step');
    screen.querySelector('form').onsubmit=event=>{
      event.preventDefault();
      if(new FormData(event.currentTarget).get('code')!=='123456'){
        screen.querySelector('.public-error').textContent='Incorrect demo code. Try again.';
        event.currentTarget.elements.code.focus();
        return;
      }
      chapter('story-scan');track('signed_in',{two_step:true});signAs(member);location.hash='#/dashboard';
    };
  }
  async function verifier(password,salt){
    const encode=new TextEncoder();
    const key=await crypto.subtle.importKey('raw',encode.encode(password),'PBKDF2',false,['deriveBits']);
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encode.encode(salt),iterations:120000},key,256);
    return Array.from(new Uint8Array(bits)).join('.');
  }
  async function changePassword(member,value){
    member.salt=crypto.randomUUID();
    member.verifier=await verifier(value,member.salt);
  }
  function enter(member){
    if(member.status!=='Active')return toast('Inactive account','triangle-alert');
    if(member.id==='u1'?db.profile.twoFactor:member.twoFactor)return verify(member);
    chapter('story-scan');track('signed_in',{two_step:false});signAs(member);location.hash='#/dashboard';
  }
  function auth(page){
    const signup=page==='signup',forgot=page==='forgot-password',magic=page==='magic-link',signin=page==='signin';
    const title=signup?'Create an account':forgot?'Reset password':magic?'Sign in with a magic link':'Sign in';
    const description=signup?'Create a local demo account. Use a test password.':magic||forgot?'Preview the email in this browser. No email will be sent.':'Use the selected demo account with password Abcd@1234 or your local account.';
    const screen=frame(`<h1 tabindex="-1">${title}</h1><p>${description}</p>
      <form id="public-auth">
      ${signup?'<label class="field">Full name<input name="name" autocomplete="name" maxlength="100" required></label>':''}
      ${email}${forgot||magic?'':password(signup?'new-password':'current-password')}
      ${signin?'<a class="public-link public-forgot" href="#/forgot-password">Forgot password?</a>':''}
      <output class="public-error" role="alert"></output>
      <button class="btn btn-primary public-submit">${forgot?'Preview recovery email':magic?'Preview magic link':title}</button></form>
      ${signin?'<a class="btn btn-soft public-submit" href="#/magic-link">Sign in with magic link</a>':''}
      <p class="public-footer">${signin?'New to caitunho CRM? <a href="#/signup">Create an account</a>':'<a href="#/signin">Back to sign in</a>'}</p>`,page);
    const form=screen.querySelector('form');
    if(!signup)form.elements.email.value=sessionStorage.getItem('sprout-last-email')||db.userRoles.find(m=>m.role==='Admin'&&m.status==='Active')?.email||db.profile.email;
    form.onsubmit=async event=>{
      event.preventDefault();
      const submit=form.querySelector('.public-submit');
      if(submit.disabled)return;
      submit.disabled=true;
      submit.setAttribute('aria-busy','true');
      form.querySelector('output').textContent='';
      try {
        await authenticate();
      } catch {
        form.querySelector('output').textContent='Could not access the workspace. Please try again.';
      } finally {
        submit.disabled=false;
        submit.removeAttribute('aria-busy');
      }
    };
    async function authenticate(){
      const data=new FormData(form),address=data.get('email').trim().toLowerCase();
      const error=msg=>form.querySelector('output').textContent=msg;
      const member=db.userRoles.find(m=>m.email.toLowerCase()===address);
      if(signup){
        if(member||!data.get('name').trim())return error('Use a unique email and enter your name.');
        const account={id:uid('u'),name:data.get('name').trim(),email:address,role:'Store manager',status:'Active',lastActive:'Never'};
        await changePassword(account,data.get('password'));
        db.userRoles.push(account);saveData();sessionStorage.setItem('sprout-last-email',address);track('signed_up');chapter('story-print');location.hash='#/signin';return;
      }
      if(!member||member.status!=='Active')return error('Choose an active workspace account.');
      if(forgot||magic){
        const expires=Date.now()+600000;
        track(magic?'magic_link_requested':'password_reset_requested');
        chapter(magic?'story-magic':'story-reissue');
        const preview=frame(`<h1 tabindex="-1">Demo inbox</h1><p>To ${esc(address)} · Valid for 10 minutes</p>
          <button class="btn btn-primary public-submit" id="use-link">${magic?'Open sign-in link':'Set a new password'}</button><a class="public-link" href="#/signin">Back to sign in</a>`,magic?'magic-verify':'account');
        preview.querySelector('#use-link').onclick=event=>{
          event.currentTarget.disabled=true;
          if(Date.now()>expires)return auth(page);
          if(magic)return enter(member);
          const reset=frame(`<h1 tabindex="-1">New password</h1><form>${password('new-password')}<button class="btn btn-primary public-submit">Update password</button></form>`);
          reset.querySelector('form').onsubmit=async e=>{
            e.preventDefault();await changePassword(member,new FormData(e.target).get('password'));
            saveData({actor:member.name,action:'Password reset',area:'Authentication',target:member.name});
            sessionStorage.setItem('sprout-last-email',address);chapter('story-reissue');location.hash='#/signin';
          };
        };
        return;
      }
      const valid=member.verifier?member.verifier===await verifier(data.get('password'),member.salt):data.get('password')==='Abcd@1234';
      if(!valid)track('sign_in_failed');
      if(!valid)return error('Incorrect demo password.');
      if(form.isConnected)enter(member);
    }
  }
  return {
    render(route){
      const authPage=aliases.get(route);
      if(authPage){auth(authPage);return true;}
      if(Object.hasOwn(statuses,route)){status(route);return true;}
      return false;
    },
    notFound:()=>status('404')
  };
}
