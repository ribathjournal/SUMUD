/* SUMUD menus: title, operations, map, squad, intel, settings, briefing, pause, and the screens for a win and for falling.
   Loaded by every page right after the old start card. It takes the card's own text and buttons and lays them out;
   the game talks to it through window.MENU (see fx26 in the page). */
(function(){
const D=document,$=id=>D.getElementById(id),start=$('start');if(!start)return;
const el=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e;};
const file=location.pathname.split('/').pop()||'index.html',v2=/^v2/.test(file),N=+((file.match(/(?:stage|dev)(\d)/)||[0,1])[1]);
const STG=[['Beit Hanoun','Gaza Utara','Pukul, lari, hilang','Sergap konvoi dari gang ke gang','Beri Maryam satu jam untuk 412 keluarga'],['Beit Lahia','Gaza Utara','Umpan, sergap, drone','Jatuhkan komandan dari udara','Hentikan orang yang menggambar lima lingkaran'],['Jabalia','Gaza Utara','Tahan jalan mereka','Tiga titik tembak, satu senapan runduk','Lindungi rumah sakit sampai pasien terakhir keluar'],['Khan Younis','Gaza Selatan','Rebut senjata mereka','Balikkan senapan mesin mereka','Buka jalan ke Rafah, tempat Khalid ditahan'],['Rafah','Gaza Selatan','Perang terbuka','Dua unit menyerbu markas perang','Jatuhkan Menara supaya gerbang tahanan terbuka'],['Jalan pantai','Gaza Selatan','Sebelas kilometer','Kawal tiga ambulans dari bak pikap','Bawa 41 orang itu ke selatan sebelum jalan ditutup'],['Terowongan','Gaza Selatan','Tiga pintu besi','Tahan mereka dua kilometer di bawah tanah','Tutup tiga pintu di belakang mereka']];
// after a stage is won: where the story goes from here
const NEXT=['Peta rampasan menunjukkan lima lingkaran. Yang kedua: Beit Lahia.','Radio mereka menyebut Jabalia. Di sana ada rumah sakit dengan tiga ratus pasien.','Menara ada di Rafah, dan Khalid ditahan di sana. Jalannya lewat Khan Younis.','Tinggal Rafah: Menara, dan gerbang timur di belakangnya.','Empat puluh satu orang keluar dari gerbang. Jalan raya ditutup, tinggal jalan pantai.'];
// the way home between the stages (pulang.html): title, what the button on the win screen says, one line for the list
const HOME=[['Di bawah tanah','Pulang ke terowongan','Teh yang hampir dingin, dan sebuah kunci'],['Tepi laut','Pulang ke tepi laut','Air, stroberi, dan lima tendangan penalti'],['Satu nama','Kembali ke bawah tanah','Sebuah daftar, dan satu nama di dalamnya'],['Sebelum Rafah','Pulang ke tenda','Tiga ambulans dan satu jaket'],['Pulang','Keluar ke cahaya','Penutup']],HA=[1,2,3,4,7],NS=STG.length;
// the people: name, what he does, who he was, one line of his own from the story, where the face is in the picture
const SQ=[['Yusuf','Kamu. Senapan dan Al Yassin 105','Anak juru ukur di Beit Hanoun. Dari ayahnya ia hafal setiap jalan di utara Gaza.','Kalau yang datang lebih dari tiga?'],['Abu Khalid','Wakil, penunjuk jalan','Tiga puluh tahun menjadi tukang batu. Separuh tembok di gang itu ia yang pasang. Anaknya, Khalid, ditahan di Rafah.','Kalau begitu kita lari lebih kencang.'],['Hamzah','Drone dan peledak','Dulu merekam pernikahan. Dua ratus pernikahan, dan dronenya belum pernah jatuh.','Bersih! Zaitun saja kalah lincah.'],['Bilal','Pembawa bekal, lalu sopir','Paling muda di regu, belum punya SIM. Selalu datang membawa roti yang masih hangat.','Jangan tanya dari mana.'],['Umar','Regu kedua, enam orang','Nelayan Rafah yang dilarang melaut. Hafal setiap lubang di jalan pantai.','Kami sudah menunggu cukup lama.'],['Abu Ibrahim','Komandan','Yang tertua, dan selalu berjalan paling depan.','Mereka tidak pernah menghitung orang tua.']];
const home=i=>'pulang.html?ke='+i+(v2?'':'&lama');
const page=i=>i>5?home(i):v2?(i===1?'v2.html':'v2_stage'+i+'.html'):(i===1?'index.html':'stage'+i+'.html');
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v);}catch(e){return d;}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const PROG=get('sumud_prog',{})||{},SET=Object.assign({diff:'sedang',sens:1,vol:.85,mus:.8,ring:1,shake:1,inv:0,hud:1,fov:74,mb:1},get('sumud_set',{})||{});
const DIFF={ringan:['Ringan','Kerusakan yang kamu terima berkurang 40%. Titik aman tanpa batas.'],sedang:['Sedang','Pertempuran seperti yang dirancang. Tiga kali kembali ke titik aman.'],berat:['Berat','Tembakan mereka lebih mematikan dan hanya satu kali kembali ke titik aman. Skor ×1,5.']};
// three extra goals per stage; each stays ticked once done
const full=s=>s.team===undefined?s.ally:/^(\d+) dari \1$/.test(s.team),MIN=[0,10,13,15,14,15],
CH={mati:['Tanpa sekali pun gugur',s=>s.deaths===0],awal:['Abu Khalid selamat',full],tim:['Semua pejuang selamat',full],k6:['6 tembakan kepala',s=>s.heads>=6],k8:['8 tembakan kepala',s=>s.heads>=8],k12:['12 tembakan kepala',s=>s.heads>=12],a40:['Akurasi 40% ke atas',s=>s.acc>=.4],a60:['Akurasi 60% ke atas',s=>s.acc>=.6],cepat:['Selesai sebelum batas waktu',s=>s.time<[0,600,780,900,840,900][N]]},
CS={1:['mati','awal','k6'],2:['tim','a40','cepat'],3:['mati','a60','k12'],4:['mati','k8','cepat'],5:['tim','mati','a40']},
chT=(k,i)=>k==='cepat'?`Selesai sebelum ${MIN[i]} menit`:CH[k][0],
chN=i=>((PROG[i]||{}).ch||[]).length,
chal=(i,now)=>(CS[i]||[]).map(k=>{const d=((PROG[i]||{}).ch||[]).includes(k),j=now&&now.includes(k);return `<li class="${d?'ok':''}${j?' new':''}">${chT(k,i)}${j?'<small>baru tercapai</small>':''}</li>`;}).join('');
const base=(D.currentScript&&D.currentScript.src||'').replace(/menu\.js.*$/,'')||'assets/ui/';const bk_=window.HP&&window.HPK?base.replace(/ui\/$/,'hp/ui/'):base;
const num=n=>Math.round(n).toLocaleString('id-ID'),clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),cl=(v,a,b)=>v<a?a:v>b?b:v;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(hover:none)').matches;
const ses={get(k){try{return sessionStorage.getItem(k);}catch(e){return null;}},set(k,v){try{sessionStorage.setItem(k,v);}catch(e){}}};
const old=(sel)=>start.querySelector(sel);

