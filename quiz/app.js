// Verbindung: Der Fernseher führt das Spiel und sendet den Stand. Handys senden nur Name, Gruppe und Antwort.
// Phasen: menu, lobby, ready (Frage lesen), q (antworten), open (Lösung), score (Rangliste), end (Podest)
const app=document.getElementById('app'),COL=['--c1','--c2','--c3','--c4'];
const BROKERS=window.BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'’');
const rnd=()=>Math.random().toString(36).slice(2,12);
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const on=(id,f)=>{const e=document.getElementById(id);if(e)e.onclick=f};
const all=(s,f)=>document.querySelectorAll(s).forEach(f);
const awake=async()=>{try{await navigator.wakeLock.request('screen')}catch(e){}};
let nets=[],redo=()=>{};
// Alle Dienste gleichzeitig: Es reicht, wenn einer geht. Doppelte Meldungen sind harmlos.
function connect(code,topics,cb){const base='schaetzquiz-k7x2q9/'+code+'/';
 redo=()=>{nets.forEach(c=>{c.removeAllListeners('message');c.end(true)});
  nets=BROKERS.map(u=>{const c=mqtt.connect(u,{clientId:'sq'+rnd()+rnd(),reconnectPeriod:2000,connectTimeout:8000,keepalive:20});
   c.on('connect',()=>c.subscribe(topics.map(t=>base+t),{qos:1},()=>cb('')));c.on('error',()=>{});
   c.on('message',(t,m)=>{let d;try{d=JSON.parse(m.toString())}catch(e){return}if(d&&typeof d==='object')cb(t.slice(base.length),d)});return c})};
 redo();
 return (t,d)=>nets.forEach(c=>{if(c.connected)c.publish(base+t,JSON.stringify(d),{qos:1})})}
