/* SUMUD, the sound of it: sampled effects, engines and fires that stay where they are, the room or the street round the
   listener, hearing after a blast, and a score that follows the fight. The page hands over what it knows with AUD.attach;
   without this file, or with ?aud=0, the page falls back to the plain tones it had before. */
(function(){
const D=document,BASE=(D.currentScript&&D.currentScript.src||'').replace(/snd\.js.*$/,'')||'assets/aud/';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),nop=()=>{};
const touch=matchMedia('(hover:none)').matches,OFF=/[?&#](snd|aud)=0/.test(location.href);
const A=window.AUD={off:OFF,fx:{},on:false,room:0,lvl:-1,voices:0,mus:.8,ring:1,vol:.85,log:null,made:0};
if(OFF){for(const k of['menu','attach','start','tick','wrap','gesture','blast','cue','theme','over','level','gun','set','phase','at','hush','ui','stop'])A[k]=nop;return;}

/* ---------- loading: packs of mp3 in base64, decoded off the main thread ---------- */
const B={},META={};let C=null,ac=null,N=1;
const raw=s=>{const b=atob(s),n=b.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=b.charCodeAt(i);return u.buffer;};
const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
const dec=(buf,rate)=>new Promise((ok,no)=>{let c;try{c=new OAC(1,1,rate);}catch(e){c=new OAC(1,1,44100);}const p=c.decodeAudioData(buf,ok,no);if(p&&p.then)p.then(ok,no);});
const HI=touch?24000:44100,LO=touch?16000:32000;
const got={};
async function pack(file,rate){if(got[file])return got[file];return got[file]=(async()=>{
  const r=await fetch(BASE+file+'.json',{priority:'low'});if(!r.ok)throw new Error(file+' '+r.status);const j=await r.json();Object.assign(META,j.meta||{});
  await Promise.all(Object.keys(j.s).map(async k=>{const L=(await Promise.all(j.s[k].map(q=>dec(raw(q),rate).catch(()=>null)))).filter(Boolean);if(L.length)B[k]=L;}));
  A.on=!!B.shot;return true;})().catch(e=>{got[file]=null;A.err=String(e);return false;});}
let SURF=null;
A.load=async()=>{fetch(BASE+'surf.json').then(r=>r.json()).then(j=>{const u=new Uint8Array(raw(j[N]||j[1]));SURF=u;}).catch(nop);
  await pack('sfx',HI);await pack('loops',LO);await skor();if(SK){await pack('stemk',LO);for(const n of touch?['waspada']:['waspada','sunyi','tempur','menang','kalah','genting'])await trk(n);}else await pack('stems',LO);A.all=true;};

/* ---------- the desk ---------- */
const MLV=.6;   // the score sits under the fight, not on top of it
let MB=null,MD=null,LB=null,UB=null,OB=null,WB=null,hushed=false,MUF=null,RC=null,RG=null,own=null;
function ctx(){if(ac)return ac;try{ac=own=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});}catch(e){return null;}
  MB=ac.createGain();MD=ac.createGain();MB.gain.value=A.mus*MLV;MD.gain.value=1;MD.connect(MB);MB.connect(own.vol=ac.createGain());own.vol.gain.value=A.vol;own.vol.connect(ac.destination);return ac;}
A.context=ctx;
// the first touch of anything on the page: the theme may begin
A.gesture=()=>{const c=ctx();if(!c)return;if(c.state==='suspended'&&!A.paused)c.resume();};
// the game starts: everything of the world goes through one filter (hearing), then the limiter the page already has
A.start=()=>{if(!ac||!C||A.desk)return;A.desk=true;const m=C.master(),o=C.outn();
  try{m.disconnect(o);MUF=ac.createBiquadFilter();MUF.type='lowpass';MUF.frequency.value=20000;MUF.Q.value=.3;m.connect(MUF);WB=ac.createGain();WB.gain.value=hushed?0:1;MUF.connect(WB);WB.connect(o);}catch(e){MUF=null;WB=null;m.connect(o);}
  LB=ac.createGain();LB.gain.value=1;LB.connect(m);UB=ac.createGain();UB.gain.value=.55;UB.connect(o);OB=ac.createGain();OB.gain.value=.56;OB.connect(MUF||o);
  try{own.vol.disconnect();MB.disconnect();MB.connect(o);}catch(e){}
  // a room answers quickly and brightly, a street slowly and dully
  const n=ac.sampleRate*.5|0,ir=ac.createBuffer(2,n,ac.sampleRate);for(let ch=0;ch<2;ch++){const q=ir.getChannelData(ch);let y=0;for(let i=0;i<n;i++){const t=i/ac.sampleRate,k=Math.min(1,.75*Math.exp(-t*5)+.12);y+=(Math.random()*2-1-y)*k;q[i]=t<.004?0:y*Math.exp(-t*13);}
    for(const [t,g] of [[.006,.8],[.011,.6],[.017,.5],[.026,.38],[.037,.28]])q[(t*(1+ch*.13)*ac.sampleRate)|0]+=g*(ch?-1:1);}
  RC=ac.createConvolver();RC.buffer=ir;RG=ac.createGain();RG.gain.value=0;m.connect(RC);RC.connect(RG);RG.connect(MUF||o);
  const w=C.wet();if(w)w.gain.value=.055;};
