const $=s=>document.querySelector(s),load=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}},save=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch{}};
// name: bg, cell, ink, accent, line, box, peer, same
const T={Denim:'627da3 243d63 d4ecff 9fcfff 7f95b5 ffffff 2f4b75 44689c',Newsprint:'eeeae0 fbf9f3 1a1a1a 1c5d99 c9c3b5 222222 ece7da cfe0ee',Midnight:'101a36 1a274d e8ecff 7aa2ff 34447a 8b9ce0 243563 3d548f',
AMOLED:'000000 000000 eeeeee 00d1b2 2a2a2a 777777 141414 143c36',Sakura:'ffe9f0 fff7f9 5a2338 d6336c f3c1d1 a84466 ffe3ec ffc2d6',
Forest:'17291f 213a2c e6f0e3 9fd36a 3c5a47 a9c29d 2c4a38 45693f',Ocean:'d9f0f4 f3fcfd 0b3a4a 0a7e8c a9d5dd 0b3a4a d5eef2 a6dde6',
Sunset:'2d1b3d 43264f fff0e0 ff9e5e 6a3f70 ffb4a2 55305f 80465f',Terminal:'031003 061806 7dff7d d8ff4f 164a16 3fbf3f 0c2a0c 1d501d',
Candy:'e8e0ff fffaff 33215e 7b2ff7 d3c4f5 5a3ea8 efe6ff dccbff',Wood:'d9b27c f0d5a8 3b2310 8a3b12 c9a56f 5a3414 e6c592 d9ac6a',
Slate:'2b3038 373e49 eef1f5 ffc857 525b69 aeb7c4 434c5a 5d6672',Lava:'1a0b09 2a120e ffe8dc ff5a1f 57271d c4563a 3b1a13 6b2a17',
Arctic:'f4f8fc ffffff 1d2d44 3a6ea5 d5e1ee 3e5c76 eaf2fa cddff2',Contrast:'ffffff ffffff 000000 0033cc 777777 000000 e6e6e6 ffe600'};
const LV={Easy:40,Medium:32,Hard:28,Expert:24};
let cfg=load('cfg2',{theme:'Denim',font:'system-ui',check:true,high:true,sound:true,vibe:true,first:false,round:true});
let G=load('game',null),stats=load('stats',{}),sel=0,notes=false,armed=0,paused=false,hist=[];
const peers=[...Array(81)].map((_,i)=>[...Array(81).keys()].filter(j=>j!=i&&(j%9==i%9||(j/9|0)==(i/9|0)||((j/27|0)==(i/27|0)&&(j%9/3|0)==(i%9/3|0)))));
const cands=(g,i)=>{const u=new Set(peers[i].map(j=>g[j]));return[1,2,3,4,5,6,7,8,9].filter(d=>!u.has(d))};
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}}
const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function solve(g,r,limit){let best=-1,bc;for(let i=0;i<81;i++)if(!g[i]){const c=cands(g,i);if(!bc||c.length<bc.length){best=i;bc=c;if(c.length<2)break}}
 if(best<0)return 1;let n=0;for(const d of r?shuffle(bc,r):bc){g[best]=d;n+=solve(g,r,limit-n);if(n>=limit){if(!r)g[best]=0;return n}g[best]=0}return n}
function make(clues,r){const s=Array(81).fill(0);solve(s,r,1);const p=[...s];let left=81;
 for(const i of shuffle([...Array(81).keys()],r)){if(left<=clues)break;const k=p[i];p[i]=0;if(solve([...p],null,2)>1)p[i]=k;else left--}return{p,s}}
const today=()=>new Date().toLocaleDateString('en-CA');
function start(diff,daily){const r=rng(daily?+today().replace(/-/g,''):Math.random()*1e9|0),{p,s}=make(LV[diff],r);
 G={p,s,v:[...p],n:Array(81).fill(0),t:0,mis:0,hints:0,diff,daily:daily&&today(),done:false};hist=[];paused=false;armed=0;
 (stats[diff]??={played:0,won:0,best:0}).played++;save('stats',stats);$('#dlg').close();draw()}
