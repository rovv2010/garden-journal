{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pad=n=>String(n).padStart(2,'0'),key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),fromKey=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c)};
const fmt=(d,o)=>d.toLocaleDateString('en-GB',o),short=k=>fmt(fromKey(k),{day:'numeric',month:'short'}),hm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const S={projects:[],tasks:[],journal:[],plants:[],gym:[]};
let db=null,ready=false,edit='',sel=key(new Date()),month=null,timer=null,undo=null,picked=false,tt=0,find='';
try{timer=JSON.parse(localStorage.getItem('garden-timer'))}catch{}
const keepTimer=()=>{try{timer?localStorage.setItem('garden-timer',JSON.stringify(timer)):localStorage.removeItem('garden-timer')}catch{}};

/* icons */
const I=(d,x='')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
const pen=I('<path d="M4 20l1-5L16 4l4 4L9 19z"/>'),bin=I('<path d="M6 6l12 12M18 6L6 18"/>'),up=I('<path d="M12 20V5M6 11l6-6 6 6"/>'),pin=on=>I('<path d="M12 3l2.700 5.800 6.300.7-4.700 4.200 1.300 6.300-5.600-3.200L6.400 20l1.300-6.300L3 9.500l6.300-.7z"/>',on?'style="fill:var(--clay);color:var(--clay)"':'');
const box=on=>`<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.300" aria-hidden="true"><rect x="1" y="1" width="18" height="18" rx="3" ${on?'fill="var(--green)"':''}/>${on?'<path d="M5 10.500l3.500 3.500L15 6.500" stroke="#fff" stroke-width="2"/>':''}</svg>`;

