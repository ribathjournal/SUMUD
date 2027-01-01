/* Phones and tablets only. A browser tab on a phone may use far less memory than one on a desktop; past the limit the
   system closes the page ("a problem repeatedly occurred"). So here: pictures are made smaller on their way in, only a
   few big files are open at once, and if the page was closed anyway the next start is lighter still. */
(()=>{const W=window;if(!(matchMedia('(hover:none)').matches||(navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches))||/[?&]berat\b/.test(location.search))return;
const LS=k=>{try{return localStorage.getItem(k)}catch(e){return null}},SS=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
// a page that is left says so; one that was shut down by the phone does not
let jt=+(LS('sumud_hpn2')||0),lalu='';if(LS('sumud_hpr')&&LS('sumud_hpv')==='2'){SS('sumud_hpn2',jt=Math.min(3,jt+1));lalu=LS('sumud_hpj')||'awal';}SS('sumud_hpv','2');
const on=()=>SS('sumud_hpr','1'),off=()=>SS('sumud_hpr',null);on();addEventListener('pagehide',off);addEventListener('pageshow',on);document.addEventListener('visibilitychange',()=>document.hidden?off():on());
const m=location.search.match(/[?&]hpt=(\d)/);if(m)jt=+m[1];const t=m?Math.min(2,jt):2;if(!LS('sumud_gfx')||t)SS('sumud_gfx','ringan');
const HP=W.HP={tingkat:t,jatuh:jt,big:[1024,512,512][t],std:[512,256,128][t],pr:[1,.85,.7][t]};
const BIG=/(lm_|_lm|walldec|marks|groundmap|figv\/|sol_|ov_)/;
/* big files one after another: the text of a file, what it opens to and the model made of it lie in memory together */
/* the phone's own copies of pictures and models (made by hp/paket.py); only in the web package */
const KC=new Set(W.HPK||[]),ke=u=>KC.size?u.replace(/assets\/([^?#]+)/,(a,k)=>KC.has(k)?'assets/hp/'+k:a):u;
if(KC.size){const D=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...D,set(v){D.set.call(this,ke(String(v)));}});}
const F=W.fetch.bind(W),N=t?1:2,Q=[];let n=0;const next=()=>{while(n<N&&Q.length){n++;Q.shift()();}};
W.fetch=(u,o)=>{const s=typeof u==='string'?u:u&&u.url||'';if(typeof u==='string')u=ke(u);if(!/\.json(\?|$)/.test(s)||/(index|layout|ring|nav|surf)\.json/.test(s))return F(u,o);
  return new Promise((ok,no)=>{Q.push(()=>{let d=false;const done=()=>{if(!d){d=true;setTimeout(()=>{n--;next();},0);}};
    F(u,o).then(r=>{const j=r.json.bind(r),x=r.text.bind(r);r.json=()=>j().finally(done);r.text=()=>x().finally(done);setTimeout(done,6000);ok(r);},e=>{done();no(e);});});next();});};
/* pictures inside models and those of the scenes */
const C=W.createImageBitmap&&W.createImageBitmap.bind(W);
if(C)W.createImageBitmap=async(...a)=>{const b=await C(...a);if(a.length>2||!(a[0] instanceof Blob))return b;const w=b.width,h=b.height,cap=w>=h*2?HP.std*2:HP.std,k=cap/Math.max(w,h);if(k>=1)return b;
  try{const o={...(a[1]||{})};delete o.imageOrientation;const c=await C(b,{...o,resizeWidth:Math.max(1,Math.round(w*k)),resizeHeight:Math.max(1,Math.round(h*k)),resizeQuality:'medium'});b.close();return c;}catch(e){return b;}};
/* pictures the game loads by name: two at a time, drawn small, the large one let go */
const P=[];let p=0;const pn=()=>{while(p<2&&P.length){p++;P.shift()();}};
HP.three=T=>{if(!T||!T.ImageLoader)return;if(T.KTX2Loader)T.KTX2Loader.prototype.workerLimit=1;const L=T.ImageLoader.prototype;
  L.load=function(u,ok,_,no){u=(this.path||'')+u;u=ke(this.manager.resolveURL(u));const im=new Image(),M=this.manager,sm=/\/px\//.test(u)?t?512:768:BIG.test(u)?HP.big:HP.std;M.itemStart(u);
    P.push(()=>{const sl=()=>{p--;pn();};if(this.crossOrigin!==undefined&&u.slice(0,5)!=='data:')im.crossOrigin=this.crossOrigin;
      im.onload=()=>{const w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,sm/Math.max(w,h));if(k===1||/groundmap|sky\d/.test(u)&&!t){im.onload=null;sl();if(ok)ok(im);M.itemEnd(u);return;}const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.onload=null;im.removeAttribute('src');sl();if(ok)ok(c);M.itemEnd(u);};
      im.onerror=e=>{sl();if(no)no(e);M.itemError(u);M.itemEnd(u);};im.src=u;});pn();return im;};
  /* once a picture is on the graphics side the copy here is let go. (A page whose graphics the phone threw away starts again.) */
  if(T.REVISION==='128'){const TL=T.TextureLoader.prototype,l0=TL.load;TL.load=function(u,ok,pr,no){const x=l0.call(this,u,ok,pr,no);if(!/fp2d|cap\d/.test(u))x.onUpdate=()=>{const c=x.image;if(!c||!(c.getContext||c.src)||c.width<200)return;x.onUpdate=null;setTimeout(()=>{Object.defineProperty(x,'needsUpdate',{set(){},configurable:true});if(c.getContext)c.width=c.height=1;else c.removeAttribute('src');},4000);};return x;};
    document.addEventListener('webglcontextlost',()=>{off();const go=()=>location.reload();document.hidden?document.addEventListener('visibilitychange',go,{once:true}):setTimeout(go,300);},true);}};
/* nothing drawn by the game itself is larger than this either (three.js r128 makes larger pictures fit) */
const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,o){const g=G.call(this,k,o);if(g&&/^webgl/.test(k)&&!g.__hp){g.__hp=1;const q=g.getParameter.bind(g);if(this.id==='view'&&W.THREE&&W.THREE.REVISION==='128')g.getParameter=x=>x===3379?Math.min(1536,q(x)):q(x);}return g;};
/* sound on an iPhone: it may only begin in the end of a touch (not in its beginning), it may fall silent again after a call
   or another app, and the ring switch mutes it unless the page says that it plays media */
const AC=[];for(const k of['AudioContext','webkitAudioContext']){const O=W[k];if(O)W[k]=new Proxy(O,{construct(c,a,n){const x=Reflect.construct(c,a,c);AC.push(x);return x;}});}
let ses=false;try{if(navigator.audioSession){navigator.audioSession.type='playback';ses=true;}}catch(e){}
let sil=null;const bunyi=()=>{if(W.AUD&&W.AUD.paused)return;
  if(!ses&&!sil&&/iPhone|iPad|Macintosh/.test(navigator.userAgent)){const n=4000,b=new DataView(new ArrayBuffer(44+n)),w=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');b.setUint32(4,36+n,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,8000,true);b.setUint16(32,1,true);b.setUint16(34,8,true);w(36,'data');b.setUint32(40,n,true);for(let i=0;i<n;i++)b.setUint8(44+i,128);
    sil=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));sil.loop=true;sil.setAttribute('playsinline','');}
  if(sil&&sil.paused){const p=sil.play();if(p&&p.catch)p.catch(()=>{});}
  for(const c of AC)if(c.state!=='running'&&c.state!=='closed'){try{const p=c.resume();if(p&&p.catch)p.catch(()=>{});const q=c.createBufferSource();q.buffer=c.createBuffer(1,1,c.sampleRate);q.connect(c.destination);q.start(0);}catch(e){}}};
