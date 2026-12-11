const ORIGIN = 'https://telegramcore-production.up.railway.app';
const ACTIONS = new Set(['open', 'event', 'audio']);
const response = (detail: string, status: number) => Response.json({detail}, {status, headers: {'Cache-Control':'no-store'}});

export function practiceTarget(path: string[]): string | null {
  if (path.length === 2 && path[0] === 'one' && (ACTIONS.has(path[1]) || path[1]==='topic')) return '/miniapp/school/' + path[1];
  if (path.length === 3 && /^[0-9]{1,20}$/.test(path[0]) && /^[a-z0-9][a-z0-9-]{0,63}$/.test(path[1]) && ACTIONS.has(path[2])) return '/miniapp/api/' + path.join('/');
  return null;
}

async function limitedBody(stream: ReadableStream<Uint8Array> | null, limit: number): Promise<string> {
  if (!stream) return '';
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const {value, done} = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > limit) { await reader.cancel(); throw new Error('size'); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return new TextDecoder().decode(bytes);
}

export async function forwardPractice(request: Request, path: string[], fetcher: typeof fetch = fetch, key = process.env.PRACTICE_PROXY_KEY): Promise<Response> {
  const target = practiceTarget(path);
  if (!target || request.method !== 'POST') return response('Страница не найдена.',404);
  if (!key) return response('Практика временно недоступна.',503);
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return response('Откройте практику из Telegram.',403);
  let body: string;
  try {
    body = await limitedBody(request.body,32768);
    const data = JSON.parse(body);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return response('Некорректный запрос.',400);
  } catch (e) { return response('Некорректный запрос.', e instanceof Error && e.message === 'size' ? 413 : 400); }
  try {
    const upstream = await fetcher(ORIGIN + target, {
      method:'POST', headers:{'Content-Type':'application/json','X-Practice-Proxy-Key':key,'X-Practice-Player-UA':(request.headers.get('user-agent') || '').slice(0,400)},
      body, cache:'no-store', redirect:'error', signal:AbortSignal.timeout(20000),
    });
    if (upstream.status >= 500) return response('Не удалось открыть практику. Попробуйте ещё раз.',503);
    const data = JSON.parse(await limitedBody(upstream.body,524288));
    return Response.json(data,{status:upstream.status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  } catch { return response('Нет связи с практикой. Попробуйте ещё раз.',503); }
}