/* botanicals: base at 0,0, growing up to about -125. g is growth, 0 to 1 */
const G='#5f7356',D='#435640',L='#8b9c78';
const lf=(x,y,r,l,w,c=G)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0C${l*.25} ${-w} ${l*.75} ${-w*.8} ${l} 0 ${l*.75} ${w*.7} ${l*.25} ${w*.8} 0 0z" fill="${c}"/><path d="M0 0H${l*.85}" stroke="#f4eee4" stroke-opacity=".45" stroke-width=".8"/></g>`;
const st=(h,b=6,w=2.400,c=D)=>`<path d="M0 0Q${b} ${-h/2} 0 ${-h}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const sprig=(h,b,n,l,w,g,cs=[G,L,D])=>{const H=h*Math.min(1,.25+g*.75);let s=st(H,b);for(let i=1;i<=n;i++){const t=i/n,k=Math.min(1,Math.max(0,g*1.3-t*.35)),x=2*t*(1-t)*b,y=-H*t;s+=lf(x,y,-38-t*25,l*k*(1-t*.3),w*k,cs[i%3])+lf(x,y,218+t*25,l*k*(1-t*.3),w*k,cs[(i+1)%3])}return s+lf(0,-H,-88,l*.7*g,w*.7*g,L)};
const turn=(r,s)=>`<g transform="rotate(${r})">${s}</g>`,grow=(g,s)=>`<g transform="scale(${.35+.65*g})">${s}</g>`;
const P={
olive:['Olive',g=>turn(-27,sprig(98,-10,7,23,5,g))+turn(24,sprig(104,12,7,23,5,g))+sprig(124,5,9,24,5,g)+(g>.8?'<g fill="#4b4a3a"><ellipse cx="9" cy="-60" rx="4" ry="5.500"/><ellipse cx="-31" cy="-66" rx="4" ry="5.500"/><ellipse cx="40" cy="-72" rx="4" ry="5.500"/></g>':'')],
hydrangea:['Hydrangea',g=>grow(g,st(84,6,3)+lf(3,-28,-24,46,17)+lf(3,-36,204,46,17,L)+lf(2,-58,-40,32,12,D))+`<g transform="translate(0 ${-92*(.35+.65*g)})">${g>.45?[...Array(34)].map((_,i)=>{const n=33-i,a=n*2.4,r=Math.sqrt(n)*5.6*Math.min(1,g);return `<g transform="translate(${(Math.cos(a)*r*1.15).toFixed(1)} ${(Math.sin(a)*r*.85).toFixed(1)}) rotate(${n*40})">${[0,90,180,270].map(q=>`<ellipse cx="4.500" rx="5" ry="4" transform="rotate(${q})" fill="${['#fbf6ec','#efe6d6','#f5dfd2'][n%3]}" stroke="#d5c8b3" stroke-width=".4"/>`).join('')}<circle r="1.300" fill="#b9a27f"/></g>`}).join(''):''}</g>`],
tulip:['Tulip',g=>grow(g,st(88,7,3)+lf(0,-2,-66,74,11)+lf(0,-2,238,62,11,L)+(g>.6?'<g transform="translate(0 -86)"><path d="M-15-25C-17-6-9 3 0 3S17-6 15-25L7-15 0-31-7-15z" fill="#d9a48c"/><path d="M0-31C-9-20-9-6 0 3 9-6 9-20 0-31z" fill="#ebc6b2"/></g>':''))],
sunflower:['Sunflower',g=>grow(g,st(92,6,3)+lf(2,-34,-22,40,15)+lf(2,-48,202,38,14,L)+(g>.6?`<g transform="translate(0 -98)">${[...Array(18)].map((_,i)=>`<path d="M0-9C-5-17-3-25 0-29 3-25 5-17 0-9z" transform="rotate(${i*20})" fill="${i%2?'#d9ad5b':'#c49344'}"/>`).join('')}<circle r="11" fill="#5b4333"/><circle r="6" fill="#77583f"/></g>`:''))],
lavender:['Lavender',g=>[-26,-13,0,13,26].map((r,i)=>turn(r,grow(g,st(74+i%2*12,2,1.600)+(g>.5?[...Array(8)].map((_,k)=>`<ellipse cx="${k%2?3:-3}" cy="${-66-i%2*12-k*5.500}" rx="${4.600-k*.35}" ry="3.600" fill="${['#8d84a6','#a79dbd','#776e92'][k%3]}"/>`).join(''):'')))).join('')+grow(g,lf(0,-4,-50,34,4)+lf(0,-4,230,34,4,L))],
cactus:['Cactus',g=>grow(g,`<path d="M-21-52H-12M14-40h10" stroke="${G}" stroke-width="12"/><path d="M-22-52v-22M25-40v-26" stroke="${G}" stroke-width="13" stroke-linecap="round"/><path d="M-17 0C-20-40-20-96 0-98 20-96 20-40 17 0z" fill="${G}"/><path d="M-8-2C-10-40-9-80-4-92M0-2v-92M8-2C10-40 9-80 4-92" stroke="${L}" stroke-width="1.300" fill="none"/>${g>.75?`<g transform="translate(0 -98)">${[-64,-32,0,32,64].map(r=>`<path d="M0 0C-6-8-3-17 0-20 3-17 6-8 0 0z" transform="rotate(${r})" fill="#dfae98"/>`).join('')}</g>`:''}`)],
toadstool:['Toadstool',g=>grow(g,[[0,1],[27,.55]].map(([x,s])=>`<g transform="translate(${x} 0) scale(${s})"><path d="M-7 0C-4-20-5-40-5-58H6C5-40 5-20 9 0z" fill="#efe4d2"/><path d="M-7-44q8 7 15 0l-2-7H-5z" fill="#ddceb8"/><path d="M-37-56C-32-98 32-98 37-56 18-48-18-48-37-56z" fill="#a9583f"/><path d="M-37-56C-18-48 18-48 37-56 18-52-18-52-37-56z" fill="#dcc8af"/><g fill="#f3e6d4"><ellipse cx="-17" cy="-70" rx="5" ry="4"/><ellipse cx="4" cy="-79" rx="6" ry="4"/><ellipse cx="20" cy="-65" rx="4" ry="3"/></g></g>`).join(''))],
strawberry:['Strawberry',g=>grow(g,[-46,-16,18,48].map((r,i)=>turn(r,st(54+i%2*16,4,1.800)+[-90,-150,-30].map(a=>lf(0,-54-i%2*16,a,24,11,i%2?G:L)).join(''))).join('')+(g>.7?[[-34,-24],[4,-32],[37,-22]].map(([x,y])=>`<path d="M0-4Q${x*.7} ${y-24} ${x} ${y}" stroke="${D}" fill="none"/><g transform="translate(${x} ${y})"><path d="M-9 0C-8-6 8-6 9 0 9 8 3 14 0 16-3 14-9 8-9 0z" fill="#b4513f"/><path d="M-8-4L0-1l8-3-6-3H-2z" fill="${D}"/></g>`).join(''):''))]};
const plant=(k,g)=>g<.12?`<path d="M0 0V-9" stroke="${D}" stroke-width="2"/>${lf(0,-8,-30,11,4,L)}${lf(0,-8,210,11,4,L)}`:(P[k]||P.olive)[1](g);
const grown=p=>Math.max(.2,Math.min(1,p.minutes/(p.goal||p.minutes||1)));

function scene(){
 const k=timer?timer.seed:$('f-seed').value||'olive',g=timer?progress():1;
 return `<svg viewBox="0 0 260 372" role="img" aria-label="${timer?P[k][0]+' growing in a pot':P[k][0]+', ready to plant'}"><defs><clipPath id="ar"><path d="M10 362V128C10 54 62 10 130 10s120 44 120 118v234z"/></clipPath><linearGradient id="wa" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f3eadd"/><stop offset="1" stop-color="#d9c8b3"/></linearGradient><linearGradient id="po" x1="0" x2="1"><stop stop-color="#f6efe4"/><stop offset=".55" stop-color="#e2d3bf"/><stop offset="1" stop-color="#b7a28a"/></linearGradient></defs>
 <path d="M3 369V128C3 48 58 3 130 3s127 45 127 125v241z" fill="none" stroke="#d9b7a2"/>
 <g clip-path="url(#ar)"><path fill="url(#wa)" d="M0 0h260v372H0z"/><g fill="#fffaf0" opacity=".55"><path d="M30 60l64-26v84l-64 30zM104 30l64-26v84l-64 30zM30 160l64-30v80l-64 34zM104 126l64-30v80l-64 34z"/></g>
 <path d="M0 312h260v60H0z" fill="#c9b59d"/><path d="M0 312h260v5H0z" fill="#e9dcc9"/>
 <path d="M150 330q60 2 100-14v16q-50 16-100 10z" fill="#a48e76" opacity=".5"/>
 <g transform="translate(22 316)"><path d="M0 14h70v12H0z" fill="#56674f"/><path d="M6 3h62v11H6z" fill="#efe5d6"/><path d="M6 3h62v3H6z" fill="#cf9f88"/></g>
 <g transform="translate(142 268) scale(1.750)">${plant(k,g)}</g>
 <path d="M106 266h72l-8 66q-1 8-9 8h-38q-8 0-9-8z" fill="url(#po)"/><path d="M102 260h80v13h-80z" fill="url(#po)"/><path d="M102 272h80v3h-80z" fill="#a08b73" opacity=".5"/></g></svg>`}

/* timer */
const left=()=>!timer?0:Math.max(0,timer.paused?timer.left:timer.end-Date.now()),progress=()=>timer?Math.min(1,1-left()/(timer.goal*6e4)):0;
const clock=()=>{const s=Math.ceil(left()/1e3);return pad(s/60|0)+':'+pad(s%60)};
let stage=-1;
function tick(){
 if(!timer)return;const c=$('clock');if(c)c.textContent=clock();
 if(left()<=0){if(ready)finish(timer.goal,timer.end);return}
 const g=Math.floor(progress()*40);if(g!==stage){stage=g;paint('scene',scene())}
}
function finish(minutes,at){const t=timer;timer=null;stage=-1;keepTimer();save('plants',t.id,{at,minutes,goal:t.goal,seed:t.seed,what:t.what});say(minutes>=t.goal?`Your ${P[t.seed][0].toLowerCase()} is fully grown and pressed in the garden.`:`Planted as a small ${P[t.seed][0].toLowerCase()}. Every bit counts.`)}

/* data */
const sort={projects:(a,b)=>a.order-b.order,tasks:(a,b)=>a.order-b.order,journal:(a,b)=>a.at-b.at,plants:(a,b)=>a.at-b.at,gym:(a,b)=>a.id<b.id?-1:1};
const fail=e=>{console.warn(e);say("That didn't save. Check your connection and try again.")};
const queue={};
const send=(c,id,f)=>{const k=c+'/'+id;return queue[k]=(queue[k]||Promise.resolve()).then(f).catch(fail)};
function save(c,id,data){if(!ready){say('Your journal is still opening.');return false}
 const i=S[c].findIndex(x=>x.id===id),old=i<0?{}:S[c][i],n={...old,...data,id};if(i<0)S[c].push(n);else S[c][i]=n;S[c].sort(sort[c]);render();
 const{id:_,...doc}=n;send(c,id,()=>db.doc(c+'/'+id).set(doc));return true}
function drop(c,id,label){if(!ready)return;const x=S[c].find(y=>y.id===id);if(!x)return;S[c]=S[c].filter(y=>y.id!==id);render();send(c,id,()=>db.doc(c+'/'+id).delete());const{id:_,...doc}=x;say(label||'Removed.',()=>save(c,id,doc))}
function say(m,u){undo=u;$('toast').innerHTML=`<span>${esc(m)}</span>${u?'<button data-a="undo">Undo</button>':''}`;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,7000)}

/* painting that keeps whatever is being typed */
const last={};
function paint(id,html){if(last[id]===html)return;const el=$(id),a=document.activeElement,f=el.contains(a)&&a.id?[a.id,a.selectionStart,a.selectionEnd]:null,v=[...el.querySelectorAll('input[id],textarea[id]')].map(e=>[e.id,e.value,e.defaultValue]);
 last[id]=html;el.innerHTML=html;v.forEach(([i,x,d])=>{const e=$(i);if(e&&x!==d)e.value=x});if(f&&$(f[0])){const e=$(f[0]);e.focus({preventScroll:true});try{e.setSelectionRange(f[1],f[2])}catch{}}}

const of=p=>S.tasks.filter(t=>t.project===p),link=(u,l)=>/^https:\/\//.test(u||'')?` <a href="${esc(u)}" target="_blank" rel="noopener">${esc(l||'Open')}</a>`:'';
const href=p=>'#project-'+p.id;
const field=(id,v,l)=>`<form class="x" data-f="edit" data-id="${esc(id)}"><input id="e-${esc(id.replace('/','-'))}" value="${esc(v)}" aria-label="${l}"></form>`;
function row(t,full){const k='tasks/'+t.id;return `<li class="t ${t.done?'done':''}"><button class="tick" data-a="tick" data-id="${esc(t.id)}" aria-pressed="${!!t.done}" aria-label="${esc(t.text)}">${box(t.done)}</button>${edit===k?field(k,t.text,'Edit task'):`<div class="x"><span>${esc(t.text)}</span>${t.due&&!t.done?`<span class="due">${esc(t.dueLabel||'by')} ${short(t.due)}</span>`:''}${t.note||t.link?`<span class="n">${esc(t.note)}${link(t.link,t.linkText)}</span>`:''}</div>`}${full&&edit!==k?`<button class="ic" data-a="edit" data-id="${esc(k)}" aria-label="Edit ${esc(t.text)}">${pen}</button><button class="ic" data-a="del" data-id="${esc(t.id)}" aria-label="Delete ${esc(t.text)}">${bin}</button>`:''}</li>`}
const bar=p=>{const a=of(p.id),d=a.filter(t=>t.done).length;return a.length?`<div class="bar"><span aria-hidden="true"><i style="width:${d/a.length*100}%"></i></span>${d} of ${a.length}</div>`:'<p class="soft">No steps yet</p>'};
const C=['#e3b9a4','#b9c6ac','#d8c39b','#8ea08a','#e8cfc0'],col=p=>`--c:${C[p.color%5]||C[0]}`,chev=d=>I(d<0?'<path d="M15 5l-7 7 7 7"/>':'<path d="M9 5l7 7-7 7"/>');
const nth=n=>n+(n%10===1&&n!==11?'st':n%10===2&&n!==12?'nd':n%10===3&&n!==13?'rd':'th');

function calendar(){
 const now=key(new Date()),m=month||fromKey(sel),y=m.getFullYear(),mo=m.getMonth(),s=new Date(y,mo,1),off=(s.getDay()+6)%7,rows=Math.ceil((off+new Date(y,mo+1,0).getDate())/7),grew=new Set(S.plants.map(p=>key(new Date(p.at)))),due={};S.tasks.forEach(t=>{if(t.due&&!t.done)due[t.due]=1});
 const cell=i=>{const d=new Date(y,mo,1-off+i),k=key(d),g=S.gym.some(x=>x.id===k),a=[g&&['Gym',2],due[k]&&['Due',1],grew.has(k)&&['Plant grown',0]].filter(Boolean),c=['#7f9a6c','#d08a55','#c9a2a8'];return `<td><button data-a="day" data-id="${k}" class="${d.getMonth()!==mo?'out':''} ${k===now?'now':''} ${k===sel?'sel':''}" aria-pressed="${k===sel}" aria-label="${fmt(d,{day:'numeric',month:'long'})}${a.length?', '+a.map(x=>x[0]).join(', '):''}">${d.getDate()}<span>${a.map(x=>`<i style="--c:${c[x[1]]}"></i>`).join('')}</span></button></td>`};
 const t=fromKey(sel);
 return `<div class="month"><h1>${fmt(m,{month:'long'})}</h1><div class="sig" aria-hidden="true">${fmt(t,{weekday:'long'})} the ${nth(t.getDate())}</div><span style="display:flex;align-items:center"><span class="yr">${y}</span><button class="ic" data-a="mon" data-id="-1" aria-label="Month before">${chev(-1)}</button><button class="ic" data-a="mon" data-id="1" aria-label="Month after">${chev(1)}</button></span></div><table class="cal"><thead><tr>${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<th scope="col">${d}</th>`).join('')}</tr></thead><tbody>${[...Array(rows)].map((_,r)=>`<tr>${[...Array(7)].map((_,i)=>cell(r*7+i)).join('')}</tr>`).join('')}</tbody></table><p class="key soft"><span><i style="--c:#c9a2a8"></i>Gym</span><span><i style="--c:#d08a55"></i>Due</span><span><i style="--c:#7f9a6c"></i>Plant grown</span></p>`}

