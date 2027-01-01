/* SUMUD, the story: what is said over the map before and after each stage, what is said on the way, and the tins of
   keepsakes. Loaded before the menu. The page and the menu talk to it through window.STORY. */
(function(){
const D=document,W=window,el=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e;};
const BASE=(D.currentScript&&D.currentScript.src||'').replace(/story\.js.*$/,'')||'assets/ui/',OFF=/[?&#](nostory|nr)\b/.test(location.href),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
{const l=el('link');l.rel='stylesheet';l.href=BASE+'story.css';D.head.append(l);}
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v);}catch(e){return d;}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};

/* ---------- who ---------- */
const WHO={'Abu Khalid':'ak','Abu Ibrahim':'hr','Yusuf':'yu','Maryam':'ma','Hamzah':'ha','Bilal':'bi','Umar':'um','Khalid':'kh','Radio mereka':'ra'},cls=n=>'sp-'+(WHO[String(n).replace(/ \(radio\)$/,'')]||'yu');

/* ---------- the sheets on the table ---------- */
const SH={strip:{x:0,y:0,w:2300,h:2900,r:-1.1},plan:{x:2130,y:640,w:2306,h:1550,r:2.6}},K=6.2,px=(x,z)=>[(x+186)*K,(z+125)*K];
const TOWN={bh:[1809,749],bl:[1650,670],ja:[1558,805],gz:[1409,941],kh:[690,1845],ra:[430,2167]};
const place=(s,lx,ly)=>{const q=SH[s],a=q.r*Math.PI/180,dx=lx-q.w/2,dy=ly-q.h/2;return [q.x+q.w/2+dx*Math.cos(a)-dy*Math.sin(a),q.y+q.h/2+dx*Math.sin(a)+dy*Math.cos(a)];};
// camera: [sheet, where, zoom, tilt, turn]
const cam=(c)=>{const p=Array.isArray(c[1])?c[1]:TOWN[c[1]],l=c[0]==='plan'?px(p[0],p[1]):p,[x,y]=c[0]==='table'?p:place(c[0],l[0],l[1]),s=Math.min(innerWidth/1440,innerHeight/860),z=c[2]*Math.max(.52,s);return `rotateX(${c[3]===undefined?26:c[3]}deg) rotateZ(${c[4]||0}deg) scale(${z}) translate(${-x}px,${-y}px)`;};