let ac;function beep(f,d=.05){if(cfg.vibe)navigator.vibrate?.(12);if(!cfg.sound)return;ac??=new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.08;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
const clock=t=>(t/60|0)+':'+String(t%60).padStart(2,'0');
function draw(){const sv=G.v[sel],num=armed||sv;
 $('#board').className=paused?'paused':'';
 $('#board').innerHTML=G.v.map((v,i)=>{let c='c';if(G.p[i])c+=' g';if(cfg.high&&peers[sel].includes(i))c+=' peer';if(cfg.high&&num&&v==num)c+=' same';if(i==sel)c+=' sel';if(cfg.check&&v&&v!=G.s[i])c+=' bad';
  return`<div class="${c}" data-i="${i}">${v||(G.n[i]?'<div class="n">'+[1,2,3,4,5,6,7,8,9].map(d=>`<span>${G.n[i]>>d&1?d:''}</span>`).join('')+'</div>':'')}</div>`}).join('');
 $('#pad').innerHTML=[1,2,3,4,5,6,7,8,9].map(d=>`<button data-d="${d}" class="${armed==d?'on':''}">${d}<small>${Math.max(0,9-G.v.filter(x=>x==d).length)}</small></button>`).join('');
 $('[data-a=notes] small').textContent=notes?'ON':'OFF';$('#lvl').textContent=(G.daily?'Daily':G.diff);tick(0);save('game',G)}
function tick(n){if(!G.done&&!paused)G.t+=n;$('#clk').textContent='Time: '+clock(G.t).padStart(5,'0');$('#time').innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="'+(paused?'M10 8l6 4-6 4z':'M10 8v8M14 8v8')+'"/></svg>'}
setInterval(()=>{if(!document.hidden&&!$('#dlg').open){tick(1);save('game',G)}},1000);
const snap=()=>{hist.push([[...G.v],[...G.n]]);if(hist.length>200)hist.shift()};
function put(d){if(G.done||paused||G.p[sel])return;snap();
 if(notes&&d){if(!G.v[sel])G.n[sel]^=1<<d;beep(500)}else{if(G.v[sel]==d)d=0;G.v[sel]=d;G.n[sel]=0;
  if(d){if(d==G.s[sel]){peers[sel].forEach(j=>G.n[j]&=~(1<<d));beep(700)}else{if(cfg.check)G.mis++;beep(cfg.check?180:700,.12)}}}
 draw();if(G.v.every((v,i)=>v==G.s[i]))win()}
function win(){G.done=true;const s=stats[G.diff];s.won++;if(!G.hints&&(!s.best||G.t<s.best))s.best=G.t;if(G.daily)(stats.days??={})[G.daily]=1;save('stats',stats);save('game',G);
 [523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.15),i*130));
 for(let i=0;i<70;i++){const e=document.createElement('i');e.className='fx';e.style.cssText=`left:${Math.random()*100}%;background:hsl(${i*47},80%,55%);animation-delay:${Math.random()}s`;document.body.append(e);setTimeout(()=>e.remove(),4000)}
 modal(`<h2>Solved in ${clock(G.t)}</h2><p>Mistakes ${cfg.check?G.mis:'not counted'}, hints ${G.hints}</p>`)}
function modal(h){$('#dlg').innerHTML=h+'<p><button data-x>Close</button></p>';$('#dlg').open||$('#dlg').showModal()}
function theme(){const k='bg cell ink acc line box peer same'.split(' ');document.body.style.setProperty('--user',cfg.theme=='Denim'?'#ffe08a':'var(--acc)');(T[cfg.theme]||T.Denim).split(' ').forEach((c,i)=>document.body.style.setProperty('--'+k[i],'#'+c));
 document.body.style.setProperty('--font',cfg.font);document.body.style.setProperty('--r',cfg.round?'12px':'2px');save('cfg2',cfg)}