/* ---------- the pencil ---------- */
let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647*2-1,f1=v=>v.toFixed(1);
const curve=P=>{let d='M'+f1(P[0][0])+' '+f1(P[0][1]);for(let i=1;i<P.length;i++){const p=P[i-1],q=P[i],o=P[Math.min(i+1,P.length-1)],r=P[Math.max(0,i-2)],t=.17;d+=`C${f1(p[0]+(q[0]-r[0])*t)} ${f1(p[1]+(q[1]-r[1])*t)} ${f1(q[0]-(o[0]-p[0])*t)} ${f1(q[1]-(o[1]-p[1])*t)} ${f1(q[0])} ${f1(q[1])}`;}return d;};
const loop=(x,y,r,s)=>{sd=s*97+13;const L=[],a0=-1.9+rn()*.4;for(let i=0;i<=22;i++){const a=a0+i/22*6.85,k=1+.05*Math.sin(a*2+s)+i*.0026;L.push([x+Math.cos(a)*r*k*1.06,y+Math.sin(a)*r*k*.95]);}return curve(L);};
const strokes=(d,c,w)=>`<path class="s" pathLength="1" d="${d}" stroke="${c}" stroke-width="${w}"/><path class="g" pathLength="1" d="${d}" stroke="${c}" stroke-width="${w*1.7}" transform="translate(${w*.18} ${w*.2})"/>`;
const RED='var(--pr)',BLU='var(--pb)';
const mark=(i,big)=>{const done=(PROG[i]||{}).done;return `<svg class="pn dr" viewBox="0 0 100 100" aria-hidden="true">${strokes(loop(50,50,40,i),i>5?BLU:RED,big?6.4:7)}${done?strokes('M18 20C38 38 62 60 84 83','var(--pb)',7)+strokes('M82 17C64 38 40 62 17 85','var(--pb)',7):''}</svg>`;};
{const s=el('style','','.pn.dr path{stroke-dasharray:1.02 1.02;stroke-dashoffset:1.02;animation:mnDraw .55s cubic-bezier(.5,.1,.3,1) forwards}.pn.dr path:nth-child(n+3){animation-duration:.2s;animation-delay:.45s}.pn.dr path:nth-child(n+5){animation-delay:.62s}@keyframes mnDraw{to{stroke-dashoffset:0}}');D.head.append(s);}

/* ---------- small sounds, made here ---------- */
let ax=null;function snd(k){if(SET.vol<=0)return;try{ax=ax||new(window.AudioContext||window.webkitAudioContext)();if(ax.state==='suspended'){if(k==='geser')return;ax.resume();}const t=ax.currentTime+.002,V=SET.vol,o=ax.createGain();o.gain.value=V;o.connect(ax.destination);
  const nz=(d,f,q,g,ty,f2)=>{const n=Math.ceil(ax.sampleRate*d),b=ax.createBuffer(1,n,ax.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1);const s=ax.createBufferSource(),F=ax.createBiquadFilter(),G=ax.createGain();s.buffer=b;F.type=ty||'bandpass';F.frequency.setValueAtTime(f,t);if(f2)F.frequency.exponentialRampToValueAtTime(f2,t+d);F.Q.value=q;G.gain.setValueAtTime(g,t);G.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(F);F.connect(G);G.connect(o);s.start(t);return G;};
  const tn=(f,f2,d,g,dl=0,ty='sine')=>{const s=ax.createOscillator(),G=ax.createGain();s.type=ty;s.frequency.setValueAtTime(f,t+dl);s.frequency.exponentialRampToValueAtTime(f2,t+dl+d);G.gain.setValueAtTime(.0001,t+dl);G.gain.exponentialRampToValueAtTime(g,t+dl+.004);G.gain.exponentialRampToValueAtTime(.0001,t+dl+d);s.connect(G);G.connect(o);s.start(t+dl);s.stop(t+dl+d+.02);};
  if(k==='geser')nz(.022,3100,1.1,.05);
  else if(k==='pilih'){tn(168,58,.12,.24);nz(.016,2300,.8,.13);}
  else if(k==='kembali'){tn(120,70,.09,.13);nz(.02,1300,.8,.07);}
  else if(k==='tab'){nz(.13,700,.7,.10,'bandpass',2600);tn(210,150,.05,.05);}
  else if(k==='pensil'){const G=nz(.34,3600,.9,.055);G.gain.cancelScheduledValues(t);for(let i=0;i<9;i++)G.gain.setValueAtTime(.018+.04*Math.random(),t+i*.036);G.gain.setValueAtTime(.0001,t+.33);}
  else if(k==='siap'){tn(98,96,.5,.13);tn(147,146,.62,.09,.09);nz(.02,2600,1,.08);}
  else if(k==='cap'){tn(96,36,.26,.62);nz(.07,900,.5,.34,'lowpass');nz(.012,3000,.7,.15);}
  else if(k==='naik'){tn(147,147,.5,.10);tn(220,220,.6,.09,.12);tn(294,294,.8,.08,.24);}
  else if(k==='mulai'){tn(62,30,.7,.5);nz(.5,240,.6,.25,'lowpass',90);}
 }catch(e){}}

/* ---------- how far the player has come ---------- */
const LVN=['Warga','Relawan','Penjaga gang','Pengintai','Penyergap','Kepala regu','Penjaga jalan','Penunjuk jalan','Pewaris peta','Sumud'];
const xpOf=()=>{let x=0;for(let i=1;i<=NS;i++){const p=PROG[i];if(!p)continue;x+=(p.done?600:0)+Math.min(p.best||0,20000)/20+200*(p.ch||[]).length+({S:400,A:250,B:120,C:50}[p.rank]||0);}return Math.round(x+60*(window.STORY?STORY.count():0));};
const need=n=>150*n*(n-1),lvOf=x=>{let n=1;while(n<LVN.length&&x>=need(n+1))n++;return n;},lvK=x=>{const n=lvOf(x);return n>=LVN.length?1:(x-need(n))/(need(n+1)-need(n));};