/* ---------- pencil marks: a hand that is quick but knows where it is going ---------- */
let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647*2-1;
function hand(P,amp){const L=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/46));for(let k=0;k<n;k++)L.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}L.push(P[P.length-1]);
  const Q=L.map((p,i)=>i&&i<L.length-1?[p[0]+rn()*amp,p[1]+rn()*amp]:p);let d='M'+Q[0].map(v=>v.toFixed(1)).join(' ');for(let i=1;i<Q.length;i++){const p=Q[i-1],q=Q[i],o=Q[Math.min(i+1,Q.length-1)],r=Q[Math.max(0,i-2)],t=.17;d+=`C${(p[0]+(q[0]-r[0])*t).toFixed(1)} ${(p[1]+(q[1]-r[1])*t).toFixed(1)} ${(q[0]-(o[0]-p[0])*t).toFixed(1)} ${(q[1]-(o[1]-p[1])*t).toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;}return d;}
const ringP=(x,y,r)=>{const L=[],a0=-1.9+rn()*.4;for(let i=0;i<=26;i++){const a=a0+i/26*6.75,k=1+.045*Math.sin(a*2+1)+i*.0022;L.push([x+Math.cos(a)*r*k*1.06,y+Math.sin(a)*r*k*.94]);}return L;};
function draw(svg,m,quick){const NS='http://www.w3.org/2000/svg',on=m.on||'plan',f=p=>on==='plan'?px(p[0],p[1]):p,g=D.createElementNS(NS,'g'),w=m.w||(on==='plan'?6.6:7.6);let wait=m.d||0;svg.append(g);
  const line=(P,o={})=>{for(const [k,sw,dx] of [['s',w,0],['g',w*1.55,1.3]]){const e=D.createElementNS(NS,'path');e.setAttribute('class',m.c+' '+k);e.setAttribute('d',hand(P.map(p=>[p[0]+dx,p[1]+dx]),o.a===undefined?2.4:o.a));e.setAttribute('stroke-width',sw*(o.k||1));g.append(e);const L=e.getTotalLength();
      if(o.dash){const c=[];for(let s=0;s<L;s+=46)c.push(27,19);e.setAttribute('stroke-dasharray',c.join(' '));e.classList.add('ds');if(!quick){e.style.opacity=0;e.style.setProperty('--w',wait+'s');requestAnimationFrame(()=>requestAnimationFrame(()=>e.style.opacity=''));}}
      else{e.style.strokeDasharray=L+' '+(L+60);e.style.strokeDashoffset=quick?0:L;if(!quick){const t=clamp(L/950,.25,2.2);e.style.setProperty('--t',t+'s');e.style.setProperty('--w',wait+'s');requestAnimationFrame(()=>requestAnimationFrame(()=>e.style.strokeDashoffset=0));}}}wait+=Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])/2400+.12;};
  const say=(t,x,y,o={})=>{const e=D.createElementNS(NS,'text');e.setAttribute('class',m.c);e.setAttribute('x',x);e.setAttribute('y',y);if(o.sz)e.style.fontSize=o.sz+'px';if(o.an)e.setAttribute('text-anchor',o.an);if(o.rot)e.setAttribute('transform',`rotate(${o.rot} ${x} ${y})`);e.textContent=t;g.append(e);if(!quick){e.style.opacity=0;e.style.setProperty('--w',wait+.1+'s');requestAnimationFrame(()=>requestAnimationFrame(()=>e.style.opacity=1));}};
  const P=(m.p||[]).map(f);
  if(m.k==='line')line(P,{dash:m.dash});
  else if(m.k==='arrow'){line(P,{dash:m.dash});const a=P[P.length-1],b=P[P.length-2],t=Math.atan2(a[1]-b[1],a[0]-b[0]),h=w*5.4;line([[a[0]-Math.cos(t-.5)*h,a[1]-Math.sin(t-.5)*h],a,[a[0]-Math.cos(t+.5)*h,a[1]-Math.sin(t+.5)*h]],{a:1});}
  else if(m.k==='ring')for(const q of P)line(ringP(q[0],q[1],m.r||(on==='plan'?52:92)),{a:1.4});
  else if(m.k==='cross')for(const q of P){const r=m.r||(on==='plan'?30:80);line([[q[0]-r,q[1]-r*.8],[q[0]+r,q[1]+r*.85]],{a:1.6});line([[q[0]+r*.9,q[1]-r*.9],[q[0]-r*.95,q[1]+r*.8]],{a:1.6});}
  if(m.t){const q=f(m.at||m.p[0]);say(m.t,q[0]+(m.o?m.o[0]:62),q[1]+(m.o?m.o[1]:18),{sz:m.sz,an:m.an,rot:m.rot});}
  return g;}
const clamp=(v,a,b)=>v<a?a:v>b?b:v;

/* ---------- what is said over the map ----------
   w: who, t: words, c: camera [sheet, where, zoom, tilt, turn], m: marks drawn while it is said */
const RED=[['bh',1],['bl',2],['ja',3],['kh',4],['ra',5]],five=n=>RED.map(([k,i])=>({on:'strip',k:'ring',c:'r',p:[TOWN[k]],r:k==='kh'?118:96,d:n?0:(i-1)*.62})),crossed=n=>RED.slice(0,n).map(([k])=>({on:'strip',k:'cross',c:'b',p:[TOWN[k]],r:84}));
const COAST=[[1700,470],[1560,640],[1330,920],[1010,1300],[720,1620]];
const S={
1:{tag:['Beit Hanoun','04.40, sebelum subuh'],bab:'Bab 1 dari 7 · hari pertama',pre:[],
 brief:[
  {n:1,t:'Namaku Yusuf. Ayahku juru ukur di Beit Hanoun; dari dia aku hafal setiap jalan di utara Gaza. Ini cerita tentang lima hari, dan tentang jalan pulang.',c:['strip',[1130,1460],.42,22,3]},
  {w:'Maryam',t:'Empat ratus dua belas keluarga masih di Beit Hanoun. Malam ini kami pindahkan lewat jalan pantai.',c:['strip',[1480,930],.62,30,5],m:[{on:'strip',k:'arrow',c:'b',p:[TOWN.bh,[1700,640],[1600,610],[1330,920],[1010,1300],[760,1580]],dash:1,d:1.2},{on:'strip',c:'b',k:'none',p:[[1130,930]],t:'keluarga',o:[-190,-20],rot:-49,d:2}]},
  {w:'Maryam',t:'Aku butuh satu jam, Yusuf. Satu jam saja, tanpa tank di jalan itu.',c:['strip',[1690,790],.92,34,9]},
  {w:'Abu Khalid',t:'Konvoi mereka masuk dari timur sebelum fajar. Satu tank, dua kendaraan angkut.',c:['plan',[60,-6],.80,30,-7],m:[{k:'arrow',c:'r',p:[[158,0],[96,-1],[30,1],[-46,0]],d:1.4},{k:'none',c:'r',p:[[120,0]],t:'konvoi',o:[-60,-34],d:2.6}]},
  {w:'Abu Khalid',t:'Tiga puluh tahun aku tukang batu di kota ini. Separuh tembok di gang itu aku yang pasang.',c:['plan',[-76,12],1.02,36,6]},
  {w:'Abu Khalid',t:'Jadi dengarkan. Pukul dari samping, lari, lalu hilang. Jangan pernah dua kali dari tempat yang sama.',c:['plan',[4,8],.60,24,-3],m:[{k:'ring',c:'b',p:[[-72,9]],t:'1',o:[58,-34],d:.6},{k:'arrow',c:'b',dash:1,p:[[-72,18],[-88,26],[-40,40],[-6,52]],d:1.7},{k:'ring',c:'b',p:[[2,53]],t:'2',o:[58,-34],d:2.2},{k:'arrow',c:'b',dash:1,p:[[10,48],[20,24],[48,6],[66,-6]],d:3.2},{k:'ring',c:'b',p:[[75,-9]],t:'3',o:[58,-34],d:3.8}]},
  {w:'Yusuf',t:'Kalau yang datang lebih dari tiga?',c:['plan',[70,-14],.92,32,5]},
  {w:'Abu Khalid',t:'Kalau begitu kita lari lebih kencang.',c:['table',[1900,1500],.40,20,-4]}],
 out:[
  {w:'Maryam',t:'Keluarga terakhir sudah lewat. Empat ratus dua belas. Kalian berdua, makan dulu.',c:['strip',[1330,960],.72,30,6],m:[{on:'strip',k:'arrow',c:'b',p:[TOWN.bh,[1700,640],[1600,610],[1330,920],[1010,1300],[760,1580]],dash:1,d:0}]},
  {w:'Yusuf',t:'Abu Khalid, lihat ini. Yang kita ambil dari kendaraan itu bukan peta patroli.',c:['strip',[1640,900],.90,34,-5]},
  {w:'Yusuf',t:'Lima lingkaran, dari Beit Hanoun sampai Rafah. Mereka mau memotong Gaza jadi lima.',c:['strip',[1130,1460],.42,22,3],m:five(0)},
  {w:'Abu Khalid',t:'Yang pertama gagal hari ini.',c:['strip',[1780,760],1.0,36,8],m:[{on:'strip',k:'cross',c:'b',p:[TOWN.bh],r:84,d:.7}]},
  {w:'Yusuf',t:'Yang kedua besok. Beit Lahia.',c:['strip',[1660,690],1.06,36,-4]}]},
2:{tag:['Beit Lahia','05.20, ladang stroberi'],bab:'Bab 2 dari 7 · hari kedua',pre:[...five(1),...crossed(1)],
 brief:[
  {n:1,t:'Hari pertama, Beit Hanoun. Keluarga terakhir lolos lewat jalan pantai. Dari kendaraan mereka kami membawa pulang sebuah peta: lima lingkaran merah, dari utara sampai Rafah.',c:['strip',[1130,1460],.42,22,3]},
  {w:'Yusuf',t:'Ini peta ayahku. Dia juru ukur. Garis hitam itu miliknya, lingkaran merah itu milik mereka.',c:['strip',[760,560],.70,28,4]},
  {w:'Abu Khalid',t:'Yang menggambar lingkaran itu ikut konvoi hari ini. Seorang komandan. Dia selalu berhenti di balik bukit pasir, di luar jangkauan kita.',c:['plan',[-46,-64],.92,32,-6],m:[{k:'cross',c:'r',p:[[-40,-87]],d:2.4},{k:'none',c:'r',p:[[-40,-87]],t:'komandan',o:[52,18],d:2.9}]},
  {w:'Hamzah',t:'Di luar jangkauan senapan. Bukan di luar jangkauanku.',c:['plan',[-6,-52],.86,30,5],m:[{k:'ring',c:'b',p:[[19,-21]],d:.2},{k:'arrow',c:'b',dash:1,p:[[16,-27],[4,-58],[-14,-82],[-32,-88]],d:1}]},
  {w:'Hamzah',t:'Drone ini dulu merekam pernikahan. Dua ratus pernikahan, belum pernah jatuh.',c:['plan',[16,-30],1.08,36,9]},
  {w:'Abu Khalid',t:'Ranjau kita pasang di jalan utama, sengaja kelihatan. Orang yang merasa pintar akan belok ke jalan yang kita mau.',c:['plan',[100,-8],.86,30,-5],m:[{k:'cross',c:'b',p:[[95,0],[118,25]],d:.5},{k:'arrow',c:'r',p:[[158,0],[124,0],[118,-10],[117,-33],[78,-37],[44,-37]],d:2.2},{k:'ring',c:'b',p:[[104,-27]],t:'kita di sini',o:[70,10],d:4}]},
  {w:'Bilal',t:'Kalau dia tidak melihat ranjaunya?',c:['plan',[96,2],1.08,36,6]},
  {w:'Abu Khalid',t:'Kalau begitu ranjaunya yang bekerja, Bilal.',c:['plan',[102,-14],.78,26,-3]},
  {w:'Maryam',t:'Di utara masih ada petani stroberi yang tidak mau pindah. Tolong selesaikan sebelum siang.',c:['plan',[-84,-72],.92,32,4]}],
 out:[
  {w:'Hamzah',t:'Radio komandan itu masih menyala. Mereka terus memanggil satu nama: Menara.',c:['strip',[1600,760],.88,32,5],m:[{on:'strip',k:'cross',c:'b',p:[TOWN.bl],r:84,d:.6}]},
  {w:'Radio mereka',t:'Menara ke semua unit. Lanjutkan ke Jabalia. Jangan berhenti.',c:['strip',[1540,810],1.06,38,-6],m:[{on:'strip',k:'arrow',c:'r',p:[[1660,1010],[1620,930],[1590,860]],d:.6}]},
  {w:'Maryam',t:'Di Jabalia ada rumah sakit. Tiga ratus pasien, Yusuf.',c:['strip',[1500,840],.92,32,4]},
  {w:'Abu Khalid',t:'Berapa lama mengosongkannya?',c:['strip',[1440,900],.74,28,0]},
  {w:'Maryam',t:'Sehari penuh.',c:['strip',[1400,960],.70,28,-2]},
  {w:'Yusuf',t:'Kalau begitu kami beri sehari.',c:['table',[1900,1500],.40,20,-4]}]},
3:{tag:['Jabalia','06.10, lantai paling atas'],bab:'Bab 3 dari 7 · hari ketiga',pre:[...five(1),...crossed(2)],
 brief:[
  {n:1,t:'Hari kedua, Beit Lahia. Komandan yang menggambar lingkaran itu tidak pulang ke pasukannya. Tapi radionya masih memanggil satu nama, Menara, dan menyebut Jabalia.',c:['strip',[1130,1460],.42,22,3]},
  {w:'Maryam',t:'Pasien keluar lewat pintu belakang, dua-dua. Yang terakhir nanti ruang bayi. Empat inkubator.',c:['strip',[1500,840],.84,30,5]},
  {w:'Abu Khalid',t:'Kakiku kena serpihan kemarin. Hari ini aku cuma suara di telingamu.',c:['table',[1750,1500],.46,22,-4]},
  {w:'Yusuf',t:'Jadi aku sendirian.',c:['plan',[20,-10],.58,24,3]},
  {w:'Abu Khalid',t:'Kamu, satu senapan runduk, dan tiga gedung tinggi.',c:['plan',[12,-16],.70,28,-4],m:[{k:'ring',c:'b',p:[[82,-13]],t:'1',o:[60,-32],d:.3},{k:'ring',c:'b',p:[[20,-38]],t:'2',o:[60,-32],d:1.1},{k:'ring',c:'b',p:[[-60,-13]],t:'3',o:[60,-32],d:1.9}]},
  {w:'Yusuf',t:'Ayahku mengukur jalan ini waktu aku sembilan tahun. Aku yang memegang tongkat ukurnya.',c:['strip',[620,560],.92,32,6]},
  {w:'Abu Khalid',t:'Berarti kamu hafal jaraknya. Tinggal anginnya.',c:['plan',[108,2],.96,34,-6],m:[{k:'arrow',c:'r',p:[[160,0],[140,-1],[122,0]],d:.3},{k:'cross',c:'b',p:[[110,-2],[125,3]],d:1.1}]},
  {w:'Abu Khalid',t:'Tembak, lalu pindah gedung. Mereka mencari satu penembak. Jangan biarkan mereka menemukannya.',c:['plan',[0,0],.62,26,2],m:[{k:'arrow',c:'b',dash:1,p:[[76,-18],[52,-30],[30,-38]],d:.3},{k:'arrow',c:'b',dash:1,p:[[10,-36],[-22,-26],[-50,-16]],d:1},{k:'arrow',c:'r',p:[[-118,45],[-96,46],[-72,46]],d:1.8}]}],
 out:[
  {w:'Maryam',t:'Inkubator terakhir sudah di ambulans. Empat-empatnya selamat.',c:['strip',[1540,820],.94,32,5],m:[{on:'strip',k:'cross',c:'b',p:[TOWN.ja],r:84,d:.8}]},
  {w:'Yusuf',t:'Buku sandinya lengkap. Menara itu nama markas perang mereka. Di Rafah.',c:['strip',[470,2120],.88,32,-5],m:[{on:'strip',k:'none',c:'r',p:[TOWN.ra],t:'Menara',o:[120,-40],sz:96,d:1.4}]},
  {w:'Yusuf',t:'Ada daftar di halaman belakang. Nama orang-orang yang mereka tahan.',c:['strip',[560,2050],.78,28,3]},
  {w:'Abu Khalid',t:'Bacakan. Pelan-pelan.',c:['table',[1500,2480],.62,28,-3]},
  {w:'Yusuf',t:'…Khalid. Paramedis. Dipindahkan ke Rafah.',c:['table',[1540,2490],.88,34,-8]},
  {n:1,t:'Radio sunyi lama sekali.',c:['table',[1560,2500],.96,36,-10]}]},
4:{tag:['Khan Younis','15.30, tepi lapangan'],bab:'Bab 4 dari 7 · hari keempat',pre:[...five(1),...crossed(3)],
 brief:[
  {n:1,t:'Hari ketiga, Jabalia. Rumah sakit itu kosong sebelum mereka sampai. Di buku sandi mereka ada dua hal: Menara adalah markas di Rafah, dan satu nama di daftar tahanan. Khalid.',c:['strip',[1130,1460],.42,22,3]},
  {w:'Yusuf',t:'Sejak semalam Abu Khalid tidak bicara.',c:['table',[1560,2500],.84,32,-8]},
  {w:'Abu Khalid',t:'Khalid hilang di Khan Younis, bersama ambulansnya. Delapan bulan aku mengira sudah kehilangan dia.',c:['strip',[760,1880],.84,30,4]},
  {w:'Abu Ibrahim',t:'Jalan ke Rafah lewat lapangan ini. Lima kendaraan, lima puluh orang, dan helikopter kalau mereka sempat memanggil.',c:['plan',[-34,32],.80,30,-5],m:[{k:'line',c:'r',p:[[-72,20],[-6,20]],d:.7},{k:'line',c:'r',p:[[-72,30],[-6,30]],d:1},{k:'line',c:'r',p:[[-72,40],[-6,40]],d:1.3},{k:'line',c:'r',p:[[-72,50],[-6,50]],d:1.6},{k:'arrow',c:'r',dash:1,p:[[-158,4],[-120,14],[-90,24]],d:3.2}]},
  {w:'Hamzah',t:'Ada satu senapan mesin di pinggir lapangan. Dijaga dua orang saja.',c:['plan',[26,28],1.0,34,6],m:[{k:'ring',c:'b',p:[[28,30]],t:'2 orang',o:[-60,-66],d:.8}]},
  {w:'Abu Ibrahim',t:'Siapa yang memegang senapan itu, memegang lapangannya.',c:['plan',[0,32],.72,26,-4],m:[{k:'arrow',c:'b',p:[[24,29],[-2,28]],d:.6},{k:'arrow',c:'b',p:[[24,32],[-2,42]],d:.9}]},
  {w:'Yusuf',t:'Kita bertiga melawan lima puluh.',c:['plan',[-20,34],.90,30,3]},
  {w:'Abu Ibrahim',t:'Aku sudah menghitungnya. Ayo.',c:['table',[1900,1500],.40,20,-4]}],
 out:[
  {w:'Bilal',t:'Roti. Masih hangat. Jangan tanya dari mana.',c:['strip',[720,1860],.80,30,5],m:[{on:'strip',k:'cross',c:'b',p:[TOWN.kh],r:96,d:1}]},
  {w:'Abu Khalid',t:'Besok Rafah.',c:['strip',[460,2140],1.0,36,-5]},
  {w:'Yusuf',t:'Markas perang mereka. Kita cuma berlima.',c:['strip',[520,2060],.76,28,2]},
  {w:'Umar',t:'Berlima? Coba hitung lagi.',c:['strip',[300,1960],.82,30,6]},
  {w:'Umar',t:'Namaku Umar, nelayan. Enam orang di belakangku. Kami dengar kalian butuh teman.',c:['strip',[380,1880],.66,26,-3],m:[{on:'strip',k:'arrow',c:'b',dash:1,p:[[160,1840],[260,1960],[360,2070]],d:.8}]}]},
5:{tag:['Rafah','05.00, gerbang timur'],bab:'Bab 5 dari 7 · hari kelima',pre:[...five(1),...crossed(4)],
 brief:[
  {n:1,t:'Hari keempat, Khan Younis. Lapangan itu sekarang milik kami, dan enam nelayan berjalan bersama kami. Tinggal lingkaran terakhir: Rafah, Menara, dan gerbang di belakangnya.',c:['strip',[1130,1460],.42,22,3]},
  {w:'Umar',t:'Pekerjaan nelayan itu menunggu. Kami sudah menunggu cukup lama.',c:['strip',[420,2060],.80,30,6]},
  {w:'Yusuf',t:'Menara ada di tengah Rafah. Tahanan dipindahkan lewat gerbang timur setiap pagi.',c:['plan',[-34,34],.84,30,-5],m:[{k:'ring',c:'r',p:[[-70,20]],r:104,d:.5},{k:'none',c:'r',p:[[-70,20]],t:'Menara',o:[-86,-122],d:1.2},{k:'ring',c:'r',p:[[1,8]],t:'gerbang timur',o:[56,-40],d:2.2}]},
  {w:'Abu Khalid',t:'Kalau markasnya jatuh, gerbangnya terbuka.',c:['plan',[-8,16],1.02,36,5]},
  {w:'Abu Ibrahim',t:'Sepuluh orang, dua unit. Alif ikut Yusuf dari timur. Ba ikut aku dari utara.',c:['plan',[10,6],.70,26,-3],m:[{k:'arrow',c:'b',p:[[112,20],[88,8],[44,2],[6,4]],d:.6},{k:'none',c:'b',p:[[96,12]],t:'Alif',o:[10,70],d:1.4},{k:'arrow',c:'b',p:[[30,-25],[-10,-25],[-46,-25],[-49,3]],d:2.2},{k:'none',c:'b',p:[[-20,-25]],t:'Ba',o:[-20,-26],d:3}]},
  {w:'Abu Ibrahim',t:'Aku di depan. Mereka tidak pernah menghitung orang tua.',c:['plan',[-6,-18],.96,34,5],m:[{k:'arrow',c:'b',dash:1,p:[[-46,-25],[-52,-8],[-49,3]],d:.5}]},
  {w:'Yusuf',t:'Yang tidak bersenjata, biarkan. Kita tahu rasanya.',c:['plan',[-30,30],.92,32,4]},
  {w:'Maryam',t:'Aku menunggu di jalan pantai dengan tiga ambulans. Bawa mereka pulang.',c:['strip',[330,1860],.86,30,-4]}],
 out:[
  {w:'Maryam',t:'Gerbang timur terbuka. Mereka keluar satu per satu.',c:['strip',[440,2140],.90,32,5],m:[{on:'strip',k:'cross',c:'b',p:[TOWN.ra],r:84,d:1.2}]},
  {w:'Abu Khalid',t:'Ada yang memakai rompi paramedis?',c:['strip',[560,2110],.80,30,-2]},
  {w:'Maryam',t:'…Ada.',c:['strip',[760,2180],.74,28,-4]},
  {w:'Khalid',t:'Ayah?',c:['table',[1330,2440],.72,30,-6]},
  {w:'Abu Khalid',t:'Kunci rumah masih di sakuku, Nak.',c:['table',[1540,2500],1.0,38,-10]},
  {w:'Maryam',t:'Cepat naik. Jalan raya sudah mereka tutup. Tinggal jalan pantai.',c:['strip',[330,1860],.86,30,-4],m:[{on:'strip',k:'arrow',c:'b',dash:1,p:[[440,2140],[330,1980],[260,1820],[232,1640]],d:.7}]}],
 fall:[
  {w:'Maryam',t:'Gerbang timur terbuka. Mereka keluar satu per satu.',c:['strip',[440,2140],.90,32,5],m:[{on:'strip',k:'cross',c:'b',p:[TOWN.ra],r:84,d:1.2}]},
  {w:'Yusuf',t:'Ada yang memakai rompi paramedis?',c:['strip',[560,2110],.80,30,-2]},
  {w:'Maryam',t:'…Ada. Namanya Khalid. Dia menanyakan ayahnya.',c:['table',[1330,2440],.72,30,-6]},
  {w:'Yusuf',t:'Ayahnya di ambulans pertama. Terluka, tapi sadar. Bawa dia ke sana.',c:['table',[1540,2500],.92,34,-9]},
  {w:'Maryam',t:'Cepat naik. Jalan raya sudah mereka tutup. Tinggal jalan pantai.',c:['strip',[330,1860],.86,30,-4],m:[{on:'strip',k:'arrow',c:'b',dash:1,p:[[440,2140],[330,1980],[260,1820],[232,1640]],d:.7}]}]}};

/* ---------- the new version plays on the real streets: its own plans, and the pencil goes where the roads are ----------
   by the first words of a line: [camera, marks]; the older version keeps the plans above */
const PB=/\/v2/.test(location.pathname),DB={
 'Konvoi mereka masu':[[[92,-24],.72,30,-7],[{k:'arrow',c:'r',p:[[160,-53.3],[121,-52.9],[112,-39],[104,-17],[96,-3],[60,-.6],[10,-2],[-46,-.5]],d:1.4},{k:'none',c:'r',p:[[138,-53.7]],t:'konvoi',o:[-40,-34],d:2.6}]],
 'Tiga puluh tahun a':[[[-76,14],1.02,36,6]],
 'Jadi dengarkan. Pu':[[[0,10],.60,24,-3],[{k:'ring',c:'b',p:[[-73,10.6]],t:'1',o:[58,-34],d:.6},{k:'arrow',c:'b',dash:1,p:[[-77,17],[-89,27],[-62,23.5],[-20,23.5],[-6,35]],d:1.7},{k:'ring',c:'b',p:[[.4,40.6]],t:'2',o:[-74,58],d:2.2},{k:'arrow',c:'b',dash:1,p:[[7,36],[18,24],[27,13],[46,-10],[61,-11]],d:3.2},{k:'ring',c:'b',p:[[69,-10.2]],t:'3',o:[58,-34],d:3.8}]],
 'Kalau yang datang ':[[[66,-14],.92,32,5]],
 'Yang menggambar li':[[[-52,-70],.86,32,-6],[{k:'cross',c:'r',p:[[-61.6,-92.4]],d:2.4},{k:'none',c:'r',p:[[-61.6,-92.4]],t:'komandan',o:[-36,62],d:2.9}]],
 'Di luar jangkauan ':[[[-14,-56],.80,30,5],[{k:'ring',c:'b',p:[[19.2,-21]],d:.2},{k:'arrow',c:'b',dash:1,p:[[17,-27],[6,-54],[-16,-80],[-53,-92]],d:1}]],
 'Ranjau kita pasang':[[[106,-12],.82,30,-5],[{k:'cross',c:'b',p:[[95,-2.4],[117.3,25]],d:.5},{k:'arrow',c:'r',p:[[163,-5.6],[143,-5.8],[136,-12],[128,-35],[114,-39],[84,-37],[44,-34]],d:2.2},{k:'ring',c:'b',p:[[103.8,-27]],t:'kita di sini',o:[-14,92],d:4}]],
 'Kalau dia tidak me':[[[102,4],1.08,36,6]],'Kalau begitu ranja':[[[106,-14],.78,26,-3]],'Di utara masih ada':[[[-88,-76],.92,32,4]],
 'Kamu, satu senapan':[[[14,-16],.70,28,-4],[{k:'ring',c:'b',p:[[88.2,-12.2]],t:'1',o:[60,-32],d:.3},{k:'ring',c:'b',p:[[18.1,-38.4]],t:'2',o:[60,-32],d:1.1},{k:'ring',c:'b',p:[[-60,-13]],t:'3',o:[-82,-34],d:1.9}]],
 'Berarti kamu hafal':[[[118,16],.90,34,-6],[{k:'arrow',c:'r',p:[[138,54],[141,30],[144,8],[142,-.6],[129,-1.8]],d:.3},{k:'cross',c:'b',p:[[111,-3.8],[125.5,-.4]],d:1.1}]],
 'Tembak, lalu pinda':[[[0,6],.62,26,2],[{k:'arrow',c:'b',dash:1,p:[[80,-20],[56,-26],[30,-33]],d:.3},{k:'arrow',c:'b',dash:1,p:[[10,-33],[-22,-27],[-50,-17]],d:1},{k:'arrow',c:'r',p:[[64,60],[10,60.5],[-22,59],[-42,49]],d:1.8}]],
 'Jalan ke Rafah lew':[[[-34,22],.80,30,-5],[{k:'line',c:'r',p:[[-70,16],[-6,16]],d:.7},{k:'line',c:'r',p:[[-70,25],[-20,25]],d:1},{k:'line',c:'r',p:[[-70,29.5],[-20,29.5]],d:1.3},{k:'line',c:'r',p:[[-70,34],[-20,34]],d:1.6},{k:'arrow',c:'r',dash:1,p:[[-6,-62],[-7,-32],[-15,-6],[-34,9]],d:3.2}]],
 'Menara ada di teng':[[[-34,34],.84,30,-5],[{k:'ring',c:'r',p:[[-70,20]],r:104,d:.5},{k:'none',c:'r',p:[[-70,20]],t:'Menara',o:[-86,-122],d:1.2},{k:'ring',c:'r',p:[[1,8]],t:'gerbang timur',o:[-160,84],d:2.2}]],
 'Sepuluh orang, dua':[[[24,2],.66,26,-3],[{k:'arrow',c:'b',p:[[100,8],[88,3],[66,5],[44,8],[20,5.5],[6,4]],d:.6},{k:'none',c:'b',p:[[80,8]],t:'Alif',o:[10,70],d:1.4},{k:'arrow',c:'b',p:[[84,-13],[78,-5],[50,0],[14,-4],[-20,-8],[-43,-6],[-49,3]],d:2.2},{k:'none',c:'b',p:[[10,-6]],t:'Ba',o:[-20,-26],d:3}]],
 'Aku di depan. Mere':[[[-10,-8],.96,34,5],[{k:'arrow',c:'b',dash:1,p:[[-16,-8],[-40,-8],[-49,3]],d:.5}]]};
if(PB){let n=0;for(const k in S)for(const q of[...(S[k].brief||[]),...(S[k].out||[])]){const d=DB[String(q.t||'').slice(0,18)];if(d){q.c=['plan',...d[0]];if(d[1])q.m=d[1];n++;}}W.__pb=n;}

/* ---------- what is said on the way ----------
   on: the first words of the task it belongs to; at: seconds into it; say: lines. Spoken only when nobody shoots */
const A='Abu Khalid',Y='Yusuf',M='Maryam',H='Hamzah',B='Bilal',U='Umar',E='Radio mereka',R_='Abu Ibrahim';
const TALK={
1:[{on:'Ikuti Abu Khalid',at:8.5,say:[[A,'Tembok di kirimu itu aku yang pasang. Dua puluh tahun lalu.'],[Y,'Masih berdiri.'],[A,'Tentu masih. Semennya tidak kukurangi.']]},
 {on:'Sembunyi di kolong',at:6,say:[[M,'Yusuf, seratus keluarga sudah lewat. Teruskan.']]},
 {on:'Pindah ke posisi serang 2',at:8,say:[[Y,'Kenapa mereka memilih jalan selatan?'],[A,'Karena jalannya lebar. Orang yang tidak kenal kota ini selalu memilih jalan yang lebar.']]},
 {on:'Sembunyi di garasi',at:6,say:[[M,'Dua ratus lima puluh. Kalian masih kuat?'],[A,'Kami bersembunyi di bengkel orang. Dia pasti marah kalau tahu.']]},
 {on:'Hadang tank',at:8,say:[[M,'Tinggal empat puluh keluarga. Tapi tank itu menghadap ke pantai.'],[Y,'Tidak akan lama lagi.']]},
 {on:'Tinggalkan posisi ini',at:7,say:[[Y,'Peta ini aneh. Ada lima lingkaran merah.'],[A,'Nanti. Baca peta itu kalau atap di atas kita sudah aman.']]},
 {on:'Lari ke hatch',at:6,say:[[M,'Semuanya sudah lewat. Pulanglah, kalian berdua.']]}],
2:[{on:'Pasang ranjau umpan di jalan utama',at:9,say:[[B,'Kalau ibuku tahu aku jadi umpan, aku tidak boleh keluar rumah lagi.'],[H,'Ibumu yang menyuruhku menjagamu.']]},
 {on:'Pasang ranjau umpan di jalan selatan',at:7,say:[[H,'Aku pernah merekam pernikahan di jalan ini. Pengantinnya datang naik traktor.'],[B,'Traktornya dihias?'],[H,'Lebih cantik dari mobil mana pun.']]},
 {on:'Ke pos penyergapan',at:9,say:[[Y,'Kamu yakin mereka akan belok?'],[A,'Orang yang takut ranjau akan percaya pada jalan yang kosong.']]},
 {on:'Mundur ke pos drone',at:8,say:[[H,'Jaga drone-ku, Yusuf. Dia belum pernah jatuh.']]},
 {on:'Pukul mundur regu pemburu',at:14,say:[[E,'Menara, komandan tidak menjawab. Ulangi, komandan tidak menjawab.']]},
 {on:'Kembali ke pos belokan',at:8,say:[[Y,'Siapa Menara?'],[H,'Entah. Tapi semua orang di radio itu takut padanya.']]},
 {on:'Mundur ke titik kumpul',at:6,say:[[B,'Drone-nya jatuh tidak?'],[H,'Belum pernah, Bilal. Belum pernah.']]}],
3:[{on:'Tanam ranjau di jalur tank',at:9,say:[[A,'Kakiku di atas karung tepung, radio di tangan. Posisi paling berbahaya di Jabalia.'],[Y,'Jangan sampai tepungnya habis.']]},
 {on:'Masuk gedung rusak',at:8,say:[[M,'Empat puluh pasien sudah keluar. Ruang bedah masih penuh.']]},
 {on:'Ke gedung kedua',at:9,say:[[A,'Ayahmu pernah mengukur tanahku. Katanya tanahku miring. Aku marah seminggu.'],[Y,'Lalu?'],[A,'Ternyata memang miring.']]},
 {on:'Ke gedung ketiga',at:9,say:[[M,'Tinggal ruang bayi. Empat inkubator, dan baterainya untuk dua puluh menit.'],[Y,'Mereka akan dapat dua puluh menit.']]},
 {on:'Turun ke lapangan pasar',at:7,say:[[M,'Inkubator pertama sudah turun. Pelan-pelan, tangganya gelap.']]},
 {on:'Menghilang lewat',at:7,say:[[Y,'Ada nama-nama di buku ini.'],[A,'Bawa pulang dulu. Kita baca bersama.']]}],
4:[{on:'Mendekat ke pos',at:10,say:[[Y,'Abu Khalid. Soal Khalid…'],[A,'Nanti. Kalau kubicarakan sekarang, tanganku gemetar.']]},
 {on:'Turun dan rebut mortar',at:8,say:[[A,'Di lapangan ini dulu ada pasar setiap Kamis. Khalid selalu minta yang manis.']]},
 {on:'Hancurkan sisa kendaraan',at:16,say:[[A,'Anakku paramedis. Siapa pun yang terluka, dia obati. Siapa pun.'],[Y,'Kita jemput dia.']]},
 {on:'Kembali ke pos senapan',at:7,say:[[B,'Aku lima menit lagi! Bawa roti!'],[H,'Dia serius. Dia benar-benar bawa roti.']]},
 {on:'Kembali ke pos senapan',at:19,say:[[R_,'Kakiku sudah tua, tapi lapangan ini lebih tua. Kami saling kenal.']]},
 {on:'Tahan pos',at:22,say:[[B,'Tahan sebentar! Rotinya aman!']]},
 {on:'Mundur lewat gedung',at:5,say:[[A,'Kamu dengar helikopter itu pergi? Selama ini aku yang menunggu suara itu pergi.']]},
 {on:'Mundur lewat gedung',at:15,say:[[R_,'Hitung orangnya, bukan pelurunya. Semua ikut pulang?'],[Y,'Semua ikut.']]}],
5:[{on:'Bawa unitmu ke mulut gang',at:9,say:[[U,'Laut tenang pagi ini. Pertanda baik.'],[H,'Kamu selalu bilang begitu.'],[U,'Dan aku selalu pulang.']]},
 {on:'Bawa unitmu ke mulut gang',at:24,say:[[R_,'Di gang ini Ibrahim belajar naik sepeda. Jatuhnya selalu ke kiri.']]},
 {on:'Maju ke gerbang',at:9,say:[[M,'Ambulans sudah di jalan pantai. Mesin menyala, lampu mati.'],[A,'Tunggu kami.']]},
 {on:'Maju ke gerbang',at:20,say:[[R_,'Yang menyerah, biarkan duduk. Yang lari tanpa senjata, biarkan lari. Kita bukan mereka.']]},
 {on:'Sisir gedung',at:12,say:[[A,'Yusuf, cari buku jaga. Cari namanya.']]},
 {on:'Pasang peledak',at:8,say:[[Y,'Buku jaganya ada. Sel di dekat gerbang timur. Mereka masih di sana.'],[A,'…Dia?'],[Y,'Namanya ada, Abu Khalid. Tertulis pagi ini.']]},
 {on:'Hancurkan semua lapis baja',at:20,say:[[U,'Tank mereka belok ke gerbang timur! Jangan biarkan lewat!'],[A,'Tidak akan.']]},
 {on:'Bawa unitmu ke gerbang timur',at:6,say:[[M,'Aku dengar tembakannya berhenti. Sudah selesai?'],[Y,'Hampir. Bawa ambulansnya mendekat.']]},
 {on:'Bawa unitmu ke gerbang timur',at:18,say:[[R_,'Abu Khalid. Kamu saja yang di depan. Kali ini aku di belakang.'],[A,'Terima kasih, akhi.']]}]};

/* ---------- tins of keepsakes: three to a stage ---------- */
const P=(d,x='')=>`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/>${x}</svg>`;
const JJ=[
 [1,'Buku tulis kelas tiga','Judul karangannya: Kalau besar nanti. Isinya: aku mau jadi dokter gigi, karena gigi Kakek tinggal tiga.',P('M13 10h32c4 0 6 2 6 6v38H19c-4 0-6-2-6-6zM13 48c0-4 2-6 6-6h32M21 18h20M21 25h20M21 32h12')],
 [1,'Foto pernikahan, 1987','Di belakangnya ada tulisan pulpen: listrik mati, semua tetap menari.',P('M9 13h46v38H9zM14 18h36v28H14zM25 46v-9c0-3 2-5 4-5s4 2 4 5v9M33 46V35c0-3 2-5 4-5s4 2 4 5v11',"<circle cx='29' cy='27' r='3'/><circle cx='37' cy='25' r='3'/>")],
 [1,'Ubin dapur','Selembar ubin bunga, dibungkus koran. Catatannya: sisa lantai dapur, simpan, siapa tahu ada yang pecah.',P('M10 10h44v44H10zM32 32c-8-3-8-12 0-15 8 3 8 12 0 15zM32 32c3-8 12-8 15 0-3 8-12 8-15 0zM32 32c8 3 8 12 0 15-8-3-8-12 0-15zM32 32c-3 8-12 8-15 0 3-8 12-8 15 0z')],
 [2,'Benih stroberi','Kantong kertas, diikat karet. Di luarnya tertulis: tanam bulan sepuluh. Jangan lupa. Bulan sepuluh.',P('M32 56c-11-4-18-15-16-25 1-5 8-8 16-8s15 3 16 8c2 10-5 21-16 25zM32 23c-4-6-9-7-14-6 3 5 8 7 14 6zM32 23c4-6 9-7 14-6-3 5-8 7-14 6zM32 23V11M25 33v2M33 31v2M40 34v2M28 41v2M36 41v2M32 48v2')],
 [2,'Kaset nenek','Sisi A: Nenek bernyanyi di dapur. Sisi B berlabel huruf besar semua: JANGAN DITIMPA.',P('M8 16h48v33H8zM14 21h36v15H14zM20 49l4-8h16l4 8',"<circle cx='24' cy='29' r='3.6'/><circle cx='40' cy='29' r='3.6'/>")],
 [2,'Rangka layang-layang','Bambu, benang, dan kantong plastik. Ekornya pita rambut. Terbangnya pasti miring, tapi terbang.',P('M34 8l17 18-20 24-15-24zM34 8L31 50M16 26h35M31 50c-6 2-3 6-8 7s-4-3-9-1M22 55l4 4M26 53l-1 6')],
 [3,'Buku saku perawat','Halaman terakhir: golongan darah semua tetangga satu gang, sampai yang baru lahir.',P('M14 9h34v46H14zM20 9v46M34 20c4 6 7 9 7 13a7 7 0 01-14 0c0-4 3-7 7-13zM27 47h14')],
 [3,'Rapor semester satu','Matematika 100. Di bawahnya, tulisan guru: masih suka mengobrol.',P('M12 8h30l10 10v38H12zM42 8v10h10M19 26h14M19 33h20M19 40h10M36 47l4 4 9-11')],
 [3,'Potongan tongkat ukur','Bercat merah putih, patah di tengah. Ada nama terukir dengan paku: Ibrahim, juru ukur.',P('M14 54L46 8l6 4-32 46zM20 45l6 4M26 37l6 4M32 28l6 4M38 20l6 4M10 58h16')],
 [4,'Kaus tim gang','Nomor punggung 10. Di foto timnya, semua pemain bernomor 10.',P('M22 9l-14 8 5 12 7-3v29h24V26l7 3 5-12-14-8c-3 5-17 5-20 0zM27 31v14M34 31h5c2 0 2 1 2 3v8c0 2 0 3-2 3h-3c-2 0-2-1-2-3z')],
 [4,'Daftar belanja, hari Kamis','Tepung. Minyak zaitun. Lampu. Sesuatu yang manis untuk Khalid.',P('M16 8h32v48l-5-4-5 4-6-4-6 4-5-4-5 4zM23 19h4M31 19h11M23 27h4M31 27h11M23 35h4M31 35h11M23 43h4M31 43h7')],
 [4,'Kartu paramedis','Fotonya sudah pudar kena matahari. Senyumnya masih kelihatan.',P('M9 16h46v33H9zM27 11h10v5H27zM35 27h14M35 34h14M35 41h9M15 43c1-6 4-8 7-8s6 2 7 8',"<circle cx='22' cy='29' r='4.4'/>")],
 [5,'Jarum jala','Dari tulang, untuk menambal jaring. Goresan di gagangnya ada empat, satu untuk setiap ayah.',P('M52 9c-5 12-20 30-32 41l-6 6-3-3 6-6C28 35 41 16 52 9zM22 45l-3-3M26 41l-3-3M30 37l-3-3M34 33l-3-3M44 19L33 33')],
 [5,'Undangan tanpa tanggal','Undangan pernikahan, seratus lembar, belum dikirim. Tanggalnya kosong. Di kotaknya: nanti, kalau sudah tenang.',P('M8 16h48v34H8zM8 16l24 19 24-19M8 50l18-18M56 50L38 32')],
 [5,'Kunci cadangan','Kunci besi, gantungannya tutup botol. Catatannya: ini cadangannya, yang asli dibawa Ayah.',P('M28 26l26 26M46 44l5-5M50 48l5-5M41 39l4-4',"<circle cx='20' cy='18' r='9'/><circle cx='20' cy='18' r='4'/><circle cx='11' cy='38' r='6'/><path d='M14 27l-2 5'/>")]];

/* ---------- the player ---------- */
let root=null,ui={},run=null;
const file=location.pathname.split('/').pop()||'index.html',N=+((file.match(/(?:stage|dev)(\d)/)||[0,1])[1]);
function build(){if(root)return;root=el('div','stx');root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-label','Cerita');
  root.innerHTML='<div class="st-room"><div class="st-cam"><div class="st-wood"></div><div class="st-print st-sheet"><i></i><span></span></div><div class="st-sheet st-strip"><img alt=""><svg class="st-ink" viewBox="0 0 2300 2900"></svg></div><div class="st-sheet st-plan"><img alt=""><svg class="st-ink" viewBox="0 0 2306 1550"></svg></div><img class="st-pen" alt=""><img class="st-key" alt=""></div></div><div class="st-light"></div><div class="st-foot"></div><div class="st-tag"><b></b><span></span></div><div class="st-end"><div class="ar" lang="ar">صمود</div><h2>SUMUD</h2><p>Bertahan di tanah sendiri.</p><small></small></div><div class="st-sub" aria-live="polite"><div class="nm"><span></span><canvas width="168" height="36"></canvas></div><p></p></div><div class="st-ctl"><span></span><button type="button">Lewati</button></div>';
  D.body.append(root);const q=s=>root.querySelector(s);ui={room:q('.st-room'),cam:q('.st-cam'),strip:q('.st-strip svg'),plan:q('.st-plan svg'),tag:q('.st-tag'),sub:q('.st-sub'),nm:q('.nm span'),wv:q('.nm canvas'),p:q('.st-sub p'),ctl:q('.st-ctl span'),skip:q('.st-ctl button'),end:q('.st-end')};
  q('.st-strip img').src=BASE+'story/strip.webp';q('.st-plan img').src=BASE+'story/plan'+(PB?'b':'')+N+'.webp';q('.st-key').src=BASE+'story/key.webp';q('.st-pen').src=BASE+'story/pencil.webp';q('.st-print i').style.backgroundImage=`url(${BASE}s${N}.webp)`;q('.st-print span').textContent=S[N].tag[0];
  ui.skip.addEventListener('click',e=>{e.stopPropagation();if(run)run.stop();});root.addEventListener('pointerdown',e=>{if(e.target!==ui.skip&&run)run.next();});
  addEventListener('keydown',e=>{if(!run)return;e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();run.stop();}else if(e.code==='Space'||e.code==='Enter'||e.code==='ArrowRight'){if(D.activeElement===ui.skip&&e.code!=='ArrowRight')return;e.preventDefault();if(!e.repeat)run.next();}},true);}
// a voice, drawn: there is no recording, so the line of the meter follows the syllables of what is said
function wave(t,dur){const c=ui.wv.getContext('2d'),col=getComputedStyle(ui.nm).color,V=[...t.toLowerCase()].map(k=>/[aiueo]/.test(k)?1:/[a-z]/.test(k)?.45:0),id=wave.id=(wave.id||0)+1,t0=performance.now();
  const f=()=>{if(wave.id!==id||!run)return;const u=(performance.now()-t0)/1000,k=u/dur*V.length;c.clearRect(0,0,168,36);c.fillStyle=col;for(let i=0;i<28;i++){const j=k+(i-14)*.22,e=u<dur*.92&&j>0&&j<V.length?V[j|0]*(1-Math.abs(i-14)/17):0,h=2+30*e*(.55+.45*Math.sin(i*2.7+u*21))*(.7+.3*Math.sin(u*3.1));c.fillRect(i*6,18-h/2,3,Math.max(2,h));}requestAnimationFrame(f);};f();}
function play(L,o={}){build();return new Promise(done=>{let i=-1,tm=0,over=false;const T=S[N];root.classList.remove('dark');root.hidden=false;ui.end.classList.remove('on');ui.sub.classList.remove('on');ui.tag.classList.remove('on');ui.strip.replaceChildren();ui.plan.replaceChildren();sd=7+N*31;
    for(const m of T.pre)draw(m.on==='strip'?ui.strip:ui.plan,m,true);
    ui.tag.children[0].textContent=T.tag[0];ui.tag.children[1].textContent=o.out?'':T.tag[1];ui.tag.setAttribute('data-bab',o.out?'':T.bab||'');ui.ctl.textContent='';
    const f=L[0].c;ui.cam.style.transitionDuration='0s';ui.cam.style.transform=cam([f[0],f[1],f[2]*.86,(f[3]||26)-6,(f[4]||0)-3]);void ui.cam.offsetWidth;requestAnimationFrame(()=>{root.classList.add('on');if(!o.out)ui.tag.classList.add('on');});
    if(W.AUD&&!AUD.off){AUD.gesture&&AUD.gesture();if(AUD.hush)AUD.hush(true);setTimeout(()=>{if(run&&(!AUD.theming||!AUD.theming()))AUD.theme(true,o.out?27.6:0,o.out?4:2.5);},o.out?7600:0);}
    const step=()=>{clearTimeout(tm);if(over)return;i++;if(i>=L.length)return fin();const q=L[i],vo=W.AUD&&AUD.vo,vl=vo?vo.len(q.w||'Narator',q.t):0,dur=vl?vl+.7:q.dur||Math.max(2.5,1.15+q.t.length/15.2);if(vo&&L[i+1]&&vo.on)vo.get(vo.id(L[i+1].w||'Narator',L[i+1].t));
      ui.cam.style.transitionDuration=(dur+1.5)+'s';ui.cam.style.transform=cam(q.c);for(const m of q.m||[])draw((m.on||'plan')==='strip'?ui.strip:ui.plan,m,reduce);
      const me=i;ui.sub.classList.remove('on');setTimeout(()=>{if(over||i!==me)return;clearTimeout(tm);tm=setTimeout(step,Math.max(.4,dur-.05)*1000);ui.sub.classList.toggle('nar',!!q.n);ui.nm.parentNode.style.display=q.n?'none':'';ui.nm.textContent=q.w||'';ui.nm.className=q.n?'':cls(q.w);ui.p.textContent=q.t;ui.sub.classList.add('on');if(vl)vo.say(q.w||'Narator',q.t,{radio:q.w==='Radio mereka'});if(!q.n){wave(q.t,dur-.6);if(W.AUD&&AUD.on&&AUD.ui&&(i===0||L[i-1].w!==q.w))AUD.ui('sq',.28);}},i?200:900);
      tm=setTimeout(step,(dur+(i?.15:.95))*1000);};
    const fin=()=>{over=true;clearTimeout(tm);if(W.AUD&&AUD.vo)AUD.vo.stop();ui.sub.classList.remove('on');wave.id=(wave.id||0)+1;
      const close=()=>{root.classList.remove('on');ui.tag.classList.remove('on');setTimeout(()=>{root.hidden=true;root.classList.remove('dark');ui.end.classList.remove('on');run=null;if(W.AUD&&AUD.hush)AUD.hush(false);done();},720);};
      if(o.title&&!fin.sk){root.classList.add('dark');ui.end.querySelector('small').innerHTML='Untuk setiap keluarga yang masih menyimpan kuncinya.<i>Langkah kaki: rekaman gerak mocap.cs.cmu.edu, dibuat dengan dana NSF EIA-0196217</i>';setTimeout(()=>ui.end.classList.add('on'),700);ui.skip.textContent='Selesai';let t=setTimeout(close,14000);run={next(){clearTimeout(t);close();},stop(){clearTimeout(t);close();}};}else close();};
    ui.skip.textContent='Lewati';run={next(){if(i<0)return;wave.id++;step();},stop(){fin.sk=!o.title;fin();}};
    step();});}
// the voices of this stage lie in one file: wait for it a little, not for ever
const VOP=()=>{const v=W.AUD&&AUD.vo;return v&&v.on&&v.pack?Promise.race([v.pack('s'+N+'.mp3'),new Promise(r=>setTimeout(r,3500))]):Promise.resolve();};
const seen=()=>get('sumud_seen',{})||{};
const ST=W.STORY={off:OFF,N,JJ,WHO:cls,S,TALK:TALK[N]||[],get on(){return !!run;},
  brief(){if(OFF||W.HP)return Promise.resolve();return VOP().then(()=>play(S[N].brief)).then(()=>{const v=seen();v['b'+N]=1;put('sumud_seen',v);});},
  out(o={}){if(OFF||W.HP)return Promise.resolve();return VOP().then(()=>play(o.fall&&S[N].fall?S[N].fall:S[N].out,{out:true,title:false}));},
  seen:()=>!!seen()['b'+N],
  load(t){if(run&&ui.ctl)ui.ctl.textContent=t||'';},
  // keepsakes
  has:i=>(get('sumud_jj',[])||[]).includes(i),count:()=>(get('sumud_jj',[])||[]).length,
  take(i){const l=get('sumud_jj',[])||[];if(!l.includes(i)){l.push(i);put('sumud_jj',l);}let c=D.getElementById('jj');if(!c){c=el('div');c.id='jj';D.body.append(c);}const j=JJ[i];c.innerHTML=j[3]+`<b>${j[1]}</b>${j[2]}<small>Kaleng ${JJ.slice(0,i+1).filter(q=>q[0]===j[0]).length} dari 3 di operasi ini</small>`;requestAnimationFrame(()=>c.classList.add('on'));clearTimeout(ST.jt);ST.jt=setTimeout(()=>c.classList.remove('on'),9500);return l.length;},
  gallery(){const T=['Beit Hanoun','Beit Lahia','Jabalia','Khan Younis','Rafah'];let h='';for(let s=1;s<=5;s++){h+=`<h3>${T[s-1]}</h3>`;JJ.forEach((j,i)=>{if(j[0]!==s)return;h+=ST.has(i)?`<div>${j[3]}<b>${j[1]}</b><p>${j[2]}</p></div>`:'<div class="no">Belum ditemukan</div>';});}return h;}};
})();