A.set=s=>{A.vol=s.vol===undefined?A.vol:s.vol;A.mus=s.mus===undefined?A.mus:s.mus;A.ring=s.ring===undefined?A.ring:+s.ring;if(ac){MB.gain.setTargetAtTime(A.mus*MLV,ac.currentTime,.05);if(!A.desk&&own.vol)own.vol.gain.setTargetAtTime(A.vol,ac.currentTime,.05);}};

// while the story is told the street goes quiet
A.hush=on=>{hushed=on;if(WB)WB.gain.setTargetAtTime(on?0:1,ac.currentTime,on?.35:.6);};
A.ui=(n,g)=>{if(A.on&&ac)play(n,{g:g||.4,dest:UB||MD});};
A.quiet=()=>ac?ac.currentTime-Math.max(hearE,hearF):99;
/* ---------- voices: a line that has a recording is spoken; one that has none stays what it was, words on the screen.
   assets/vo/index.json: {"f":{"<id>":["pack.mp3",seconds,offset,bytes]}}. The id is made from who says it and what is said (naskah-suara.csv lists them) ---------- */
const VO=A.vo={f:null,b:{},cur:null,n:0,on:false,end:0};
VO.norm=t=>String(t).replace(/<[^>]*>/g,' ').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,' ').trim();
VO.id=(w,t)=>{const q=VO.norm(String(w).replace(/ \(radio\)$/,''))+'|'+VO.norm(t);let h=0x811c9dc5;for(let i=0;i<q.length;i++){h^=q.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return h.toString(16).padStart(8,'0');};
fetch(BASE+'../vo/index.json').then(r=>r.ok?r.json():null).then(j=>{VO.f=j&&j.f||{};VO.on=Object.keys(VO.f).length>0;if(VO.on)setTimeout(()=>{const l=location,h=/pulang/.test(l.pathname),m=h?l.search.match(/ke=(\d)/):l.pathname.match(/(?:stage|dev)(\d)/),k=(h&&!(m&&+m[1]>5)?'h':'s')+(m?m[1]:1)+'.mp3';if(Object.values(VO.f).some(q=>q[0]===k))VO.pack(k);if(!h)VO.pack('u.mp3');},/pulang/.test(location.pathname)?0:3000);}).catch(()=>{VO.f={};});
// the lines of a stage lie one after another in one file: [file, seconds, where it begins, how many bytes]
VO.pk={};VO.pack=f=>VO.pk[f]||(VO.pk[f]=fetch(BASE+'../vo/'+f).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).catch(()=>{delete VO.pk[f];return null;}));
VO.get=id=>{const q=VO.f&&VO.f[id];return q?VO.b[id]||(VO.b[id]=VO.pack(q[0]).then(b=>b&&dec(q[3]?b.slice(q[2],q[2]+q[3]):b,HI)).catch(()=>null)):null;};
VO.len=(w,t)=>{const q=VO.on&&VO.f[VO.id(w,t)];return q?q[1]:0;};
// the score is sung: while somebody speaks it steps back
const duk=on=>{if(!MB||!ac)return;A.dk=null;MB.gain.setTargetAtTime(A.mus*MLV*(on?.36:1),ac.currentTime,on?.10:.7);};
VO.stop=()=>{VO.n++;const c=VO.cur;VO.cur=null;if(c)duk(0);if(c&&ac)try{c.g.gain.setTargetAtTime(0,ac.currentTime,.04);c.s.stop(ac.currentTime+.25);}catch(e){}};
// over the radio a voice loses its bottom and its top; next to you it keeps both
VO.say=(w,t,o={})=>{if(!VO.on)return 0;const id=VO.id(w,t),p=VO.get(id);if(!p||!ctx())return 0;VO.stop();const n=VO.n;p.then(b=>{if(!b||n!==VO.n||!ac)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=o.g||1.1;let q=s;
    if(o.radio){const h=ac.createBiquadFilter(),l=ac.createBiquadFilter(),k=ac.createWaveShaper(),c=new Float32Array(257);h.type='highpass';h.frequency.value=380;l.type='lowpass';l.frequency.value=3100;for(let i=0;i<257;i++){const x=i/128-1;c[i]=Math.tanh(x*2.4)/Math.tanh(2.4);}k.curve=c;s.connect(h);h.connect(k);k.connect(l);q=l;}
    q.connect(g);g.connect(A.desk&&C&&!hushed?C.outn():own.vol);s.start();VO.cur={s,g,b};duk(1);s.onended=()=>{if(VO.cur&&VO.cur.s===s){VO.cur=null;duk(0);}delete VO.b[id];};});return VO.f[id][1];};