/* ---------- build ---------- */
const mn=el('div','mn');mn.id='mn';
const bg=el('div','mn-bg',`<div class="rm"><i class="st"></i></div><i class="ar"></i><i class="ar"></i><i class="bl"></i><i class="sh"></i><i class="dk"></i>`);
const rm=bg.children[0],arts=[bg.children[1],bg.children[2]];rm.firstChild.style.backgroundImage=`url(${bk_}lobi.webp)`;bg.children[3].style.backgroundImage=`url(${base}lobi_b.webp)`;mn.append(bg);
let vid=null;if(!touch&&!reduce){vid=el('video');vid.muted=true;vid.loop=true;vid.playsInline=true;vid.preload='auto';vid.setAttribute('aria-hidden','true');vid.src=base+'lobi.mp4';vid.addEventListener('playing',()=>bg.classList.add('vid'),{once:true});rm.append(vid);}
const roll=on=>{if(!vid)return;if(on){const p=vid.play();if(p&&p.catch)p.catch(()=>{});}else vid.pause();};
const TABS=[['ops','Operasi'],['map','Peta'],['sq','Regu'],['jj','Intel'],['set','Pengaturan']];
const top=el('header','mn-top',`<div class="mn-logo" aria-hidden="true"><i lang="ar">صمود</i>SUMUD</div><nav class="mn-tabs" role="tablist" aria-label="Menu utama">${touch?'':'<kbd>Q</kbd>'}${TABS.map(t=>`<button role="tab" data-tab="${t[0]}">${t[1]}</button>`).join('')}${touch?'':'<kbd>E</kbd>'}</nav><div class="mn-me"><div><b>Yusuf</b><span></span></div><div class="lv"></div><div class="xp"><i></i></div></div>`);mn.append(top);
const S={};for(const [k,c] of [['title','mn-title'],['ops','mn-ops'],['map','mn-map'],['sq','mn-sq'],['jj','mn-in'],['set','mn-set'],['brief','mn-br'],['pause','mn-pz'],['end','mn-end']]){S[k]=el('section',c);S[k].dataset.s=k;mn.append(S[k]);}
const bot=el('footer','mn-bot',(touch?'':'<span><kbd>Q</kbd><kbd>E</kbd> ganti halaman</span><span><kbd>←</kbd><kbd>→</kbd> pilih</span><span><kbd>Enter</kbd> buka</span><span><kbd>Esc</kbd> kembali</span>')+'<span class="r"><span id="mnGx"></span><a id="mnVer" href="#"></a></span>');mn.append(bot);
const arrow='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M15 4l-8 8 8 8"/></svg>',back=`<button class="mn-back" data-back aria-label="Kembali">${arrow}</button>`;
{const a=bot.querySelector('#mnVer'),o=old('.opt a');a.href=o?o.getAttribute('href'):(v2?'index.html':'v2.html');if(v2&&!/index|stage/.test(a.getAttribute('href')))a.href=N===1?'index.html':'stage'+N+'.html';a.textContent=v2?'Pakai versi lama (WebGL)':'Coba versi baru (WebGPU)';}

// title
S.title.innerHTML=`<div class="ar" lang="ar" dir="rtl">صمود</div><h1>SUMUD</h1><p class="tg">Bertahan di tanah sendiri.</p><div class="any" role="button" tabindex="0">${touch?'Ketuk layar':'Tekan tombol apa saja'}</div><small>Cerita, tokoh, dan peristiwa di dalam game ini adalah rekaan.</small>`;

// one way in, the same on every screen that has it
const CTA=[];function cta(act){const b=el('button','mn-cta','<span class="a"><i style="font-style:normal"></i><em></em></span><span class="b" aria-hidden="true"><i style="font-style:normal"></i><em></em></span>');b.type='button';if(act)b.dataset.act=act;CTA.push(b);return b;}
const say=(b,l,r)=>{for(const s of [b.children[0],b.children[1]]){if(s.children[0].textContent!==l)s.children[0].textContent=l;if(s.children[1].innerHTML!==r)s.children[1].innerHTML=r;}};
const go=$('go');go.className='go';mn.append(go);
const pg=$('pg'),ST=window.STORY&&!STORY.off?STORY:null;let was=null,nanti=false;/* nanti: a phone pressed Berangkat while the city was still loading */
function ways(){const dis=go.disabled,bad=dis&&/GAGAL/i.test(go.textContent),p=dis?cl(parseFloat(pg&&pg.style.width)||0,0,99):100,k=touch?'':'<kbd>Enter</kbd>';
  for(const b of CTA){const q=b.q||{k:'op',i:N},mine=q.k==='op'&&q.i===N;b.classList.toggle('bad',mine&&bad);b.style.setProperty('--p',mine&&!bad?p+'%':'100%');
    if(mine)say(b,bad?'Gagal memuat':dis?(nanti?'Sebentar lagi':'Memuat kota'):'Berangkat',bad?'Muat ulang':dis?Math.round(p)+'%':k);else say(b,q.k==='op'?'Ke '+STG[q.i-1][0]:'Putar adegan',k);
    if(was===true&&!dis&&mine)b.classList.add('rdy');}
  if(was===true&&!dis&&!start.hidden&&!MENU.playing)snd('siap');was=dis;if(ST)ST.load(dis?(bad?'Gagal memuat':'Memuat kota'):'');
  const t=S.brief.querySelector('.tip');if(t)t.innerHTML=TIPS[tip%TIPS.length];
  if(nanti&&(bad||!dis)){nanti=false;if(!bad&&!start.hidden)setTimeout(()=>{if(!start.hidden&&!go.disabled){snd('mulai');go.click();}},0);}}
new MutationObserver(()=>ways()).observe(go,{attributes:true,childList:true,characterData:true,subtree:true});if(pg)new MutationObserver(()=>ways()).observe(pg,{attributes:true});

// what an operation (or a way home) is about
const PIC={op:i=>`url(${bk_}s${i}.webp)`,hm:i=>`url(${bk_}h${i}.webp)`};
function desk(alt){const d=el('div','mn-dt','<div class="in"></div>'),b=cta('go'),a=el('div','mn-alt',alt||'');d.append(b,a);d.set=(q,quiet)=>{const I=d.firstChild,op=q.k==='op',s=op?STG[q.i-1]:HOME[q.i-1],p=op?PROG[q.i]:null;b.q=q;
    I.innerHTML=op?`<p class="wh"><i class="rg">${mark(q.i,1)}<u>${q.i}</u></i>${s[1]}</p><h2 class="${s[0].length>12?'ln':''}">${s[0]}</h2><p class="nm">${s[2]}</p><p class="wy">${s[3]}. ${s[4]}.</p>${p&&(p.best||p.done||p.at)?`<div class="rc">${p.best?`<div><b>${num(p.best)}</b>skor terbaik</div>`:''}${p.rank?`<div><b>${p.rank}</b>peringkat</div>`:''}${CS[q.i]&&p.done?`<div><b>${chN(q.i)}/3</b>tantangan</div>`:!p.done&&p.at?`<div><b>${p.at}</b>${q.i>5?'babak':'tugas'} terjauh</div>`:''}</div>`:''}`
      :`<p class="wh">Setelah ${STG[HA[q.i-1]-1][0]}</p><h2 class="ln">${s[0]}</h2><p class="nm">${s[1]}</p><p class="wy">${s[2]}.</p>`;
    I.classList.remove('sw');if(!quiet){void I.offsetWidth;I.classList.add('sw');}for(const x of a.children)x.hidden=!op||(x.dataset.own!==undefined&&q.i!==N);ways();};return d;}

// operations
let sel={k:'op',i:N},aw=0;const same=(a,b)=>a.k===b.k&&a.i===b.i;
const opsD=desk(`<button data-act="diff">Kesulitan: <b class="dfN"></b></button><button data-go="brief" data-own>Pengarahan</button>${ST&&!window.HP?'<button data-act="cine" data-own>Putar pembuka</button>':''}`),film=el('div','mn-film');S.ops.append(opsD,film);
const LAN='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#f1e6d0" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M12 4 2.500 20h19zM12 4l-1-1.800M12 4l1-1.800M12 20l-3.200-6.500M12 20l3.200-6.500"/></svg>';
{const add=(k,i)=>{const op=k==='op',a=el('a',op?'op':'hm'),s=op?STG[i-1]:HOME[i-1];a.href=op?page(i):home(i);a.q={k,i};a.style.setProperty('--im',PIC[k](i));if(op&&i===6)a.style.setProperty('--px','25%');a.setAttribute('aria-label',(op?`Operasi ${i}, `:'Adegan ')+s[0]);film.append(a);};for(let i=1;i<=NS;i++){add('op',i);const h=HA.indexOf(i);if(h>=0)add('hm',h+1);}}
function drawFilm(){for(const a of film.children){const {k,i}=a.q,p=PROG[i];a.innerHTML=k==='op'?`<i class="rg">${mark(i)}<u>${i}</u></i>${p&&p.rank?`<i class="rk" style="font-style:normal" title="Peringkat terbaik">${p.rank}</i>`:''}<span class="tx"><b>${STG[i-1][0]}</b><small>${STG[i-1][2]}</small></span>`:LAN+`<span class="tx"><b>${HOME[i-1][0]}</b><small>Setelah ${STG[HA[i-1]-1][0]}</small></span>`;}
  const x=xpOf(),n=lvOf(x),m=top.querySelector('.mn-me');m.querySelector('.lv').textContent=n;m.querySelector('span').textContent=LVN[n-1];m.querySelector('.xp i').style.transform=`scaleX(${lvK(x)})`;m.setAttribute('aria-label',`Tingkat ${n}, ${LVN[n-1]}`);}
