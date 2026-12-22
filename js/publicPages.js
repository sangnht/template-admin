import {db,saveData} from './mockData.js';

const aliases = new Map([
  ['login','signin'],['sign-in','signin'],['signup','signup'],['sign-up','signup'],
  ['forgotpassword','forgot-password'],['forgot-password','forgot-password'],['signin','signin']
]);
const statuses = {
  '401':['Sign in required','Sign in to continue to your workspace.','lock-keyhole','Sign in','signin'],
  '403':['Access restricted','This account does not have permission to open this page.','shield-alert','Go to overview','dashboard'],
  '404':['Page not found','Check the address or return to your workspace.','map-pin-off','Go to overview','dashboard'],
  '500':['Something went wrong','Go back to your workspace and try again.','triangle-alert','Go to overview','dashboard'],
  maintenance:['Under maintenance','The workspace is temporarily unavailable. Try again in a moment.','wrench','Try again','dashboard']
};
const brand = '<a class="brand public-brand" href="#/dashboard"><span class="brand-mark"><i data-lucide="sprout"></i></span><span class="brand-name">sprout<span>crm</span></span></a>';
const email = '<label class="field">Email address<input name="email" type="email" autocomplete="email" required></label>';
const password = mode => `<label class="field">Password<input name="password" type="password" autocomplete="${mode}" required ${mode==='new-password'?'minlength="8"':''}></label>`;

export function publicPages({esc,toast}) {
  function frame(card) {
    const screen=document.querySelector('#login-screen');
    document.querySelector('#shell').classList.add('hidden');
    document.body.classList.toggle('dark',Boolean(db.settings.dark));
    screen.classList.remove('hidden');
    screen.innerHTML=`<main class="public-card card">${brand}${card}</main>`;
    window.lucide?.createIcons();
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
      ${target==='signin'?'':'<a class="public-link" href="#/signin">Sign in</a>'}</section>`);
  }
  function verify() {
    const screen=frame(`<h1 tabindex="-1">Two-step verification</h1><p>Enter the six-digit demo code <strong>123456</strong>.</p>
      <form id="public-verify"><label class="field">Verification code<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label>
      <output class="public-error" role="alert"></output><button class="btn btn-primary public-submit">Verify and continue</button></form>
      <a class="public-link" href="#/signin">Back to sign in</a>`);
    screen.querySelector('form').onsubmit=event=>{
      event.preventDefault();
      if(new FormData(event.currentTarget).get('code')!=='123456'){
        screen.querySelector('.public-error').textContent='Incorrect demo code. Try again.';
        event.currentTarget.elements.code.focus();
        return;
      }
      location.hash='#/dashboard';
    };
  }
  function auth(page) {
    const signup=page==='signup', forgot=page==='forgot-password';
    const title=signup?'Create an account':forgot?'Reset your password':'Sign in';
    const description=signup?'Set up a profile for the demo workspace.':forgot?'Enter your email to preview password recovery.':'Enter an email and password to explore the demo workspace.';
    const screen=frame(`<h1 tabindex="-1">${title}</h1><p>${description}</p>
      <form id="public-auth">
      ${signup?'<label class="field">Full name<input name="name" autocomplete="name" maxlength="100" required></label>':''}
      ${email}${forgot?'':password(signup?'new-password':'current-password')}
      ${page==='signin'?'<a class="public-link public-forgot" href="#/forgot-password">Forgot password?</a>':''}
      <output class="public-error" role="alert"></output><button class="btn btn-primary public-submit">${forgot?'Preview recovery':title}</button>
      </form>
      <p class="public-footer">${page==='signin'?'New to Sprout? <a href="#/signup">Create an account</a>':'<a href="#/signin">Back to sign in</a>'}</p>`);
    const form=screen.querySelector('form');
    if(page==='signin' && db.profile.email) form.elements.email.value=db.profile.email;
    form.onsubmit=event=>{
      event.preventDefault();
      const data=new FormData(form);
      const address=data.get('email').trim();
      if(forgot){
        frame(`<h1 tabindex="-1">Recovery preview</h1><p>A live workspace would send recovery instructions to <strong>${esc(address)}</strong>. This demo does not send email.</p>
          <a class="btn btn-primary public-submit" href="#/signin">Back to sign in</a><a class="public-link" href="#/forgot-password">Use a different email</a>`);
        return;
      }
      if(signup){
        const name=data.get('name').trim();
        if(!name){
          form.querySelector('.public-error').textContent='Enter your full name.';
          form.elements.name.focus();
          return;
        }
        db.profile.name=name;
        db.profile.email=address;
        saveData();
        location.hash='#/signin';
        toast('Demo profile created');
        return;
      }
      if(db.profile.twoFactor){verify();return;}
      location.hash='#/dashboard';
    };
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