for(const e of['touchend','pointerup','click'])addEventListener(e,bunyi,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(sil&&document.hidden)sil.pause();});HP.ac=AC;
/* how far did it get? If the phone closes the page, the title says where that was, so it can be passed on */
HP.jejak=k=>{HP.j=k;SS('sumud_hpj',k);};HP.jejak('membuka halaman');let nf=0;const f9=W.fetch;W.fetch=(u,o)=>{nf++;return f9(u,o);};
let t0=0;const iv=setInterval(()=>{const g=document.getElementById('go'),s=document.getElementById('start');if(!g||!s)return;
  if(s.hidden){if(!t0)t0=Date.now();const d=Math.round((Date.now()-t0)/1000);if(d<20||d%10===0)HP.jejak('bermain '+d+' detik');const b=document.getElementById('hpk');if(b)b.remove();}
  else if(!g.disabled)HP.jejak('siap di menu');else HP.jejak('memuat, berkas ke-'+nf);},400);
if(lalu||/[?&]hpinfo\b/.test(location.search))addEventListener('DOMContentLoaded',()=>{const v=(navigator.userAgent.match(/OS (\d+_\d+)|Android (\d+)/)||[])[0]||'',d=document.createElement('div');d.id='hpk';d.style.cssText='position:fixed;left:50%;top:max(6px,env(safe-area-inset-top));transform:translateX(-50%);z-index:99999;max-width:92vw;padding:6px 12px;background:rgba(10,9,7,.88);color:#f1e6d0;font:500 14px/1.35 "Barlow Condensed",system-ui,sans-serif;text-align:center;pointer-events:none';
  d.textContent='HP menutup game tadi. Berhenti saat: '+(lalu||'-')+'. Sekarang mode ringan '+(t+1)+'. ('+v.replace('_','.')+', '+screen.width+'x'+screen.height+')';document.body.append(d);});
})();
