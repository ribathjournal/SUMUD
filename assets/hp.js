/* Phones and tablets only. A browser tab on a phone may use far less memory than one on a desktop; past the limit the
   system closes the page ("a problem repeatedly occurred"). So here: pictures are made smaller on their way in, only a
   few big files are open at once, and if the page was closed anyway the next start is lighter still. */
(()=>{const W=window;if(!(matchMedia('(hover:none)').matches||(navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches))||/[?&]berat\b/.test(location.search))return;
const LS=k=>{try{return localStorage.getItem(k)}catch(e){return null}},SS=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
// a page that is left says so; one that was shut down by the phone does not
let jt=+(LS('sumud_hpn')||0);if(LS('sumud_hpr'))SS('sumud_hpn',jt=Math.min(3,jt+1));
const on=()=>SS('sumud_hpr','1'),off=()=>SS('sumud_hpr',null);on();addEventListener('pagehide',off);addEventListener('pageshow',on);document.addEventListener('visibilitychange',()=>document.hidden?off():on());
const m=location.search.match(/[?&]hpt=(\d)/);if(m)jt=+m[1];const t=Math.min(2,jt);if(!LS('sumud_gfx')||t)SS('sumud_gfx','ringan');
const HP=W.HP={tingkat:t,jatuh:jt,big:[1024,512,512][t],std:[512,256,128][t],pr:[1,.85,.7][t]};
const BIG=/(lm_|_lm|walldec|marks|groundmap|figv\/|sol_|ov_)/;
/* big files one after another: the text of a file, what it opens to and the model made of it lie in memory together */
const F=W.fetch.bind(W),N=t?1:2,Q=[];let n=0;const next=()=>{while(n<N&&Q.length){n++;Q.shift()();}};
W.fetch=(u,o)=>{const s=typeof u==='string'?u:u&&u.url||'';if(!/\.json(\?|$)/.test(s)||/(index|layout|ring|nav|surf)\.json/.test(s))return F(u,o);
  return new Promise((ok,no)=>{Q.push(()=>{let d=false;const done=()=>{if(!d){d=true;setTimeout(()=>{n--;next();},0);}};
    F(u,o).then(r=>{const j=r.json.bind(r),x=r.text.bind(r);r.json=()=>j().finally(done);r.text=()=>x().finally(done);setTimeout(done,6000);ok(r);},e=>{done();no(e);});});next();});};
/* pictures inside models and those of the scenes */
const C=W.createImageBitmap&&W.createImageBitmap.bind(W);
if(C)W.createImageBitmap=async(...a)=>{const b=await C(...a);if(a.length>2||!(a[0] instanceof Blob))return b;const w=b.width,h=b.height,cap=w>=h*2?HP.std*2:HP.std,k=cap/Math.max(w,h);if(k>=1)return b;
  try{const o={...(a[1]||{})};delete o.imageOrientation;const c=await C(b,{...o,resizeWidth:Math.max(1,Math.round(w*k)),resizeHeight:Math.max(1,Math.round(h*k)),resizeQuality:'medium'});b.close();return c;}catch(e){return b;}};
/* pictures the game loads by name: two at a time, drawn small, the large one let go */
const P=[];let p=0;const pn=()=>{while(p<2&&P.length){p++;P.shift()();}};
HP.three=T=>{if(!T||!T.ImageLoader)return;if(T.KTX2Loader)T.KTX2Loader.prototype.workerLimit=1;const L=T.ImageLoader.prototype;
  L.load=function(u,ok,_,no){u=(this.path||'')+u;u=this.manager.resolveURL(u);const im=new Image(),M=this.manager,sm=/\/px\//.test(u)?t?512:768:BIG.test(u)?HP.big:HP.std;M.itemStart(u);
    P.push(()=>{const sl=()=>{p--;pn();};if(this.crossOrigin!==undefined&&u.slice(0,5)!=='data:')im.crossOrigin=this.crossOrigin;
      im.onload=()=>{const w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,sm/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.onload=null;im.removeAttribute('src');sl();if(ok)ok(c);M.itemEnd(u);};
      im.onerror=e=>{sl();if(no)no(e);M.itemError(u);M.itemEnd(u);};im.src=u;});pn();return im;};
  /* once a picture is on the graphics side the copy here is let go. (A page whose graphics the phone threw away starts again.) */
  if(T.REVISION==='128'){const TL=T.TextureLoader.prototype,l0=TL.load;TL.load=function(u,ok,pr,no){const x=l0.call(this,u,ok,pr,no);if(!/fp2d|cap\d/.test(u))x.onUpdate=()=>{const c=x.image;if(!c||!c.getContext||c.width<200)return;x.onUpdate=null;setTimeout(()=>{Object.defineProperty(x,'needsUpdate',{set(){},configurable:true});c.width=c.height=1;},4000);};return x;};
    document.addEventListener('webglcontextlost',()=>{off();const go=()=>location.reload();document.hidden?document.addEventListener('visibilitychange',go,{once:true}):setTimeout(go,300);},true);}};
/* nothing drawn by the game itself is larger than this either (three.js r128 makes larger pictures fit) */
const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,o){const g=G.call(this,k,o);if(g&&/^webgl/.test(k)&&!g.__hp){g.__hp=1;const q=g.getParameter.bind(g);if(this.id==='view'&&W.THREE&&W.THREE.REVISION==='128')g.getParameter=x=>x===3379?Math.min(1536,q(x)):q(x);}return g;};
})();