function look(q,quiet){opsD.set(q,quiet);for(const a of film.children)a.classList.toggle('on',same(a.q,q));const own=q.k==='op'&&q.i===N;if(own){arts[0].classList.remove('on');arts[1].classList.remove('on');}else{const n=arts[aw^=1];n.style.backgroundImage=PIC[q.k](q.i);arts[aw^1].classList.remove('on');requestAnimationFrame(()=>n.classList.add('on'));}}
{const pick=q=>{if(same(sel,q))return;sel=q;snd('pensil');look(q);};let was_=false;film.addEventListener('pointerdown',e=>{const a=e.target.closest('a');was_=!!a&&same(sel,a.q);});film.addEventListener('focusin',e=>{const a=e.target.closest('a');if(a)pick(a.q);});
 film.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();pick(a.q);if(!e.detail||was_)enterOp(a.q);});}

// map: the sheet from the story, with their five circles and our way south
const TN={1:[1809,749],2:[1650,670],3:[1558,805],4:[690,1845],5:[430,2167],6:[292,1968],7:[508,1742]};
const mapD=desk('');function drawMap(){S.map.innerHTML='';const way=curve([[1809,749],[1650,672],[1560,806],[1420,1000],[1130,1330],[860,1640],[690,1845],[545,2030],[430,2167],[330,2075],[292,1968],[380,1850],[508,1742]]);
  const r=el('div','mp-room',`<div class="mp-cam"><div class="mp-wood"></div><img class="mp-pen" alt="" src="${base}story/pencil.webp"><img class="mp-key" alt="" src="${base}story/key.webp"><div class="mp-sheet"><img alt="Peta ukur Jalur Gaza buatan ayah Yusuf" src="${base}story/strip.webp"><svg class="pn" viewBox="0 0 2300 2900"><path class="rt" d="${way}" stroke-width="7"/>${[1,2,3,4,5,6,7].map(i=>{const [x,y]=TN[i],c=i>5?'b':'r',R=i>5?72:92,p=PROG[i]&&PROG[i].done;const d=loop(x,y,R,i);return `<path class="s ${c}" d="${d}" stroke-width="8"/><path class="g ${c}" d="${d}" stroke-width="14"/>${p?`<path class="s b" d="M${x-66} ${y-60}C${x-24} ${y-22} ${x+22} ${y+24} ${x+68} ${y+66}M${x+64} ${y-66}C${x+20} ${y-20} ${x-22} ${y+22} ${x-68} ${y+68}" stroke-width="9"/>`:''}`;}).join('')}</svg>${[1,2,3,4,5,6,7].map(i=>`<button class="mp-pin${i===6?' l':''}" data-pin="${i}" style="left:${TN[i][0]}px;top:${TN[i][1]}px" aria-label="Operasi ${i}, ${STG[i-1][0]}"><b>${i}</b></button>`).join('')}</div><div class="mp-pho"><i></i><span></span></div></div>`);
  S.map.append(r,el('div','mp-lit'),mapD);}
function fly(i,far){const c=S.map.querySelector('.mp-cam');if(!c)return;const [x,y]=TN[i],s=Math.max(.5,Math.min(innerWidth/1440,innerHeight/860)),z=(far?.36:.66)*s,X=far?1150:x+120,Y=far?1450:y+20;c.style.transform=`rotateX(${far?18:30}deg) rotateZ(${far?2:(i%2?5:-4)}deg) scale(${z.toFixed(3)}) translate(${-X}px,${-Y}px)`;
  const p=S.map.querySelector('.mp-pho'),R=[0,4,-5,6,-4,5,-6,4][i];p.style.opacity=0;clearTimeout(fly.t);fly.t=setTimeout(()=>{p.querySelector('i').style.backgroundImage=PIC.op(i);p.querySelector('span').textContent=STG[i-1][2];p.style.left=(x+260)+'px';p.style.top=(y-(i===2?470:i===3?-60:240))+'px';p.style.transform=`rotate(${R}deg)`;p.style.opacity=far?0:1;},far?0:330);
  for(const b of S.map.querySelectorAll('.mp-pin'))b.classList.toggle('on',+b.dataset.pin===i);}
S.map.addEventListener('click',e=>{const b=e.target.closest('.mp-pin');if(!b)return;const i=+b.dataset.pin;sel={k:'op',i};mapD.set(sel);fly(i);snd('pensil');});
S.map.addEventListener('focusin',e=>{const b=e.target.closest('.mp-pin');if(b&&+b.dataset.pin!==mapD.at&&b.matches(':focus-visible')){mapD.at=+b.dataset.pin;sel={k:'op',i:mapD.at};mapD.set(sel);fly(mapD.at);snd('geser');}});

// squad
S.sq.innerHTML=SQ.map((s,i)=>`<button data-sq="${i}" style="--im:url(${base}r${i+1}.webp)" aria-label="${s[0]}, ${s[1]}"><span class="nm">${s[0]}</span><span class="if"><strong>${s[1]}</strong><span>${s[2]}</span><q>${s[3]}</q></span></button>`).join('');
function man(i){[...S.sq.children].forEach((b,k)=>{const on=k===i;if(on&&!b.classList.contains('on')){b.style.setProperty('--up',-(b.querySelector('.if').offsetHeight+innerHeight*.018)+'px');if(S.sq.classList.contains('on'))snd('geser');}b.classList.toggle('on',on);});}
S.sq.addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b&&e.pointerType!=='touch')man(+b.dataset.sq);});S.sq.addEventListener('focusin',e=>{const b=e.target.closest('button');if(b)man(+b.dataset.sq);});S.sq.addEventListener('click',e=>{const b=e.target.closest('button');if(b)man(+b.dataset.sq);});

// intel: the tins, the goals, the sums
function drawIntel(){let done=0,ch=0,sc=0,s=0;for(let i=1;i<=NS;i++){const p=PROG[i]||{};done+=p.done?1:0;sc+=p.best||0;ch+=(p.ch||[]).length;if(p.rank==='S')s++;}
  S.jj.innerHTML=`<div><div class="mn-h"><h2>Kaleng kenangan</h2><b>${window.STORY?STORY.count()+' dari '+STORY.JJ.length:''}</b></div><p class="mn-lead">Kaleng kue yang isinya bukan kue. Tiga di setiap operasi, ditinggalkan orang yang berniat kembali.</p><div class="mn-jj">${window.STORY?STORY.gallery():''}</div></div><div><div class="mn-h"><h2>Catatan</h2></div><div class="mn-tot"><div><b>${done}/${NS}</b>operasi selesai</div><div><b>${num(sc)}</b>jumlah skor terbaik</div><div><b>${ch}/15</b>tantangan</div><div><b>${s}</b>peringkat S</div></div><div class="mn-h"><h2>Tantangan</h2></div>${[1,2,3,4,5].map(i=>`<div class="mn-ch"><h3>${STG[i-1][0]}</h3><ul class="mn-ch">${chal(i)}</ul></div>`).join('')}</div>`;}

