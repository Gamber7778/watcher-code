'use strict';
const $=id=>document.getElementById(id);
const tg=window.Telegram?.WebApp;
try{tg?.ready();tg?.expand();tg?.setHeaderColor('#121310');tg?.setBackgroundColor('#121310')}catch{}
const parts=location.pathname.split('/').filter(Boolean);
const api=parts[0]==='practice-one'?'/api/practice/one':`/api/practice/${encodeURIComponent(parts[1]||'')}/${encodeURIComponent(parts[2]||'')}`;
const preview=new URLSearchParams(location.search).get('preview')||'';
const session=crypto.randomUUID();
let config,progress={},isPreview=false,selected='',pending=[],sending=false,audioDirty=false,audioFlight=false,heard=[],lastAudio=null,lastWall=0,audioStarted=false;
const a=$('audio');
const fmt=n=>`${Math.floor((n||0)/60)}:${String(Math.floor((n||0)%60)).padStart(2,'0')}`;
async function request(path,body){
 const r=await fetch(api+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({init_data:tg?.initData||'',preview,session,...body}),cache:'no-store',keepalive:true});
 let d;try{d=await r.json()}catch{throw Error('Не удалось открыть практику. Проверьте соединение.')}
 if(!r.ok){const error=Error(d.detail||'Не удалось сохранить. Попробуйте ещё раз.');error.status=r.status;throw error;}
 return d;
}
function text(el,value){el.textContent=value||''}
function merge(ranges){const out=[];for(const p of ranges.sort((a,b)=>a[0]-b[0])){const end=out[out.length-1];if(end&&p[0]<=end[1]+.2)end[1]=Math.max(end[1],p[1]);else out.push([...p])}return out}
function event(name,detail={}){
 if(isPreview)return Promise.resolve();
 const entry={id:crypto.randomUUID(),event:name,...detail};pending.push(entry);return flush();
}
async function flush(){
 if(sending||!pending.length)return;sending=true;
 try{while(pending.length){await request('/event',pending[0]);pending.shift()}text($('sync'),'Прогресс сохранён.')}
 catch(e){text($('sync'),e.message+' Оставьте практику открытой: повторим сохранение.')}
 finally{sending=false}
}
async function layoutPreview(){
 const r=await fetch('/practice-app/preview-content.json',{cache:'no-store'});
 if(!r.ok)throw Error('Не удалось загрузить практику. Попробуйте ещё раз.');
 return {config:await r.json(),progress:{},preview:true,layoutPreview:true};
}
async function load(){
 $('loading').hidden=false;$('error').hidden=true;
 try{
  let d;
  if(!tg?.initData&&!preview)d=await layoutPreview();
  else {try{d=await request('/open',{})}catch(e){if(e.status===404&&!preview)d=await layoutPreview();else throw e}}
  config=d.config;progress=d.progress||{};isPreview=d.preview;selected=progress.situation||'';
  text($('preview'),d.layoutPreview?'Предпросмотр · запись ещё не добавлена':'Предпросмотр · ответы не сохраняются в статистику');
  $('preview').hidden=!isPreview;render();$('content').hidden=false;
 }catch(e){text($('error-text'),e.message);$('error').hidden=false}
 finally{$('loading').hidden=true}
}
function choose(id,track=true){
 selected=id;const item=config.situations.find(x=>x.id===id);if(!item)return;
 for(const b of $('situations').children)b.setAttribute('aria-pressed',String(b.dataset.id===id));
 text($('chosen-context'),item.label);$('chosen-context').hidden=false;text($('thought'),item.thought);text($('reframe'),item.reframe);$('reflection').hidden=false;$('use-example').hidden=false;
 if(track)void event('situation_selected',{situation:id});
}
function render(){
 for(const id of ['title','subtitle','intro','week'])text($(id),config[id]);
 document.title=config.title+' — Zeland School';
 const src=config.audio_play_url||config.audio_url;
 if(config.cover_play_url){$('cover').src=config.cover_play_url;$('cover').hidden=false;$('cover').onerror=()=>{$('cover').hidden=true}}
 else $('cover').hidden=true;
 $('player').hidden=false;$('audio-missing').hidden=!!src;
 for(const id of ['play','back','forward','speed','seek'])$(id).disabled=!src;
 if(src){a.src=src;text($('duration'),fmt(config.audio_duration));text($('total'),fmt(config.audio_duration))}
 else{a.removeAttribute('src');text($('duration'),'Запись готовится');text($('total'),'—:—');}
 $('situations').replaceChildren();
 for(const item of config.situations){const b=document.createElement('button');b.dataset.id=item.id;b.type='button';b.setAttribute('aria-pressed','false');text(b,item.label);b.onclick=()=>choose(item.id);$('situations').append(b)}
 if(selected)choose(selected,false);
 $('steps').replaceChildren();
 config.steps.forEach((step,i)=>{const box=document.createElement('article');box.className='step';const label=document.createElement('h3');text(label,step.title);const p=document.createElement('p');text(p,step.text.replace('Выберите знакомую ситуацию выше.','Вспомните выбранную рабочую ситуацию.'));const b=document.createElement('button');b.type='button';const done=(progress.steps||[]).includes(i);text(b,done?'Готово ✓':'Отметить шаг');b.setAttribute('aria-pressed',String(done));b.onclick=()=>{if(b.getAttribute('aria-pressed')==='true')return;b.setAttribute('aria-pressed','true');text(b,'Готово ✓');progress.steps=[...new Set([...(progress.steps||[]),i])];updateStep();void event('step_completed',{step:i});};box.append(label,p,b);$('steps').append(box)});
 $('step-dots').replaceChildren();config.steps.forEach((_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Шаг '+(i+1));b.onclick=()=>{stepIndex=i;updateStep()};$('step-dots').append(b)});stepIndex=0;updateStep();
 text($('privacy'),isPreview?'Предпросмотр: ответы не сохраняются.':'Ваш ответ доступен вам и команде школы. Не указывайте личные данные клиентов.');
 $('action').value=progress.action||'';
 if(progress.action)text($('save-status'),'Ваш шаг сохранён. Его можно уточнить.');
 for(const [id,href,label,ev] of [['pdf',config.pdf_play_url||config.pdf_url,'Скачать гайд в PDF','pdf_clicked'],['offer',config.offer_url,config.offer_label,'offer_clicked']]){const el=$(id);el.hidden=!href;if(href){el.href=href;el.target='_blank';el.rel='noopener noreferrer';text(el,label);el.onclick=()=>void event(ev)}}
}
let stepIndex=0;
function updateStep(){
 const count=config.steps.length;
 [...$('steps').children].forEach((el,i)=>el.hidden=i!==stepIndex);
 [...$('step-dots').children].forEach((el,i)=>el.setAttribute('aria-current',i===stepIndex?'step':'false'));
 text($('step-count'),'Шаг '+(stepIndex+1)+' из '+count);
 text($('done-count'),'Отмечено '+(progress.steps||[]).length+' / '+count);
 $('step-prev').disabled=stepIndex===0;
 text($('step-next'),stepIndex===count-1?'Записать мой шаг':'Дальше');
}
function showPanel(name){
 for(const id of ['situation','guide','result']){$('panel-'+id).hidden=id!==name;$('tab-'+id).setAttribute('aria-pressed',String(id===name))}
 if(name==='guide')void event('guide_opened');
 try{tg?.HapticFeedback?.selectionChanged()}catch{}
}
for(const name of ['situation','guide','result'])$('tab-'+name).onclick=()=>showPanel(name);
$('begin').onclick=()=>showPanel('guide');
$('step-prev').onclick=()=>{stepIndex=Math.max(0,stepIndex-1);updateStep()};
$('step-next').onclick=()=>{if(stepIndex<config.steps.length-1){stepIndex++;updateStep()}else showPanel('result')};
$('use-example').onclick=()=>{const item=config.situations.find(x=>x.id===selected);if(item){$('action').value=item.action;$('action').focus();text($('save-status'),'Измените пример под свою ситуацию.')}};
$('save').onclick=async()=>{
 const action=$('action').value.trim();if(!action){text($('save-status'),'Запишите одно действие, которое зависит от вас.');$('action').focus();return}
 if(isPreview){text($('save-status'),'Так будет выглядеть сохранённый шаг. В предпросмотре он не отправляется в CRM.');return}
 $('save').disabled=true;text($('save-status'),'Сохраняем…');
 const id=crypto.randomUUID();
 try{const d=await request('/event',{id,event:'action_saved',action});progress=d.progress||progress;text($('save-status'),'Сохранено. Возвращайтесь к своему шагу в течение недели.');tg?.HapticFeedback?.notificationOccurred('success')}
 catch(e){text($('save-status'),e.message+' Ваш текст остаётся здесь — нажмите «Сохранить» ещё раз.')}
 finally{$('save').disabled=false}
};
$('play').onclick=async()=>{if(!a.src)return;if(a.paused){try{await a.play();$('audio-error').hidden=true}catch{$('audio-error').hidden=false}}else a.pause()};
$('back').onclick=()=>{a.currentTime=Math.max(0,a.currentTime-15)};
$('forward').onclick=()=>{a.currentTime=Math.min(a.duration||config.audio_duration,a.currentTime+15)};
$('speed').onclick=()=>{const speeds=[1,1.25,1.5];a.playbackRate=speeds[(speeds.indexOf(a.playbackRate)+1)%speeds.length];text($('speed'),a.playbackRate+'×')};
$('seek').oninput=()=>{a.currentTime=(a.duration||config.audio_duration)*Number($('seek').value)/100};
a.onloadedmetadata=()=>{text($('total'),fmt(a.duration));if(progress.audio_key===(config.audio_key||config.audio_url)&&progress.audio_position>0&&progress.audio_position<a.duration-2)a.currentTime=progress.audio_position};
a.onplay=()=>{text($('play-icon'),'Ⅱ');$('play').setAttribute('aria-label','Пауза');lastAudio=a.currentTime;lastWall=performance.now();if(!audioStarted){audioStarted=true;void event('audio_started')}};
a.onpause=()=>{text($('play-icon'),'▶');$('play').setAttribute('aria-label','Включить аудио');lastAudio=null;void flushAudio()};
a.onseeking=()=>{lastAudio=null};
a.onseeked=()=>{lastAudio=a.currentTime;lastWall=performance.now()};
a.onended=()=>{text($('play-icon'),'▶');void flushAudio()};
a.onerror=()=>{$('audio-error').hidden=false};
a.ontimeupdate=()=>{
 const pos=a.currentTime,wall=performance.now();text($('current'),fmt(pos));$('seek').value=String(100*pos/(a.duration||config.audio_duration||1));
 if(!a.paused&&!a.seeking&&lastAudio!==null){const delta=pos-lastAudio,elapsed=(wall-lastWall)/1000;if(delta>0&&delta<=Math.max(1,elapsed*a.playbackRate+1)&&delta<10){heard=merge([...heard,[lastAudio,pos]]);audioDirty=true}}
 lastAudio=pos;lastWall=wall;
};
async function flushAudio(){
 if(isPreview||!audioDirty||audioFlight||!heard.length)return;audioFlight=true;
 const ranges=heard.slice(0,120).map(p=>p.map(x=>Math.min(x,config.audio_duration)));
 try{await request('/audio',{ranges,position:a.currentTime});heard=heard.filter(p=>!ranges.some(r=>r[0]<=p[0]&&r[1]>=p[1]));audioDirty=heard.length>0}
 catch{text($('sync'),'Прогресс аудио ожидает соединения. Повторим сохранение.')}
 finally{audioFlight=false}
}
setInterval(()=>{void flush();void flushAudio()},5000);
window.addEventListener('online',()=>{void flush();void flushAudio()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){void flush();void flushAudio()}});
$('retry').onclick=()=>void load();
void load();

