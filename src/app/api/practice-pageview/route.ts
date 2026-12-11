import {NextRequest} from "next/server";
export async function POST(req:NextRequest){
  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");
  const sameOrigin = origin === null
    ? req.headers.get("sec-fetch-site") === "same-origin" &&
      referer !== null && URL.canParse(referer) && new URL(referer).origin === req.nextUrl.origin
    : origin === req.nextUrl.origin;
  if (!sameOrigin) return new Response(null,{status:403});
  const data=await req.json().catch(()=>null);
  if(!data || typeof data.eventId!=="string" || !/^[0-9a-f-]{36}$/i.test(data.eventId))return new Response(null,{status:400});
  const key=process.env.PRACTICE_PROXY_KEY;
  if(!key)return new Response(null,{status:503});
  const fbc=typeof data.fbclid==="string" && /^[\w-]{1,500}$/.test(data.fbclid)
    ? "fb.1."+Date.now()+"."+data.fbclid : req.cookies.get("_fbc")?.value;
  try {
    const upstream=await fetch("https://telegramcore-production.up.railway.app/miniapp/school/meta-pageview",{
      method:"POST",headers:{"Content-Type":"application/json","X-Practice-Proxy-Key":key},
      body:JSON.stringify({event_id:data.eventId,ua:req.headers.get("user-agent"),ip:req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()||req.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),fbp:req.cookies.get("_fbp")?.value,fbc}),
      cache:"no-store",signal:AbortSignal.timeout(12000)});
    return new Response(await upstream.text(),{status:upstream.status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
  }catch{return new Response(null,{status:503});}
}
