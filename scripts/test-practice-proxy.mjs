import test from 'node:test';
import assert from 'node:assert/strict';
import {practiceTarget,forwardPractice} from '../src/lib/practice-proxy.ts';
const req = (body='{}',origin='https://zeland.it.com') => new Request('https://zeland.it.com/api/practice/one/open',{method:'POST',headers:{Origin:origin},body});

test('only three participant actions are routed; no CRM or arbitrary destination',()=>{
  assert.equal(practiceTarget(['one','open']),'/miniapp/school/open');
  assert.equal(practiceTarget(['123','snizit-vazhnost','audio']),'/miniapp/api/123/snizit-vazhnost/audio');
  for(const p of [['one','admin'],['api','session'],['https://evil.test','x','open'],['123','../crm','open'],['123','x','open','extra']]) assert.equal(practiceTarget(p),null);
});
test('keeps auth data and session, sends server credential, omits client cookies',async()=>{
  let called=false;
  const r=await forwardPractice(req('{"init_data":"signed","session":"test-session"}'),['one','open'],async(url,options)=>{
    called=true;assert.equal(url,'https://telegramcore-production.up.railway.app/miniapp/school/open');
    assert.equal(options.headers['X-Practice-Proxy-Key'],'server-secret');assert.equal(options.headers.Cookie,undefined);
    assert.equal(JSON.parse(options.body).init_data,'signed');
    return Response.json({progress:{action:'one step'}},{headers:{'Set-Cookie':'unwanted','Location':'https://internal.example'}});
  },'server-secret');
  assert.ok(called);assert.equal(r.status,200);assert.equal(r.headers.get('set-cookie'),null);assert.equal(r.headers.get('location'),null);assert.match(r.headers.get('cache-control'),/no-store/);
});
test('rejects cross-origin, oversized and malformed requests before upstream',async()=>{
  const fail=async()=>{throw Error('must not fetch')};
  assert.equal((await forwardPractice(req('{}','https://other.test'),['one','open'],fail,'secret')).status,403);
  assert.equal((await forwardPractice(req('x'.repeat(32769)),['one','open'],fail,'secret')).status,413);
  assert.equal((await forwardPractice(req('['),['one','open'],fail,'secret')).status,400);
});
test('preserves access denials and never exposes upstream failure details',async()=>{
  const denied=await forwardPractice(req(),['one','open'],async()=>Response.json({detail:'Откройте из Telegram'},{status:401}),'secret');assert.equal(denied.status,401);
  const failed=await forwardPractice(req(),['one','open'],async()=>new Response('private stack trace',{status:500}),'secret');assert.equal(failed.status,503);assert.ok(!(await failed.text()).includes('private'));
});