const OPT={check:'Show mistakes',high:'Highlight matches',sound:'Sounds',vibe:'Vibration',first:'Number-first input',round:'Rounded buttons'};
function settings(){modal(`<h2>Themes</h2><div class="grid">${Object.entries(T).map(([n,c])=>{c=c.split(' ');return`<button data-t="${n}" style="background:#${c[1]};color:#${c[2]};border:3px solid #${c[3]}">${n}${cfg.theme==n?' ✓':''}</button>`}).join('')}</div>
 <h2>Number style</h2><div class="grid">${[['Clean','system-ui'],['Book','serif'],['Typewriter','monospace'],['Handwritten','cursive']].map(([n,f])=>`<button data-f="${f}" style="font-family:${f}" class="${cfg.font==f?'on':''}">${n} 123</button>`).join('')}</div>
 <h2>Options</h2><div class="grid">${Object.entries(OPT).map(([k,n])=>`<button data-o="${k}" class="${cfg[k]?'on':''}">${n}</button>`).join('')}</div>`)}
function streak(){let n=0,d=new Date();const days=stats.days||{};if(!days[today()])d.setDate(d.getDate()-1);while(days[d.toLocaleDateString('en-CA')]){n++;d.setDate(d.getDate()-1)}return n}
$('#bSet').onclick=settings;
const stat=()=>modal(`<h2>Stats</h2><table><tr><th>Level<th>Played<th>Won<th>Best</tr>${Object.keys(LV).map(k=>{const s=stats[k]||{played:0,won:0,best:0};return`<tr><td>${k}<td>${s.played}<td>${s.won}<td>${s.best?clock(s.best):'none'}`}).join('')}</table><p>Daily streak: ${streak()}</p>`);
$('#bNew').onclick=()=>modal(`<h2>New puzzle</h2><div class="grid">${Object.keys(LV).map(k=>`<button data-l="${k}">${k}</button>`).join('')}<button data-l="Medium" data-day>Daily puzzle</button><button data-r>Restart this one</button></div>`);
$('#dlg').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('x'in d)$('#dlg').close();if(d.l)start(d.l,'day'in d);
 if('r'in d){G.v=[...G.p];G.n.fill(0);hist=[];$('#dlg').close();draw()}
 if(d.t||d.f||d.o){if(d.t)cfg.theme=d.t;if(d.f)cfg.font=d.f;if(d.o)cfg[d.o]=!cfg[d.o];if(!cfg.first)armed=0;theme();settings();draw()}};
$('#board').onclick=e=>{const c=e.target.closest('.c');if(!c)return;sel=+c.dataset.i;if(cfg.first&&armed)put(armed);else draw()};
$('#pad').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=+b.dataset.d;if(cfg.first){armed=armed==d?0:d;draw()}else put(d)};
$('#time').onclick=()=>{paused=!paused;draw()};
function act(a){if(!a||paused||G.done)return;
 if(a=='notes')notes=!notes;
 if(a=='erase'&&!G.p[sel]){snap();G.v[sel]=0;G.n[sel]=0}
 if(a=='undo'&&hist.length)[G.v,G.n]=hist.pop();
 if(a=='auto'){snap();G.v.forEach((v,i)=>{if(!v)G.n[i]=cands(G.v,i).reduce((m,d)=>m|1<<d,0)})}
 if(a=='hint'){if(G.v[sel]==G.s[sel])sel=G.v.findIndex((v,i)=>v!=G.s[i]);G.hints++;const n=notes;notes=false;if(G.v[sel]!=G.s[sel])put(G.s[sel]);notes=n}
 draw()
}
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>act(b.dataset.a));
$('#bMore').onclick=()=>{modal(`<h2>More</h2><p>Mistakes: ${cfg.check?G.mis:'off'}</p><div class="grid"><button id="mFill">Fill notes</button><button id="mStats">Stats</button></div>`);
 $('#mFill').onclick=()=>{$('#dlg').close();act('auto')};$('#mStats').onclick=stat};
theme();G?draw():start('Easy');
