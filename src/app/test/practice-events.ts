type Params = Record<string,string|number>;
export function ga(name:string,params:Params={}) {
  const w=window as Window & {gtag?:(...args:unknown[])=>void; practiceGaQueue?:unknown[][]};
  const payload={content_name:"reduce_importance",...params};
  if (w.gtag) w.gtag("event",name,payload);
  else (w.practiceGaQueue??=[]).push(["event",name,payload]);
}

export function record(event:string,extra:Params={}) {
  void fetch("/api/practice-landing-count",{
    method:"POST",credentials:"omit",referrerPolicy:"no-referrer",keepalive:true,
    headers:{"Content-Type":"application/json"},body:JSON.stringify({event,...extra})
  }).catch(()=>{});
}

export function track(event:string,placement="") {
  ga(event,placement?{placement}:{});
  if(event==="practice_offer_open") record("offer");
  else if(event==="practice_telegram_click") record("cta_"+placement);
  else record(event);
}

export function observeLanding(){
  const sent=new Set<string>();
  const once=(event:string)=>{if(!sent.has(event)){sent.add(event);track(event)}};
  let active=0,previous=performance.now();
  const tick=()=>{
    const now=performance.now();
    if(!document.hidden){
      active+=Math.min(1500,now-previous);
      for(const seconds of [15,60])if(active>=seconds*1000)once("practice_active_"+seconds+"s");
    }
    previous=now;
  };
  const scroll=()=>{
    if(document.hidden||window.scrollY<=0)return;
    const depth=100*(window.scrollY+window.innerHeight)/document.documentElement.scrollHeight;
    for(const mark of [25,50,75,90])if(depth>=mark)once("practice_scroll_"+mark);
  };
  const timer=setInterval(tick,1000);
  window.addEventListener("scroll",scroll,{passive:true});
  return ()=>{clearInterval(timer);window.removeEventListener("scroll",scroll)};
}

// The two players expose actual played ranges. Replays and gaps from seeking
// do not add coverage. Keep the per-load key in memory and out of GA.
export function coverage(ranges:number[][],duration:number){
  let end=0,total=0;
  for(const [a,b] of [...ranges].sort((a,b)=>a[0]-b[0])){
    if(!Number.isFinite(a)||!Number.isFinite(b)||b<=a)continue;
    total+=Math.max(0,Math.min(duration,b)-Math.max(end,a));
    end=Math.max(end,b);
  }
  return Math.min(total,duration);
}

export class VideoReport {
  private id="";
  private best=0;
  private saved=0;
  private length=0;
  private complete=false;
  private markers=new Set<number>();
  constructor(private provider:string){}
  update(ranges:number[][],duration:number,ended=false,force=false){
    if(!(Number.isFinite(duration)&&duration>0))return;
    const n=coverage(ranges,duration);
    if(!n)return;
    if(!this.id)this.id=crypto.randomUUID();
    this.length=duration;
    this.best=Math.max(this.best,n);
    const p=100*this.best/duration;
    const params={video_provider:this.provider,video_title:"practice_intro",video_duration:Math.round(duration),watched_seconds:Math.round(this.best)};
    let changed=false;
    for(const mark of [0,10,25,50,75,90]){
      if(p<mark||this.markers.has(mark))continue;
      this.markers.add(mark);
      ga(mark?"video_progress":"video_start",{...params,video_percent:mark});
      changed=true;
    }
    if(ended&&p>=99&&!this.complete){
      this.complete=true;
      ga("video_complete",{...params,video_percent:Math.floor(p)});
      changed=true;
    }
    if(ended||force||changed||this.best-this.saved>=5)this.flush();
  }
  flush(){
    if(!this.best)return;
    this.saved=this.best;
    record("video",{play:this.id,duration:this.length,seconds:this.best,complete:Number(this.complete)});
  }
}
