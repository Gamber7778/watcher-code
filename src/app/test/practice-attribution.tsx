"use client";
import Script from "next/script";

export function practiceStartLink() {
  const selected = new URLSearchParams();
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    for (const key of ["utm_source","utm_campaign","utm_content","utm_term","campaign_id","adset_id","ad_id","fbclid"]) {
      const value = params.get(key);
      if (value) selected.set(key,value.slice(0,500));
    }
  }
  return "/api/practice-start" + (selected.toString() ? "?" + selected : "");
}

export function PracticePrivacy(){
  return <Script id="practice-meta-pixel" strategy="afterInteractive">{`
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
var practiceViewId=crypto.randomUUID();
function sendPracticePageView(attempt) {
  fetch('/api/practice-pageview', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({eventId: practiceViewId, fbclid: new URLSearchParams(location.search).get('fbclid') || ''}),
    keepalive: true
  }).then(async function(response) {
    var receipt = await response.json().catch(function() { return {}; });
    if (response.ok && receipt.events_received === 1) {
      if (receipt.test) console.info('[Meta CAPI] PageView accepted', JSON.stringify(receipt));
      return;
    }
    if (response.status === 429 || response.status >= 500) throw new Error('HTTP ' + response.status);
    console.error('[Meta CAPI] PageView rejected', response.status, JSON.stringify(receipt));
  }).catch(function(error) {
    if (attempt < 2) {
      setTimeout(function() { sendPracticePageView(attempt + 1); }, 3000 * (attempt + 1));
    } else {
      console.error('[Meta CAPI] PageView delivery failed', practiceViewId, error.message);
    }
  });
}
sendPracticePageView(0);
fbq('set','autoConfig',false,'1201534734301612');fbq('init','1201534734301612');fbq('trackSingle','1201534734301612','PageView',{},{eventID:practiceViewId});
`}</Script>;
}