/* ---------- one sound ---------- */
const last={};
function one(n){const L=B[n];if(!L)return null;let i=Math.random()*L.length|0;if(L.length>1&&i===last[n])i=(i+1)%L.length;last[n]=i;return L[i];}
const LOWP={sasp:1,sgrv:1,stile:1,case:1,ric:1,wall:1,dirt:1};
function play(n,o){const b=one(n);if(!b||!ac)return null;const g=o.g===undefined?1:o.g;if(g<.008)return null;if(A.voices>(touch?22:44)&&(LOWP[n]||g<.14)||A.voices>(touch?34:68)&&g<.6)return null;
  const s=ac.createBufferSource(),v=ac.createGain();s.buffer=b;s.playbackRate.value=o.rate||rnd(.97,1.03);v.gain.value=g;s.connect(v);v.connect(o.dest||(C?C.out():MD));
  const t=ac.currentTime+(o.t||0);s.start(t,o.off||0);A.voices++;A.made++;s.onended=()=>{A.voices--;try{v.disconnect();}catch(e){}};if(A.log)A.log.push([+ac.currentTime.toFixed(3),n,+g.toFixed(3)]);return {s,g:v,t,b};}
A.play=play;A.buf=n=>B[n]&&B[n][0];A.meta=META;A.pack=f=>pack(f,f==='sfx'?HI:LO);   // the home scenes and stages 6 and 7 fetch what they need themselves
const dist=o=>{const c=C.cam.position;return Math.hypot(o.x-c.x,(o.isVector3?o.y:(o.y||0)+1.2)-c.y,o.z-c.z);};
const at=(p,m,f)=>p?C.at(p,m,f):f();A.at=at;
A.surf=(x,z,y,roof)=>{if(y>.35||roof&&A.room>.45)return 2;if(!SURF)return 0;const i=((x+190)/2)|0,j=((z+125)/2)|0;if(i<0||j<0||i>189||j>124)return 0;const k=j*190+i;return SURF[k>>2]>>((k&3)*2)&3;};
const STEP=['sgrv','sasp','stile','sgrv'];

/* ---------- what the game asks for ---------- */
let prev=null,hearE=-99,hearF=-99,nT=-9,fT=-9;
const F=A.fx={
  shot(){const k=C.mg()?'mg':N===3&&!(C.gun&&C.gun())?'sniper':A.room>.5?'shotin':'shot',g=k==='sniper'?1.5:k==='mg'?1.15:1.2,r=C.gun?C.gun():0,v=play(k,{g,dest:OB,rate:r?r*rnd(.98,1.02):0});hearF=ac.currentTime;{const m=C.master().gain,t=hearF;m.cancelScheduledValues(t);m.setTargetAtTime(k==='sniper'?.2:.33,t,.012);m.setTargetAtTime(.5,t+(k==='sniper'?.35:.13),.14);}
    if(prev&&v&&k!=='sniper'&&ac.currentTime-prev.t<.4)prev.g.gain.setTargetAtTime(.2,ac.currentTime+.03,.05);prev=v;
    if(k==='sniper')play('boltact',{g:.42,t:.34,rate:1});else if(Math.random()<.8)play('case',{g:k==='mg'?.12:.17,t:rnd(.34,.52)});
    const am=C.P.ammo;if(k!=='mg'&&k!=='sniper'&&am<=6)play('dry',{g:.16+.09*(6-am),rate:1+.03*(6-am)});},
  enemy(v){const o=C.src();if(!o){play('enear',{g:.5*v});return;}const d=dist(o),pal=!o.isVector3&&!o.dir&&o.glint===undefined,gun=o.isVector3||!!o.dir||o.st==='orbit'||o.kind==='mg';if(!pal&&d<90)hearE=ac.currentTime;
    const r=(pal?.94:gun?.92:1.07)*rnd(.975,1.025);const t=ac.currentTime,g=(gun?1.05:.95)*Math.exp(-d/40),w=.85*(1-Math.exp(-d/26))*Math.exp(-d/320);
    /* twenty rifles at once are a wall of noise: the near ones speak, the far ones take turns */
    if(t-nT>(g>.5?0:g>.22?.05:.1)){nT=t;play(gun?'mg':'enear',{g,rate:r});}if(t-fT>.13){fT=t;play('efar',{g:w,rate:r});}},
  snap(v=1){hearE=ac.currentTime;play('snap',{g:.75*v,rate:rnd(.88,1.14)});if(v>.45&&Math.random()<.22)play('ric',{g:.2*v,t:.03,rate:rnd(.85,1.2)});},
  tink(){play('case',{g:.2});},
  hit(){play('hit',{g:.42,dest:UB,rate:rnd(.96,1.04)});},
  kill(h,n){if(!B.hitk)return false;play('hitk',{g:.5,dest:UB,rate:1+.035*Math.min(6,(n||1)-1)});if(h)play('dink',{g:.42,dest:UB,rate:1});return true;},
  wall(p){at(p,1,()=>{const d=p?dist(p):12,g=.62*Math.exp(-d/34);play(p&&p.y<.16?'dirt':'wall',{g,rate:rnd(.88,1.12)});if(Math.random()<.16)play('ric',{g:g*.6,t:.012,rate:rnd(.8,1.25)});});},
  clang(p){at(p,1,()=>play('clang',{g:.6*(p&&p.x!==undefined?Math.exp(-dist(p)/60):.6)}));},
  hurt(){play('flesh',{g:.95,rate:rnd(.92,1.06)});},
  click(d){play('dry',{g:.42,t:d||0});},
  step(k){const P=C.P,w=A.surf(P.x,P.z,P.y,true),q=clamp(P.spd/6.6,.2,1);play(STEP[w],{g:(P.crouch?.10:.2+.34*q)*(k||1),rate:rnd(.93,1.08)});if(P.spd>5&&Math.random()<.5)play('sgrv',{g:.05,t:.05});},
  land(v){const P=C.P;play('land',{g:clamp(.25+v*.09,.25,.95)});play(STEP[A.surf(P.x,P.z,P.y,true)],{g:.4});},
  boom(v){const o=C.src(),z=A.bz||4,d=o?dist(o):20,sm=z<3.6;play(sm?'boomS':'boom',{g:(sm?.95:1.2)*Math.exp(-d/60),rate:rnd(.92,1.07)*(z>6?.9:1)});play('boomfar',{g:1.05*(1-Math.exp(-d/48))*Math.exp(-d/600),rate:rnd(.9,1.08)});A.blast(d,z);},
  rocket(){const o=C.src(),d=o?dist(o):0;play('rocket',{g:o?1.1*Math.exp(-d/90):1.15});},
  beep(r){if(r==='r'){play('sq',{g:.5,dest:UB});return true;}return false;},
  engine(){},pick(){play('pick',{g:.62});},slide(){play('slide',{g:.6});},vault(){play('vault',{g:.7});},
  magout(){play('magout',{g:.55,rate:1});},magin(){play('magin',{g:.7,rate:1});},rack(){play('rack',{g:.68,rate:1});},
  pin(p){at(p,1,()=>play('pin',{g:p?.5*Math.exp(-dist(p)/14):.5}));},toss(){play('throw',{g:.5});},gbounce(p){at(p,1,()=>play('gbounce',{g:.75*Math.exp(-dist(p)/16)}));},
  heart(v){play('heart',{g:v||.6,rate:1});return true;},
  shell(p){at(p,1,()=>play('whistle',{g:.5}));},
};
// a tank or a gun fires: the report at the muzzle, and the air torn on the way
A.gun=p=>at(p,1,()=>{const d=dist(p);play('boom',{g:1.05*Math.exp(-d/80),rate:1.32});play('boomfar',{g:.8*(1-Math.exp(-d/50)),rate:1.2});play('flyby',{g:.5});});
A.wrap=sfx=>{for(const k in F){const old=sfx[k];sfx[k]=function(){if(!A.on||!A.desk)return old?old.apply(sfx,arguments):undefined;return F[k].apply(F,arguments);};}
  // the two that only the new sounds have an answer for
  const b=sfx.beep;sfx.beep=function(r){if(!b.call(sfx,r)&&A.on)C.tone(r==='r'?700:940,r==='r'?700:940,.05,.05,'sine');};};

