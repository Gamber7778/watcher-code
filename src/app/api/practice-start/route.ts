import { NextRequest } from "next/server";

const bot = "https://t.me/ZelandSchoolBot";
const upstream = "https://telegramcore-production.up.railway.app/miniapp/school/visit";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const consent = request.cookies.get("practice_meta_consent")?.value === "yes";
  const cookie = (key: string) => request.cookies.get(key)?.value || "";
  const fbclid = params.get("fbclid") || "";
  const fbcCookie = cookie("_fbc");
  const validClick = /^[A-Za-z0-9_-]{1,500}$/.test(fbclid);
  const sameClick = !validClick || fbcCookie.endsWith("." + fbclid);
  const fbc = sameClick && /^fb\.\d+\.\d{10,13}\.[A-Za-z0-9_-]+$/.test(fbcCookie)
    ? fbcCookie : validClick ? `fb.1.${Date.now()}.${fbclid}` : "";
  const attribution = {
    campaign: params.get("campaign_id") || params.get("utm_campaign"),
    adset: params.get("adset_id") || params.get("utm_term"),
    ad: params.get("ad_id") || params.get("utm_content"),
    source: params.get("utm_source") || (consent && validClick ? "meta" : ""),
    consent, fbc: consent ? fbc : "", fbp: consent && /^fb\.\d+\.\d+\.\d+$/.test(cookie("_fbp")) ? cookie("_fbp") : "",
    ua: consent ? request.headers.get("user-agent") : ""
  };
  let target = bot;
  try {
    const key = process.env.PRACTICE_PROXY_KEY;
    if (key) {
      const result = await fetch(upstream, {method:"POST", headers:{"Content-Type":"application/json","X-Practice-Proxy-Key":key},
        body: JSON.stringify(attribution), cache:"no-store", signal:AbortSignal.timeout(3500)});
      if (result.ok) {
        const {token} = await result.json();
        if (typeof token === "string" && /^p_[\w-]{24}$/.test(token)) target += "?start=" + token;
      }
    }
  } catch { /* Let the visitor reach Telegram if attribution is unavailable. */ }
  return new Response(null,{status:302, headers:{Location:target,"Cache-Control":"private, no-store","Referrer-Policy":"no-referrer"}});
}
