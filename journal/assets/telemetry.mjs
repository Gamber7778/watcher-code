const prefKey='zeland.journal.analytics';
function cookie(name){return document.cookie.split('; ').find(x=>x.startsWith(name+'='))?.slice(name.length+1);}
function setCookie(name,value){document.cookie=name+'='+value+'; Path=/; Max-Age=7776000; SameSite=Lax'+(location.hostname.endsWith('zeland.it.com')?'; Domain=zeland.it.com; Secure':'');}
export function consent(){const value=cookie('zeland_analytics');if(value==='yes'||value==='no')return value;try{return localStorage.getItem(prefKey);}catch{return null;}}
export function setConsent(value){setCookie('zeland_analytics',value);try{localStorage.setItem(prefKey,value);}catch{}if(value==='no'){document.cookie='zeland_device=; Path=/; Max-Age=0; Domain=zeland.it.com; Secure; SameSite=Lax';}}
export function trackSchool(){ /* The journal uses its own Google Analytics property. */ }