/* ---------- hearing: a close blast takes it away for a while ---------- */
let shk=0,shT=1;
A.blast=(d,z)=>{const k=clamp(1.15-d/(2.2+z*1.6),0,1);if(k<.1||!C.P.live||!MUF)return;shk=Math.max(shk,k);shT=1.1+2.6*k;const t=ac.currentTime;
  MD.gain.cancelScheduledValues(t);MD.gain.setTargetAtTime(.3,t,.03);MD.gain.setTargetAtTime(1,t+.9+k,.8);
  if(A.ring>0&&k>.34&&!(A.rt>t)){A.rt=t+2;for(const [f,g] of [[4120,.028],[4290,.014],[6350,.006]]){const o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g*k,t+.12);v.gain.setTargetAtTime(0,t+.5+k,.7+k);o.connect(v);v.connect(UB);o.start(t);o.stop(t+7);}}};

/* ---------- things that go on: engines, rotors, fire, air ---------- */
const L={};
function loop(key,n,g,p,rate,lpf){const b=B[n]&&B[n][0];if(!b||!ac)return;let q=L[key];const t=ac.currentTime;
  if(q&&q.n!==n){q.u=0;L[key+'~'+(A.made++)]=q;delete L[key];q=null;}
  if(!q){if(g<.012)return;const s=ac.createBufferSource(),v=ac.createGain(),f=ac.createBiquadFilter();s.buffer=b;s.loop=true;const len=META[n].len;s.loopStart=.15;s.loopEnd=.15+len;f.type='lowpass';f.frequency.value=lpf||18000;f.Q.value=.4;v.gain.value=0;s.connect(f);f.connect(v);
    q=L[key]={n,s,v,f,oc:0,ot:0};if(p&&ac.createStereoPanner){q.p=ac.createStereoPanner();v.connect(q.p);q.p.connect(LB);}else v.connect(LB);s.start(t,.15+Math.random()*len);}
  q.u=2;let gg=g,fc=lpf||18000;
  if(p){const c=C.cam.position,e=C.cam.matrixWorld.elements,dx=p.x-c.x,dy=(p.y||0)-c.y,dz=p.z-c.z,d=Math.hypot(dx,dy,dz)||1,dh=Math.hypot(dx,dz)||1,rl=Math.hypot(e[0],e[2])||1,side=(dx*e[0]+dz*e[2])/(dh*rl),front=(dx*e[2]-dz*e[0])/(dh*rl);
    if(q.p)q.p.pan.setTargetAtTime(clamp(side*Math.min(1,d/4)*.75,-1,1),t,.06);fc=18000*Math.exp(-d/80);if(front<0)fc*=1+.4*front;
    if((q.ot-=1)<=0){q.ot=4;q.oc=d>5&&C.block(c,p,d)?1:0;}q.os=(q.os||0)+(q.oc-(q.os||0))*.35;fc*=1-.7*q.os;gg*=1-.38*q.os;fc=clamp(fc,260,18000);}
  q.v.gain.setTargetAtTime(gg,t,.09);q.f.frequency.setTargetAtTime(fc,t,.08);if(rate)q.s.playbackRate.setTargetAtTime(rate,t,.12);}
