(function(){
const SECS=[["Law","Genesis"],["History","Joshua"],["Poetry and wisdom","Job"],["Prophets","Isaiah"],["Gospels and Acts","Matthew"],["Letters","Romans"],["Revelation","Revelation"]];
const css=document.createElement("style");
css.textContent=`.bkg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}@media(min-width:520px){.bkg{grid-template-columns:repeat(4,1fr)}}
.bk{position:relative;height:52px;background:var(--line);border-radius:6px;overflow:hidden;font-size:13px;line-height:1.15;color:var(--ink)}
.bk i{position:absolute;left:0;top:0;bottom:0;background:color-mix(in srgb,var(--or) 42%,var(--card))}
.bk b{position:absolute;left:8px;right:6px;top:7px;font-weight:400;z-index:1}.bk em{position:absolute;left:8px;bottom:4px;font-size:12px;font-style:normal;color:var(--mut);z-index:1}
.bk.full{background:var(--or);color:#fff}.bk.full em{color:#fff}
.bkh{font-size:16px;margin:20px 0 8px}.bklg{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--mut);margin:12px 0 0}.bklg span{display:flex;align-items:center;gap:6px}.bklg u{display:inline-block;width:12px;height:12px;border-radius:3px;text-decoration:none}
.bkr{display:grid;grid-template-columns:repeat(2,1fr);gap:20px 10px;text-align:center;margin-top:22px}.bkr div{font-size:14px;line-height:1.3}.bkr small{display:block;color:var(--mut);font-size:13px}`;
document.head.appendChild(css);
function chap(ref){let m=ref.match(/ (\d+)-(\d+):\d+$/);if(m)return +m[2]-+m[1];m=ref.match(/ (\d+):\d+-\d+$/);if(m)return 1;m=ref.match(/ (\d+)(?:[-\u2013](\d+))?$/);if(m)return +(m[2]||m[1])-+m[1]+1;return null}
function stats(){
 const G=[],m={};
 ITEMS.forEach((it,i)=>{const b=it.ref.replace(/ [\d:,\-\u2013]+$/,"");const g=m[b]||(m[b]={n:b,c:0,d:0,ct:0,cd:0,ok:true});if(g.c===0)G.push(g);g.c++;const ch=chap(it.ref);if(ch===null)g.ok=false;else{g.ct+=ch;if(S.done.has(i))g.cd+=ch}if(S.done.has(i))g.d++});
 const st=SECS.map(s=>G.findIndex(g=>g.n===s[1]));
 if(st.some(x=>x<0))return null;
 const secs=SECS.map((s,k)=>{const a=st[k],z=k<SECS.length-1?st[k+1]:G.length;let c=0,d=0;G.slice(a,z).forEach(g=>{c+=g.c;d+=g.d});return{n:s[0],c,d}});
 const tiles=[];G.forEach(g=>g.n.split("/").forEach(n=>tiles.push({n,c:g.c,d:g.d,ct:g.ct,cd:g.cd,ok:g.ok,greek:false})));
 const gi=tiles.findIndex(t=>t.n==="Matthew");tiles.forEach((t,i)=>t.greek=i>=gi);
 return{secs,tiles};
}
function tile(t){const full=t.d===t.c,ch=t.c>1&&t.ok,p=full?0:ch?Math.round(t.cd/t.ct*100):Math.round(t.d/t.c*100);
 const al=full?"finished":t.d===0?"not started":ch?t.cd+" of "+t.ct+" chapters":t.d+" of "+t.c+" readings";
 return`<div class="bk${full?" full":""}" role="listitem" aria-label="${esc(t.n)}: ${al}"><i style="width:${p}%"></i><b>${esc(t.n)}</b>${t.c>1&&t.d>0&&!full?`<em>${ch?t.cd+" of "+t.ct+" ch.":t.d+" of "+t.c}</em>`:""}</div>`}
function ring(p,sz,w,fs){const r=sz/2-w/2-1,L=2*Math.PI*r,c=sz/2,t=Math.round(p*100);
 return`<svg width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}" role="img" aria-label="${t} percent done"><circle cx="${c}" cy="${c}" r="${r}" fill="none" style="stroke:var(--line)" stroke-width="${w}"/><circle cx="${c}" cy="${c}" r="${r}" fill="none" style="stroke:var(--or)" stroke-width="${w}" stroke-dasharray="${(p*L).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 ${c} ${c})"/><text x="${c}" y="${c+fs/3}" text-anchor="middle" font-size="${fs}" style="fill:var(--ink)" font-family="system-ui,sans-serif">${t}%</text></svg>`}
function pageGrid(){const s=stats();if(!s)return`<div class="bwrap"><p class="muted">Couldn’t build this page.</p></div>`;
 return`<div class="bwrap"><h1 style="font-size:24px">My progress by book</h1><p class="muted">${S.done.size} of ${N} readings</p>
<button data-books="rings">View progress by section</button>
<div class="bklg"><span><u style="background:var(--or)"></u>Finished</span><span><u style="background:color-mix(in srgb,var(--or) 42%,var(--card))"></u>In progress</span><span><u style="background:var(--line)"></u>Not started</span></div>
<h2 class="bkh">Hebrew-Aramaic scriptures</h2><div class="bkg" role="list">${s.tiles.filter(t=>!t.greek).map(tile).join("")}</div>
<h2 class="bkh">Christian Greek scriptures</h2><div class="bkg" role="list">${s.tiles.filter(t=>t.greek).map(tile).join("")}</div>
<p class="muted" style="margin-top:16px">Some short books are read together in one reading, so they fill in at the same time. Numbers on a book show chapters read (ch.).</p></div>`}
function pageRings(){const s=stats();if(!s)return pageGrid();const d=s.secs.reduce((a,x)=>a+x.d,0),c=s.secs.reduce((a,x)=>a+x.c,0);
 return`<div class="bwrap"><button class="ghost sm" data-books="grid">← Book grid</button><h1 style="font-size:24px;margin-top:14px">Progress by section</h1><p class="muted">Each ring shows the readings you’ve finished in that part.</p>
<div style="text-align:center;margin:18px 0 0">${ring(d/c,128,13,26)}<div style="font-size:14px;margin-top:6px">${d} of ${c} readings</div></div>
<div class="bkr">${s.secs.map(x=>`<div>${ring(x.d/x.c,84,10,17)}<br>${esc(x.n)}<small>${x.d} of ${x.c} readings</small></div>`).join("")}</div></div>`}
window.booksCard=function(){const s=stats();if(!s)return"";const fin=s.tiles.filter(t=>t.d===t.c).length;
 return`<div class="card"><h3 style="margin:0 0 10px;font-size:18px">Progress by book</h3><div style="display:flex;gap:3px;margin:0 0 10px">${s.secs.map(x=>`<div style="flex:${x.c};height:10px;border-radius:5px;background:var(--orl);overflow:hidden" title="${esc(x.n)}"><div style="width:${Math.round(x.d/x.c*100)}%;height:100%;background:var(--or)"></div></div>`).join("")}</div><p class="muted" style="margin:0 0 12px">${fin} of ${s.tiles.length} books finished</p><button class="ghost" data-act="books">See all books</button></div>`};
window.openBooks=function(){if(viewerOpen)return;viewerOpen=true;
 const v=document.createElement("div");v.id="viewer";v.className="board bkv";
 v.innerHTML=`<div class="vbar"><button class="vback" data-act="closeproj">← Back</button><span class="vt">Progress by book</span></div><div class="vbody" id="bkbody">${pageGrid()}</div>`;
 document.body.appendChild(v);history.pushState({r:1},"")};
document.addEventListener("click",e=>{const t=e.target.closest("[data-books]");if(!t||!$("#viewer.bkv"))return;
 const b=$("#bkbody");b.innerHTML=t.dataset.books==="rings"?pageRings():pageGrid();b.scrollTop=0});
})();
