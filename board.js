// Group Research Board (feed of cards with search, "Helpful" and own-entry edit/delete)
// Uses globals from index.html: sb, S, esc, $, toast, viewerOpen
const B={posts:[],help:new Map(),mine:new Set(),q:"",mineOnly:false,loaded:false};
const bfmt=s=>new Date(s).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});
function openBoard(){
 if(viewerOpen)return;viewerOpen=true;
 Object.assign(B,{q:"",mineOnly:false,loaded:false});
 const v=document.createElement("div");v.id="viewer";v.className="board";
 v.innerHTML=`<div class="vbar"><button class="vback" data-act="closeproj">← Back to Research</button><span class="vt">Group Research Board</span></div>
<div class="vbody"><div class="bwrap"><p class="muted" style="margin:4px 0 10px">Share what you’ve researched. Everyone in the group can read and search it, and each entry shows who added it.</p>
<input type="text" id="bq" placeholder="Search entries, scriptures, or names…" autocomplete="off" enterkeyhint="search">
<div class="chips" id="bchips"></div><button data-b="add" id="badd">+ Add an entry</button><div id="bform"></div><div id="blist"><p class="muted">Loading…</p></div></div></div>`;
 document.body.appendChild(v);history.pushState({r:1},"");renderChips();loadBoard()}
async function loadBoard(){
 const[p,h]=await Promise.all([sb.from("research_posts").select("*").order("created_at",{ascending:false}).limit(2000),sb.from("research_helpful").select("post_id,user_id").limit(20000)]);
 const l=$("#blist");if(!l)return;
 if(p.error||h.error){l.innerHTML='<p class="muted">Couldn’t load the board. Check your connection. If this keeps happening, the board setup (research_board.sql) may not have been run yet.</p>';return}
 B.posts=p.data||[];B.help=new Map();B.mine=new Set();
 for(const r of h.data||[]){B.help.set(r.post_id,(B.help.get(r.post_id)||0)+1);if(r.user_id===S.user.id)B.mine.add(r.post_id)}
 B.loaded=true;renderList()}
function renderChips(){const c=$("#bchips");if(!c)return;
 c.innerHTML=`<button data-b="mine" class="${B.mineOnly?"on":""}">My entries</button>`}
function renderList(){const l=$("#blist");if(!l||!B.loaded)return;
 const words=B.q.toLowerCase().split(/\s+/).filter(Boolean);
 let a=B.posts.filter(p=>(!B.mineOnly||p.user_id===S.user.id)&&words.every(w=>(p.title+" "+(p.scriptures||"")+" "+p.body+" "+p.author_name).toLowerCase().includes(w)));
 l.innerHTML=`<p class="muted">${a.length} ${a.length===1?"entry":"entries"}${words.length?" found":""}</p>`+(a.length?a.map(bcard).join(""):`<p class="muted">${B.posts.length?"No entries match. Try fewer or different words.":"No entries yet. Be the first to add one!"}</p>`)}
function bcard(p){const own=p.user_id===S.user.id,n=B.help.get(p.id)||0,on=B.mine.has(p.id),ed=new Date(p.updated_at)-new Date(p.created_at)>2000;
 return`<article class="card bcard"><h3 style="margin:0 0 4px">${esc(p.title)}</h3>${p.scriptures?`<p class="muted" style="margin:0 0 8px">Scriptures: ${esc(p.scriptures)}</p>`:""}<div class="btext">${esc(p.body)}</div><p class="muted" style="margin:10px 0 0">Added by <b>${esc(p.author_name)}</b> · ${bfmt(p.created_at)}${ed?" · edited":""}</p><div class="bacts"><button class="sm ghost${on?" on":""}" data-b="help" data-id="${p.id}" aria-pressed="${on}">${on?"♥":"♡"} Helpful${n?" · "+n:""}</button>${own?`<button class="sm ghost" data-b="edit" data-id="${p.id}">Edit</button><button class="sm ghost" data-b="del" data-id="${p.id}">Delete</button>`:""}</div></article>`}
function renderForm(p){const f=$("#bform"),a=$("#badd");if(!f)return;
 if(p===null){f.innerHTML="";a.style.display="";return}
 a.style.display="none";
 f.innerHTML=`<form id="bf" class="card" data-id="${p?p.id:""}"><h3 style="margin:0 0 6px">${p?"Edit entry":"New entry"}</h3><input type="text" name="t" placeholder="Title" maxlength="120" required value="${esc(p?p.title:"")}"><input type="text" name="s" placeholder="Related scriptures (optional), e.g. Exodus 25:10-22" maxlength="150" value="${esc(p?p.scriptures||"":"")}"><textarea name="b" placeholder="What did you find?" maxlength="5000" required style="min-height:180px">${esc(p?p.body:"")}</textarea><p class="muted" id="bmsg" style="margin:0 0 8px"></p><div style="display:flex;gap:8px"><button>${p?"Save changes":"Post to the group"}</button><button type="button" class="ghost" data-b="cancel">Cancel</button></div></form>`;
 f.scrollIntoView({block:"nearest"});f.querySelector("input").focus()}
document.addEventListener("input",e=>{if(e.target.id==="bq"){B.q=e.target.value;renderList()}});
document.addEventListener("click",async e=>{const t=e.target.closest("[data-b]");if(!t||!$("#viewer.board"))return;
 const k=t.dataset.b,id=t.dataset.id;
 if(k==="add")renderForm(undefined);
 else if(k==="cancel")renderForm(null);
 else if(k==="mine"){B.mineOnly=!B.mineOnly;renderChips();renderList()}
 else if(k==="edit")renderForm(B.posts.find(p=>p.id===id));
 else if(k==="del"){if(!confirm("Delete this entry? This can’t be undone."))return;
  const{error}=await sb.from("research_posts").delete().eq("id",id);
  if(error)return toast("Couldn’t delete");B.posts=B.posts.filter(p=>p.id!==id);renderList();toast("Deleted")}
 else if(k==="help"){const on=B.mine.has(id),n=B.help.get(id)||0;
  if(on){B.mine.delete(id);B.help.set(id,Math.max(0,n-1))}else{B.mine.add(id);B.help.set(id,n+1)}renderList();
  const r=on?await sb.from("research_helpful").delete().eq("post_id",id).eq("user_id",S.user.id):await sb.from("research_helpful").insert({post_id:id,user_id:S.user.id});
  if(r.error){if(on){B.mine.add(id)}else{B.mine.delete(id)}B.help.set(id,n);renderList();toast("Couldn’t save")}}});
document.addEventListener("submit",async e=>{if(e.target.id!=="bf")return;e.preventDefault();
 const f=e.target,id=f.dataset.id,row={title:f.elements.t.value.trim(),scriptures:f.elements.s.value.trim(),body:f.elements.b.value.trim()};
 if(!row.title||!row.body){$("#bmsg").textContent="Please add a title and some text.";return}
 const btn=f.querySelector("button");btn.disabled=true;
 const r=id?await sb.from("research_posts").update({...row,updated_at:new Date().toISOString()}).eq("id",id).select().single():await sb.from("research_posts").insert({...row,user_id:S.user.id}).select().single();
 if(r.error){btn.disabled=false;$("#bmsg").textContent="Couldn’t save: "+r.error.message;return}
 if(id)B.posts=B.posts.map(p=>p.id===id?r.data:p);else B.posts.unshift(r.data);
 renderForm(null);renderList();toast(id?"Saved":"Posted")});