function sweep(){const t=ac.currentTime;for(const k in L){const q=L[k];if(q.u>0){q.u--;continue;}if(!q.x){q.x=t+1.2;q.v.gain.cancelScheduledValues(t);q.v.gain.setTargetAtTime(0,t,.22);}else if(t>q.x){try{q.s.stop();q.v.disconnect();if(q.p)q.p.disconnect();}catch(e){}delete L[k];}}}
A.loops=L;

/* ---------- the score ---------- */
const STEM=['pad','tick','drum','war','calm'],MIX=[[.5,0,0,0,.85],[.95,.7,0,0,0],[.5,.72,.72,0,0],[.28,.5,.62,.62,0]];
let stems=null,t0=0,thm=null,want=0,wantT=0,lvT=0,calmT=0,force=null;
/* four pieces, one for each state of the fight; one goes over into the next on a bar. assets/aud/skor/index.json:
   name -> f file, a and b the loop, bar its length, g gain. Without that file the older layers above play */
let SK=null,cur=null;const TRK={},LV=['sunyi','waspada','tempur','genting'],LG=[.62,.80,1,1.04];
async function skor(){if(SK===null)SK=await fetch(BASE+'skor/index.json').then(r=>r.ok?r.json():false).catch(()=>false);return SK;}
async function trk(n){if(TRK[n]||!SK||!SK[n])return TRK[n]||null;if(trk[n])return trk[n];return trk[n]=(async()=>{try{const r=await fetch(BASE+'skor/'+SK[n].f,{priority:'low'});if(!r.ok)throw 0;TRK[n]=Object.assign({at:0,b_:await dec(await r.arrayBuffer(),LO)},SK[n]);}catch(e){}trk[n]=null;/* hp: two pieces of music at a time */if(touch)for(const k in TRK)if(k!==n&&(!cur||cur.n!==k))delete TRK[k];return TRK[n]||null;})();}
function putarT(n,g,t,f,off){const T=TRK[n],s=ac.createBufferSource(),v=ac.createGain();s.buffer=T.b_;if(!T.once){s.loop=true;s.loopStart=T.a;s.loopEnd=T.b;}v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g*(T.g||1),t+f);s.connect(v);v.connect(MD);s.start(t,off===undefined?T.at:off);return {n,s,v,t0:t,off:off===undefined?T.at:off,T,g};}
const reda=(q,t,f)=>{const v=q.v.gain;v.cancelScheduledValues(t);v.setTargetAtTime(0,t,f);q.s.stop(t+f*7);};
/* two pieces for each state of the fight, in turn: coming back to a state after a while brings the other one, and a piece that has
   gone round long enough hands over at the end of its loop. telephones keep to one (memory) */
const LAIN={waspada:['waspada','waspada2'],tempur:['tempur','tempur2'],genting:['genting','kejar']},GIL={};
const lagu=(l,k)=>{const n=LV[l],r=!touch&&LAIN[n]?LAIN[n].filter(q=>SK[q]):[n];return r.length?r[((GIL[n]||0)+(k||0))%r.length]:n;};
function mixT(l,now){const t=ac.currentTime;if(cur&&cur.l===l){
    if(l===0){const g=calmT>80?0:LG[0]*(cur.T.g||1);if(g!==cur.gg){cur.gg=g;cur.v.gain.setTargetAtTime(g,t,g?2.5:4);}return;}   // a long quiet stretch falls silent for a while
    const m=lagu(l,1),T=cur.T,d=t-cur.t0;if(m===cur.n||d<20)return;if(!TRK[m]){trk(m);return;}if(d<60)return;
    const p=d+cur.off,L=T.b-T.a,q=p<T.a?T.b-p:L-(p-T.a)%L;if(q>.5||q<.03)return;reda(cur,t+q,.4);T.at=SK[cur.n].at||0;GIL[LV[l]]=(GIL[LV[l]]||0)+1;TRK[m].at=SK[m].at||0;cur=putarT(m,LG[l],t+q,l>1?.05:.6);cur.l=l;return;}
  const n=lagu(l);if(!TRK[n]){trk(n);return;}const up=!cur||l>cur.l;let tb=t+.04;if(cur){const T=cur.T,bar=T.bar||2;if(!now){const k=up?bar/(bar>3?4:2):bar;tb=cur.t0+Math.ceil((t-cur.t0+.05)/k)*k;}
    let p=tb-cur.t0+cur.off;if(p>T.b)p=T.a+(p-T.a)%(T.b-T.a);T.at=Math.max(0,T.a+Math.floor((p-T.a)/bar)*bar);if(tb-cur.t0>32&&cur.l>0){GIL[LV[cur.l]]=(GIL[LV[cur.l]]||0)+1;T.at=SK[cur.n].at||0;}reda(cur,tb,up?.35:1.5);if(touch&&cur.n!=='waspada')TRK[cur.n]=null;}
  cur=putarT(n,LG[l],tb,up?(l>1?.06:.8):2.6);cur.l=l;}
