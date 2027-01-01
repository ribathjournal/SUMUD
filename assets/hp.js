/* Phones and tablets only. A browser tab on a phone may use far less memory than one on a desktop; past the limit the
   system closes the page ("a problem repeatedly occurred"). So here: pictures are made smaller on their way in, only a
   few big files are open at once, and if the page was closed anyway the next start is lighter still. */
(()=>{const W=window;if(!(matchMedia('(hover:none)').matches||(navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches))||/[?&]berat\b/.test(location.search))return;
const LS=k=>{try{return localStorage.getItem(k)}catch(e){return null}},SS=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
// a page that is left says so; one that was shut down by the phone does not
let jt=+(LS('sumud_hpn3')||0),lalu='';if(LS('sumud_hpr')&&LS('sumud_hpv')==='3'){SS('sumud_hpn3',jt=Math.min(3,jt+1));lalu=LS('sumud_hpj')||'awal';}SS('sumud_hpv','3');
const on=()=>SS('sumud_hpr','1'),off=()=>SS('sumud_hpr',null);on();addEventListener('pagehide',off);addEventListener('pageshow',on);document.addEventListener('visibilitychange',()=>document.hidden?off():on());
const m=location.search.match(/[?&]hpt=(\d)/);if(m)jt=+m[1];const t=m||W.HPP?Math.min(2,jt):2;if(!LS('sumud_gfx')||t)SS('sumud_gfx','ringan');
const PQ=W.HPP||null,HP=W.HP={tingkat:t,jatuh:jt,big:PQ?2048:[1024,512,512][t],std:PQ?2048:[512,256,128][t],pr:(PQ?[1.15,.9,.7]:[1,.85,.7])[t]};
const BIG=/(lm_|_lm|walldec|marks|groundmap|figv\/|sol_|ov_)/;
/* (the bundles of the scenes, paket_*, must not queue: the files that wait for them already hold the places) */
/* big files one after another: the text of a file, what it opens to and the model made of it lie in memory together */
/* the phone's own copies of pictures and models (made by hp/paket.py); only in the web package */
const KC=new Set(W.HPK||[]),ke=u=>KC.size?u.replace(/assets\/([^?#]+)/,(a,k)=>KC.has(k)?'assets/hp/'+k:a):u;
if(KC.size){const D=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...D,set(v){D.set.call(this,ke(String(v)));}});}
const F=W.fetch.bind(W),N=t?1:2,Q=[];
/* ---- the city in one file for all operations and a small one for each (made by hp/pak): no text that has to be opened
   first, no hundred and sixty requests, and it is let go as soon as the city stands ---- */
const kd=u=>{const m=/(?:^|\/)assets\/([^?#]+)/.exec(String(u));return m&&!/^(aud|vo|ui|home|hp|lib|m|v2)\//.test(m[1])?m[1]:'';};
if(PQ){const got=[0,0],tot=PQ.u[1]+PQ.o[1],maju=()=>{const q=(got[0]+got[1])/tot,e=document.getElementById('pg');if(e&&!HP.siap)e.style.width=Math.min(80,q*80).toFixed(0)+'%';HP.maju=q;},tid=ms=>new Promise(k=>setTimeout(k,ms));
  const unduh=async([u,n],i)=>{for(let k=0;;k++)try{const r=await F(u,k>1?{cache:'reload'}:{});if(!r.ok)throw Error('http '+r.status);let b;
      if(r.body&&r.body.getReader){b=new Uint8Array(n);let o=0;const R=r.body.getReader();for(;;){const{done,value:v}=await R.read();if(done)break;if(o+v.length>n)throw Error('ukuran');b.set(v,o);o+=v.length;got[i]=o;maju();}if(o!==n)throw Error('putus');b=b.buffer;}else{b=await r.arrayBuffer();if(b.byteLength!==n)throw Error('putus');}
      got[i]=n;maju();return b;}catch(e){if(k>=5)throw e;got[i]=0;HP.ulang=(HP.ulang||0)+1;await tid(600*2**k);}};
  const kem=async b=>{const u=new Uint8Array(b);if(u[0]!==31||u[1]!==139)return b;if(W.DecompressionStream)try{return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}catch(e){}return W.JZinf(u).slice().buffer;};
  const buka=(b,S)=>{const d=new DataView(b),n=d.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,n))),o=8+n,U=new Uint8Array(b);if(d.getUint32(0,true)!==0x314b5053)throw Error('paket');let a=1/0;for(const k in h.i)a=Math.min(a,h.i[k][0]);
    const im=a<1/0?b.slice(o+a):null,w=v=>Array.isArray(v)?v.map(w):v&&typeof v==='object'?(v.$?U.slice(o+v.$[0],o+v.$[0]+v.$[1]):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,w(x)]))):v;
    for(const k in h.i)S.i[k]=[im,h.i[k][0]-a,h.i[k][1],h.i[k][2]];for(const k in h.f)if(k==='lmv')S.lmv=w(h.f[k]);else S.f[k]=()=>w(h.f[k]);};
  HP.P=(async()=>{const S={f:{},i:{},lmv:null};/* one after the other: they never lie in memory twice */let b=await kem(await unduh(PQ.o,1));buka(b,S);b=await kem(await unduh(PQ.u,0));buka(b,S);b=null;HP.siap=1;return S;})();
  HP.P.catch(e=>{HP.gagal=String(e);const g=()=>{const o=document.getElementById('go');if(o)o.textContent='GAGAL MEMUAT';};document.readyState==='loading'?addEventListener('DOMContentLoaded',g):g();});
  const url=e=>URL.createObjectURL(new Blob([new Uint8Array(e[0],e[1],e[2])],{type:e[3]}));HP.url=url;
  HP.pix=u=>HP.P.then(p=>new Promise((ok,no)=>{const e=p.i[u],im=new Image(),q=e?url(e):'assets/'+u;im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height);c.width=c.height=1;if(e)URL.revokeObjectURL(q);ok(d);};im.onerror=no;im.src=q;}));
  /* a model as it comes from the pack: a plain material, and its picture is let go once the graphics have it */
  HP.model=(n,g)=>{const T=W.THREE;g.scene.traverse(m=>{if(!m.isMesh)return;const o=m.material,t=o.map;m.material=new T.MeshLambertMaterial({map:t,color:o.color,skinning:!!m.isSkinnedMesh,side:o.side});m.material.name=o.name;
    if(t&&/^(b_|car$|rubble$)/.test(n))t.onUpdate=()=>{t.onUpdate=null;setTimeout(()=>{Object.defineProperty(t,'needsUpdate',{set(){},configurable:true});const i=t.image;if(i&&i.close)i.close();},6000);};});};
  /* the city stands: the texts of the pack are no longer needed (pictures of clothes and smoke still are) */
  HP.lepas=()=>HP.P.then(p=>{p.f={};p.lmv=null;});}