const online=()=>nets.some(c=>c.connected);
let gone=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){gone=Date.now();return}awake();if(!online()||(!H&&Date.now()-gone>5000))redo()});
const hand=(n,f)=>{const X=[34,52,70,86],H=[14,6,12,26];return `<svg viewBox="0 0 120 150" aria-hidden="true"><g fill="${f}"><rect x="38" y="112" width="48" height="38" rx="8"/><rect x="28" y="62" width="70" height="66" rx="24"/>${X.map((x,i)=>i<n?`<rect x="${x-6}" y="${H[i]}" width="15" height="72" rx="7.5"/>`:'').join('')}<rect x="25" y="82" width="46" height="18" rx="9" transform="rotate(${n==4?18:8} 40 88)"/></g><path d="M40 98q22 8 44-3" fill="none" stroke="#2b1238" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>${X.map((x,i)=>i>=n?`<rect x="${x-6}" y="58" width="15" height="28" rx="7.5" fill="${f}" stroke="#2b1238" stroke-opacity=".35" stroke-width="2.5"/>`:'').join('')}</svg>`};
const dots=n=>{let s=n*7919,o=[],t=0;const R=()=>(s=(s*16807)%2147483647)/2147483647;while(o.length<n&&t++<99999){const x=14+R()*572,y=14+R()*272;if(o.every(p=>(p[0]-x)**2+(p[1]-y)**2>330))o.push([x,y])}return `<svg viewBox="0 0 600 300" data-n="${o.length}">${o.map((p,i)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="7.5" fill="var(${COL[i%4]})"/>`).join('')}</svg>`};
const pie=(p,col='--c1')=>{const a=2*Math.PI*p/100-.6,P=t=>`${150+130*Math.cos(t)} ${150+130*Math.sin(t)}`;return `<svg viewBox="0 0 300 300"><circle cx="150" cy="150" r="130" fill="#fff"/><path d="M150 150L${P(-.6)}A130 130 0 ${p>50?1:0} 1 ${P(a)}Z" fill="var(${col})"/></svg>`};
const lines=()=>{const L=[[200,1],[218,-1],[206,0],[194,1]];return `<svg viewBox="0 0 420 280">${L.map(([w,d],i)=>{const y=40+i*66,x=210-w/2,z=210+w/2,g=26*d;return `<text x="8" y="${y+9}" font-size="28" font-weight="800" fill="#2b1238">${i+1}</text>${d?`<path d="M${x-g} ${y-18}L${x} ${y}L${x-g} ${y+18}M${z+g} ${y-18}L${z} ${y}L${z+g} ${y+18}" fill="none" stroke="#2b1238" stroke-width="5"/>`:''}<path d="M${x} ${y}H${z}" stroke="var(--c1)" stroke-width="7"/>`}).join('')}</svg>`};
const flag=c=>`<svg viewBox="-3 -3 306 186"><rect x="-3" y="-3" width="306" height="186" rx="6" fill="#2b1238"/>${c.map((f,i)=>`<rect y="${i*60}" width="300" height="60" fill="${f}"/>`).join('')}</svg>`;
const star=(x,y,r,f)=>`<polygon fill="${f}" points="${[...Array(10).keys()].map(i=>{const t=-Math.PI/2+i*Math.PI/5,q=i%2?r*.382:r;return (x+q*Math.cos(t)).toFixed(1)+','+(y+q*Math.sin(t)).toFixed(1)}).join(' ')}"/>`;
const stars=n=>{let s=n*7919,o=[],t=0;const R=()=>(s=(s*16807)%2147483647)/2147483647;while(o.length<n&&t++<99999){const x=16+R()*568,y=16+R()*268;if(o.every(p=>(p[0]-x)**2+(p[1]-y)**2>480))o.push([x,y])}return `<svg viewBox="0 0 600 300" data-n="${o.length}"><rect width="600" height="300" rx="16" fill="#1d1147"/>${o.map(p=>star(p[0],p[1],10,'#ffe14d')).join('')}</svg>`};
// uz, cd, pa: flag-icons (MIT, Panayiotis Lipiridis)
const FLAGS={uz:()=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 640 480"><path fill="#1eb53a" d="M0 320h640v160H0z"/><path fill="#0099b5" d="M0 0h640v160H0z"/><path fill="#ce1126" d="M0 153.6h640v172.8H0z"/><path fill="#fff" d="M0 163.2h640v153.6H0z"/><circle cx="134.4" cy="76.8" r="57.6" fill="#fff"/><circle cx="153.6" cy="76.8" r="57.6" fill="#0099b5"/><g fill="#fff" transform="translate(261.1 122.9)scale(1.92)"><g id="uz-e"><g id="uz-d"><g id="uz-c"><g id="uz-b"><path id="uz-a" d="M0-6-1.9-.3 1 .7"/><use xlink:href="#uz-a" width="100%" height="100%" transform="scale(-1 1)"/></g><use xlink:href="#uz-b" width="100%" height="100%" transform="rotate(72)"/></g><use xlink:href="#uz-b" width="100%" height="100%" transform="rotate(-72)"/><use xlink:href="#uz-c" width="100%" height="100%" transform="rotate(144)"/></g><use xlink:href="#uz-d" width="100%" height="100%" y="-24"/><use xlink:href="#uz-d" width="100%" height="100%" y="-48"/></g><use xlink:href="#uz-e" width="100%" height="100%" x="24"/><use xlink:href="#uz-e" width="100%" height="100%" x="48"/><use xlink:href="#uz-d" width="100%" height="100%" x="-48"/><use xlink:href="#uz-d" width="100%" height="100%" x="-24"/><use xlink:href="#uz-d" width="100%" height="100%" x="-24" y="-24"/></g></svg>`,cd:()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><path fill="#007fff" d="M0 0h640v480H0z"/><path fill="#f7d618" d="M600 0 0 360v120h40l600-360V0z"/><path fill="#ce1021" d="M640 0 0 384v96L640 96z"/><path fill="#f7d618" d="m116.8 31 55.8 171.6-146-106H207l-146 106z"/></svg>`,pa:()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><path fill="#fff" d="M0 0h640v480H0z"/><path fill="#da121a" d="M320 0h320v240H320z"/><path fill="#072357" d="M0 240h320v240H0zM160 60l39 120-102-74.2h126L121 180z"/><path fill="#da121a" d="m480 300 39 120-102-74.2h126L441 420z"/></svg>`,circ:()=>{const L=[[40,8,13],[42,9,14],[46,32,6],[41,8,13]];return `<svg viewBox="0 0 880 260">${L.map(([r,s,n],i)=>{const x=110+i*220;return `<circle cx="${x}" cy="105" r="${r}" fill="var(--c1)"/>${[...Array(n).keys()].map(k=>{const t=k*2*Math.PI/n,d=r+s+7;return `<circle cx="${(x+d*Math.cos(t)).toFixed(1)}" cy="${(105+d*Math.sin(t)).toFixed(1)}" r="${s}" fill="var(--c2)"/>`}).join('')}<text x="${x}" y="250" text-anchor="middle" font-size="36" font-weight="800" fill="#2b1238">${i+1}</text>`}).join('')}</svg>`},
glas:()=>`<svg viewBox="0 0 240 300"><rect x="50" y="${20+260*.45}" width="140" height="${260*.55}" fill="var(--c2)"/><path d="M45 14v266a6 6 0 0 0 6 6h138a6 6 0 0 0 6-6V14" fill="none" stroke="#2b1238" stroke-width="10" stroke-linecap="round"/></svg>`,
quad:()=>`<svg viewBox="0 0 300 300"><rect x="6" y="6" width="288" height="288" fill="#fff" stroke="#2b1238" stroke-width="8"/><path d="M102 6v288M198 6v288M6 102h288M6 198h288" stroke="#2b1238" stroke-width="8"/></svg>`,
jam:()=>`<svg viewBox="-6 -6 612 312"><rect x="-6" y="-6" width="612" height="312" rx="8" fill="#2b1238"/><rect width="600" height="300" fill="#009B3A"/><path d="M0 0L300 150L0 300zM600 0L300 150L600 300z" fill="#000"/><svg width="600" height="300"><path d="M0 0L600 300M600 0L0 300" stroke="#FED100" stroke-width="50"/></svg></svg>`,
ban:()=>`<svg viewBox="-6 -6 512 312"><rect x="-6" y="-6" width="512" height="312" rx="8" fill="#2b1238"/><rect width="500" height="300" fill="#006A4E"/><circle cx="225" cy="150" r="100" fill="#F42A41"/></svg>`,
geo:()=>`<svg viewBox="-4 -4 308 208"><rect x="-4" y="-4" width="308" height="208" rx="6" fill="#2b1238"/><rect width="300" height="200" fill="#fff"/><path d="M130 0h40v80h130v40H170v80h-40v-80H0V80h130z" fill="#e8112d"/>${[[65,40],[235,40],[65,160],[235,160]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M-6 -21h12q-3 9-2 17q8 1 17-2v12q-9-3-17-2q-1 8 2 17h-12q3-9 2-17q-8-1-17 2v-12q9 3 17 2q1-8-2-17z" fill="#e8112d"/>`).join('')}</svg>`,
ch:()=>`<svg viewBox="0 0 320 320"><rect width="320" height="320" rx="8" fill="#DA291C"/><path d="M130 60h60v70h70v60h-70v70h-60v-70H60v-60h70z" fill="#fff"/></svg>`,
kap:()=>`<svg viewBox="-8 -8 1036 616"><rect x="-8" y="-8" width="1036" height="616" rx="12" fill="#2b1238"/><rect width="1020" height="600" fill="#003893"/><rect y="300" width="1020" height="150" fill="#fff"/><rect y="350" width="1020" height="50" fill="#CF2027"/>${[...Array(10).keys()].map(i=>star(382.5+150*Math.sin(i*Math.PI/5),375-150*Math.cos(i*Math.PI/5),38,'#F7D116')).join('')}</svg>`,
cur:()=>`<svg viewBox="-8 -8 916 616"><rect x="-8" y="-8" width="916" height="616" rx="12" fill="#2b1238"/><rect width="900" height="600" fill="#002B7F"/><rect y="375" width="900" height="75" fill="#F9E814"/>${star(100,100,50,'#fff')}${star(200,200,67,'#fff')}</svg>`};
const picture=q=>q.img?`<figure><img src="${q.img}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.outerHTML='${q.e}'"><figcaption><a href="${q.src}" target="_blank" rel="noopener">${q.by}</a></figcaption></figure>`:q.stars?stars(q.stars):q.svg?FLAGS[q.svg]():q.dots?dots(q.dots):q.pie?pie(q.pie,q.col):q.lines?lines():q.flag?flag(q.flag):q.e;
const kids=c=>`<div class="kids ${c||''}"><img src="kind1.webp" alt=""><img src="kind2.webp" alt=""></div>`;
// Redezeichen: 0 = nicht reden, 1 = reden erlaubt, 2 = im Team leise reden
const TALK=['Nicht reden!','Reden erlaubt','Im Team leise reden'];
const talk=(t,c='')=>`<div class="talk t${t} ${c}"><svg viewBox="0 0 64 64" aria-hidden="true">${t?'<path d="M10 8h44a7 7 0 0 1 7 7v24a7 7 0 0 1-7 7H32L18 59V46h-8a7 7 0 0 1-7-7V15a7 7 0 0 1 7-7z" fill="#fff"/><g fill="#0b7a53"><circle cx="18" cy="27" r="5"/><circle cx="32" cy="27" r="5"/><circle cx="46" cy="27" r="5"/></g>':'<circle cx="32" cy="32" r="29" fill="#fff"/><path d="M14 33q9-11 18-5q9-6 18 5q-9 13-18 13t-18-13z" fill="#d81e5b"/><path d="M14 33q18 5 36 0" fill="none" stroke="#fff" stroke-width="3"/><path d="M12 12L52 52" stroke="#2b1238" stroke-width="7" stroke-linecap="round"/>'}</svg><b>${TALK[t]}</b></div>`;
const TEAM=['Team Rot','Team Blau'],GMAX=[0,2,8];
const gname=(quiz,g,pl)=>quiz===1?TEAM[g]:pl.filter(p=>p.g===g).map(p=>p.name).join(' + ')||'Paar '+(g+1);

/* ---------- Ton (nur Fernseher) ---------- */
let AC;
function tone(f,t=0,d=.15,v=.12,w='triangle'){if(!H||H.mute)return;try{AC=AC||new AudioContext();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+t;o.type=w;o.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g).connect(AC.destination);o.start(s);o.stop(s+d)}catch(e){}}
const song=[262,330,392,330,294,349,440,349];

/* ---------- Fernseher ---------- */
let H,send,timer,hide,wait,closing=false,INST=0,passive=false;
const READY=4000,solo=()=>H.quiz===0||H.quiz===3,secs=()=>Q[H.quiz].qs[H.i].stars?20:H.quiz?60:30,may=()=>H.quiz===1?2:H.quiz===2&&Q[2].qs[H.i].k!=='t'?1:0,last=()=>Q[H.quiz].qs.length-1;
// Spielleiter auf dem Handy: quer gehalten wird die Seite wie auf dem Fernseher dargestellt (740 Punkte hoch)
let fitted=0;const fit=()=>{const m=document.querySelector('meta[name=viewport]'),s=Math.min(screen.width,screen.height);
 const f=()=>{const r=innerWidth/innerHeight,w=s<600&&r>1.2?Math.round(740*r):0;if(Math.abs(w-fitted)<30)return;fitted=w;m.content=w?`width=${w}`:'width=device-width,initial-scale=1'};
 f();addEventListener('resize',()=>setTimeout(f,300))};
function host(fresh){fit();
 H=fresh?null:get('sq-host');
 if(!H||H.ver!==3||Date.now()-H.ts>216e5)H={ver:3,code:String(10000+Math.floor(Math.random()*90000)),v:'menu',quiz:0,i:0,run:rnd(),pl:[],ans:{},tm:{},log:[],ok:[],kick:[],speed:false,mute:false};
 INST=Date.now();awake();
 send=connect(H.code,['in','state'],(t,d)=>{if(passive)return;
  if(t==='state'){if(d.inst>INST)stop();return}
  if(t==='in')input(d);else push();net()});
 setInterval(()=>{if(!passive){push();net()}},3000);
 if(H.v==='q'){H.v='ready'}draw();
}
// Dasselbe Spiel ist in einem neueren Fenster offen: dieses hier hält still.
function stop(){passive=true;clearInterval(timer);clearTimeout(hide);clearTimeout(wait);nets.forEach(c=>c.end(true));app.innerHTML='<h1>Das Spiel läuft in einem anderen Fenster</h1><div class="row"><button class="go" id="here">Hier weiterspielen</button></div>';on('here',()=>location.reload())}
const net=()=>{const e=document.getElementById('net');if(e)e.textContent=online()?'':'Verbindung wird aufgebaut … Das dauert bis zu 10 Sekunden.'};
const pub=()=>{const q=Q[H.quiz].qs[H.i],o=H.v==='open';return{n:Date.now(),inst:INST,run:H.run,v:H.v,quiz:solo()?0:H.quiz,i:H.i,pl:H.pl,ans:Object.keys(H.ans),kick:H.kick,q:H.v==='q'||H.v==='ready'?{k:q.k,q:q.q,a:q.a,u:q.u,talk:may()}:null,gain:o?H.log[H.i]:null,ok:o?H.ok[H.i]:null,sol:o?solution(q):'',tab:table()}};
const push=()=>{if(passive)return;H.ts=Date.now();put('sq-host',H);send&&send('state',pub())};
const solution=q=>q.k==='c'?q.a[q.r]:q.k==='n'?(q.u?fmt(q.v)+' '+q.u:String(q.v)):'';
const units=()=>solo()?H.pl.map(p=>({k:p.id,n:p.name,m:[p]})):[...Array(GMAX[H.quiz]).keys()].map(g=>({k:'g'+g,n:gname(H.quiz,g,H.pl),m:H.pl.filter(p=>p.g===g)})).filter(u=>u.m.length);
const table=()=>units().map(u=>[u.k,u.n,H.log.reduce((s,l)=>s+(l&&l[u.k]||0),0)]).sort((a,b)=>b[2]-a[2]);
const median=a=>{a=[...a].sort((x,y)=>x-y);const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
const ready=()=>H.pl.filter(p=>solo()||p.g!=null);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function input(d){const id=String(d.id||'');if(!/^[a-z0-9]{4,20}$/.test(id))return;const p=H.pl.find(x=>x.id===id);let ch=false;
 if(d.t==='join'){
  if(p)return push();
  if(d.neu)H.kick=H.kick.filter(x=>x!==id);
  if(H.kick.includes(id)||H.pl.length>=24)return;
  let n=String(d.name||'').trim().slice(0,14)||'Gast',b=n,z=2;while(H.pl.some(x=>x.name===n))n=b+' '+z++;
  H.pl.push({id,name:n,g:null});tone(660,0,.12);tone(880,.09,.16);ch=true}
 else if(!p)return;
 else if(d.t==='grp'){if(!solo()&&(H.v==='lobby'||p.g==null)&&Number.isInteger(d.g)&&d.g>=0&&d.g<GMAX[H.quiz]&&p.g!==d.g){p.g=d.g;ch=true}}
 else if(d.t==='ans'&&H.v==='q'&&d.run===H.run&&d.i===H.i&&!has(H.ans,id)){const q=Q[H.quiz].qs[H.i],a=d.a;
  if(typeof a!=='number'||!isFinite(a)||(q.k!=='n'&&!(Number.isInteger(a)&&a>=0&&a<q.a.length)))return;
  H.ans[id]=a;H.tm[id]=Math.max(0,Date.now()-H.t0);tone(520,0,.08,.08);ch=true}
 if(!ch)return;push();if(H.v==='q')count();else if(H.v==='lobby'||H.v==='menu')draw()}
function count(){const r=ready(),n=r.filter(p=>has(H.ans,p.id)).length,e=document.getElementById('cnt');if(e)e.textContent=n+' / '+r.length;
 if(r.length&&n===r.length)finish(400)}
// Kurz warten, damit Antworten in letzter Sekunde noch ankommen
function finish(ms){if(closing)return;closing=true;clearInterval(timer);wait=setTimeout(reveal,ms)}
function reveal(){if(H.v!=='q')return;const q=Q[H.quiz].qs[H.i],L={},K={},U=units(),T=H.T*1000;
 const pt=p=>!has(H.ans,p.id)||H.ans[p.id]!==q.r?0:H.speed?Math.round(1000*(1-Math.min(1,H.tm[p.id]/T)/2)):1000;
 if(q.k==='c')U.forEach(u=>{u.m.forEach(p=>K[p.id]=has(H.ans,p.id)&&H.ans[p.id]===q.r?1:0);L[u.k]=Math.round(u.m.reduce((s,p)=>s+pt(p),0)/u.m.length)});
 if(q.k==='t')U.forEach(u=>{const w=H.ans[u.m[0].id],y=solo()?w!=null&&ready().some(p=>p.id!==u.k&&H.ans[p.id]===w):u.m.length>1&&u.m.every(p=>has(H.ans,p.id)&&H.ans[p.id]===w);L[u.k]=y?1000:0;u.m.forEach(p=>K[p.id]=y?1:0)});
 if(q.k==='n'){const D=dist(q),ds=[...new Set(D.map(x=>x.d))];D.forEach(x=>{L[x.k]=x.d===ds[0]?1000:x.d===ds[1]&&U.length>2?500:0;x.m.forEach(p=>K[p.id]=L[x.k]?1:0)})}
 H.log[H.i]=L;H.ok[H.i]=K;[523,659,784].forEach((f,j)=>tone(f,j*.1,.3));go({v:'open'})}
const dist=q=>units().map(u=>({...u,a:u.m.filter(p=>has(H.ans,p.id)).map(p=>H.ans[p.id])})).filter(u=>u.a.length).map(u=>{const w=median(u.a);return{...u,w,d:Math.abs(w-q.v)}}).sort((a,b)=>a.d-b.d);
function go(o){clearInterval(timer);clearTimeout(hide);clearTimeout(wait);closing=false;Object.assign(H,o);push();draw();scrollTo(0,0)}
// Fotos vorausladen, damit sie sofort da sind
const load=i=>{const q=Q[H.quiz].qs[i];if(q&&q.img)new Image().src=q.img};
const ask=i=>i>last()?go({v:'end'}):(load(i),load(i+1),load(i+2),0)||go({v:'ready',i,ans:{},tm:{}});
const url=()=>location.origin+location.pathname+'#'+H.code;
function draw(){const G=Q[H.quiz],q=G.qs[H.i],N='<div class="net" id="net"></div>',done=()=>net();
 if(H.v==='menu'||H.v==='lobby'){const r=qrcode(0,'M');r.addData(url());r.make();const m=H.v==='menu';
  app.innerHTML=`${N}<h1>${m?'Die Diana Quizshow<small class="nj">Neujahrs-Quiz 2027</small>':G.name}</h1><div class="join"><div class="qr">${r.createSvgTag({scalable:true,margin:0})}</div><div><p>Handy-Kamera auf das Bild halten. Oder Code eingeben:</p><div class="code">${H.code}</div><p>${esc(url().split('#')[0].replace(/^https?:\/\//,''))}</p></div>${kids('side')}</div>
  ${m||solo()?'':`<div class="grp">${[...Array(GMAX[H.quiz]).keys()].filter(g=>H.quiz===1||H.pl.some(p=>p.g===g)).map(g=>`<div><b>${H.quiz===1?TEAM[g]:'Paar '+(g+1)}</b><br>${H.pl.filter(p=>p.g===g).map(p=>esc(p.name)).join(', ')||'noch leer'}</div>`).join('')}</div>`}
  <p><b>${H.pl.length?H.pl.length+' dabei:':'Warte auf Mitspieler …'}</b> ${!m&&!solo()&&H.pl.length?`${ready().length} haben ${H.quiz===1?'ein Team':'ein Paar'} gewählt.`:''}</p><div class="who">${H.pl.map(p=>`<button data-k="${esc(p.id)}" title="Entfernen">${esc(p.name)} ×</button>`).join('')}</div>
  ${m?`<div class="pick">${[3,0,1,2].map(k=>`<button id="g${k}" style="background:var(${Q[k].col})"><b>${Q[k].name}</b>${Q[k].sub}</button>`).join('')}</div>`:''}
  <div class="row">${m?'<button id="neu">Neuer Code, alle entfernen</button>':'<button id="menu">Zurück</button>'}<button id="tempo">Punkte für Tempo: ${H.speed?'an':'aus'}</button><button id="mute">Ton: ${H.mute?'aus':'an'}</button><span class="sp"></span>${m?'':`<button class="go" id="st" ${ready().length?'':'disabled'}>Los geht’s</button>`}</div>`;
  all('[data-k]',e=>e.onclick=()=>{H.kick.push(e.dataset.k);H.pl=H.pl.filter(p=>p.id!==e.dataset.k);go({})});
  Q.forEach((g,k)=>on('g'+k,()=>{H.pl.forEach(p=>p.g=null);go({v:'lobby',quiz:k,i:0,run:rnd(),log:[],ok:[],ans:{},tm:{}})}));
  on('tempo',()=>go({speed:!H.speed}));on('mute',()=>go({mute:!H.mute}));
  on('neu',()=>{send('state',{...pub(),v:'zu'});setTimeout(()=>{try{localStorage.removeItem('sq-host')}catch(e){}location.reload()},500)});
  on('menu',()=>go({v:'menu'}));on('st',()=>ask(0));return done()}
 if(H.v==='end'){const t=table(),P=[t[1],t[0],t[2]],R=[2,1,3],pl=x=>t.filter(y=>y[2]>x[2]).length+1;[523,659,784,1047].forEach((f,j)=>tone(f,j*.18,.5));
  app.innerHTML=`${N}<div class="row"><h1>${G.name}: Das Podest</h1><span class="sp"></span>${kids('mini')}</div><div class="pod">${P.map((x,j)=>x?`<div class="p${R[j]}"><strong>${esc(x[1])}</strong><i><b>${pl(x)}</b>${x[2]} Punkte</i></div>`:'').join('')}</div>${t.length>3?`<p>${t.slice(3).map(x=>`${pl(x)}. ${esc(x[1])} (${x[2]})`).join(' &nbsp; ')}</p>`:''}<div class="row"><span class="sp"></span><button class="go" id="menu">${H.quiz===3?'Jetzt richtig spielen':'Neues Quiz'}</button></div>`;on('menu',()=>go({v:'menu'}));return done()}
 if(H.v==='score'){const t=table(),m=Math.max(1,...t.map(x=>x[2])),L=H.log[H.i]||{};
  app.innerHTML=`${N}<h1>Rangliste</h1><div class="bars">${t.map(([k,n,p],j)=>`<div class="${p&&!j?'top':''}"><span>${j+1}. ${esc(n)}</span><i style="width:${p/m*100}%">${p}${L[k]?` <small>+${L[k]}</small>`:''}</i></div>`).join('')}</div><span class="sp"></span><div class="row"><button id="quit">Beenden</button><span class="sp"></span><button class="go" id="nx">Nächste Frage</button></div>`;on('nx',()=>ask(H.i+1));on('quit',()=>go({v:'menu'}));return done()}
 if(H.v==='ready'){app.innerHTML=`${N}<div class="row"><b>${G.name}, Frage ${H.i+1} von ${last()+1}</b><span class="sp"></span><button id="quit">Beenden</button></div><div class="mid"><h2 class="q" style="font-size:clamp(36px,6.4vw,76px)">${q.q}</h2>${talk(may(),'gross')}</div><div class="time"><i id="bar" class="load"></i></div>`;
  on('quit',()=>go({v:'menu'}));wait=setTimeout(()=>go({v:'q',t0:Date.now(),T:secs()}),READY);return done()}
 const o=H.v==='open';let res='',mid=q.k==='t'&&o?'':picture(q);
 if(o){const U=units(),L=H.log[H.i]||{};
  if(q.k==='c'){const c=q.a.map((a,i)=>ready().filter(p=>H.ans[p.id]===i).length),m=Math.max(1,...c);
   mid=`<div class="chart">${c.map((n,i)=>`<div><b>${n}${i===q.r?' ✓':''}</b><i style="height:${8+n/m*110}px;background:var(${COL[i]})"></i></div>`).join('')}</div>`;if(!q.e||q.img)mid=`<div class="duo">${picture(q)}${mid}</div>`}
  if(q.k==='n')res=`<b>${solution(q)}</b>${dist(q).map(u=>`<p><strong>${esc(u.n)}: ${q.u?fmt(Math.round(u.w)):Math.round(u.w)}</strong> (+${L[u.k]||0})</p>`).join('')}`;
  if(q.k==='t')res=U.map(u=>`<p><strong>${esc(u.n)}:</strong> ${u.m.map(p=>has(H.ans,p.id)?esc(q.a[H.ans[p.id]].join(' ')):'–').join(' und ')} ${L[u.k]?'<strong>Gleich! +1000</strong>':''}</p>`).join('');
  if(res||q.x)res=`<div class="sol${q.k!=='c'&&U.length>5?' viel':''}">${res}${q.x?`<p>${q.x}</p>`:''}</div>`}
 app.innerHTML=`${N}<div class="head"><h2 class="q">${q.q}</h2>${o?'':talk(may())}</div>
 ${o?`<div class="pic sm">${mid}</div>`:`<div class="stage"><div class="clock" id="clk">${H.T}</div><div class="pic" id="pic">${mid}</div><div class="cnt"><b id="cnt">0</b>Antworten</div></div>`}
 ${q.k==='c'?`<div class="ans">${q.a.map((a,i)=>`<div class="${o?(i===q.r?'ok':'no'):''}" style="background:var(${COL[i]})">${hand(i+1,'#fff')}<span>${a}</span></div>`).join('')}</div>`:o?'':`<p><b>${q.k==='n'?'Schreib deine Zahl ins Handy.':'Wählt im Handy. Die gleiche Wahl gibt Punkte.'}</b></p>`}
 ${res}<div class="row"><span>Frage ${H.i+1} von ${last()+1}</span>${o?'':`<button id="more">+ 30 Sekunden</button>`}<button id="quit">Beenden</button><span class="sp"></span><button class="go" id="nx">${o?(H.i<last()?'Weiter':'Zum Podest'):'Überspringen'}</button></div>`;
 on('quit',()=>go({v:'menu'}));on('nx',()=>o?go({v:H.i<last()?'score':'end'}):reveal());done();
 if(o)return;
 if(q.stars)hide=setTimeout(()=>{const e=document.querySelector('#pic svg');if(e)e.style.visibility='hidden'},10000);
 let was=-1;on('more',()=>{H.T+=30;push()});
 timer=setInterval(()=>{const l=Math.max(0,Math.ceil(H.T-(Date.now()-H.t0)/1000));if(l!==was){was=l;const c=document.getElementById('clk');c.textContent=l;c.classList.toggle('hot',l<=5);if(l<=5&&l)tone(880,0,.1);else if(l)tone(song[l%8]/2,0,.35,.06)}if(!l)finish(900)},200);count()}

/* ---------- Handy ---------- */
let M=get('sq-me')||{id:rnd(),name:''},S=null,seen=Date.now(),sig='',mine=null,joined=false,neu=false;
const val=s=>{s=String(s).replace(/[^\d.,]/g,'').replace(/[.,](?=\d{3}(\D|$))/g,'').replace(',','.');return s===''||isNaN(+s)?null:+s};
function phone(code){app.className='phone';joined=M.code===code&&!!M.name;M.code=code;put('sq-me',M);
 send=connect(code,['state'],(t,d)=>{if(d&&Array.isArray(d.pl)&&typeof d.n==='number'){if(S&&(d.inst<S.inst||(d.inst===S.inst&&d.n<=S.n)))return;S=d;seen=Date.now()}sync();view()});
 let tries=0;setInterval(()=>{if(Date.now()-seen>12000&&++tries%6===0)redo();sync();view()},2000);view()}
const cur=()=>S&&mine&&mine.run===S.run&&mine.i===S.i&&S.v==='q';
function sync(){if(!joined||!online())return;if(S&&(S.kick||[]).includes(M.id)&&!neu){joined=false;return}
 const me=S&&S.pl.find(p=>p.id===M.id);if(!me){send('in',{t:'join',id:M.id,name:M.name,neu});return}neu=false;
 if(cur()&&!S.ans.includes(M.id))send('in',{t:'ans',id:M.id,run:mine.run,i:mine.i,a:mine.a})}
function view(){const me=S&&S.pl.find(p=>p.id===M.id),bad=!online()||(S&&Date.now()-seen>12000);
 let n=document.getElementById('pnet');if(!n){n=document.createElement('div');n.id='pnet';n.className='net';document.body.prepend(n)}n.textContent=joined&&bad?'Verbindung wird gesucht … Bitte warten.':'';
 const sent=cur()||(S&&S.v==='q'&&S.ans.includes(M.id)),pick=S&&me&&S.quiz&&(S.v==='lobby'||(me.g==null&&S.v!=='menu'&&S.v!=='end'&&S.v!=='zu'));
 const k=!joined&&!(S&&S.v==='zu')?'name':JSON.stringify([joined,!!me,S&&[S.v,S.run,S.i],me&&me.g,pick?S.pl:0,sent]);
 if(k===sig)return;sig=k;let bg='';
 const mid=(a,b='',c='')=>{bg=c;app.innerHTML=`<div class="mid"${c?' style="color:#fff"':''}><b>${a}</b><p>${b}</p></div><div class="row"${c?' style="color:#fff"':''}><b>${esc(me?me.name:M.name)}</b></div>`};
 const key=S&&me?(S.quiz?'g'+me.g:M.id):'',t=S&&S.tab||[],row=t.find(x=>x[0]===key),pts=row?row[2]:0,place=t.filter(x=>x[2]>pts).length+1;
 if(S&&S.v==='zu')mid('Spiel beendet','Scanne den neuen Code auf dem Fernseher.');
 else if(!joined){app.innerHTML=`<h1>Die Diana Quizshow<small class="nj">Neujahrs-Quiz 2027</small></h1><label for="nm"><b>Dein Name</b></label><input id="nm" maxlength="14" autocomplete="off" value="${esc(M.name)}"><button class="go" id="ok">Mitspielen</button>${kids()}`;
  const f=()=>{const e=document.getElementById('nm'),v=e.value.trim();if(!v)return e.focus();e.blur();M.name=v;neu=true;joined=true;put('sq-me',M);awake();sync();view()};on('ok',f);document.getElementById('nm').onkeydown=e=>{if(e.key==='Enter')f()}}
 else if(!S||!me)mid('Einen Moment …','Ich suche das Spiel mit Code '+esc(M.code)+'.');
 else if(S.v==='menu')mid(kids('mini')+'Du bist dabei!','Siehst du deinen Namen auf dem Fernseher?');
 else if(pick){app.innerHTML=`<h1>${S.quiz===1?'Welches Team?':'Welches Paar?'}</h1><p>${S.quiz===1?'Tippe auf dein Team.':'Tippt beide auf die gleiche Nummer.'}</p><div class="big">${[...Array(GMAX[S.quiz]).keys()].map(g=>`<button data-g="${g}" aria-pressed="${me.g===g}" style="background:var(${COL[g%4]})">${S.quiz===1?TEAM[g]:'Paar '+(g+1)}<small>${S.pl.filter(p=>p.g===g).map(p=>esc(p.name)).join(', ')||'&nbsp;'}</small></button>`).join('')}</div>`;
  all('[data-g]',e=>e.onclick=()=>send('in',{t:'grp',id:M.id,g:+e.dataset.g}))}
 else if(S.v==='lobby')mid('Du bist dabei!','Gleich geht es los.');
 else if(S.v==='ready')mid('Frage '+(S.i+1),'Schau auf den Fernseher. Gleich kannst du antworten!'+talk(S.q.talk));
 else if(S.v==='open'){const g=S.gain&&S.gain[key]||0,ok=S.ok&&S.ok[M.id],did=S.ans.includes(M.id);
  mid(ok?'Richtig!':did?(S.sol?'Leider falsch':'Nicht gleich'):'Zeit vorbei',`<strong style="font-size:34px">+${esc(g)}</strong><br>${S.sol?'Lösung: '+esc(S.sol)+'<br>':''}Platz ${place}, ${esc(pts)} Punkte`,ok?'var(--c3)':'var(--c1)')}
 else if(S.v==='score'){const j=t.findIndex(x=>x===row),a=t.filter(x=>x[2]>pts).pop();mid('Platz '+place,`${esc(pts)} Punkte${a?`<br>${esc(a[2]-pts)} Punkte hinter ${esc(a[1])}`:'<br>Du bist vorne!'}`)}
 else if(S.v==='end')mid(place===1?'Gewonnen!':'Platz '+place,`${esc(pts)} Punkte. Danke fürs Mitspielen!`,place===1?'var(--c3)':'var(--c2)');
 else if(sent)mid('Gesendet!','Warte auf die anderen …','var(--c2)');
 else{const q=S.q,run=S.run,i=S.i,tell=a=>{if(cur())return;mine={run,i,a};if(navigator.vibrate)navigator.vibrate(40);sync();view()};
  const head=`${talk(q.talk)}<h2 class="q" style="font-size:24px">${esc(q.q)}</h2>`;
  if(q.k==='n'){app.innerHTML=`${head}<label for="z"><b>Deine Zahl${q.u?' ('+esc(q.u)+')':''}</b></label><input id="z" inputmode="numeric" autocomplete="off"><button class="go" id="ok">Senden</button>`;
   const f=()=>{const e=document.getElementById('z'),v=val(e.value);if(v==null)return e.focus();e.blur();tell(v)};on('ok',f);document.getElementById('z').onkeydown=e=>{if(e.key==='Enter')f()}}
  else{app.innerHTML=`${head}<div class="big">${q.a.map((x,j)=>q.k==='c'?`<button data-a="${j}" style="background:var(${COL[j%4]})">${hand(j+1,'#fff')}${esc(x)}</button>`:`<button class="em" data-a="${j}"><b>${esc(x[0])}</b>${esc(x[1])}</button>`).join('')}</div>`;
   all('[data-a]',e=>e.onclick=()=>tell(+e.dataset.a))}}
 document.body.style.background=bg;scrollTo(0,0)}

/* ---------- Vorschau: alle Fragen ansehen, ohne Handy (Adresse mit #alle) ---------- */
function preview(){fit();const O=[0,1,2,3];let z=0,i=0,sol=false;
 const step=d=>{i+=d;if(i<0){z=(z+3)%4;i=Q[z].qs.length-1}else if(i>=Q[z].qs.length){z=(z+1)%4;i=0}show()};
 const show=()=>{const G=Q[z],q=G.qs[i],t=z===1?2:z===2&&q.k!=='t'?1:0;
  app.innerHTML=`<div class="row">${O.map(k=>`<button data-z="${k}" aria-pressed="${k===z}" style="${k===z?`background:var(${Q[k].col});color:#fff`:''}">${Q[k].name}</button>`).join('')}<span class="sp"></span><button id="sol" aria-pressed="${sol}">Lösungen: ${sol?'an':'aus'}</button></div>
  <div class="head"><h2 class="q">${q.q}</h2>${talk(t)}</div><div class="pic" id="pic">${picture(q)}</div>
  ${q.k==='c'?`<div class="ans">${q.a.map((x,j)=>`<div class="${sol?(j===q.r?'ok':'no'):''}" style="background:var(${COL[j]})">${hand(j+1,'#fff')}<span>${x}</span></div>`).join('')}</div>`:q.k==='t'?`<div class="who">${q.a.map(x=>`<button tabindex="-1">${x.join(' ')}</button>`).join('')}</div>`:sol?'':`<p><b>Zahl ins Handy schreiben${q.u?' ('+q.u+')':''}</b></p>`}
  ${sol&&(q.x||q.k==='n')?`<div class="sol">${q.k==='n'?`<b>${q.u?fmt(q.v):q.v} ${q.u}</b>`:''}${q.x||''}</div>`:''}
  <div class="row"><button id="bk">Zurück</button><b>Frage ${i+1} von ${G.qs.length}</b><span class="sp"></span><button class="go" id="nx">Nächste</button></div>`;
  all('[data-z]',e=>e.onclick=()=>{z=+e.dataset.z;i=0;show()});on('sol',()=>{sol=!sol;show()});on('bk',()=>step(-1));on('nx',()=>step(1))};
 addEventListener('keydown',e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});show()}

/* ---------- Start ---------- */
function start(){const c=location.hash.slice(1);if(/^\d{5}$/.test(c))return phone(c);if(c==='alle')return preview();
 const old=get('sq-host');if(old&&old.ver===3&&Date.now()-old.ts<216e5)return host();
 app.innerHTML=`<h1>Die Diana Quizshow<small class="nj">Neujahrs-Quiz 2027</small></h1><p>Der Fernseher oder Laptop zeigt die Fragen. Geantwortet wird mit dem Handy.</p>${kids()}<div class="pick"><button id="tv" style="background:var(--c1)"><b>Spiel starten</b>Auf dem Fernseher, Laptop oder iPad</button><button id="hd" style="background:var(--c2)"><b>Mitspielen</b>Auf dem Handy</button></div><div class="row" id="cd" hidden><input id="co" inputmode="numeric" maxlength="5" aria-label="Code" placeholder="Code vom Fernseher" style="background:#fff;padding:10px 16px;flex:1"><button class="go" id="ok">OK</button></div>`;
 on('tv',()=>host(true));on('hd',()=>{document.getElementById('cd').hidden=false;document.getElementById('co').focus()});
 on('ok',()=>{const v=document.getElementById('co').value.trim();if(/^\d{5}$/.test(v))location.hash=v})}
addEventListener('hashchange',()=>location.reload());start();