function today(){
 const now=key(new Date()),live=S.projects,tops=live.filter(p=>p.pinned);
 paint('cal',calendar());
 paint('tops',`<div class="hd"><h2>Top priorities</h2><a class="soft" href="#projects">Edit</a></div>`+(tops.map((p,i)=>{const a=of(p.id),o=a.filter(t=>!t.done);return `<article class="pr"><b aria-hidden="true">${pad(i+1)}</b><div><div class="top"><h3><a href="${esc(href(p))}">${esc(p.title)}</a></h3><button class="b o s" data-a="pick" data-id="${esc(p.id)}">Focus</button></div>${bar(p)}${o.length?`<ul>${o.slice(0,3).map(t=>row(t)).join('')}</ul>`:a.length?'<p class="soft">Everything here is done.</p>':''}${o.length>3?`<p class="soft">and ${o.length-3} more</p>`:''}</div></article>`}).join('')||(ready?'<p style="margin-top:12px">Star a project on the Projects tab and it appears here.</p>':'')));
 const follow=live.filter(p=>p.kind==='followup'&&!p.pinned),feat=live.find(p=>p.tab&&!p.pinned),nx=feat?of(feat.id).filter(t=>!t.done).slice(0,3):[];
 paint('eye',`<div class="hd"><h2>Follow up</h2></div>${follow.map(p=>`<ul>${of(p.id).filter(t=>!t.done).map(t=>`${row(t)}<li class="ctl" style="margin:0 0 10px 32px"><button class="b o s" data-a="chase" data-id="${esc(t.id)}">Followed up today</button><span class="soft">${t.chased?'Last contact '+short(t.chased):'Not yet contacted'}</span></li>`).join('')}</ul>`).join('')||''}${follow.some(p=>of(p.id).some(t=>!t.done))?'':'<p class="soft" style="margin-top:12px">Nothing waiting on a reply.</p>'}`);
 paint('feature',feat?`<div class="hd"><h2><a href="${esc(href(feat))}" style="text-decoration:none">${esc(feat.title)}</a></h2><a class="soft" href="${esc(href(feat))}">Open</a></div>${bar(feat)}<ul>${nx.map(t=>row(t)).join('')}</ul>`:'');
 const t=fromKey(sel),m=new Date(t.getFullYear(),t.getMonth(),t.getDate()-(t.getDay()+6)%7),days=[...Array(7)].map((_,i)=>new Date(m.getFullYear(),m.getMonth(),m.getDate()+i)),went=days.filter(x=>S.gym.some(g=>g.id===key(x))).length,cur=days.some(x=>key(x)===now);
 paint('gym',`<div class="hd"><h2>Gym</h2><span class="soft">${went} of 2 to 3</span></div><div class="week">${days.map(x=>{const k=key(x),on=S.gym.some(g=>g.id===k);return `<button data-a="gym" data-id="${k}" aria-pressed="${on}" aria-label="Gym on ${fmt(x,{weekday:'long',day:'numeric',month:'long'})}" class="${k===now?'now':''}" ${k>now?'disabled style="opacity:.55"':''}>${fmt(x,{weekday:'short'}).slice(0,3)}<i>${on?I('<path d="M5 12l5 5L19 7"/>'):''}</i></button>`}).join('')}</div><p class="soft" style="margin-top:10px">${cur?'This week':'Week of '+short(key(m))}. ${went>=3?'All three visits done.':went===2?'Goal met. A third is a bonus.':'Tap a day after you go.'}</p>`);
 const s=$('f-what'),v=s.value,opts=[...tops,...live.filter(p=>!p.pinned)].map(p=>`<option>${esc(p.title)}</option>`).join('')+'<option>Something else</option>';if(last.opts!==opts){last.opts=opts;s.innerHTML=opts;if(picked&&[...s.options].some(o=>o.value===v))s.value=v}
 $('setup').hidden=!!timer;$('run').hidden=!timer;if(timer){$('clock').textContent=clock();$('r-what').textContent=(timer.paused?'Paused: ':'')+timer.what;$('r-pause').textContent=timer.paused?'Resume':'Pause'}
 paint('scene',scene());$('jf').hidden=sel!==now;
 paint('loghd',`<h2>${sel===now?'Between things':fmt(t,{weekday:'long',day:'numeric',month:'long'})}</h2>${sel===now?'':'<button class="b o s" data-a="day" data-id="'+now+'">Back to today</button>'}`);
 const dues=S.tasks.filter(x=>x.due===sel&&!x.done).map(x=>`<li class="auto"><time>Due</time><div class="r"><span class="w">${esc(x.text)}</span></div></li>`).join('');
 paint('log',dues+lines(sel)||`<li class="auto"><time></time><div class="r"><span class="w">${sel===now?'Write a line each time you switch tasks. Finished steps and grown plants are logged for you.':'Nothing logged on this day.'}</span></div></li>`);
}
function events(){return [...S.journal.map(j=>({at:j.at,j})),...S.plants.map(p=>({at:p.at,c:'--mint',s:`Grew a ${(P[p.seed]||P.tulip)[0].toLowerCase()}: ${p.minutes} min on ${p.what}`})),...S.tasks.filter(t=>t.done&&t.doneAt).map(t=>({at:t.doneAt,c:'--rose',s:'Done: '+t.text}))].sort((a,b)=>b.at-a.at)}
function lines(k,ev=events()){return ev.filter(e=>key(new Date(e.at))===k).map(e=>{if(!e.j)return `<li class="auto"><time>${hm(e.at)}</time><div class="r"><span class="w">${esc(e.s)}</span></div></li>`;const id='journal/'+e.j.id;return `<li><time>${hm(e.at)}</time><div class="r">${edit===id?field(id,e.j.text,'Edit note'):`<span class="w">${esc(e.j.text)}</span><button class="ic" data-a="edit" data-id="${esc(id)}" aria-label="Edit note">${pen}</button><button class="ic" data-a="delj" data-id="${esc(e.j.id)}" aria-label="Delete note">${bin}</button>`}</div></li>`}).join('')}

