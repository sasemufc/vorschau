// Verbindung: Der Fernseher führt das Spiel und sendet den Stand. Handys senden nur Name, Gruppe und Antwort.
const app=document.getElementById('app'),COL=['--c1','--c2','--c3','--c4'];
const BROKERS=window.BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'’');
const rnd=()=>Math.random().toString(36).slice(2,12);
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const on=(id,f)=>{const e=document.getElementById(id);if(e)e.onclick=f};
const all=(s,f)=>document.querySelectorAll(s).forEach(f);
const awake=async()=>{try{await navigator.wakeLock.request('screen')}catch(e){}};
let nets=[];
function connect(code,sub,cb){nets.forEach(c=>c.end(true));const base='schaetzquiz-k7x2q9/'+code+'/';
 nets=BROKERS.map(u=>{const c=mqtt.connect(u,{clientId:'sq'+rnd(),reconnectPeriod:2000,connectTimeout:8000,keepalive:20});
  c.on('connect',()=>c.subscribe(base+sub,{qos:1},()=>cb(null)));c.on('error',()=>{});c.on('message',(t,m)=>{let d;try{d=JSON.parse(m.toString())}catch(e){return}if(d&&typeof d==='object')cb(d)});return c});
 return (t,d)=>nets.forEach(c=>{if(c.connected)c.publish(base+t,JSON.stringify(d),{qos:1})})}
