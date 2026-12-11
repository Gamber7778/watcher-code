'use strict';
const $=id=>document.getElementById(id);
const tg=window.Telegram?.WebApp;
try{tg?.ready();tg?.expand();tg?.setHeaderColor('#151410');tg?.setBackgroundColor('#151410')}catch{}
const parts=location.pathname.split('/').filter(Boolean);
const api=parts[0]==='practice-one'?'/api/practice/one':`/api/practice/${encodeURIComponent(parts[1]||'')}/${encodeURIComponent(parts[2]||'')}`;
const preview=new URLSearchParams(location.search).get('preview')||'';
const session=crypto.randomUUID();
let config,guideConfig=null,progress={},isPreview=false,pending=[],sending=false,audioDirty=false,audioFlight=false,heard=[],lastAudio=null,lastWall=0,audioStarted=false,scrubbing=false;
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
 try{while(pending.length){await request('/event',pending[0]);pending.shift()}text($('sync'),'')}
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
  config=d.config;progress=d.progress||{};isPreview=d.preview;
   $('next-practice').hidden=parts[0]!=='practice-one';
  if(parts[0]==='practice-one'||config.slug==='snizit-vazhnost'){
   if(d.layoutPreview)guideConfig=config;
   else{try{const guideResponse=await fetch('/practice-app/preview-content.json',{cache:'no-store'});if(guideResponse.ok)guideConfig=await guideResponse.json()}catch{}}
  }
  text($('preview'),d.layoutPreview?'Предпросмотр · аудио доступно в Telegram':'Предпросмотр практики');
  $('preview').hidden=!isPreview;render();if(d.layoutPreview)text($('audio-missing'),'Чтобы слушать аудио, откройте практику из чата школы в Telegram.');$('content').hidden=false;
 }catch(e){text($('error-text'),e.message);$('error').hidden=false}
 finally{$('loading').hidden=true}
}
function render(){
 for(const id of ['title','subtitle','intro','week'])text($(id),guideConfig?.[id]??config[id]);
 document.title=(guideConfig?.title||config.title)+' — Zeland School';
 const src=config.audio_play_url||config.audio_url;
 if(config.cover_play_url){$('cover').src=config.cover_play_url;$('cover').hidden=false;$('cover').onerror=()=>{$('cover').hidden=true}}
 else $('cover').hidden=true;
 $('player').hidden=false;$('audio-missing').hidden=!!src;
 for(const id of ['play','speed'])$(id).disabled=!src;
 for(const id of ['back','forward','seek'])$(id).disabled=true;
 if(src){a.src=src;text($('duration'),config.audio_duration>0?fmt(config.audio_duration):'Аудио');text($('total'),config.audio_duration>0?fmt(config.audio_duration):'—:—')}
 else{a.removeAttribute('src');text($('duration'),'Скоро');text($('player-status'),'Запись готовится');text($('total'),'—:—');}
 $('steps').replaceChildren();
 (guideConfig?.steps||config.steps||[]).forEach((step,i)=>{const box=document.createElement('article');box.className='step';const number=document.createElement('span');number.className='step-number';number.setAttribute('aria-hidden','true');text(number,String(i+1));const body=document.createElement('div');const title=document.createElement('h3');text(title,step.title);body.append(title);for(const paragraph of step.text.replace('Выберите знакомую ситуацию выше.','Вспомните одну рабочую ситуацию.').split(/\n\s*\n/)){const p=document.createElement('p');text(p,paragraph);body.append(p)}box.append(number,body);$('steps').append(box);
  if(guideConfig&&i===0)$('steps').append(importanceFigure());
  if(guideConfig&&i===1)$('steps').append(controlMap());
  if(guideConfig&&i===2)$('steps').append(intentionFigure());
 });

}
function node(tag,className,value){const el=document.createElement(tag);el.className=className;if(value)text(el,value);return el}
function arrow(className){
 const wrap=node('span','method-arrow '+className);wrap.setAttribute('aria-hidden','true');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.5');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','M5 12h14m-5-5 5 5-5 5');svg.append(path);wrap.append(svg);return wrap;
}
function outcome(label){const p=node('p','control-outcome');p.append(arrow('arrow-down'),node('span','',label));return p}
function illustration(src,alt){const img=node('img','practice-illustration');const stem=src.replace('.webp','');img.srcset=stem+'-640.webp 640w, '+stem+'-960.webp 960w';img.sizes='(max-width: 520px) calc(100vw - 46px), 474px';img.src=stem+'-960.webp';img.alt=alt;img.width=960;img.height=640;img.loading='lazy';img.decoding='async';return img}
function importanceFigure(){
 const figure=node('figure','method-figure');
 figure.append(illustration('/practice-app/images/importance-thread.webp','Тугая нить вокруг камня переходит в свободную петлю — образ ослабления хватки.'));
 const caption=node('figcaption','');caption.append(node('span','figure-eyebrow','СНИЗИТЬ ВАЖНОСТЬ'));
 const row=node('div','shift-row');row.append(node('span','','«Только так. Иначе нельзя»'),arrow('shift-arrow'),node('span','shift-target','«Мне это важно. Я допускаю другой путь»'));caption.append(row);
 caption.append(node('p','figure-note','Меньше требования к исходу. Больше пространства для действия.'));figure.append(caption);return figure;
}
function controlMap(){
 const map=node('section','control-map');map.setAttribute('aria-label','Разделите ситуацию на две части');
 const own=node('div','control-own');own.append(node('span','figure-eyebrow','МОЯ ЧАСТЬ'),node('h4','','То, что я могу сделать'));
 const list=node('ul','');for(const line of ['Мои действия и решения','Подготовка и ясные условия','Мой следующий шаг'])list.append(node('li','',line));own.append(list,outcome('Направить сюда внимание'));
 const other=node('div','control-other');other.append(node('span','figure-eyebrow','ЗА ПРЕДЕЛАМИ МОЕГО КОНТРОЛЯ'),node('h4','','То, что нельзя решить за других'));
 const list2=node('ul','');for(const line of ['Решение и реакция другого человека','Обстоятельства','Точный момент результата'])list2.append(node('li','',line));other.append(list2,outcome('Допустить неопределённость'));
 map.append(own,other);return map;
}
function intentionFigure(){
 const figure=node('figure','method-figure path-figure');figure.append(illustration('/practice-app/images/intention-path.webp','Две изгибающиеся дорожки сходятся у одного горизонта — направление сохраняется, путь может меняться.'));
 const caption=node('figcaption','');caption.append(node('span','figure-eyebrow','СОХРАНИТЬ НАМЕРЕНИЕ'),node('p','path-caption','Направление остаётся. Путь может быть другим.'));
 const flow=node('div','intention-flow');for(const label of ['Моя цель','→','Мой следующий шаг','→','Место другому исходу'])flow.append(label==='→'?arrow('flow-arrow'):node('span','flow-label',label));caption.append(flow);figure.append(caption);return figure;
}
let guideSeen=false;
const guideObserver=new IntersectionObserver(entries=>{if(!guideSeen&&config&&entries.some(e=>e.isIntersecting)){guideSeen=true;void event('guide_opened');guideObserver.disconnect()}},{threshold:.2});
guideObserver.observe($('guide-title'));
function duration(){return Number.isFinite(a.duration)&&a.duration>0?a.duration:0}
function showPosition(position){
 text($('current'),fmt(position));const percent=duration()?100*position/duration():0;
 $('seek').value=String(percent);$('played').value=percent;
 $('seek').setAttribute('aria-valuetext',fmt(position)+' из '+fmt(duration()||config?.audio_duration));
}
function seekTo(position){if(!duration())return;lastAudio=null;a.currentTime=Math.max(0,Math.min(duration(),position));showPosition(a.currentTime)}
function playState(playing){$('play').setAttribute('aria-label',playing?'Пауза':'Включить аудио');text($('player-status'),playing?'Слушайте в своём темпе':'На паузе')}
$('play').onclick=async()=>{
 if(!a.getAttribute('src'))return;
 if(!a.paused){a.pause();return}
 $('audio-error').hidden=true;text($('player-status'),'Загружаем запись…');
 try{if(a.error)a.load();if(a.ended)a.currentTime=0;await a.play()}
 catch{$('audio-error').hidden=false;text($('player-status'),'Попробуйте ещё раз');$('play').setAttribute('aria-label','Включить аудио')}
};
$('back').onclick=()=>seekTo(a.currentTime-15);
$('forward').onclick=()=>seekTo(a.currentTime+15);
$('speed').onclick=()=>{const speeds=[1,1.25,1.5,.75];a.playbackRate=speeds[(speeds.indexOf(a.playbackRate)+1)%speeds.length];text($('speed'),a.playbackRate+'×');$('speed').setAttribute('aria-label','Скорость воспроизведения: '+a.playbackRate+'. Нажмите для изменения')};
$('seek').oninput=()=>{if(!duration())return;scrubbing=true;lastAudio=null;const value=Number($('seek').value);$('played').value=value;text($('current'),fmt(duration()*value/100));$('seek').setAttribute('aria-valuetext',fmt(duration()*value/100)+' из '+fmt(duration()))};
$('seek').onchange=()=>{const target=duration()*Number($('seek').value)/100;scrubbing=false;seekTo(target)};
$('seek').onpointercancel=()=>{scrubbing=false;showPosition(a.currentTime)};
a.onloadedmetadata=()=>{
 if(!duration())return;
 text($('total'),fmt(duration()));text($('duration'),fmt(duration()));
 for(const id of ['back','forward','seek'])$(id).disabled=false;
 if(progress.audio_key===(config.audio_key||config.audio_url)&&progress.audio_position>0&&progress.audio_position<duration()-2)a.currentTime=progress.audio_position;
 showPosition(a.currentTime);
};
a.onplay=()=>{playState(true);lastAudio=a.currentTime;lastWall=performance.now();if(!audioStarted){audioStarted=true;void event('audio_started')}};
a.onplaying=()=>{playState(true);$('audio-error').hidden=true};
a.onwaiting=()=>{if(!a.paused)text($('player-status'),'Загружаем запись…')};
a.onpause=()=>{playState(false);lastAudio=null;void flushAudio()};
a.onseeking=()=>{lastAudio=null};
a.onseeked=()=>{lastAudio=a.currentTime;lastWall=performance.now();if(!scrubbing)showPosition(a.currentTime)};
a.onended=()=>{playState(false);text($('player-status'),'Можно перейти к практике');void flushAudio()};
a.onerror=()=>{$('audio-error').hidden=false;text($('player-status'),'Запись не загрузилась');$('play').setAttribute('aria-label','Включить аудио')};
a.ontimeupdate=()=>{
 const pos=a.currentTime,wall=performance.now();if(!scrubbing)showPosition(pos);
 if(!a.paused&&!a.seeking&&!scrubbing&&lastAudio!==null){const delta=pos-lastAudio,elapsed=(wall-lastWall)/1000;if(delta>0&&delta<=Math.max(1,elapsed*a.playbackRate+1)&&delta<10){heard=merge([...heard,[lastAudio,pos]]);audioDirty=true}}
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


const topicActivity = new Set();
function recordTopicActivity(activity){
 if(isPreview || topicActivity.has(activity))return;
 topicActivity.add(activity);
 request('/topic',{activity}).catch(()=>topicActivity.delete(activity));
}
$('topic-text').addEventListener('input',()=>{
 if($('topic-text').value.trim())recordTopicActivity('typing');
});
$('topic-open').onclick=()=>{
 const form=$('topic-form');form.hidden=!form.hidden;
 $('topic-open').setAttribute('aria-expanded',String(!form.hidden));
 if(!form.hidden){recordTopicActivity('opened');$('topic-text').focus();}
};
$('topic-form').onsubmit=async e=>{
 e.preventDefault();
 if(isPreview){text($('topic-status'),'Чтобы отправить тему, откройте практику через бота школы в Telegram.');return}
 const topic=$('topic-text').value.trim();
 if(!topic){$('topic-text').focus();return}
 $('topic-send').disabled=true;
 try{
  await request('/topic',{topic});
  $('topic-form').hidden=true;$('topic-open').setAttribute('aria-expanded','false');
  text($('topic-open'),'Изменить тему');text($('topic-status'),'Спасибо! Мы сохранили вашу тему для команды школы.');
 }catch(error){text($('topic-status'),error.message)}finally{$('topic-send').disabled=false}
};

$('course-program').onclick=()=>{void event('offer_clicked')};