function stemsGo(){if(SK){if(!stems)stems=[];return;}if(stems||!ac||STEM.some(n=>!B['m_'+n]))return;t0=ac.currentTime+.12;stems=STEM.map(n=>{const s=ac.createBufferSource(),v=ac.createGain();s.buffer=B['m_'+n][0];s.loop=true;s.loopStart=.15;s.loopEnd=.15+META.music.len;v.gain.value=0;s.connect(v);v.connect(MD);s.start(t0,.15);return {s,v,g:0};});}
function stemsStop(f){if(!stems)return;const t=ac.currentTime;if(cur){reda(cur,t,f||.5);cur=null;}for(const q of stems){q.v.gain.cancelScheduledValues(t);q.v.gain.setTargetAtTime(0,t,f||.5);q.s.stop(t+(f||.5)*6);}stems=null;A.lvl=-1;}
function mix(l,now){if(!stems)return;if(SK){mixT(l,now);return;}const t=ac.currentTime,bar=META.music.bar,tb=now?t:t0+Math.ceil((t-t0+.02)/bar)*bar;MIX[l].forEach((g,i)=>{const q=stems[i];if(i===4&&calmT>36)g=0;if(Math.abs(q.g-g)<.01)return;const up=g>q.g;q.g=g;q.v.gain.setTargetAtTime(g,up?tb-.03:tb,up?(l>1?.12:.7):1.3);});}
A.level=(l,sec)=>{force=l===null?null:{l,t:ac?ac.currentTime+(sec||20):0};};
A.cue=(n,g)=>{if(!A.on||!B['m_'+n])return null;return play('m_'+n,{g:g||.9,dest:MD,rate:1});};
A.phase=()=>{const t=ac?ac.currentTime:0;if(!A.desk||t-(A.pt||-99)<16||t-(A.st||0)<14)return;A.pt=t;A.cue('hitA',.62);};
A.over=w=>{if(!ac)return;stemsStop(.35);A.done=true;const n=w?'menang':'kalah';if(SK&&SK[n])trk(n).then(T=>{if(T&&A.done)A.akhir=putarT(n,.95,ac.currentTime+.05,.05,0);});else A.cue(w?'win':'lose',.95);};
// the theme: menu, results, and the flight over the city before a mission
A.theme=async(on,off,fade)=>{if(!on){if(thm&&thm.v){const t=ac.currentTime,v=thm;v.v.gain.cancelScheduledValues(t);v.v.gain.setTargetAtTime(0,t,(fade||2.5)/3.5);v.s.stop(t+(fade||2.5)*2);}thm=null;setTimeout(()=>{if(!thm){B.m_theme=null;got.theme=null;TRK.tema=null;}},9000);return;}
  if(thm||!ctx())return;const me=thm={};if(await skor()&&SK.tema){const T=await trk('tema');if(thm!==me||!T)return;if(A.akhir){reda(A.akhir,ac.currentTime,1.2);A.akhir=null;}const q=putarT('tema',.95,ac.currentTime+.05,fade||1.2,off?(T.m||T.a):0);me.s=q.s;me.v=q.v;return;}await pack('theme',LO);if(thm!==me||!B.m_theme)return;const s=ac.createBufferSource(),v=ac.createGain(),t=ac.currentTime+.05;s.buffer=B.m_theme[0];s.loop=true;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.95,t+(fade||1.2));s.connect(v);v.connect(MD);s.start(t,off||0);me.s=s;me.v=v;};
// a menu over a game that stands still: the clock of the sounds stands still too, so the theme comes from a player of its own
let MEL=null,MEv=0,MEt=0;A.mn=false;
A.menu=async on=>{on=!!on;if(on===A.mn)return;A.mn=on;await skor();const T=SK&&SK.tema;if(!T)return;if(!MEL){if(!on)return;MEL=new Audio(BASE+'skor/'+T.f);MEL.preload='auto';MEL.volume=0;try{MEL.currentTime=T.m||0;}catch(e){}}
  if(A.mn){const p=MEL.play();if(p&&p.catch)p.catch(nop);}clearInterval(MEt);MEt=setInterval(()=>{MEv+=((A.mn?1:0)-MEv)*(A.mn?.07:.30);MEL.volume=clamp(MEv*A.mus*MLV*.95*A.vol,0,1);if(MEL.currentTime>T.b)MEL.currentTime=T.a;if(!A.mn&&MEv<.02){MEL.pause();MEv=0;clearInterval(MEt);}},50);};