// briefing: the card's own story, plan and enemy count
const TIPS=['<b>Pukul dari samping atau belakang.</b> Depan tank memantulkan roket.','<b>Tahan Shift saat membidik</b> untuk menahan napas; bidikan jadi tenang.','<b>Jangan dua kali dari tempat yang sama.</b> Mereka ingat dari mana tembakan datang.','<b>H, J, dan K</b> memberi perintah ke regu: tahan posisi, ikut, atau tembak ke arah bidikanmu.','<b>Terluka parah?</b> Tahan E untuk bangkit, atau tunggu kawan yang dekat.','<b>Sesudah menembak, pindah.</b> Tembok yang sama tidak menolong dua kali.'];let tip=Math.random()*6|0;
{const ob=$('oBody'),story=ob&&ob.querySelector('p'),intel=ob&&ob.querySelector('.intel'),plan=ob&&ob.querySelector('.plan'),tg=ST&&ST.S[N]&&ST.S[N].tag;
 S.brief.innerHTML=`<div class="mn-hd">${back}<div><h2>${STG[N-1][2]}</h2><p>${STG[N-1][0]}, ${STG[N-1][1]}${tg&&tg[1]?'. '+tg[1].charAt(0).toUpperCase()+tg[1].slice(1):''}</p></div></div><div class="mn-bd"><div class="l"></div><div class="mn-foe"><h3>Kekuatan mereka</h3><h3 class="ch">Tantangan</h3><ul class="mn-ch" id="bfC"></ul></div></div><div class="mn-ft"><div class="mn-alt"><button data-act="diff">Kesulitan: <b class="dfN"></b></button>${ST&&!window.HP?'<button data-act="cine">Putar pembuka</button>':''}</div><p class="tip"></p></div>`;
 const l=S.brief.querySelector('.l');if(story){story.className='story';l.append(story);}if(plan)l.append(plan);if(intel)S.brief.querySelector('.mn-foe h3').after(intel);
 const b=cta('go');b.q={k:'op',i:N};S.brief.querySelector('.mn-ft').prepend(b);}
setInterval(()=>{if(cur!=='brief'||start.hidden)return;tip++;const t=S.brief.querySelector('.tip');t.innerHTML=TIPS[tip%TIPS.length];},7000);
const opening=()=>{if(!ST){show('brief');return;}roll(false);ways();ST.brief().then(()=>show('brief'));};

// settings
const seg=(id,opts)=>`<div class="mn-seg" id="${id}" role="group">${opts.map(o=>`<button data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`;
const row=(l,s,c)=>`<div class="mn-row"><div><div class="lb">${l}</div>${s?`<small>${s}</small>`:''}</div>${c}</div>`;
const rng=(id,min,max,st)=>`<div class="mn-rng"><input type="range" id="${id}" min="${min}" max="${max}" step="${st}"><output></output></div>`;
const extra={2:[['F','terbangkan drone dari pos drone'],['X','daratkan drone']],3:[['Roda mouse','perbesar teropong'],['Titik hijau','tempat peluru akan kena; jarak dan angin sudah dihitung']],4:[['E','ambil alih senapan mesin atau mortir'],['F','terbangkan drone di pos drone']],5:[['E','masuk atau keluar tank']]}[N]||[];
const KEYS=[['W A S D','bergerak'],['Shift','lari; saat membidik, tahan napas'],['Spasi','lompat, atau panjat tembok rendah'],['C','jongkok; saat lari, meluncur'],['Klik kiri','tembak'],['Klik kanan, Z','bidik; ketuk untuk mengunci, tahan untuk sementara'],['1, 2, Q','senapan dan Al Yassin 105; 1 lagi: ganti AK dan senjata rampasan'],['E','ambil senjata yang jatuh'],['R','isi ulang'],['B','hantam dengan popor saat musuh dekat'],['F','lempar granat; tahan untuk melihat jatuhnya'],['G','pasang ranjau'],['H','regu: tahan posisi'],['J','regu: ikut saya'],['K','regu: tembak ke arah bidikanmu'],['E','buka, ambil, turun; terluka parah: tahan untuk bangkit'],['V','orang pertama atau orang ketiga'],['Esc, P','jeda'],...extra];
const SUB=[['main','Permainan'],['gfx','Grafis'],['aud','Suara'],['ctl','Kontrol'],['krd','Kredit']];
S.set.innerHTML=`<div>${back}<div class="mn-sub">${SUB.map(s=>`<button data-sub="${s[0]}">${s[1]}</button>`).join('')}</div></div><div class="mn-sets">
<div data-g="main">${row('Tingkat kesulitan','<span id="stDx"></span>',seg('stD',[['ringan','Ringan'],['sedang','Sedang'],['berat','Berat']]))}${row('Tampilan','Tombol V berganti saat bermain.',seg('stV',[['fp','Orang pertama'],['tp','Orang ketiga']]))}${row('Senjata orang pertama','Teropong dan bidikan selalu memakai foto.',seg('stW',[['3d','Model 3D'],['2d','Foto 2D']]))}${D.fullscreenEnabled?row('Layar penuh','Tekan Esc untuk keluar.',seg('stL',[['1','Ya'],['0','Tidak']])):''}${row('Petunjuk di layar','Ringkas menyembunyikan kompas, skor, dan daftar tembakan.',seg('stH',[['1','Lengkap'],['0','Ringkas']]))}${row('Guncangan kamera','Kurangi kalau ledakan membuatmu pusing.',rng('stK',0,1,.1))}</div>
<div data-g="gfx">${row('Kualitas grafis','<span id="stGx"></span>',seg('stG',[...(old('#gfxRow [data-q=sinema]')?[['sinema','Sinema']]:[]),['ultra','Ultra'],['sedang','Sedang'],['ringan','Ringan']]))}${row('Luas pandang','Untuk orang pertama. Makin besar, makin banyak yang terlihat di tepi layar.',rng('stF',60,90,1))}${touch?'':row('Blur gerak','Gambar ikut kabur saat menoleh cepat, berlari, atau di atas kendaraan.',seg('stB',[['1','Ya'],['0','Tidak']]))}</div>
<div data-g="aud">${row('Suara','',rng('stA',0,1,.05))}${row('Musik','Menegang saat baku tembak, reda saat aman.',rng('stM',0,1,.05))}${row('Telinga berdenging','Pendengaranmu tumpul sesaat setelah ledakan dekat. Dengingnya bisa dimatikan.',seg('stR',[['1','Ya'],['0','Tidak']]))}</div>
<div data-g="ctl">${touch?'':row('Kepekaan mouse','',rng('stS',.3,2.5,.05))+row('Balik arah atas dan bawah','',seg('stI',[['0','Tidak'],['1','Ya']]))+`<div class="mn-keys">${KEYS.map(k=>`<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}</div>`}</div>
<div data-g="krd"><div class="mn-cr"><p><b>Peta.</b> Letak jalan dan rumah mengikuti peta sebelum Oktober 2023, © kontributor <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> (ODbL). Rumah yang rusak mengikuti citra satelit UNOSAT (CC BY-SA). Jumlah lantai dan warna: rekaan.</p><p><b>Gerak tubuh.</b> Universal Animation Library 1 dan 2 karya Quaternius (CC0). Langkah kaki disusun dari rekaman gerak manusia di mocap.cs.cmu.edu, basis data yang dibuat dengan dana NSF EIA-0196217.</p><p><b>Mesin dan alat.</b> three.js, Jolt Physics, Recast Navigation, Effekseer, three-mesh-bvh, dan meshoptimizer. Efek ledakan dan debu dari paket Effekseer karya AndrewFM, Pierre, dan MAGICALxSPIRAL (CC0).</p><p><b>Huruf.</b> Saira Extra Condensed, Barlow Condensed, Noto Kufi Arabic, dan Caveat (SIL Open Font License).</p><p>Suara para tokoh dibuat komputer. Cerita dan orang-orang di dalamnya rekaan.</p></div></div></div>`;
if(touch){const k=old('.keys');if(k)S.set.querySelector('[data-g=ctl]').append(k);}
let sub='main';function group(k){sub=k;for(const b of S.set.querySelectorAll('.mn-sub button'))b.classList.toggle('on',b.dataset.sub===k);for(const g of S.set.querySelectorAll('.mn-sets>div'))g.classList.toggle('on',g.dataset.g===k);S.set.querySelector('.mn-sets').scrollTop=0;}group('main');
const mk=(id,v)=>{const g=$(id);if(g)for(const b of g.children)b.classList.toggle('on',b.dataset.v===String(v));};
const GX={sinema:'Percobaan. Ultra ditambah cahaya pantul. Butuh WebGPU dan kartu grafis kencang.',ultra:'Relief tembok, berkas cahaya, dan puing paling padat. Untuk komputer dengan kartu grafis.',sedang:'Relief ringan. Untuk laptop.',ringan:'Tanpa efek berat. Untuk HP dan laptop lama.'};
function sync(){mk('stD',SET.diff);$('stDx').textContent=DIFF[SET.diff][1];for(const e of mn.querySelectorAll('.dfN'))e.textContent=DIFF[SET.diff][0];if($('bfC'))$('bfC').innerHTML=chal(N);
  const q=(old('#gfxRow button.on')||{dataset:{}}).dataset.q||get('sumud_gfx_raw','')||'ultra';mk('stG',q);const live=mn.classList.contains('live')&&MENU.playing;for(const b of $('stG').children)b.disabled=live;$('stGx').textContent=live?'Hanya bisa diganti dari menu utama, karena kota harus dimuat ulang.':GX[q];$('mnGx').textContent='Grafis '+(q.charAt(0).toUpperCase()+q.slice(1));
  mk('stV',old('#vFP')&&old('#vFP').classList.contains('on')||(MENU.game&&MENU.game.fp&&MENU.game.fp())?'fp':'tp');mk('stW',old('#vmRow [data-v="2d"]')&&old('#vmRow [data-v="2d"]').classList.contains('on')?'2d':'3d');mk('stI',SET.inv?1:0);mk('stH',SET.hud?1:0);mk('stR',SET.ring?1:0);mk('stB',SET.mb?1:0);mk('stL',D.fullscreenElement?1:0);if(window.SFX)SFX.mb=SET.mb&&!touch?1:0;
  for(const [id,k,f] of [['stS','sens',v=>v.toFixed(2).replace('.',',')],['stA','vol',v=>Math.round(v*100)+'%'],['stM','mus',v=>v>0?Math.round(v*100)+'%':'Mati'],['stK','shake',v=>Math.round(v*100)+'%'],['stF','fov',v=>Math.round(v)+'°']]){const i=$(id);if(i){i.value=SET[k];i.style.setProperty('--v',(i.value-i.min)/(i.max-i.min)*100+'%');i.nextElementSibling.textContent=f(+SET[k]);}}
  D.body.classList.toggle('hudmin',!SET.hud);}
