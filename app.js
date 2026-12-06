const applyTheme=p=>{const r=document.documentElement;if(p==='dark'||p==='light')r.dataset.theme=p;else r.removeAttribute('data-theme')};
let themePref='system';try{themePref=localStorage.getItem('ledgerline-theme')||'system'}catch(e){}
applyTheme(themePref);
const $=s=>document.querySelector(s);
const f=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const sg=n=>(n>=0?'+':'')+f(n);
const cl=n=>n>=0?'up':'down';
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const base=[['AAPL','Apple',228],['MSFT','Microsoft',431],['NVDA','Nvidia',142],['TSLA','Tesla',352],['AMZN','Amazon',207],['GOOGL','Alphabet',178],['META','Meta',591],['JPM','JPMorgan',243],['KO','Coca-Cola',62],['NFLX','Netflix',890]];
const S=base.map(([t,n,p])=>{let h=[],v=p*0.9;for(let i=0;i<120;i++){v*=1+(rnd()-.47)*.02;h.push(v)}const k=p/v;h=h.map(x=>x*k);return{t,n,p:h[119],o:h[118],h}});
const I=[['S&P 500',5980],['NASDAQ',19400],['Dow Jones',44200],['VIX',14.2]].map(([n,p])=>({n,p,o:p*(1+(rnd()-.5)*.012)}));
const N={'1D':30,'1W':60,'1M':90,'3M':120};
let st={profile:{name:'',email:'',phone:'',location:'',occupation:'',currency:'USD',risk:'Moderate',broker:''},view:'overview',sel:'NVDA',range:'1M',q:'',wl:['AAPL','NVDA','TSLA','MSFT'],hold:{AAPL:{q:40,c:196},NVDA:{q:120,c:118},KO:{q:80,c:58}},alerts:[{t:'TSLA',d:'above',p:370,hit:false}]};
try{const s=JSON.parse(localStorage.getItem('ledgerline'));if(s)Object.assign(st,s,{q:'',view:'overview'})}catch(e){}
const save=()=>{try{localStorage.setItem('ledgerline',JSON.stringify({profile:st.profile,sel:st.sel,range:st.range,wl:st.wl,hold:st.hold,alerts:st.alerts}))}catch(e){}};
const get=t=>S.find(s=>s.t===t);
const pc=s=>(s.p-s.o)/s.o*100;