A.theming=()=>!!thm;A.kini=()=>cur?cur.n+' '+cur.v.gain.value.toFixed(2)+' dari '+cur.off.toFixed(1):A.akhir?'akhir '+A.akhir.n:null;
function score(dt){const P=C.P,t=ac.currentTime;
  if(C.cine()){if(!thm&&!A.cg){A.cg=1;A.theme(true,27.6,1.6);}return;}
  if((A.cg!==2||A.done)&&P.live){A.cg=2;A.done=false;if(A.akhir){reda(A.akhir,t,.6);A.akhir=null;}A.st=t;if(thm)A.theme(false,0,3.2);stemsGo();}
  if(!stems||!P.live)return;
  let near=0,arm=0;for(const e of C.foes()){if(e.st==='dead'||e.gone)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<48&&/move|hide|peek|aim|fire|back|supf|hunt/.test(e.st))near++;}
  for(const v of C.veh())if(!v.dead&&!v.pal&&v.st&&Math.hypot(v.x-P.x,v.z-P.z)<62)arm++;
  const c=Math.max(Math.exp(-(t-hearE)/6.5),Math.exp(-(t-hearF)/6.5));let w=c>.36?(near>=5||arm&&near>=2||arm>=2||P.hp<38||P.dn||C.tank()?3:2):near>0||arm?1:0;
  if(force){if(t<force.t)w=force.l;else force=null;}
  if(w!==want){want=w;wantT=t;}
  calmT=A.lvl===0?calmT+dt:0;if(calmT>105)calmT=0;
  if(A.lvl<0){A.lvl=Math.min(1,want);lvT=t;mix(A.lvl,true);}
  else if(want>A.lvl&&t-lvT>1.2){A.lvl=want;lvT=t;mix(A.lvl);}
  else if(want<A.lvl&&t-wantT>(A.lvl>1?6.5:9)&&t-lvT>6){A.lvl--;lvT=t;wantT=t;mix(A.lvl);}
  else mix(A.lvl);
  const r=VO.cur?.36:C.MS.radioT>0?.5:1;if(r!==A.dk){A.dk=r;MB.gain.setTargetAtTime(A.mus*MLV*r,t,r<1?.12:.6);}}

/* ---------- every frame ---------- */
let T4=0,T12=0,TR=0,jetT=rnd(45,90),wasOn=true,air=0,vy=0,stq=null;
const ids=new WeakMap();let idn=0;const id=o=>{let i=ids.get(o);if(!i)ids.set(o,i=++idn);return i;};
const UP=[[0,1,0]],SIDE=[[1,.15,0],[-1,.15,0],[0,.15,1],[0,.15,-1],[.7,.15,.7],[-.7,.15,-.7]];
A.tick=dt=>{if(!C||!ac||!A.desk||ac.state!=='running')return;const P=C.P,t=ac.currentTime,c=C.cam.position;
  // hearing
  if(shk>0)shk=Math.max(0,shk-dt/shT);const low=P.live&&!P.dn?clamp((44-P.hp)/44,0,1):P.dn?.8:0,mf=Math.max(shk>0?Math.min(1,shk*1.6):0,low*.62);
  if(MUF){const f=20000*Math.pow(.021,mf);if(Math.abs(f-(A.mfq||0))>40){A.mfq=f;MUF.frequency.setTargetAtTime(f,t,.045);}}
  if(P.live&&!P.dn&&P.hp<42){A.hb=(A.hb||0)-dt;if(A.hb<=0){A.hb=.66+.4*P.hp/42;F.heart(.35+.5*low);}}else A.hb=0;
  if(P.live){if(!P.on){air+=dt;vy=Math.max(vy,-P.vy);}else{if(!wasOn&&air>.24&&!C.cine())F.land(vy);air=0;vy=0;}wasOn=P.on;}
  if((TR-=dt)<=0){TR=.34;let r=0;const up=C.ray(c,0,1,0,7);if(up){let n=0;for(const s of SIDE)if(C.ray(c,s[0],s[1],s[2],9))n++;r=clamp(.3+n/6,0,1);}A.rt0=r;}
  A.room+=((A.rt0||0)-A.room)*Math.min(1,dt*4);
  if((T12-=dt)<=0){const h=.085-Math.max(-.08,T12);T12=.085;world(P,c,t,h);}
  if((T4-=dt)<=0){T4=.25;score(.25);}};