function save(){put('sumud_set',SET);sync();if(MENU.game&&MENU.game.set)MENU.game.set(SET);if(window.AUD)AUD.set(SET);}
S.set.addEventListener('click',e=>{const g=e.target.closest('[data-sub]');if(g){group(g.dataset.sub);return;}const b=e.target.closest('.mn-seg button');if(!b||b.disabled)return;const v=b.dataset.v;switch(b.parentNode.id){case'stD':SET.diff=v;break;case'stG':{const o=old(`#gfxRow [data-q="${v}"]`);if(o)o.click();break;}case'stV':{const o=old(v==='fp'?'#vFP':'#vTP');if(o)o.click();break;}case'stW':{const o=old(`#vmRow [data-v="${v}"]`);if(o)o.click();break;}case'stI':SET.inv=+v;break;case'stH':SET.hud=+v;break;case'stR':SET.ring=+v;break;case'stB':SET.mb=+v;break;case'stL':if(+v)D.documentElement.requestFullscreen().catch(()=>{});else if(D.fullscreenElement)D.exitFullscreen();break;}save();});
D.addEventListener('fullscreenchange',()=>sync());
S.set.addEventListener('focusin',e=>{const g=e.target.closest('[data-sub]');if(g&&g.matches(':focus-visible')&&g.dataset.sub!==sub)group(g.dataset.sub);});
S.set.addEventListener('input',e=>{const k={stS:'sens',stA:'vol',stM:'mus',stK:'shake',stF:'fov'}[e.target.id];if(k){SET[k]=+e.target.value;save();}});

/* ---------- moving between screens ---------- */
let cur='title',trail=[];const isTab=k=>TABS.some(t=>t[0]===k);
const vis=e=>e.offsetParent!==null&&!e.hidden;
const items=()=>[...S[cur].querySelectorAll('button:not(:disabled),a[href],input')].concat(isTab(cur)&&!mn.classList.contains('live')?[...top.querySelectorAll('button')]:[]).filter(vis);
function show(k,fresh){if(k==='main')k='ops';if(k==='ctrl'){group('ctl');k='set';}if(!S[k])return;if(fresh)trail=[];else if(k!==cur&&!(isTab(k)&&isTab(cur)))trail.push(cur);
  const a=TABS.findIndex(t=>t[0]===cur),b=TABS.findIndex(t=>t[0]===k);mn.classList.toggle('l',a>=0&&b>=0&&b<a);cur=k;mn.dataset.s=k;for(const n in S)S[n].classList.toggle('on',n===k);S[k].scrollTop=0;for(const t of top.querySelectorAll('[data-tab]')){const on=t.dataset.tab===k;t.classList.toggle('on',on);t.setAttribute('aria-selected',on);}
  sync();if(k==='ops'){drawFilm();look(sel,true);}else if(k==='brief'){const n=arts[aw^=1];n.style.backgroundImage=PIC.op(N);arts[aw^1].classList.remove('on');requestAnimationFrame(()=>n.classList.add('on'));}if(k==='map'){if(sel.k!=='op')sel={k:'op',i:HA[sel.i-1]};drawMap();mapD.at=sel.i;mapD.set(sel,true);const c=S.map.querySelector('.mp-cam');c.style.transition='none';fly(sel.i,true);void c.offsetWidth;c.style.transition='';setTimeout(()=>{if(cur==='map')fly(sel.i);},420);}else if(S.map.firstChild)S.map.innerHTML='';
  if(k==='sq')requestAnimationFrame(()=>man(0));if(k==='jj')drawIntel();roll(!start.hidden&&!mn.classList.contains('live')&&(k==='title'||k==='ops'));
  if(!touch&&k!=='title'){const f=S[k].querySelector('.mn-cta,.lead')||(k==='set'?S.set.querySelector('.mn-sub .on'):[...S[k].querySelectorAll('button,a[href]')].filter(vis)[0])||top.querySelector('.on');if(f)setTimeout(()=>{if(cur===k)f.focus({preventScroll:true});},30);}}