let n=0;const next=()=>{while(n<N&&Q.length){n++;Q.shift()();}};
W.fetch=(u,o)=>{const s=typeof u==='string'?u:u&&u.url||'',k=HP.P&&/\.json(\?|$)/.test(s)?kd(s):'';if(k)return HP.P.then(p=>p.f[k]?{ok:true,status:200,json:async()=>p.f[k]()}:biasa(u,o));return biasa(u,o);};
const biasa=(u,o)=>{const s=typeof u==='string'?u:u&&u.url||'';if(typeof u==='string')u=ke(u);if(!/\.json(\?|$)/.test(s)||/(index|layout|ring|nav|surf|paket_\w+)\.json/.test(s))return F(u,o);
  return new Promise((ok,no)=>{Q.push(()=>{let d=false;const done=()=>{if(!d){d=true;setTimeout(()=>{n--;next();},0);}};
    F(u,o).then(r=>{const j=r.json.bind(r),x=r.text.bind(r);r.json=()=>j().finally(done);r.text=()=>x().finally(done);setTimeout(done,6000);ok(r);},e=>{done();no(e);});});next();});};
/* pictures inside models and those of the scenes */
const C=W.createImageBitmap&&W.createImageBitmap.bind(W);
if(C)W.createImageBitmap=async(...a)=>{const b=await C(...a);if(a.length>2||!(a[0] instanceof Blob))return b;const w=b.width,h=b.height,cap=w>=h*2?HP.std*2:HP.std,k=cap/Math.max(w,h);if(k>=1)return b;
  try{const o={...(a[1]||{})};delete o.imageOrientation;const c=await C(b,{...o,resizeWidth:Math.max(1,Math.round(w*k)),resizeHeight:Math.max(1,Math.round(h*k)),resizeQuality:'medium'});b.close();return c;}catch(e){return b;}};