const fall=(d,r)=>Math.exp(-d/r);
function world(P,c,t,h){const rm=A.room;if(RG)RG.gain.setTargetAtTime(.34*rm,t,.15);
  const cb=Math.max(Math.exp(-(t-hearE)/5),Math.exp(-(t-hearF)/5)),quiet=C.cine()?.7:1;
  loop('wind','wind',.34*(1-.72*rm)*quiet,null,0,rm>.5?1100:15000);loop('battle','battle',.42*(1-.55*rm)*(1-.45*cb)*quiet,null,0,rm>.5?900:15000);
  loop('zan','zanana',.115*(1-.45*rm)*(.55+.45*Math.sin(t*.043+1)),null,1+.02*Math.sin(t*.09),rm>.5?600:2400);if(rm>.2)loop('room','room',.3*rm,null);
  if(P.live&&!C.cine()&&(jetT-=h)<=0){jetT=rnd(95,210);play('jet',{g:.5*(1-.5*rm),rate:rnd(.9,1.08)});for(let i=0,n=1+(Math.random()*3|0),q=rnd(4.6,6.4);i<n;i++,q+=rnd(.25,.8))play('boomfar',{g:rnd(.35,.7),t:q,rate:rnd(.72,.9)});}
  // engines: the nearest four; what stands still idles
  const V=[];for(const v of C.veh()){if(v.dead||v.gone)continue;const d=Math.hypot(v.x-c.x,v.z-c.z);if(d<150)V.push([d,v]);}V.sort((a,b)=>a[0]-b[0]);
  for(const [d,v] of V.slice(0,4)){const k=id(v),sp=v._sx===undefined?0:Math.hypot(v.x-v._sx,v.z-v._sz)/h;v._sx=v.x;v._sz=v.z;v._sp=(v._sp||0)+(Math.min(sp,14)-(v._sp||0))*.25;const go=v._sp>.5,tk=v.name==='tank';
    loop('v'+k,go?(tk?'tankd':'apc'):'tanki',(go?1.05:.5)*fall(d,tk?34:28),{x:v.x,y:1.4,z:v.z},(tk?1:1.06)*(go?.9+.03*Math.min(v._sp,6):tk?1:1.2));}
  const tk=C.tank();if(tk){const s=Math.abs(tk.sp||0);loop('own',s>.6?'tankd':'tanki',s>.6?.5:.42,null,s>.6?.88+.03*s:1,2600);}
  if(C.drone())loop('dr','drone',.26,null,.96+.05*Math.sin(t*1.7),7000);
  const UQ=window.__ud;if(UQ&&UQ.length&&!C.cine()){let n=null,b=95;for(const q of UQ){if(q.dead)continue;const d=Math.hypot(q.p.x-c.x,q.p.y-c.y,q.p.z-c.z);if(d<b){b=d;n=q;}}if(n)loop('udr','drone',(n.k==='granat'?1.05:.85)*(.25*fall(b,60)+.75*fall(b,16)),n.p,(n.k==='granat'?1.12:1)*(n.st==='tukik'?1.15:1)+.03*Math.sin(t*2.3));}   // their drones: the nearest one is heard before it is seen
  const H=C.heli();if(H){const q=[];for(const o of H){if(o.st==='gone'||o.gone||o.y===undefined||o.st==='down')continue;const d=Math.hypot(o.x-c.x,o.y-c.y,o.z-c.z);if(d<420)q.push([d,o]);}q.sort((a,b)=>a[0]-b[0]);
    for(const [d,o] of q.slice(0,2)){const vr=o._sd===undefined?0:(d-o._sd)/h;o._sd=d;o._dp=(o._dp||0)+(clamp(vr,-60,60)-(o._dp||0))*.2;loop('h'+id(o),'heli',1.25*fall(d,95)+.12*fall(d,300),o,clamp(340/(340+o._dp),.86,1.16));}}
  // fires near by
  const Q=[];for(const e of C.fires()){const d=Math.hypot(e.x-c.x,(e.y||0)-c.y,e.z-c.z);if(d<34)Q.push([d,e]);}Q.sort((a,b)=>a[0]-b[0]);for(const [d,e] of Q.slice(0,3))loop('f'+Math.round(e.x*4)+'_'+Math.round(e.z*4),'fire',.62*fall(d,9),{x:e.x,y:(e.y||0)+.6,z:e.z});
  // the steps of others
  if(P.live)for(const [G,g] of [[C.foes(),.5],[C.pals(),.26]])for(const e of G){if(!e||e.st==='dead'||e.gone||e.dead)continue;const d=Math.hypot(e.x-c.x,e.z-c.z);if(d>24){e._ax=undefined;continue;}if(e._ax===undefined){e._ax=e.x;e._az=e.z;e._ad=0;continue;}
    const m=Math.hypot(e.x-e._ax,e.z-e._az);e._ax=e.x;e._az=e.z;if(m>1.5)continue;e._ad+=m;const st=m/h>2.4?1.3:.8,hit=e.sfH===undefined?e._ad>st:e.sfH!==e._sf&&e._ad>.2;e._sf=e.sfH;if(hit){e._ad=0;at(e,1,()=>play(STEP[A.surf(e.x,e.z,e.y||0)],{g:g*fall(d,9),rate:rnd(.88,1.03)}));}}
  sweep();}
A.state=()=>({on:A.on,all:!!A.all,desk:!!A.desk,lvl:A.lvl,want,room:+A.room.toFixed(2),voices:A.voices,made:A.made,loops:Object.keys(L).map(k=>k+':'+L[k].n+':'+L[k].v.gain.value.toFixed(2)),muf:MUF?Math.round(MUF.frequency.value):0,theme:!!thm,stems:stems?stems.map(q=>+q.v.gain.value.toFixed(2)):null,err:A.err,ac:ac?ac.state:null,shk:+shk.toFixed(2)});
A.attach=c=>{C=c;N=c.N||1;A.load();};
})();