function goBack(){if(cur==='pause'){MENU.game&&MENU.game.pause(false);return;}if(!trail.length){if(isTab(cur)&&cur!=='ops'&&!mn.classList.contains('live')){snd('kembali');show('ops',true);}return;}snd('kembali');const k=trail.pop(),t=trail.slice();show(k);trail=t;}
const turn=d=>{const i=TABS.findIndex(t=>t[0]===cur);if(i<0||mn.classList.contains('live'))return;snd('tab');show(TABS[(i+d+TABS.length)%TABS.length][0]);};
const leave=u=>{if(leave.on)return;leave.on=1;snd('pilih');mn.classList.add('leave');setTimeout(()=>{(window.HP?HP.pergi(u):location.href=u);},reduce?0:340);};addEventListener('pageshow',e=>{if(e.persisted){leave.on=0;mn.classList.remove('leave');}});
const enterOp=q=>{if(q.k==='hm'){leave(home(q.i));return;}if(q.i!==N){leave(page(q.i));return;}if(go.disabled&&/GAGAL/i.test(go.textContent)){(window.HP?HP.pergi(location.href):location.reload());return;}if(window.HP){if(go.disabled){nanti=true;snd('pilih');ways();return;}snd('mulai');go.click();return;}if(cur!=='brief'){snd('pilih');if(ST&&!ST.seen()){opening();return;}if(go.disabled||!PROG[N]){show('brief');return;}}if(go.disabled)return;snd('mulai');go.click();};
const enter=()=>{if(cur!=='title')return;ses.set('sumud_ttl','1');snd('siap');show('ops',true);};
mn.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const b=e.target.closest('button,a');if(b&&b!==mn.hv&&!S.sq.contains(b)&&!b.disabled)snd('geser');mn.hv=b;});
mn.addEventListener('click',e=>{if(cur==='title'){enter();return;}const b=e.target.closest('button,a');if(!b||film.contains(b)||b.classList.contains('mp-pin')||b.dataset.sq)return;
  if(b.dataset.tab){if(b.dataset.tab!==cur){snd('tab');show(b.dataset.tab);}return;}if(b.hasAttribute('data-back')){goBack();return;}if(b.dataset.act==='go'){enterOp(b.q||{k:'op',i:N});return;}
  snd('pilih');if(b.id==='mnVer'){e.preventDefault();leave(b.getAttribute('href'));}else if(b.dataset.act==='cine')opening();else if(b.dataset.go){if(b.dataset.sub)group(b.dataset.sub);show(b.dataset.go);}else if(b.dataset.act==='diff'){const k=Object.keys(DIFF);SET.diff=k[(k.indexOf(SET.diff)+1)%3];save();}
  else if(b.dataset.do&&MENU.acts[b.dataset.do])MENU.acts[b.dataset.do]();});
// arrows go to the nearest thing on that side
function step(dx,dy){const L=items(),c=D.activeElement;if(!L.length)return;if(!L.includes(c)){L[0].focus();return;}const r=c.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let b=null,bd=1e9;
  for(const e of L){if(e===c)continue;const q=e.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2,al=dx?(x-cx)*dx:(y-cy)*dy;if(al<4)continue;const gap=dx?(dx>0?q.left-r.right:r.left-q.right):(dy>0?q.top-r.bottom:r.top-q.bottom);if(gap<-Math.min(dx?r.width:r.height,dx?q.width:q.height)*.6)continue;
    const ov=dx?Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top):Math.min(r.right,q.right)-Math.max(r.left,q.left),off=ov>0?0:-ov,k=Math.max(0,gap)+off*(dx?4:1.6)+Math.abs(dx?y-cy:x-cx)*.04;if(k<bd){bd=k;b=e;}}
  if(b){b.focus();if(!film.contains(b)&&!S.sq.contains(b))snd('geser');b.scrollIntoView({block:'nearest',inline:'nearest'});}}
addEventListener('keydown',e=>{if(start.hidden||(ST&&ST.on))return;e.stopPropagation();if(cur==='title'){if(e.metaKey||e.ctrlKey||e.altKey||/^(F\d|Tab|Shift|Meta|Alt|Control)/.test(e.key))return;e.preventDefault();enter();return;}
  const live=mn.classList.contains('live'),a=D.activeElement,rg=a&&a.type==='range';if(cur==='pause'&&e.code==='KeyP'&&!e.repeat){goBack();return;}
  if(!live&&isTab(cur)&&(e.code==='KeyQ'||e.code==='KeyE')&&!e.repeat){e.preventDefault();turn(e.code==='KeyQ'?-1:1);return;}
  if(e.code==='Escape'){e.preventDefault();goBack();return;}const d={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.code];if(!d||(rg&&d[0]))return;e.preventDefault();step(d[0],d[1]);},true);

/* ---------- the theme ---------- */
{const first=()=>{if(!window.AUD||AUD.off)return;removeEventListener('pointerdown',first,true);removeEventListener('keydown',first,true);AUD.set(SET);AUD.gesture();if(!start.hidden&&!MENU.playing)AUD.theme(true,0,2);};addEventListener('pointerdown',first,true);addEventListener('keydown',first,true);}