/* pictures the game loads by name: two at a time, drawn small, the large one let go */
const P=[];let p=0;const pn=()=>{while(p<2&&P.length){p++;P.shift()();}};
HP.three=T=>{if(!T||!T.ImageLoader)return;if(T.KTX2Loader)T.KTX2Loader.prototype.workerLimit=1;const L=T.ImageLoader.prototype;
  const l9=L.load;
  L.load=function(u,ok,_,no){u=(this.path||'')+u;const ky=HP.P&&kd(u);u=ke(this.manager.resolveURL(u));const im=new Image(),M=this.manager;
    if(ky){M.itemStart(u);HP.P.then(p=>{const e=p.i[ky],q=e?HP.url(e):u;P.push(()=>{const sl=()=>{p_();if(e)URL.revokeObjectURL(q);};im.onload=()=>{im.onload=im.onerror=null;sl();if(ok)ok(im);M.itemEnd(u);};im.onerror=x=>{im.onload=im.onerror=null;sl();if(no)no(x);M.itemError(u);M.itemEnd(u);};im.src=q;if(!e)(HP.luar=HP.luar||[]).push(ky);});pn();},no);return im;}
    return biasaP.call(this,u,ok,no,im,M);};
  const p_=()=>{p--;pn();},biasaP=function(u,ok,no,im,M){const sm=/\/px\//.test(u)?t?512:768:BIG.test(u)?HP.big:HP.std;M.itemStart(u);
    P.push(()=>{const sl=()=>{p--;pn();};if(this.crossOrigin!==undefined&&u.slice(0,5)!=='data:')im.crossOrigin=this.crossOrigin;
      im.onload=()=>{const w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,sm/Math.max(w,h));if(k===1||/groundmap|sky\d/.test(u)&&!t){im.onload=null;sl();if(ok)ok(im);M.itemEnd(u);return;}const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.onload=null;im.removeAttribute('src');sl();if(ok)ok(c);M.itemEnd(u);};
      im.onerror=e=>{sl();if(no)no(e);M.itemError(u);M.itemEnd(u);};im.src=u;});pn();return im;};
  /* once a picture is on the graphics side the copy here is let go. (A page whose graphics the phone threw away starts again.) */
  if(T.REVISION==='128'){const TL=T.TextureLoader.prototype,l0=TL.load;TL.load=function(u,ok,pr,no){const x=l0.call(this,u,ok,pr,no);if(!/fp2d|cap\d/.test(u))x.onUpdate=()=>{const c=x.image;if(!c||!(c.getContext||c.src)||c.width<200)return;x.onUpdate=null;setTimeout(()=>{Object.defineProperty(x,'needsUpdate',{set(){},configurable:true});if(c.getContext)c.width=c.height=1;else c.removeAttribute('src');},4000);};return x;};
    document.addEventListener('webglcontextlost',()=>{if(HP.tutup)return;off();const go=()=>location.reload();document.hidden?document.addEventListener('visibilitychange',go,{once:true}):setTimeout(go,300);},true);}};
/* everything that lies with the graphics is written down, so that it can be given back at once: Safari itself would wait until it cleans up */
const KG=['VertexArray','Framebuffer','Renderbuffer','Texture','Buffer','Program','Shader'];
const catat=g=>{g.__m={};for(const k of KG){const c=g['create'+k],d=g['delete'+k];if(!c)continue;const S=g.__m[k]=new Set();g['create'+k]=function(...a){const o=c.apply(g,a);if(o)S.add(o);return o;};g['delete'+k]=function(o){S.delete(o);return d.call(g,o);};}};
HP.buang=g=>{try{g.useProgram(null);if(g.bindVertexArray)g.bindVertexArray(null);g.bindFramebuffer(36160,null);for(let i=0;i<16;i++){g.activeTexture(33984+i);g.bindTexture(3553,null);g.bindTexture(34067,null);}g.bindBuffer(34962,null);g.bindBuffer(34963,null);}catch(e){}
  for(const k of KG)for(const o of[...(g.__m&&g.__m[k]||[])])try{g['delete'+k](o);}catch(e){}try{g.finish();g.canvas.width=g.canvas.height=1;}catch(e){}};   /* not loseContext: a page with a lost context is never let go by Safari */
/* nothing drawn by the game itself is larger than this either (three.js r128 makes larger pictures fit) */
const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,o){const g=G.call(this,k,o);if(g&&/^webgl/.test(k)&&!g.__hp){g.__hp=1;(HP.gl=HP.gl||[]).push(g);catat(g);const q=g.getParameter.bind(g);if(this.id==='view'&&W.THREE&&W.THREE.REVISION==='128')g.getParameter=x=>x===3379?Math.min(1536,q(x)):q(x);}return g;};
/* to another page: this one is emptied first, and the way leads over an empty page (pindah.html), so that two cities never
   lie in memory together. (Safari keeps a page that is left by an ordinary link alive for the back button.) */
HP.pergi=u=>{if(HP.tutup)return;HP.tutup=1;off();HP.jejak('pindah');const d=document,n=new URL(u,location.href);d.documentElement.style.background='#0b0a08';if(d.body)d.body.style.visibility='hidden';
  setTimeout(()=>{W.requestAnimationFrame=()=>0;const h=setTimeout(()=>{},0);for(let i=0;i<=h;i++){clearTimeout(i);clearInterval(i);}
    /* (the sound is not closed by hand: a pending close keeps the page alive as well) */if(sil)try{sil.pause();}catch(e){}for(const e of d.querySelectorAll('img,video,audio'))e.removeAttribute('src');HP.P=null;
    /* giving back the graphics and going must happen in one breath: with a pause between them Safari holds on to the page */
    for(const g of HP.gl||[])HP.buang(g);location.replace(W.HPK?'pindah.html?ke='+encodeURIComponent(n.pathname.split('/').pop()+n.search):n.href);},50);};