function projects(){return `<h1>Projects</h1><div class="gal">${S.projects.map((p,i)=>{const n=of(p.id).find(t=>!t.done);return `<article  style="${col(p)}"><div class="top"><h3><a href="${esc(href(p))}">${esc(p.title)}</a></h3><span style="display:flex">${i?`<button class="ic" data-a="up" data-id="${esc(p.id)}" aria-label="Move ${esc(p.title)} up">${up}</button>`:''}<button class="ic" data-a="pin" data-id="${esc(p.id)}" aria-pressed="${!!p.pinned}" aria-label="Keep ${esc(p.title)} at the top of the list">${pin(p.pinned)}</button></span></div>${bar(p)}${n?`<p style="margin-top:6px"><b>Next:</b> ${esc(n.text)}</p>`:''}</article>`}).join('')}</div><h2>New project</h2><form class="add" data-f="project" style="max-width:520px"><input id="new-project" aria-label="Project name" placeholder="Project name"><button class="b">Add</button></form><p class="soft" style="margin-top:12px">Starred projects are your top priorities on the Today page, in this order.</p>`}
function project(id){const p=S.projects.find(x=>x.id===id);if(!p)return ready?'<h1>This page is empty</h1><p>The project may have been removed. <a href="#projects">See all projects</a></p>':'';
 const a=of(id),gs=[...new Set(a.map(t=>t.group||''))],k='projects/'+id;if(!gs.length)gs.push('');
 return `<div class="top">${edit===k?field(k,p.title,'Project name'):`<h1>${esc(p.title)}</h1>`}<span style="display:flex"><button class="ic" data-a="pin" data-id="${esc(id)}" aria-pressed="${!!p.pinned}" aria-label="Keep at the top of the list">${pin(p.pinned)}</button><button class="ic" data-a="edit" data-id="${esc(k)}" aria-label="Rename project">${pen}</button><button class="b o s" data-a="tab" data-id="${esc(id)}">${p.tab?'Remove its tab':'Give it a tab'}</button><button class="ic" data-a="delp" data-id="${esc(id)}" aria-label="Remove project">${bin}</button></span></div><div style="max-width:440px">${bar(p)}</div>${p.note||p.link?`<p style="max-width:68ch;margin-top:12px">${esc(p.note)}${link(p.link,p.linkText)}</p>`:''}
 <div class="${gs.length>1?'cols':''}" style="margin-top:24px">${gs.map((g,i)=>`<section>${g?`<div class="hd"><h2>${esc(g)}</h2></div>`:''}<ul style="margin-top:12px">${a.filter(t=>(t.group||'')===g).map(t=>row(t,1)).join('')}</ul><form class="add" data-f="task" data-id="${esc(id)}" data-g="${esc(g)}"><input id="add-${esc(id)}-${i}" aria-label="New task${g?' in '+esc(g):''}" placeholder="Add a step"><button class="b o">Add</button></form></section>`).join('')}</div>`}
