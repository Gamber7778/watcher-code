"use client";
import Script from "next/script";
import {useEffect, useState} from "react";
import s from "./practice.module.css";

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
  const [choice,setChoice]=useState<"yes"|"no"|null>(null);
  const [open,setOpen]=useState(false);
  useEffect(()=>{
    const saved=document.cookie.split("; ").find(x=>x.startsWith("practice_meta_consent="))?.split("=")[1];
    if(saved==="yes" || saved==="no")setChoice(saved);
    else setOpen(true);
  },[]);
  const change=(value:"yes"|"no")=>{
    document.cookie="practice_meta_consent="+value+"; Path=/; Max-Age=15552000; Secure; SameSite=Lax";
    const meta=window as Window & {fbq?:(...args:unknown[])=>void};
    meta.fbq?.("consent",value==="yes"?"grant":"revoke");
    setChoice(value);
    setOpen(false);
  };
  return <><button type="button" className={s.statSettings} onClick={()=>setOpen(true)}>Настройки статистики</button>
    {open && <aside aria-label="Статистика рекламы" className={s.statChoice}>
      <p>Разрешить школе передавать в Meta данные о посещении и прохождении практики для оценки рекламы?</p>
      <div><button type="button" onClick={()=>change("yes")}>Разрешить</button><button type="button" onClick={()=>change("no")}>Отклонить</button></div>
    </aside>}
    {choice==="yes" && <Script id="practice-meta-pixel" strategy="afterInteractive">{`
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
var practiceViewId=crypto.randomUUID();
fetch('/api/practice-pageview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({eventId:practiceViewId,fbclid:new URLSearchParams(location.search).get('fbclid')||''}),keepalive:true}).catch(function(){});
fbq('set','autoConfig',false,'1201534734301612');fbq('init','1201534734301612');fbq('trackSingle','1201534734301612','PageView',{},{eventID:practiceViewId});
`}</Script>}</>;
}
