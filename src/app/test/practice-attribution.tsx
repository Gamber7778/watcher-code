"use client";
import Script from "next/script";
import {useEffect, useState} from "react";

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
  const [allowed,setAllowed]=useState(false);
  useEffect(()=>{setAllowed(document.cookie.split("; ").includes("practice_meta_consent=yes"));},[]);
  const change=(value:boolean)=>{
    document.cookie="practice_meta_consent="+(value?"yes":"no")+"; Path=/; Max-Age=15552000; Secure; SameSite=Lax";
    const meta=window as Window & {fbq?:(...args:unknown[])=>void};
    meta.fbq?.("consent",value?"grant":"revoke");
    setAllowed(value);
  };
  return <><label style={{display:"block",fontSize:"0.86rem",marginBlock:"0.7rem"}}>
    <input type="checkbox" checked={allowed} onChange={e=>change(e.target.checked)}/> Разрешить статистику рекламы в Meta. Практика доступна при любом выборе.
  </label>{allowed && <Script id="practice-meta-pixel" strategy="afterInteractive">{`
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
var practiceViewId=crypto.randomUUID();
fetch('/api/practice-pageview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({eventId:practiceViewId,fbclid:new URLSearchParams(location.search).get('fbclid')||''}),keepalive:true}).catch(function(){});
fbq('set','autoConfig',false,'1201534734301612');fbq('init','1201534734301612');fbq('trackSingle','1201534734301612','PageView',{},{eventID:practiceViewId});
`}</Script>}</>;
}