function garden(){const m=S.plants.reduce((a,p)=>a+p.minutes,0),card=(k,g,s)=>`<div><svg viewBox="-80 -146 160 160" aria-hidden="true">${plant(k,g)}<path d="M-13-22l26 5v7l-26-5z" fill="#fffdfa" opacity=".8"/></svg><b>${(P[k]||P.olive)[0]}</b>${s}</div>`;return `<h1>Herbarium</h1>${S.plants.length?`<div class="stats"><p><b>${S.plants.length}</b>${S.plants.length===1?'plant':'plants'} pressed</p><p><b>${m<60?m:(m/60).toFixed(1)}</b>${m<60?'minutes':'hours'} of focus</p></div><div class="herb">${S.plants.slice().reverse().map(p=>card(p.seed,grown(p),`${esc(p.what)}<br><span class="soft">${p.minutes} min, ${fmt(new Date(p.at),{day:'numeric',month:'short'})}</span>`)).join('')}</div>`:`<p style="margin-top:12px;max-width:60ch">Each focus session presses one plant here. Stopping early still leaves you a smaller one. These are the seeds you can grow.</p><div class="herb">${Object.keys(P).map(k=>card(k,1,'')).join('')}</div>`}`}
function journal(){const q=find.toLowerCase(),ev=events().filter(e=>!q||(e.j?e.j.text:e.s).toLowerCase().includes(q)),ds=[...new Set(ev.map(e=>key(new Date(e.at))))];return `<h1>Journal</h1><input id="find" type="search" value="${esc(find)}" aria-label="Search the journal" placeholder="Search your notes" style="max-width:420px;margin-top:14px">${ds.map(k=>`<section class="day"><div class="hd"><h2>${fmt(fromKey(k),{weekday:'long',day:'numeric',month:'long'})}</h2></div><ul class="log">${lines(k,ev)}</ul></section>`).join('')||`<p style="margin-top:20px">${q?'No notes match that.':'Your notes from Today collect here, day by day.'}</p>`}<section class="day"><div class="hd"><h2>Backup</h2></div><p style="margin:10px 0;max-width:62ch">Everything is saved in this browser only. Download a backup now and then, or to move to another device.</p><div class="ctl"><button class="b" data-a="backup">Download backup</button><label class="b o" style="display:inline-flex;align-items:center;cursor:pointer">Restore a backup<input type="file" id="restore" accept=".json,application/json" class="file"></label></div></section>`}