const online=()=>nets.some(c=>c.connected);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){awake();nets.forEach(c=>{if(!c.connected)c.reconnect()})}});
const hand=(n,f)=>{const X=[34,52,70,86],H=[14,6,12,26];return `<svg viewBox="0 0 120 150" aria-hidden="true"><g fill="${f}"><rect x="38" y="112" width="48" height="38" rx="8"/><rect x="28" y="62" width="70" height="66" rx="24"/>${X.map((x,i)=>i<n?`<rect x="${x-6}" y="${H[i]}" width="15" height="72" rx="7.5"/>`:'').join('')}<rect x="25" y="82" width="46" height="18" rx="9" transform="rotate(${n==4?18:8} 40 88)"/></g><path d="M40 98q22 8 44-3" fill="none" stroke="#2b1238" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/>${X.map((x,i)=>i>=n?`<rect x="${x-6}" y="58" width="15" height="28" rx="7.5" fill="${f}" stroke="#2b1238" stroke-opacity=".35" stroke-width="2.5"/>`:'').join('')}</svg>`};
const dots=n=>{let s=n*7919,o=[],t=0;const R=()=>(s=(s*16807)%2147483647)/2147483647;while(o.length<n&&t++<99999){const x=14+R()*572,y=14+R()*272;if(o.every(p=>(p[0]-x)**2+(p[1]-y)**2>330))o.push([x,y])}return `<svg viewBox="0 0 600 300" data-n="${o.length}">${o.map((p,i)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="7.5" fill="var(${COL[i%4]})"/>`).join('')}</svg>`};
const pie=p=>{const a=2*Math.PI*p/100-.6,P=t=>`${150+130*Math.cos(t)} ${150+130*Math.sin(t)}`;return `<svg viewBox="0 0 300 300"><circle cx="150" cy="150" r="130" fill="#fff"/><path d="M150 150L${P(-.6)}A130 130 0 ${p>50?1:0} 1 ${P(a)}Z" fill="var(--c1)"/></svg>`};
const lines=()=>{const L=[[200,1],[218,-1],[206,0],[194,1]];return `<svg viewBox="0 0 420 280">${L.map(([w,d],i)=>{const y=40+i*66,x=210-w/2,z=210+w/2,g=26*d;return `<text x="8" y="${y+9}" font-size="28" font-weight="800" fill="#2b1238">${i+1}</text>${d?`<path d="M${x-g} ${y-18}L${x} ${y}L${x-g} ${y+18}M${z+g} ${y-18}L${z} ${y}L${z+g} ${y+18}" fill="none" stroke="#2b1238" stroke-width="5"/>`:''}<path d="M${x} ${y}H${z}" stroke="var(--c1)" stroke-width="7"/>`}).join('')}</svg>`};
const flag=c=>`<svg viewBox="-3 -3 306 186"><rect x="-3" y="-3" width="306" height="186" rx="6" fill="#2b1238"/>${c.map((f,i)=>`<rect y="${i*60}" width="300" height="60" fill="${f}"/>`).join('')}</svg>`;
const picture=q=>q.dots?dots(q.dots):q.pie?pie(q.pie):q.lines?lines():q.flag?flag(q.flag):q.e;
const gname=(quiz,g,pl)=>quiz===1?['Team Rot','Team Blau'][g]:pl.filter(p=>p.g===g).map(p=>p.name).join(' + ')||'Paar '+(g+1);
const GMAX=[0,2,8];

/* ---------- Fernseher ---------- */
let H,send,timer,hide,auto,left=0;
function host(fresh){
 H=fresh?null:get('sq-host');
 if(!H||Date.now()-H.ts>216e5)H={code:String(10000+Math.floor(Math.random()*90000)),v:'menu',quiz:0,i:0,pl:[],ans:{},log:[],kick:[]};
 awake();send=connect(H.code,'in',d=>{if(d)input(d);net();push()});
 setInterval(()=>{push();net()},4000);draw();
}
const net=()=>{const e=document.getElementById('net');if(e)e.textContent=online()?'':'Keine Verbindung zum Internet-Dienst. Ich versuche es weiter …'};
const pub=()=>{const q=Q[H.quiz].qs[H.i];return{n:Date.now(),v:H.v,quiz:H.quiz,i:H.i,pl:H.pl,ans:H.ans,kick:H.kick,q:{k:q.k,q:q.q,a:q.a,u:q.u,hint:q.hint},gain:H.v==='open'?H.log[H.i]:null,sol:H.v==='open'?solution(q):'',sum:sums()}};
const push=()=>{H.ts=Date.now();put('sq-host',H);send&&send('state',pub())};
const solution=q=>q.k==='c'?q.a[q.r]:q.k==='n'?fmt(q.v)+' '+q.u:'';
const units=()=>H.quiz===0?H.pl.map(p=>({k:p.id,n:p.name,m:[p]})):[...Array(GMAX[H.quiz]).keys()].map(g=>({k:'g'+g,n:gname(H.quiz,g,H.pl),m:H.pl.filter(p=>p.g===g)})).filter(u=>u.m.length);
const sums=()=>{const o={};units().forEach(u=>o[u.k]=H.log.reduce((s,l)=>s+(l&&l[u.k]||0),0));return o};
const median=a=>{a=[...a].sort((x,y)=>x-y);const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2};
const ready=()=>H.pl.filter(p=>H.quiz===0||p.g!=null);
function input(d){const id=String(d.id||'').slice(0,20);if(!/^[a-z0-9]+$/.test(id))return;let p=H.pl.find(x=>x.id===id);
 if(d.t==='join'){if(p){p.name=String(d.name||'').trim().slice(0,14)||p.name}else{if(H.pl.length>=24)return;H.kick=H.kick.filter(x=>x!==id||!d.neu);if(H.kick.includes(id))return;H.pl.push(p={id,name:String(d.name||'').trim().slice(0,14)||'Gast',g:null})}}
 else if(!p)return;
 else if(d.t==='grp'&&H.quiz&&(H.v==='lobby'||p.g==null)&&Number.isInteger(d.g)&&d.g>=0&&d.g<GMAX[H.quiz])p.g=d.g;
 else if(d.t==='ans'&&H.v==='q'&&d.quiz===H.quiz&&d.i===H.i){const q=Q[H.quiz].qs[H.i],a=d.a;if(typeof a!=='number'||!isFinite(a)||(q.k!=='n'&&!(Number.isInteger(a)&&a>=0&&a<q.a.length)))return;if(H.ans[id]!==a){H.ans[id]=a;clearTimeout(auto);auto=0}}
 if(H.v==='q')count();else if(H.v==='lobby'||H.v==='menu')draw()}
function count(){const r=ready(),n=r.filter(p=>p.id in H.ans).length,e=document.getElementById('cnt');if(e)e.textContent=`${n} von ${r.length} haben geantwortet`;
 if(r.length&&n===r.length&&!auto)auto=setTimeout(reveal,2500)}
function reveal(){if(H.v!=='q')return;const q=Q[H.quiz].qs[H.i],L={},U=units();
 if(q.k==='c')U.forEach(u=>L[u.k]=Math.round(100*u.m.filter(p=>H.ans[p.id]===q.r).length/u.m.length));
 if(q.k==='t')U.forEach(u=>L[u.k]=u.m.length>1&&u.m.every(p=>p.id in H.ans&&H.ans[p.id]===H.ans[u.m[0].id])?100:0);
 if(q.k==='n'){const D=dist(q);const ds=[...new Set(D.map(x=>x.d))];D.forEach(x=>L[x.k]=x.d===ds[0]?100:x.d===ds[1]&&U.length>2?50:0)}
 H.log[H.i]=L;go({v:'open'})}
const dist=q=>units().map(u=>({...u,a:u.m.filter(p=>p.id in H.ans).map(p=>H.ans[p.id])})).filter(u=>u.a.length).map(u=>{const w=median(u.a);return{...u,w,d:Math.abs(w-q.v)}}).sort((a,b)=>a.d-b.d);
function go(o){clearInterval(timer);clearTimeout(hide);clearTimeout(auto);auto=0;Object.assign(H,o);push();draw();scrollTo(0,0)}
const ask=i=>i>14?go({v:'end'}):go({v:'q',i,ans:{}});
const url=()=>location.href.split('#')[0]+'#'+H.code;
const bars=()=>{const s=sums(),o=units().map(u=>[u.n,s[u.k]]).sort((a,b)=>b[1]-a[1]),m=Math.max(1,...o.map(x=>x[1]));return `<div class="bars">${o.map(([n,p])=>`<div class="${p&&p===o[0][1]?'top':''}"><span>${esc(n)}</span><i style="width:${p/m*100}%">${p}</i></div>`).join('')}</div>`};
function draw(){const G=Q[H.quiz],q=G.qs[H.i],N='<div class="net" id="net"></div>';
 if(H.v==='menu'||H.v==='lobby'){const r=qrcode(0,'M');r.addData(url());r.make();const m=H.v==='menu';
  const names=H.pl.map(p=>`<button data-k="${esc(p.id)}" title="Entfernen">${esc(p.name)} ×</button>`).join('');
  app.innerHTML=`${N}<h1>${m?'Familien-Schätzquiz':G.name}</h1><div class="join"><div class="qr">${r.createSvgTag({scalable:true,margin:0})}</div><div><p>Handy-Kamera auf das Bild halten. Oder Code eingeben:</p><div class="code">${H.code}</div><p>${esc(url().split('#')[0].replace(/^https?:\/\//,''))}</p></div></div>
  ${m||!H.quiz?'':`<div class="grp">${[...Array(GMAX[H.quiz]).keys()].filter(g=>H.quiz===1||H.pl.some(p=>p.g===g)).map(g=>`<div><b>${H.quiz===1?['Team Rot','Team Blau'][g]:'Paar '+(g+1)}</b><br>${H.pl.filter(p=>p.g===g).map(p=>esc(p.name)).join(', ')||'noch leer'}</div>`).join('')}</div>`}
  <p><b>${H.pl.length?H.pl.length+' dabei:':'Noch niemand dabei.'}</b> ${!m&&H.quiz&&H.pl.length?`${ready().length} haben ${H.quiz===1?'ein Team':'ein Paar'} gewählt.`:''}</p><div class="who">${names}</div>
  ${m?`<div class="pick">${Q.map((g,k)=>`<button id="g${k}" style="background:var(${g.col})"><b>${g.name}</b>${g.sub}</button>`).join('')}</div><div class="row"><button id="neu">Neuer Code, alle entfernen</button></div>`:`<div class="row"><button id="menu">Zurück</button><span class="sp"></span><button class="go" id="st" ${ready().length?'':'disabled'}>Los geht’s</button></div>`}`;
  all('[data-k]',e=>e.onclick=()=>{H.kick.push(e.dataset.k);H.pl=H.pl.filter(p=>p.id!==e.dataset.k);go({})});
  Q.forEach((g,k)=>on('g'+k,()=>{H.pl.forEach(p=>p.g=null);go({v:'lobby',quiz:k,i:0,log:[],ans:{}})}));
  on('neu',()=>{try{localStorage.removeItem('sq-host')}catch(e){}location.reload()});on('menu',()=>go({v:'menu'}));on('st',()=>ask(0));net();return}
 if(H.v==='end'){const s=sums(),U=units(),m=Math.max(0,...U.map(u=>s[u.k])),w=U.filter(u=>s[u.k]===m).map(u=>esc(u.n));
  app.innerHTML=`${N}<h1>${w.length>1?'Gleichstand':'Gewonnen'}: ${w.join(' und ')}</h1>${bars()}<span class="sp"></span><div class="row"><span class="sp"></span><button class="go" id="menu">Neues Quiz</button></div>`;on('menu',()=>go({v:'menu'}));net();return}
 if(H.v==='score'){app.innerHTML=`${N}<h1>Punkte nach Frage ${H.i+1}</h1>${bars()}<span class="sp"></span><div class="row"><span class="sp"></span><button class="go" id="nx">Nächste Frage</button></div>`;on('nx',()=>ask(H.i+1));net();return}
 const o=H.v==='open';let res='';
 if(o){const U=units(),L=H.log[H.i]||{};
  if(q.k==='c'){const w=ready().filter(p=>H.ans[p.id]===q.r).map(p=>esc(p.name));res=`<b>${w.length?'Richtig: '+w.join(', '):'Niemand hatte recht!'}</b>`}
  if(q.k==='n')res=`<b>${fmt(q.v)} ${q.u}</b>${dist(q).map(u=>`<p><strong>${esc(u.n)}: ${fmt(Math.round(u.w))}</strong> (${L[u.k]||0} Punkte)</p>`).join('')}`;
  if(q.k==='t')res=U.map(u=>`<p><strong>${esc(u.n)}:</strong> ${u.m.map(p=>p.id in H.ans?esc(q.a[H.ans[p.id]].join(' ')):'–').join(' und ')} ${L[u.k]?'<strong>Gleich! 100 Punkte</strong>':''}</p>`).join('');
  res=`<div class="sol">${res}${q.x?`<p>${q.x}</p>`:''}</div>`}
 app.innerHTML=`${N}<div class="row"><b>${G.name}, Frage ${H.i+1} von 15</b><span class="sp"></span><b id="cnt"></b><button id="quit">Beenden</button></div>${o?'':'<div class="time"><i id="bar"></i></div>'}<h2 class="q">${q.q}</h2>${q.hint?`<p>${q.hint}</p>`:''}
 <div class="pic ${o?'sm':''}" id="pic">${picture(q)}</div>
 ${q.k==='c'?`<div class="ans">${q.a.map((a,i)=>`<div class="${o?(i===q.r?'ok':'no'):''}" style="background:var(${COL[i]})">${hand(i+1,'#fff')}<span>${a}${o?` (${ready().filter(p=>H.ans[p.id]===i).length})`:''}</span></div>`).join('')}</div>`:o?'':`<p><b>${q.k==='n'?'Schreib deine Zahl ins Handy.':'Nicht reden! Wählt im Handy. Gleiche Wahl gibt 100 Punkte.'}</b></p>`}
 ${res}<div class="row">${o?'':`${q.dots?'<button id="again">Nochmal zeigen</button>':''}<button id="more">+ 30 Sekunden</button>`}<span class="sp"></span><button class="go" id="nx">${o?(H.i<14?'Weiter':'Zum Ergebnis'):'Auflösen'}</button></div>`;
 on('quit',()=>go({v:'menu'}));on('nx',()=>o?(H.i===14?go({v:'end'}):(H.i%3===2?go({v:'score'}):ask(H.i+1))):reveal());net();
 if(o)return;
 const P=document.getElementById('pic'),flash=()=>{clearTimeout(hide);P.style.visibility='visible';hide=setTimeout(()=>P.style.visibility='hidden',6000)};
 if(q.dots){flash();on('again',flash)}
 let T=H.quiz?60:30;left=T;on('more',()=>{left+=30;T=Math.max(T,left)});
 timer=setInterval(()=>{left-=.25;document.getElementById('bar').style.width=Math.max(0,left/T*100)+'%';if(left<=0)reveal()},250);count()}

/* ---------- Handy ---------- */
let M=get('sq-me')||{id:rnd(),name:''},S=null,seen=0,sig='',mine=null,joined=false;
const val=s=>{s=String(s).replace(/[^\d.,]/g,'').replace(/[.,](?=\d{3}(\D|$))/g,'').replace(',','.');return s===''||isNaN(+s)?null:+s};
function phone(code){put('sq-me',M);app.className='phone';joined=M.code===code&&!!M.name;M.code=code;
 send=connect(code,'state',d=>{if(d&&Array.isArray(d.pl)){if(S&&d.n<=S.n)return;S=d;seen=Date.now()}sync();view()});
 setInterval(()=>{sync();view()},2000);view()}
function sync(){if(!joined||!online())return;if(S&&(S.kick||[]).includes(M.id)&&!M.neu){joined=false;return}
 const me=S&&S.pl.find(p=>p.id===M.id);if(!me){send('in',{t:'join',id:M.id,name:M.name,neu:M.neu});return}M.neu=false;
 if(mine&&S.v==='q'&&mine.quiz===S.quiz&&mine.i===S.i&&S.ans[M.id]!==mine.a)send('in',{t:'ans',id:M.id,...mine})}
function view(force){const me=S&&S.pl.find(p=>p.id===M.id),lost=S&&Date.now()-seen>14000,sent=S&&mine&&mine.quiz===S.quiz&&mine.i===S.i&&S.v==='q';
 const k=JSON.stringify([joined,!!me,lost,online(),S&&[S.v,S.quiz,S.i],me&&me.g,S&&S.quiz&&(S.v==='lobby'||(me&&me.g==null))?S.pl:0,sent&&mine]);
 if(k===sig&&!force)return;sig=k;
 const net=lost||!online()?'<div class="net">Verbindung wird gesucht … Bitte warten.</div>':'';
 const mid=(a,b='')=>app.innerHTML=`${net}<div class="row"><b>${esc(M.name)}</b></div><div class="mid"><b>${a}</b><p>${b}</p></div>`;
 if(!joined){app.innerHTML=`<h1>Familien-Schätzquiz</h1><label for="nm"><b>Dein Name</b></label><input id="nm" maxlength="14" autocomplete="off" value="${esc(M.name)}"><button class="go" id="ok">Mitspielen</button><div class="hands">${COL.map((c,i)=>hand(i+1,`var(${c})`)).join('')}</div>`;
  on('ok',()=>{const n=document.getElementById('nm').value.trim();if(!n)return document.getElementById('nm').focus();M.name=n;M.neu=true;joined=true;put('sq-me',M);awake();sync();view()});return}
 if(!S||!me)return mid('Einen Moment …','Ich suche das Spiel mit Code '+esc(M.code)+'.');
 if(S.v==='menu')return mid('Du bist dabei!','Schau auf den Fernseher.');
 if(S.quiz&&(S.v==='lobby'||me.g==null)&&S.v!=='end'){
  app.innerHTML=`${net}<h1>${S.quiz===1?'Welches Team?':'Welches Paar?'}</h1><p>${S.quiz===1?'Tippe auf dein Team.':'Tippt beide auf die gleiche Nummer.'}</p><div class="big">${[...Array(GMAX[S.quiz]).keys()].map(g=>`<button data-g="${g}" aria-pressed="${me.g===g}" style="background:var(${COL[g%4]})">${S.quiz===1?['Team Rot','Team Blau'][g]:'Paar '+(g+1)}<small>${S.pl.filter(p=>p.g===g).map(p=>esc(p.name)).join(', ')||'&nbsp;'}</small></button>`).join('')}</div>`;
  all('[data-g]',e=>e.onclick=()=>send('in',{t:'grp',id:M.id,g:+e.dataset.g}));return}
 if(S.v==='lobby')return mid('Du bist dabei!','Gleich geht es los.');
 const key=S.quiz?'g'+me.g:M.id;
 if(S.v==='open'){const g=S.gain&&S.gain[key]||0;return mid(g?`+${esc(g)} Punkte`:'Keine Punkte',(S.sol?`Lösung: ${esc(S.sol)}<br>`:'')+`Zusammen: ${esc(S.sum[key]||0)} Punkte`)}
 if(S.v==='score'||S.v==='end'){const o=Object.values(S.sum),my=S.sum[key]||0;return mid(`Platz ${o.filter(x=>x>my).length+1}`,`${esc(my)} Punkte${S.v==='end'?'. Danke fürs Mitspielen!':''}`)}
 const q=S.q,a=sent?mine.a:null,tell=x=>{mine={quiz:S.quiz,i:S.i,a:x};send('in',{t:'ans',id:M.id,...mine});view()};
 const head=`${net}<h2 class="q" style="font-size:26px">${esc(q.q)}</h2>`,note=`<p><b>${sent?'Gesendet. Du kannst noch ändern.':'Schau auf den Fernseher und antworte.'}</b></p>`;
 if(q.k==='n'){app.innerHTML=`${head}<label for="z"><b>Deine Zahl${q.u?' ('+esc(q.u)+')':''}</b></label><input id="z" inputmode="numeric" autocomplete="off" value="${a??''}"><button class="go" id="ok">${sent?'Zahl ändern':'Senden'}</button>${note}`;
  on('ok',()=>{const v=val(document.getElementById('z').value);if(v!=null){document.activeElement.blur();tell(v)}});return}
 app.innerHTML=`${head}${note}<div class="big">${q.a.map((x,i)=>q.k==='c'?`<button data-a="${i}" aria-pressed="${a===i}" style="background:var(${COL[i%4]})">${hand(i+1,'#fff')}${esc(x)}</button>`:`<button class="em" data-a="${i}" aria-pressed="${a===i}"><b>${esc(x[0])}</b>${esc(x[1])}</button>`).join('')}</div>`;
 all('[data-a]',e=>e.onclick=()=>tell(+e.dataset.a))}

/* ---------- Start ---------- */
function start(){const c=location.hash.slice(1);if(/^\d{5}$/.test(c))return phone(c);
 if(get('sq-host')&&Date.now()-get('sq-host').ts<216e5)return host();
 app.innerHTML=`<h1>Familien-Schätzquiz</h1><p>Der Fernseher oder Laptop zeigt die Fragen. Die Handys sind die Fernbedienung.</p><div class="hands">${COL.map((c,i)=>hand(i+1,`var(${c})`)).join('')}</div><div class="pick"><button id="tv" style="background:var(--c1)"><b>Spiel starten</b>Auf dem Fernseher oder Laptop</button><button id="hd" style="background:var(--c2)"><b>Mitspielen</b>Auf dem Handy</button></div><div class="row" id="cd" hidden><input id="co" inputmode="numeric" maxlength="5" aria-label="Code" placeholder="Code vom Fernseher" style="background:#fff;padding:10px 16px;flex:1"><button class="go" id="ok">OK</button></div>`;
 on('tv',()=>host(true));on('hd',()=>{document.getElementById('cd').hidden=false;document.getElementById('co').focus()});
 on('ok',()=>{const v=document.getElementById('co').value.trim();if(/^\d{5}$/.test(v)){location.hash=v}})}
addEventListener('hashchange',()=>location.reload());start();
