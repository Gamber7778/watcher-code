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
  const existingFbp = cookie("_fbp");
  const hasFbp = /^fb\.\d+\.\d+\.\d+$/.test(existingFbp);
  // A fast click can reach the redirect before the pixel sets its browser cookie.
  const fbp = hasFbp ? existingFbp : `fb.1.${Date.now()}.${crypto.getRandomValues(new Uint32Array(1))[0]}`;
  const attribution = {
    campaign: params.get("campaign_id") || params.get("utm_campaign"),
    adset: params.get("adset_id") || params.get("utm_term"),
    ad: params.get("ad_id") || params.get("utm_content"),
    source: params.get("utm_source") || (validClick ? "meta" : ""),
    consent,
    fbc,
    fbp,
    ua: request.headers.get("user-agent") || ""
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
  const headers = new Headers({Location:target,"Cache-Control":"private, no-store","Referrer-Policy":"no-referrer"});
  if (!hasFbp) headers.append("Set-Cookie", `_fbp=${fbp}; Path=/; Max-Age=7776000; Secure; SameSite=Lax`);
  return new Response(null, {status:302, headers});
}