function render(){
 const h=location.hash.slice(1)||'today',v=h,tabbed=S.projects.find(p=>p.tab);
 const tabs=[['today','Today'],['projects','Projects'],...(tabbed?[['project-'+tabbed.id,String(tabbed.tab)]]:[]),['garden','Garden'],['journal','Journal']],T=['#f0ddd1','#d6ddcb','#ead0c0','#c3cdb6','#e6dccd'];
 paint('nav',tabs.map(([k,t],i)=>`<a href="#${esc(k)}" style="${h===k||(k==='projects'&&v.startsWith('project-')&&!(tabbed&&h==='project-'+tabbed.id))?'" aria-current="page"':`--c:${T[i]}"`}><b>${pad(i+1)}</b>${esc(t)}</a>`).join(''));
 const page=v==='projects'?projects:v==='garden'?garden:v==='journal'?journal:v.startsWith('project-')?()=>project(v.slice(8)):null;
 $('today').hidden=!!page;$('other').hidden=!page;if(page)paint('other',page());else today();
}

const act={
 tick(id){const t=S.tasks.find(x=>x.id===id);if(t)save('tasks',id,{done:!t.done,doneAt:t.done?null:Date.now()})},
 del(id){drop('tasks',id)},delj(id){drop('journal',id)},
 delp(id){const p=S.projects.find(x=>x.id===id);if(p){drop('projects',id,`Removed ${p.title}. Its steps come back if you undo.`);location.hash='projects'}},
 edit(id){edit=id;render();const e=$('e-'+id.replace('/','-'));e?.focus();e?.select()},
 chase(id){save('tasks',id,{chased:key(new Date())})&&say('Noted. Last contact is today.')},
 gym(id){S.gym.some(g=>g.id===id)?drop('gym',id,'Gym visit removed.'):save('gym',id,{went:true})},
 day(k){sel=k;month=null;render()},
 mon(d){const m=month||fromKey(sel);month=new Date(m.getFullYear(),m.getMonth()+ +d,1);render()},
 pin(id){const p=S.projects.find(x=>x.id===id);save('projects',id,{pinned:!p.pinned})},
 tab(id){const p=S.projects.find(x=>x.id===id),on=!p.tab;S.projects.filter(x=>x.tab&&x.id!==id).forEach(x=>save('projects',x.id,{tab:''}));save('projects',id,{tab:on?p.title.split(' ')[0].slice(0,10):''})},
 backup(){const u=URL.createObjectURL(new Blob([db.exportAll()],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='garden-journal-'+key(new Date())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1e4)},
 up(id){const i=S.projects.findIndex(x=>x.id===id),a=S.projects[i],b=S.projects[i-1];if(!b)return;const o=a.order,q=b.order;save('projects',b.id,{order:o});save('projects',a.id,{order:q})},
 pick(id){const p=S.projects.find(x=>x.id===id);$('f-what').value=p.title;picked=true;$('f-what').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});say(timer?'Finish or stop the plant you are growing first.':`Ready to focus on ${p.title}. Pick a seed and plant it.`)},
 plant(){if(!ready)return say('Your journal is still opening.');const goal=+$('f-min').value;timer={id:uid(),what:$('f-what').value,goal,seed:$('f-seed').value,end:Date.now()+goal*6e4};keepTimer();render()},
 pause(){if(timer.paused){timer.end=Date.now()+timer.left;timer.paused=false}else{timer.left=left();timer.paused=true}keepTimer();render()},
 stop(){const m=Math.floor((timer.goal*6e4-left())/6e4);if(m>=1)finish(m,Date.now());else{timer=null;keepTimer();render();say('Seed back in the packet.')}},
 undo(){const u=undo;$('toast').hidden=true;u?.()}};
addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act[b.dataset.a](b.dataset.id)});
const commit=f=>{const[c,id]=f.dataset.id.split('/'),v=f.querySelector('input').value.trim();if(edit!==f.dataset.id)return;edit='';if(v)save(c,id,{[c==='projects'?'title':'text']:v});else render()};
addEventListener('submit',e=>{e.preventDefault();const f=e.target,i=f.querySelector('input,textarea'),v=i.value.trim();
 if(f.dataset.f==='edit')return commit(f);if(!v)return i.focus();
 let ok;if(f.id==='jf')ok=save('journal',uid(),{at:Date.now(),text:v});
 if(f.dataset.f==='task'){i.value='';ok=save('tasks',uid(),{project:f.dataset.id,group:f.dataset.g,text:v,done:false,order:Math.max(0,...S.tasks.map(t=>t.order))+1});if(!ok)i.value=v;return}
 if(f.dataset.f==='project'){i.value='';ok=save('projects',uid(),{title:v,order:Math.max(0,...S.projects.map(p=>p.order))+1,color:S.projects.length%5,pinned:false});if(!ok)i.value=v;return}
 if(ok)i.value=''});