/* a sheet as large as the screen costs a phone some twelve megabytes, also when nobody sees it: those at rest are not kept, and the menu is painted in one piece */
{const e=document.createElement('style');e.id='hpcss';const z=k=>`${k}:not([style*="opacity"]),${k}[style*="opacity: 0;"]`;
 e.textContent=`.mn-bg .bl,.mn-bg .ar:not(.on){display:none!important}.mn-bg,.mn-bg .rm,.mn-bg .ar,.mn-bg .sh,.mn-bg .dk{transform:none!important;transition:none!important;filter:none!important}.mn:not(.leave)::after{content:none!important}.mn-title,.mn-ops,.mn>section,.mn>div{animation:none!important}
${z('#supv')},${z('#blink')},${z('#hurt')}{visibility:hidden!important}${z('#fade')}{visibility:hidden!important;transition:opacity .8s,visibility 0s linear .8s!important}`;
 document.head.append(e);}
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
/* opened inside another app (Instagram, Facebook, TikTok ...): the small browser in there has less room than the real one. Say so, and hand over the link */
{const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua),dalam=/Instagram|FBAN|FBAV|FB_IAB|musical_ly|Bytedance|TikTok|Twitter|Line\/|; wv\)/.test(ua)||ios&&!/Safari\//.test(ua);
if(dalam||/[?&]hpapp\b/.test(location.search))addEventListener('DOMContentLoaded',()=>{const st=document.getElementById('start');if(!st)return;const d=document.createElement('div'),t=document.createElement('span'),b=document.createElement('button'),L=location.origin+location.pathname.replace(/[^/]*$/,'');d.id='hpa';
  d.style.cssText='position:fixed;left:50%;top:max('+(lalu?64:6)+'px,env(safe-area-inset-top));transform:translateX(-50%);z-index:99998;width:max-content;max-width:min(94vw,600px);box-sizing:border-box;display:flex;gap:14px;align-items:center;padding:6px 6px 6px 14px;background:rgba(10,9,7,.93);color:#f1e6d0;font:500 15px/1.35 "Barlow Condensed",system-ui,sans-serif;text-align:left';
  t.textContent='Game ini terbuka di dalam aplikasi lain. Kalau berat atau berhenti, buka lewat '+(ios?'Safari':'Chrome')+'.';b.type='button';b.textContent='Salin tautan';b.style.cssText='flex:none;min-height:44px;padding:0 16px;background:#f1e6d0;color:#14110c;border:0;border-radius:0;font:600 15px/1 "Barlow Condensed",system-ui,sans-serif';
  const lama=()=>{const x=document.createElement('textarea');x.value=L;x.style.cssText='position:fixed;left:0;top:0;opacity:0';document.body.append(x);x.select();x.setSelectionRange(0,999);let ok=false;try{ok=document.execCommand('copy');}catch(e){}x.remove();return ok;},kata=ok=>{b.textContent=ok?'Tersalin':'Salin tautan';if(!ok)t.textContent='Buka alamat ini lewat '+(ios?'Safari':'Chrome')+': '+L.replace(/^https?:\/\//,'');};
  for(const e of['pointerdown','pointerup','touchstart','touchend','click'])d.addEventListener(e,x=>x.stopPropagation(),{passive:true});
  b.addEventListener('click',()=>{const c=navigator.clipboard;if(c&&c.writeText)c.writeText(L).then(()=>kata(true),()=>kata(lama()));else kata(lama());});d.append(t,b);document.body.append(d);
  /* only on the title: in the menu it would lie over the tabs */const w=setInterval(()=>{const m=document.getElementById('mn');if(st.hidden||m&&m.dataset.s&&m.dataset.s!=='title'){clearInterval(w);d.remove();}},150);});}
if(lalu||/[?&]hpinfo\b/.test(location.search))addEventListener('DOMContentLoaded',()=>{const v=(navigator.userAgent.match(/OS (\d+_\d+)|Android (\d+)/)||[])[0]||'',d=document.createElement('div');d.id='hpk';d.style.cssText='position:fixed;left:50%;top:max(6px,env(safe-area-inset-top));transform:translateX(-50%);z-index:99999;max-width:92vw;padding:6px 12px;background:rgba(10,9,7,.88);color:#f1e6d0;font:500 14px/1.35 "Barlow Condensed",system-ui,sans-serif;text-align:center;pointer-events:none';
  d.textContent='HP menutup game tadi. Berhenti saat: '+(lalu||'-')+'. Sekarang mode ringan '+(t+1)+'. ('+v.replace('_','.')+', '+screen.width+'x'+screen.height+')';document.body.append(d);});
})();
