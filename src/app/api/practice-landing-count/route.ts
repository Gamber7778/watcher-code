import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) return new Response(null,{status:403});
  const data = await request.json().catch(() => null);
  if (typeof data?.event!=="string"||! /^(view|offer|video|video_(error|pause|resume|seek|fullscreen|sound)|cta_(hero|preview|offer|final|other)|practice_(scroll_(25|50|75|90)|active_(15|60)s|offer_dismiss|preview_open|faq_open|course_click|contact_click))$/.test(data.event))
    return new Response(null,{status:400});
  const body:Record<string,unknown>={event:data.event};
  if(data.event==="video"){
    if(typeof data.play!=="string"||!/^[a-f0-9-]{36}$/.test(data.play)||!Number.isFinite(data.seconds)||
       !Number.isFinite(data.duration)||data.seconds<=0||data.seconds>data.duration||data.duration>86400)
      return new Response(null,{status:400});
    Object.assign(body,{play:data.play,seconds:data.seconds,duration:data.duration,complete:data.complete===1});
  }
  const key = process.env.PRACTICE_PROXY_KEY;
  if (!key) return new Response(null,{status:503});
  try {
    const response = await fetch("https://telegramcore-production.up.railway.app/miniapp/school/landing-count", {
      method:"POST", headers:{"Content-Type":"application/json","X-Practice-Proxy-Key":key},
      body: JSON.stringify(body), cache:"no-store", signal:AbortSignal.timeout(5000)
    });
    return new Response(null,{status:response.ok ? 204 : 502});
  } catch { return new Response(null,{status:503}); }
}
