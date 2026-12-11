import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) return new Response(null,{status:403});
  const data = await request.json().catch(() => null);
  if (!["view","offer"].includes(data?.event)) return new Response(null,{status:400});
  const key = process.env.PRACTICE_PROXY_KEY;
  if (!key) return new Response(null,{status:503});
  try {
    const response = await fetch("https://telegramcore-production.up.railway.app/miniapp/school/landing-count", {
      method:"POST", headers:{"Content-Type":"application/json","X-Practice-Proxy-Key":key},
      body: JSON.stringify({event:data.event}), cache:"no-store", signal:AbortSignal.timeout(5000)
    });
    return new Response(null,{status:response.ok ? 204 : 502});
  } catch { return new Response(null,{status:503}); }
}
