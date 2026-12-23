// PostHog usage tracking. It stays off until a project key is set, and on local previews.
const POSTHOG_KEY='phc_nFyRw4x9UD7zDfTzshCttxGaHRwWVSD5tNZhWxsGUbug';
// Use https://eu.i.posthog.com for a project in the EU region.
const POSTHOG_HOST='https://us.i.posthog.com';
// Sent with every event so this site can be told apart from others in the same PostHog project.
const APP_NAME='admin_template_free';

const enabled=POSTHOG_KEY&&!['localhost','127.0.0.1',''].includes(location.hostname);
let client,waiting=[];

// Events raised while the library is still loading are queued. Never pass names, emails or form values.
export function track(event,properties){
  if(!enabled)return;
  if(client)client.capture(event,properties);
  else waiting?.push([event,properties]);
}

const route=()=>location.hash.replace(/^#\/?/,'').split('?')[0]||'dashboard';
// The app uses hash routes, so pageviews are sent by hand; PostHog derives time on page from them.
const pageview=()=>track('$pageview',{route:route(),template:document.documentElement.dataset.template});

export async function startTelemetry(){
  if(!enabled)return;
  addEventListener('hashchange',pageview);
  pageview();
  try{
    const {default:posthog}=await import('https://cdn.jsdelivr.net/npm/posthog-js@1/+esm');
    posthog.init(POSTHOG_KEY,{
      api_host:POSTHOG_HOST,
      before_send:event=>{if(event)event.properties.app=APP_NAME;return event},
      capture_pageview:false,
      capture_pageleave:true,
      autocapture:true,
      person_profiles:'identified_only',
      respect_dnt:true,
      // Session replay (enable it in the PostHog project) never records what is typed or customer records.
      session_recording:{maskAllInputs:true,maskTextSelector:'table, table *, .drawer, .drawer *'}
    });
    client=posthog;
    for(const [event,properties] of waiting)client.capture(event,properties);
  }catch(error){console.warn('Usage tracking is unavailable.',error)}
  waiting=null;
}