function spark(s,w=90,h=26){const d=s.h.slice(-30),a=Math.min(...d),b=Math.max(...d);const pts=d.map((v,i)=>(i/29*w).toFixed(1)+','+(h-(v-a)/(b-a||1)*h).toFixed(1)).join(' ');return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:inline-block;width:${w}px"><polyline points="${pts}" fill="none" stroke="var(--${pc(s)>=0?'up':'down'})" stroke-width="1.6"/></svg>`}

function chart(s){const d=s.h.slice(-N[st.range]),a=Math.min(...d),b=Math.max(...d),W=640,H=230,pd=6;const X=i=>i/(d.length-1)*W,Y=v=>pd+(H-2*pd)-(v-a)/(b-a||1)*(H-2*pd);const line=d.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('');const c=d[d.length-1]>=d[0]?'up':'down';return `<svg id="ch" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:230px" role="img" aria-label="Price chart for ${s.t}"><path d="${line}L${W} ${H}L0 ${H}Z" fill="var(--${c})" opacity=".1"/><path d="${line}" fill="none" stroke="var(--${c})" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><div id="tip"></div>`}

const holdRows=()=>Object.entries(st.hold).map(([t,h])=>{const s=get(t),v=h.q*s.p,pl=h.q*(s.p-h.c);return`<tr data-sel="${t}" class="${t===st.sel?'cur':''}"><td><b>${t}</b><small>${s.n}</small></td><td>${h.q}</td><td>${f(h.c)}</td><td>${f(s.p)}</td><td>${f(v)}</td><td class="${cl(pl)}">${sg(pl)}<small>${sg(pl/(h.q*h.c)*100)}%</small></td><td><button class="x" data-sell="${t}" aria-label="Remove ${t}">×</button></td></tr>`}).join('');
const holdTable=()=>Object.keys(st.hold).length?`<div class="tw"><table><tr><th>Holding</th><th>Shares</th><th>Avg cost</th><th>Price</th><th>Value</th><th>Gain / loss</th><th></th></tr>${holdRows()}</table></div>`:`<p class="empty">No positions yet. Add one to start tracking your gain and loss.</p>`;
const tot=()=>{let v=0,c=0,d=0;for(const[t,h]of Object.entries(st.hold)){const s=get(t);v+=h.q*s.p;c+=h.q*h.c;d+=h.q*(s.p-s.o)}return{v,c,d,pl:v-c}};
const wlRows=(list,full)=>list.map(s=>`<tr data-sel="${s.t}" class="${s.t===st.sel?'cur':''}"><td><button class="star ${st.wl.includes(s.t)?'on':''}" data-star="${s.t}" aria-label="Toggle watchlist for ${s.t}">★</button> <b>${s.t}</b>${full?`<small style="display:inline;margin-left:6px">${s.n}</small>`:''}</td><td>${spark(s)}</td><td>${f(s.p)}</td><td class="${cl(pc(s))}">${sg(pc(s))}%</td></tr>`).join('');
const alertList=()=>st.alerts.length?st.alerts.map((a,i)=>`<div class="al ${a.hit?'hit':''}"><span><b>${a.t}</b> ${a.d} ${f(a.p)} ${a.hit?'<span class="badge">triggered</span>':''}</span><button class="x" data-del="${i}" aria-label="Delete alert">×</button></div>`).join(''):`<p class="empty">No alerts. Set a price and we’ll tell you when it’s crossed.</p>`;
const opts=()=>S.map(s=>`<option>${s.t}</option>`).join('');

function overview(){const s=get(st.sel),T=tot();return `
<div class="strip">${I.map(i=>{const c=(i.p-i.o)/i.o*100;return`<div class="card kpi"><small>${i.n}</small><strong>${f(i.p)}</strong> <span class="${cl(c)}">${sg(c)}%</span></div>`}).join('')}</div>
<div class="grid"><div class="col">
 <div class="card"><div class="row"><div><b>${s.t}</b> <span style="color:var(--mute)">${s.n}</span><div class="big">${f(s.p)} <span class="${cl(pc(s))}" style="font-size:15px">${sg(pc(s))}%</span></div></div>
 <div class="tabs">${Object.keys(N).map(r=>`<button data-r="${r}" class="${r===st.range?'on':''}">${r}</button>`).join('')}</div></div>
 <div id="chartwrap">${chart(s)}</div></div>
 <div class="card"><div class="row"><h2>Your holdings</h2><button class="pill" data-go="portfolio">Manage</button></div>${holdTable()}</div>
</div><div class="col">
 <div class="card kpi"><small>Portfolio value</small><div class="big">${f(T.v)}</div><div class="${cl(T.d)}">${sg(T.d)} today</div><div class="${cl(T.pl)}" style="margin-top:4px">${sg(T.pl)} all time</div></div>
 <div class="card"><div class="row"><h2>Watchlist</h2><button class="pill" data-go="watchlist">All stocks</button></div><div class="tw"><table>${st.wl.length?wlRows(st.wl.map(get)):''}</table></div>${st.wl.length?'':'<p class="empty">Star a stock to follow it here.</p>'}</div>
 <div class="card"><div class="row"><h2>Price alerts</h2><button class="pill" data-go="alerts">Add</button></div>${alertList()}</div>
</div></div>`}

function watch(){const q=st.q.toLowerCase();const l=S.filter(s=>!q||s.t.toLowerCase().includes(q)||s.n.toLowerCase().includes(q));return `<div class="card"><div class="tw"><table><tr><th>Stock</th><th>30-pt trend</th><th>Price</th><th>Change</th></tr>${wlRows(l,true)}</table></div>${l.length?'':`<p class="empty">No stock matches “${st.q}”. Try a ticker like AAPL.</p>`}</div>`}
function portfolio(){const T=tot();return `<div class="strip"><div class="card kpi"><small>Value</small><strong>${f(T.v)}</strong></div><div class="card kpi"><small>Invested</small><strong>${f(T.c)}</strong></div><div class="card kpi"><small>Today</small><strong class="${cl(T.d)}">${sg(T.d)}</strong></div><div class="card kpi"><small>All time</small><strong class="${cl(T.pl)}">${sg(T.pl)}</strong></div></div>
<div class="card"><h2>Add a position</h2><form id="fh"><select name="t" aria-label="Stock">${opts()}</select><input name="q" type="number" min="1" step="1" placeholder="Shares" required aria-label="Shares"><input name="c" type="number" min="0.01" step="0.01" placeholder="Cost per share (blank = market)" aria-label="Cost per share"><button class="btn">Add position</button></form>${holdTable()}</div>`}
function alerts(){return `<div class="card"><h2>New alert</h2><form id="fa"><select name="t" aria-label="Stock">${opts()}</select><select name="d" aria-label="Direction"><option>above</option><option>below</option></select><input name="p" type="number" step="0.01" min="0.01" placeholder="Price" required aria-label="Price"><button class="btn">Set alert</button></form>${alertList()}</div>`}

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initials=()=>st.profile.name.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('')||'?';
function profile(){const p=st.profile,T=tot();
const inp=(k,l,t='text',ph='')=>`<label>${l}<input name="${k}" type="${t}" value="${esc(p[k])}" placeholder="${ph}"></label>`;
const sel=(k,l,o)=>`<label>${l}<select name="${k}">${o.map(x=>`<option ${x===p[k]?'selected':''}>${x}</option>`).join('')}</select></label>`;
return `<div class="grid"><div class="card"><h2>Personal information</h2><form id="fp" class="pf">${inp('name','Full name')}${inp('email','Email','email','you@example.com')}${inp('phone','Phone','tel','Phone number')}${inp('location','Location')}<label class="full">Occupation<input name="occupation" value="${esc(p.occupation)}"></label>${sel('currency','Display currency',['USD','EUR','GBP'])}${sel('risk','Risk profile',['Cautious','Moderate','Aggressive'])}<label class="full">Broker or account name<input name="broker" value="${esc(p.broker)}" placeholder="Where you hold your investments"></label><button class="btn">Save profile</button></form></div>
<div class="card me"><div class="avatar">${esc(initials())}</div><h3>${esc(p.name)||'Your name'}</h3><p>${esc(p.occupation)}</p><p>${esc(p.location)}</p>
<div class="stats"><div><small>Portfolio value</small><b>${f(T.v)}</b></div><div><small>Positions</small><b>${Object.keys(st.hold).length}</b></div><div><small>Watching</small><b>${st.wl.length}</b></div><div><small>Risk profile</small><b>${esc(p.risk)}</b></div></div></div></div>`}
const V={overview,watchlist:watch,portfolio,alerts,profile};
const titles={overview:'Overview',watchlist:'Watchlist',portfolio:'Portfolio',alerts:'Alerts',profile:'Profile'};
function nav(){const n=st.alerts.filter(a=>a.hit).length;$('#nav').innerHTML='<div class="logo"><i></i>Ledgerline</div>'+Object.keys(V).map(v=>`<button class="nav ${v===st.view?'on':''}" data-go="${v}">${titles[v]}${v==='alerts'&&n?`<b>${n}</b>`:''}</button>`).join('')+'<div class="side-foot">Prices are simulated for practice. Not financial advice.</div>'}
function render(){nav();$('#me').textContent=initials();$('#title').textContent=titles[st.view];for(const v in V){const e=$('#v-'+v);e.classList.toggle('on',v===st.view);e.innerHTML=v===st.view?V[v]():''}hook()}
function go(v){st.view=v;if(location.hash!=='#'+v)location.hash=v;render()}
function toast(m){const d=document.createElement('div');d.textContent=m;$('#toast').append(d);setTimeout(()=>d.remove(),5000)}

function hook(){const w=$('#chartwrap');if(!w)return;const s=get(st.sel),d=s.h.slice(-N[st.range]),tip=$('#tip');w.onmousemove=e=>{const r=w.getBoundingClientRect(),i=Math.max(0,Math.min(d.length-1,Math.round((e.clientX-r.left)/r.width*(d.length-1))));tip.style.display='block';tip.textContent=f(d[i]);tip.style.left=Math.min(r.width-70,Math.max(0,e.clientX-r.left-30))+'px'};w.onmouseleave=()=>tip.style.display='none'}

document.addEventListener('click',e=>{const t=e.target.closest('button,tr[data-sel]');if(!t)return;const D=t.dataset;
 if(D.go)return go(D.go);
 if(D.star){st.wl=st.wl.includes(D.star)?st.wl.filter(x=>x!==D.star):[...st.wl,D.star];save();return render()}
 if(D.sell){delete st.hold[D.sell];save();return render()}
 if(D.del){st.alerts.splice(+D.del,1);save();return render()}
 if(D.r){st.range=D.r;save();return render()}
 if(D.sel){st.sel=D.sel;save();if(st.view!=='overview')st.view='overview';return render()}});
document.addEventListener('submit',e=>{e.preventDefault();const F=Object.fromEntries(new FormData(e.target));
 if(e.target.id==='fh'){const s=get(F.t),q=+F.q,c=+F.c||s.p,o=st.hold[F.t];st.hold[F.t]=o?{q:o.q+q,c:(o.q*o.c+q*c)/(o.q+q)}:{q,c};toast(`Added ${q} ${F.t}`)}
 if(e.target.id==='fp'){Object.assign(st.profile,F);toast('Profile saved')}
 if(e.target.id==='fa'){st.alerts.push({t:F.t,d:F.d,p:+F.p,hit:false});toast(`Alert set for ${F.t}`)}
 save();render()});
$('#theme').value=themePref;
$('#theme').addEventListener('change',e=>{themePref=e.target.value;applyTheme(themePref);try{localStorage.setItem('ledgerline-theme',themePref)}catch(err){}});
$('#q').addEventListener('input',e=>{st.q=e.target.value;if(st.view!=='watchlist'){st.view='watchlist';render();$('#q').focus()}else render()});
addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(V[v]&&v!==st.view){st.view=v;render()}});

setInterval(()=>{[...S,...I].forEach(s=>{s.p*=1+(rnd()-.5)*.003;if(s.h)s.h[s.h.length-1]=s.p});
 st.alerts.forEach(a=>{const p=get(a.t).p;if(!a.hit&&(a.d==='above'?p>=a.p:p<=a.p)){a.hit=true;toast(`${a.t} is ${a.d} ${f(a.p)} (now ${f(p)})`);save()}});
 if(!document.activeElement||!/INPUT|SELECT/.test(document.activeElement.tagName))render()},2500);
{const v=location.hash.slice(1);if(V[v])st.view=v}
render();