/* ---------- what the game calls ---------- */
const RANK=(s)=>{let p=0;p+=s.acc>=.45?2:s.acc>=.28?1:0;p+=s.deaths===0?2:s.deaths===1?1:0;p+=s.ally?1:0;p+=s.time<(s.par||900)?1:0;p+=s.heads>=8?1:s.heads>=4?.5:0;return p>=6?'S':p>=4.5?'A':p>=3?'B':'C';};
function count(e,to,f,ms){if(reduce){e.textContent=f(to);return;}const t0=performance.now(),k=()=>{const u=Math.min(1,(performance.now()-t0)/ms),v=1-Math.pow(1-u,3);e.textContent=f(to*v);if(u<1&&e.isConnected)requestAnimationFrame(k);};k();}
const stats=(s,ex)=>`<div class="mn-st"><h3>Catatan operasi</h3><dl><dt>Waktu</dt><dd data-c="time"></dd><dt>Infanteri dilumpuhkan</dt><dd data-c="kills"></dd><dt>Tembakan kepala</dt><dd data-c="heads"></dd><dt>Kendaraan dihancurkan</dt><dd data-c="veh"></dd><dt>Akurasi</dt><dd data-c="acc"></dd><dt>Kembali ke titik aman</dt><dd data-c="deaths"></dd><dt>${s.team!==undefined?'Pejuang selamat':'Abu Khalid'}</dt><dd>${s.team!==undefined?s.team:s.ally?'Selamat':'Terluka parah'}</dd></dl><div class="tot"><span>Skor</span><b data-c="score"></b></div><div class="rec"></div>${ex||''}</div>`;
function fill(root,s){const F={time:clock,kills:num,heads:num,veh:num,acc:v=>Math.round(v*100)+'%',deaths:num,score:num};for(const e of root.querySelectorAll('[data-c]'))count(e,s[e.dataset.c]||0,F[e.dataset.c],e.dataset.c==='score'?1500:900);}
const segs=i=>`<div class="mn-sg" role="img" aria-label="Tugas ${i.phase} dari ${i.phases}">${Array.from({length:i.phases},(_,k)=>`<i class="${k<i.phase-1?'ok':k===i.phase-1?'at':''}"></i>`).join('')}</div>`;
// the bar runs from what he had to what he has now, one level after another
function climb(a,b){const r=S.end.querySelector('.mn-xp');if(!r)return;const L=r.querySelector('.lv'),T=r.querySelector('.t'),B=r.querySelector('.br i'),t0=performance.now(),ms=reduce?1:1700;let n=lvOf(a);const f=()=>{const u=Math.min(1,(performance.now()-t0)/ms),x=a+(b-a)*(1-Math.pow(1-u,3)),m=lvOf(x);B.style.width=lvK(x)*100+'%';if(m!==n){n=m;L.textContent=n;T.textContent='Naik tingkat: '+LVN[n-1];r.classList.remove('up');void r.offsetWidth;r.classList.add('up');snd('naik');}if(u<1&&r.isConnected)requestAnimationFrame(f);};f();}
const MENU=window.MENU={N,v2,SET,PROG,DIFF,game:null,playing:false,acts:{},show,
  attach(g){this.game=g;g.set(SET);sync();},
  // the overlay closes: the game runs
  closed(){if(window.AUD&&AUD.menu)AUD.menu(false);D.body.classList.remove('mn-open','mn-pause','mn-dead','mn-won');start.classList.remove('slow');mn.classList.remove('live');this.playing=true;trail=[];roll(false);S.map.innerHTML='';if(vid&&vid.src){vid.removeAttribute('src');vid.load();vid.remove();vid=null;bg.classList.remove('vid');}},
  pause(i){this.playing=true;start.hidden=false;if(window.AUD&&AUD.menu)AUD.menu(true);mn.classList.add('live');D.body.classList.add('mn-open','mn-pause');
    S.pause.innerHTML=`<div><h2>Jeda</h2><p class="pl">Operasi ${N}, ${STG[N-1][0]}</p><nav class="mn-ls" aria-label="Jeda"><button class="lead" data-do="resume"><span>Lanjutkan</span></button>${i.can?`<button data-do="respawn"><span>Ke titik aman</span><small>${i.left}</small></button>`:''}<button data-go="set" data-sub="main"><span>Pengaturan</span></button><button data-go="set" data-sub="ctl"><span>Kontrol</span></button><button data-do="restart"><span>Ulangi dari awal</span></button><button data-do="title"><span>Menu utama</span></button></nav></div><div class="mn-now"><p>Tugas ${i.phase} dari ${i.phases}</p><strong>${i.task}</strong>${segs(i)}</div>`;show('pause',true);},
  end(i){this.playing=false;start.hidden=false;start.classList.add('slow');mn.classList.add('live');D.body.classList.add('mn-open',i.win?'mn-won':'mn-dead');const s=i.stats,x0=xpOf(),p=PROG[N]=PROG[N]||{},k=touch?'':'<kbd>Enter</kbd>',act=(d,l)=>`<button class="mn-cta lead" data-do="${d}"><span class="a"><i style="font-style:normal">${l}</i><em></em></span><span class="b" aria-hidden="true"><i style="font-style:normal">${l}</i><em>${k}</em></span></button>`;let x1=x0;
    if(i.win){const rk=RANK(s),was=p.best||0,rec=s.score>was;p.done=1;if(rec)p.best=Math.round(s.score);const had=p.ch||[],nw=CS[N].filter(k=>CH[k][1](s)&&!had.includes(k));p.ch=had.concat(nw);if(!p.rank||'SABC'.indexOf(rk)<'SABC'.indexOf(p.rank))p.rank=rk;put('sumud_prog',PROG);x1=xpOf();const n=lvOf(x0);
      S.end.innerHTML=`<div><div class="mn-rank"><b>${rk}</b><span><strong>${{S:'Tanpa cela.',A:'Operasi yang rapi.',B:'Misi tercapai.',C:'Selesai, dengan susah payah.'}[rk]}</strong>Operasi ${N}, ${STG[N-1][0]}</span></div><h2>${i.title}</h2><p class="say">${i.msg}</p><div class="mn-xp"><div class="lv">${n}</div><span class="t">Tingkat ${n}, ${LVN[n-1]}</span><span class="p">${x1>x0?'+'+num(x1-x0):''}</span><div class="br"><i style="width:${lvK(x0)*100}%"></i></div></div><ul class="mn-ch">${chal(N,nw)}</ul><div class="mn-act">${act('next',N===5?'Lanjut ke jalan pantai':HOME[N-1][1])}<div class="mn-alt">${N<5?`<button data-do="skip">Langsung ke ${STG[N][0]}</button>`:''}<button data-do="restart">Main lagi</button><button data-do="title">Menu utama</button></div></div></div>${stats(s,NEXT[N-1]?`<div class="mn-nx" style="--im:${N===5?PIC.op(6):PIC.hm(N)}"><b>Berikutnya</b><span>${NEXT[N-1]}</span></div>`:'')}`;S.end.className='mn-end win on';S.end.querySelector('.rec').textContent=rec&&was?'Rekor baru, sebelumnya '+num(was):rec?'Skor pertamamu di operasi ini':'Skor terbaik '+num(was);}
    else{p.at=Math.max(p.at||0,i.phase);put('sumud_prog',PROG);
      S.end.innerHTML=`<div><h2>${i.title}</h2><p class="say">${i.msg}</p>${i.tip?`<p class="tip">${i.tip}</p>`:''}<div style="max-width:560px">${segs(i)}</div><div class="mn-act">${act(i.can?'respawn':'restart',i.can?i.canTx:'Ulangi dari awal')}<div class="mn-alt">${i.can?'<button data-do="restart">Ulangi dari awal</button>':''}<button data-do="title">Menu utama</button></div></div>${i.left?`<p class="mn-left" style="margin-top:.9em">${i.left}</p>`:''}</div>${stats(s)}`;S.end.className='mn-end lose on';}
    show('end',true);setTimeout(()=>{fill(S.end,s);if(i.win){snd('cap');setTimeout(()=>climb(x0,x1),650);}},i.quick?0:1900);setTimeout(()=>{if(!start.hidden&&!MENU.playing&&window.AUD)AUD.theme(true,27.6,5);},i.win?9500:8400);},
};
start.append(mn);D.body.classList.add('mn-open');
ways();{const g=+get('sumud_go',0)===N;show(g||ses.get('sumud_ttl')?'ops':'title',true);
// coming from a finished stage: straight on with the story
if(ST&&g){put('sumud_go',0);ses.set('sumud_ttl','1');if(!window.HP&&!ST.seen())setTimeout(opening,60);}}
})();