addEventListener('focusout',e=>{const f=e.target.closest?.('[data-f=edit]');if(f&&f.isConnected)setTimeout(()=>{if(f.isConnected&&!f.contains(document.activeElement))commit(f)})});
addEventListener('keydown',e=>{if(e.key==='Escape'&&edit){edit='';render()}if(e.target.id==='j-text'&&e.key==='Enter'&&(e.ctrlKey||e.metaKey))$('jf').requestSubmit()});
addEventListener('input',e=>{if(e.target.id==='f-what')picked=true;if(e.target.id==='f-seed')paint('scene',scene());if(e.target.id==='find'){find=e.target.value;render()}});
addEventListener('change',async e=>{if(e.target.id!=='restore'||!e.target.files[0])return;const old=db.exportAll();try{db.importAll(await e.target.files[0].text());say('Backup restored.',()=>db.importAll(old))}catch(x){console.warn(x);say("That file isn't a garden journal backup. Nothing was changed.")}e.target.value=''});
addEventListener('hashchange',()=>{edit='';render();scrollTo(0,0)});

$('f-seed').innerHTML=Object.entries(P).map(([k,p])=>`<option value="${k}">${p[0]}</option>`).join('');
render();setInterval(tick,1000);let dayNow=key(new Date());setInterval(()=>{const k=key(new Date());if(k!==dayNow){if(sel===dayNow){sel=k;month=null}dayNow=k}render()},60000);
(()=>{
 const slow=setTimeout(()=>{if(!ready)$('stat').textContent='Still opening your saved pages. If this stays, reload the page.'},10000);
 db=window.journalStore;
 if(!db){clearTimeout(slow);$('stat').textContent="This browser is blocking saved data, so the journal can't open. Allow site storage and reload.";return}
 const got=new Set();
 for(const c of Object.keys(S)){
  const q=c==='journal'||c==='plants'?db.collection(c).orderBy('at','desc').limit(500):db.collection(c);
  q.onSnapshot(s=>{S[c]=s.docs.map(d=>({...d.data(),id:d.id})).sort(sort[c]);if(!s.metadata?.fromCache)got.add(c);if(got.size===5&&!ready){ready=true;clearTimeout(slow);$('stat').textContent=''}render();tick()},e=>{console.warn(e);clearTimeout(slow);$('stat').textContent="Some saved pages didn't open. Reload to try again."})}
})();
}
