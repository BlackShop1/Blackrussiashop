const FKEY="bm_flt_"+NODE;
const fl={pmin:"",pmax:"",photo:0,period:0,nick:"",ver:0};
try{const s=JSON.parse(localStorage.getItem(FKEY)||"{}");Object.assign(fl,s.fl||{});if(s.sort)st.sort=s.sort}catch(e){}
function saveFlt(){try{localStorage.setItem(FKEY,JSON.stringify({fl,sort:st.sort}))}catch(e){}}
/* цена: 5000000, 5кк, 1.5кк, 500к, 2 млн — всё понимается */
function pnum(v){
  v=String(v==null?"":v).toLowerCase().replace(/[\s$]/g,"").replace(",",".");
  const m=v.match(/^(\d+(?:\.\d+)?)(кк|kk|млн|к|k|м|m)?$/);if(!m)return 0;
  const k=!m[2]?1:/^(к|k)$/.test(m[2])?1e3:1e6;return Math.round(parseFloat(m[1])*k);
}
const VERS=new Set;
const isVer=a=>VERS.has(String(a.tg).toLowerCase());
function fOk(a){
  const mn=pnum(fl.pmin),mx=pnum(fl.pmax);
  if(fl.ver&&!isVer(a))return false;
  if(mn&&!(a.price>=mn))return false;
  if(mx&&!(a.price&&a.price<=mx))return false;
  if(fl.photo&&!(a.photos&&a.photos.length))return false;
  if(fl.period&&Date.now()-a.ts>fl.period)return false;
  const n=String(fl.nick).trim().toLowerCase().replace(/^@/,"");
  return !n||(a.nick+" "+a.tg).toLowerCase().includes(n);
}
/* ---------- избранное ---------- */
const FAVK="bm_fav_"+NODE;let favs=new Set;
try{favs=new Set(JSON.parse(localStorage.getItem(FAVK)||"[]"))}catch(e){}
const saveFav=()=>{try{localStorage.setItem(FAVK,JSON.stringify([...favs].slice(-300)))}catch(e){}};
const ICO={
  heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.2-9.3C1.6 7.7 3.8 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.200 0 5.400 3.200 4.200 6.700C19.500 15.900 12 20.500 12 20.500z"/></svg>',
  share:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.600 10.600l6.800-4M8.600 13.400l6.800 4"/></svg>',
  flag:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
  up:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  ok:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>'
};
function ib(cls,svg,label,fn){const b=document.createElement("button");b.type="button";b.className="ib "+cls;b.innerHTML=svg+(label?"<span>"+label+"</span>":"");b.onclick=fn;return b}
async function copyText(t){
  try{await navigator.clipboard.writeText(t);return true}catch(e){}
  try{const x=document.createElement("textarea");x.value=t;x.style.cssText="position:fixed;opacity:0";document.body.append(x);x.select();const ok=document.execCommand("copy");x.remove();return ok}catch(e){return false}
}
async function share(a){
  const url=location.origin+location.pathname+"#ad="+a.id;
  if(navigator.share){try{await navigator.share({title:a.title,text:a.title+(a.price?" — "+fmt(a.price):""),url});return}catch(e){if(e&&e.name==="AbortError")return}}
  toast(await copyText(url)?"Ссылка скопирована":"Не удалось скопировать ссылку");
}
/* ---------- переход по ссылке «Поделиться» ---------- */
let want=(location.hash.match(/^#ad=([\w-]+)/)||[])[1]||"";
addEventListener("hashchange",()=>{want=(location.hash.match(/^#ad=([\w-]+)/)||[])[1]||"";if(want)render()});
function focusAd(){
  if(!want||!window.gotAds)return;
  let el=document.querySelector('#grid [data-id="'+want+'"]');
  if(!el&&ads.some(a=>a.id===want)){
    Object.assign(fl,{pmin:"",pmax:"",photo:0,period:0,nick:"",ver:0});st.type="";st.cat="";st.q="";st.fav=false;st.srv="";
    ["#pmin","#pmax","#nickf","#q"].forEach(x=>$(x).value="");$("#phf").checked=false;$("#verf").checked=false;$("#per").value="0";$("#tf").value="";$("#sf").value="";
    render();el=document.querySelector('#grid [data-id="'+want+'"]');
  }
  const w=want;want="";
  if(!el){toast("Объявление не найдено — возможно, оно уже удалено");return}
  el.classList.add("hl");setTimeout(()=>el.scrollIntoView({block:"center",behavior:"smooth"}),80);setTimeout(()=>el.classList.remove("hl"),4000);
}
/* ---------- жалоба ---------- */
function report(a){
  let sent=[];try{sent=JSON.parse(localStorage.getItem("bm_rep")||"[]")}catch(e){}
  if(sent.includes(a.id))return toast("Вы уже отправили жалобу на это объявление");
  let d=$("#repd");if(d)d.remove();
  d=document.createElement("dialog");d.id="repd";
  d.innerHTML='<div class="fh"><h2>Пожаловаться</h2><button class="x" type="button" aria-label="Закрыть">×</button></div><form novalidate><p class="hint" style="margin:0" id="rpT"></p><div><label for="rpR">Причина</label><select id="rpR"><option>Мошенничество</option><option>Неверная цена или описание</option><option>Не тот раздел или сервер</option><option>Запрещённое содержимое</option><option>Другое</option></select></div><div><label for="rpX">Комментарий (по желанию)</label><textarea id="rpX" rows="3" maxlength="200" placeholder="Что именно не так?"></textarea></div><div class="err" id="rpE" role="alert"></div><button class="btn" type="submit">Отправить жалобу</button></form>';
  document.body.append(d);
  $("#rpT").textContent="Объявление: "+a.title;
  d.querySelector(".x").onclick=()=>d.close();d.addEventListener("click",e=>{if(e.target===d)d.close()});d.addEventListener("close",()=>d.remove());
  d.querySelector("form").onsubmit=async e=>{
    e.preventDefault();const b=e.target.querySelector(".btn");b.disabled=true;
    try{
      const last=+localStorage.getItem("bm_rep_t")||0;
      if(Date.now()-last<20000){$("#rpE").textContent="Подождите немного перед следующей жалобой.";b.disabled=false;return}
      const id=uid(),rec={id,adId:a.id,node:NODE,title:a.title.slice(0,60),tg:a.tg,nick:a.nick,reason:$("#rpR").value,text:$("#rpX").value.trim().slice(0,200),ts:Date.now()};
      const r=await net(DB+"/reports/"+id+".json",{method:"PUT",body:JSON.stringify(rec)});if(!r.ok)throw 0;
      sent.push(a.id);try{localStorage.setItem("bm_rep",JSON.stringify(sent.slice(-200)));localStorage.setItem("bm_rep_t",String(Date.now()))}catch(x){}
      d.close();toast("Жалоба отправлена, спасибо!");
    }catch(x){$("#rpE").textContent="Не удалось отправить. Попробуйте ещё раз.";b.disabled=false}
  };
  d.showModal();
}
/* ---------- поднять объявление ---------- */
async function bump(a,btn){
  const wait=3600000-(Date.now()-a.ts);
  if(wait>0)return toast("Поднять можно через "+Math.ceil(wait/60000)+" мин");
  btn.disabled=true;
  try{
    const x=await readOne(a.id);if(!x||x.th!==await sha(tok[a.id]||""))throw 0;
    const now=Date.now(),r=await net(rowUrl(a.id),{method:"PATCH",body:JSON.stringify({ts:now})});if(!r.ok)throw 0;
    touch();a.ts=now;render();window.scrollTo({top:0,behavior:"smooth"});toast("Объявление поднято наверх");
  }catch(e){btn.disabled=false;toast("Не удалось поднять объявление")}
}
/* ---------- рендер ---------- */
function drawCats(){
  const base=ads.filter(a=>!st.type||a.type===st.type);
  const el=$("#cats");el.innerHTML="";
  const fb=document.createElement("button");fb.type="button";fb.className="chip fav";fb.setAttribute("aria-pressed",!!st.fav);
  fb.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500s-7.500-4.600-9.200-9.300C1.600 7.700 3.800 4.500 7 4.500c2 0 3.500 1.100 5 3 1.500-1.900 3-3 5-3 3.200 0 5.400 3.200 4.200 6.700C19.500 15.900 12 20.500 12 20.500z"/></svg>Избранное';
  const fc=document.createElement("b");fc.textContent=ads.filter(a=>favs.has(a.id)).length;fb.append(fc);fb.onclick=()=>{st.fav=!st.fav;render()};el.append(fb);
  [["","Все"],...CATS.map(c=>[c,c])].forEach(([v,l])=>{
    const n=v?base.filter(a=>a.cat===v).length:base.length;
    const b=document.createElement("button");b.type="button";b.className="chip";b.setAttribute("aria-pressed",st.cat===v);
    b.textContent=l;const c=document.createElement("b");c.textContent=n;b.append(c);
    b.onclick=()=>{st.cat=v;render()};el.append(b)});
}
function card(a){
  const c=document.createElement("article");c.className="card"+(a.type==="buy"?" buy":"");c.dataset.id=a.id;
  const ph=document.createElement("div");ph.className="ph";
  if(a.photos&&a.photos.length){
    const sl=document.createElement("div");sl.className="sl";
    a.photos.forEach((p,k)=>{const i=document.createElement("img");i.src=p;i.alt=a.title;i.loading="lazy";i.decoding="async";i.tabIndex=0;i.setAttribute("role","button");i.title="Открыть фото";i.onclick=()=>openLb(a,k);i.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openLb(a,k)}};sl.append(i)});
    ph.append(sl);ph.classList.add("zoomable");
    if(a.photos.length>1){
      [["l","‹",-1],["r","›",1]].forEach(([k,t,d])=>{const b=document.createElement("button");b.type="button";b.className="ar "+k;b.textContent=t;b.setAttribute("aria-label",d<0?"Предыдущее фото":"Следующее фото");b.onclick=()=>sl.scrollBy({left:d*sl.clientWidth,behavior:"smooth"});ph.append(b)});
      const n=document.createElement("span");n.className="cnt";n.textContent=a.photos.length+" фото";ph.append(n)}
  }else{const n=document.createElement("div");n.className="none";n.textContent=a.cat;ph.append(n)}
  const hb=ib("heart"+(favs.has(a.id)?" on":""),ICO.heart,"",()=>{
    if(favs.has(a.id)){favs.delete(a.id);hb.classList.remove("on");toast("Убрано из избранного")}else{favs.add(a.id);hb.classList.add("on");toast("Добавлено в избранное")}
    hb.setAttribute("aria-pressed",favs.has(a.id));saveFav();drawCats();if(st.fav)render()});
  hb.setAttribute("aria-label","В избранное");hb.setAttribute("aria-pressed",favs.has(a.id));ph.append(hb);
  const tag=document.createElement("span");tag.className="tag";tag.textContent=CFG.tag||(a.type==="buy"?"КУПЛЮ":"ПРОДАЮ");ph.append(tag);
  const b=document.createElement("div");b.className="body";
  const cat=document.createElement("div");cat.className="cat";cat.textContent=a.cat+(a.srv?" · "+a.srv:"");
  if(isVer(a)){const v=document.createElement("span");v.className="vf";v.title="Проверенный продавец";v.innerHTML=ICO.ok+"Проверен";cat.append(v)}
  const h=document.createElement("h3");h.textContent=a.title;
  const d=document.createElement("p");d.className="desc";d.textContent=a.desc;
  const pr=document.createElement("div");pr.className="price"+(a.price?"":" neg");pr.textContent=a.price?fmt(a.price):"Цена договорная";
  const m=document.createElement("div");m.className="meta";
  const s1=document.createElement("span");s1.textContent=a.nick;const s2=document.createElement("span");s2.textContent=ago(a.ts)+(a.local?" · только у вас":"");m.append(s1,s2);
  const ac=document.createElement("div");ac.className="acts";
  const l=document.createElement("a");l.className="btn";l.href="https://t.me/"+encodeURIComponent(a.tg);l.target="_blank";l.rel="noopener noreferrer";
  l.textContent=a.type==="buy"?"Написать покупателю":"Написать продавцу";ac.append(l);
  if(a.local||mine.includes(a.id)){const x=document.createElement("button");x.type="button";x.className="btn ghost del";x.textContent="Удалить";x.onclick=()=>del(a);ac.append(x)}
  const mn=document.createElement("div");mn.className="mini";
  mn.append(ib("",ICO.share,"Поделиться",()=>share(a)));
  const own=a.local||mine.includes(a.id);
  if(own)mn.append(ib("",ICO.up,"Поднять",ev=>bump(a,ev.currentTarget)));else mn.append(ib("",ICO.flag,"Пожаловаться",()=>report(a)));
  b.append(cat,h,d,pr,m,ac,mn);c.append(ph,b);return c;
}
function render(){saveFlt();setTimeout(actBar,0);
  drawCats();
  const q=st.q.trim().toLowerCase();
  let list=ads.filter(a=>fOk(a)&&(!st.fav||favs.has(a.id))&&(!st.cat||a.cat===st.cat)&&(!st.type||a.type===st.type)&&(!st.srv||!a.srv||a.srv===st.srv)&&(!q||[a.title,a.desc,a.nick,a.cat,a.srv].join(" ").toLowerCase().includes(q)));
  const key=a=>a.price||0;
  if(st.sort==="new")list.sort((a,b)=>b.ts-a.ts);
  if(st.sort==="cheap")list.sort((a,b)=>(a.price?key(a):Infinity)-(b.price?key(b):Infinity));
  if(st.sort==="exp")list.sort((a,b)=>key(b)-key(a));
  const g=$("#grid");g.innerHTML="";
  if(!list.length&&st.fav&&!favs.size){g.innerHTML='<div class="empty"><strong>В избранном пока пусто</strong>Нажмите сердечко на фото объявления — оно сохранится здесь.</div>';return}
  if(!list.length){g.innerHTML='<div class="empty"><strong>Здесь пока пусто</strong>Нет объявлений по этому запросу. Станьте первым — нажмите «Подать объявление».</div>';return}
  list.forEach(a=>g.append(card(a)));
  focusAd();
}
async function del(a){
  if(!confirm("Удалить это объявление?"))return;
  try{
    if(REMOTE){
      const x=await readOne(a.id);
      if(!x||x.th!==await sha(tok[a.id]||""))throw 0;
      await dropOne(a.id);touch();
    }else{loc=loc.filter(x=>x.id!==a.id);saveLocal()}
    ads=ads.filter(x=>x.id!==a.id);mine=mine.filter(i=>i!==a.id);saveMine();render();toast("Объявление удалено");
  }catch(e){toast("Не удалось удалить")}
}

/* ---------- форма ---------- */
$("#cat").innerHTML=CATS.map(c=>`<option>${c}</option>`).join("");
function setKind(k){st.kind=k;$("#tSell").setAttribute("aria-pressed",k==="sell");$("#tBuy").setAttribute("aria-pressed",k==="buy");
  $("#phReq").style.display=k==="sell"?"":"none";$("#phHint").textContent=k==="sell"?"Для продажи фото обязательно. До 3 снимков, качество сохраняется — фото можно открыть и приблизить.":"Для покупки фото не обязательно. До 3 снимков.";}
$("#tSell").onclick=()=>setKind("sell");$("#tBuy").onclick=()=>setKind("buy");
$("#neg").onchange=e=>{$("#price").disabled=e.target.checked;if(e.target.checked)$("#price").value=""};
$("#openForm").onclick=()=>$("#dlg").showModal();
$("#closeForm").onclick=()=>$("#dlg").close();
function thumbs(){const t=$("#thumbs");t.innerHTML="";st.photos.forEach((p,i)=>{const d=document.createElement("div");const im=document.createElement("img");im.src=p.s;im.alt="Фото "+(i+1);
  const x=document.createElement("button");x.type="button";x.textContent="×";x.setAttribute("aria-label","Убрать фото");x.onclick=()=>{st.photos.splice(i,1);thumbs()};d.append(im,x);t.append(d)})}
function loadImg(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error("img"))};im.src=u})}
/* сжатие с подбором качества, чтобы уложиться в лимит размера */
function enc(im,max,q,lim){
  const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height;let k=Math.min(1,max/Math.max(W,H)),out="";
  for(let t=0;t<10;t++){
    const c=document.createElement("canvas");c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));
    const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality="high";x.drawImage(im,0,0,c.width,c.height);
    out=c.toDataURL("image/jpeg",q);
    if(out.length<=lim)break;
    if(q>.55)q-=.07;else k*=.85;
  }
  return out;
}
/* s — чёткая миниатюра для карточки, f — большая версия для просмотра */
async function prep(file){const im=await loadImg(file);return{s:enc(im,640,.7,75000),f:enc(im,1600,.82,700000)}}
$("#files").onchange=async e=>{
  for(const f of [...e.target.files]){if(st.photos.length>=3)break;if(!f.type.startsWith("image/"))continue;try{const q=await prep(f);if(q.s.length>=80000||q.f.length>=1100000){$("#err").textContent="Одно из фото слишком тяжёлое, выберите другое.";continue}st.photos.push(q)}catch(x){$("#err").textContent="Не удалось обработать фото."}}
  e.target.value="";thumbs()};
$("#f").onsubmit=async e=>{
  e.preventDefault();const err=m=>{$("#err").textContent=m;return false};
  const title=$("#title").value.trim(),nick=$("#nick").value.trim(),desc=$("#desc").value.trim(),tg=$("#tg").value.trim().replace(/^@/,"").replace(/^https?:\/\/t\.me\//i,"");
  const neg=$("#neg").checked,price=parseInt($("#price").value,10);
  const srv=$("#srv").value;
  if(!SERVERS.includes(srv))return err("Выберите свой сервер из списка.");
  if(!title)return err("Укажите название.");
  if(!nick)return err("Укажите свой игровой ник.");
  if(!/^[A-Za-z0-9_]{5,32}$/.test(tg))return err("Telegram юзернейм: 5–32 символа, только латиница, цифры и «_».");
  if(!desc)return err("Добавьте описание.");
  if(!neg&&!(price>0))return err("Укажите цену или отметьте «Цена договорная».");
  if(st.kind==="sell"&&!st.photos.length)return err("Для продажи нужно прикрепить хотя бы одно фото.");
  err("");
  const ad={type:st.kind,srv,cat:$("#cat").value,title,nick,desc,tg,price:neg?0:price,photos:st.photos.map(p=>p.s),ts:Date.now()};
  let last=0;try{last=+localStorage.getItem("bm_last")||0}catch(x){}
  if(Date.now()-last<60000)return err("Подождите минуту перед следующим объявлением.");
  const sub=$("#sub");sub.disabled=true;
  try{
    if(REMOTE){
      const id=uid(),token=uid();
      const rec={...ad,id,th:await sha(token),hq:0};
      if(st.photos.length){try{await savePhotos(id,st.photos.map(p=>p.f));rec.hq=1}catch(e){console.warn("Полные фото не сохранены (проверьте правила photos в Firebase)",e)}}
      try{await saveOne(rec)}catch(e){if(rec.hq)dropPhotos(id);throw e}
      touch();
      tok[id]=token;mine.push(id);
      try{ads=await readAll()}catch(e){ads=[rec,...ads.filter(q=>q.id!==id)]}
      ads.slice(30).forEach(q=>dropOne(q.id).catch(()=>{}));ads=ads.slice(0,30);
    }else{ad.id=uid();loc.unshift(ad);if(!saveLocal()){loc.shift();throw 0}showLoc()}
    try{localStorage.setItem("bm_last",String(Date.now()))}catch(x){}
    saveMine();$("#f").reset();$("#srv").value=getSrv();st.photos=[];thumbs();setKind("sell");$("#price").disabled=false;$("#dlg").close();
    st.cat="";render();toast("Объявление опубликовано")
  }catch(x){console.error(x);const c=x&&x.message?String(x.message).slice(0,60):"";
    err("Не удалось опубликовать"+(c?" (код: "+c+")":"")+". "+(/^PUT 40[13]/.test(c)?"База не разрешает запись: проверьте правила (Rules) в Firebase.":"Попробуйте ещё раз или уменьшите число фото."))}
  sub.disabled=false;
};

/* ---------- фильтры ---------- */
$("#q").oninput=e=>{st.q=e.target.value;render()};
(function(){const f=$("#sf"),c=$("#srv");SERVERS.forEach(n=>{[f,c].forEach(sel=>{const o=document.createElement("option");o.value=n;o.textContent=n;sel.append(o)})})})();
$("#sf").value=st.srv;$("#srv").value=getSrv();
$("#sf").onchange=e=>{st.srv=e.target.value;setSrv(st.srv);layout(CFG.page);render()};
$("#tf").onchange=e=>{st.type=e.target.value;render()};
$("#sort").onchange=e=>{st.sort=e.target.value;render()};

/* ---------- просмотр фото ---------- */
const LB=$("#lb"),LI=$("#lbImg"),LS=$("#lbStage");
const L={list:[],i:0,s:1,x:0,y:0,p:new Map(),g:null,tap:0,ad:null},fullCache={};
function lbDraw(){LI.style.transform=L.s===1&&!L.x&&!L.y?"":"translate("+L.x+"px,"+L.y+"px) scale("+L.s+")"}
function lbClamp(){
  const mx=Math.max(0,(LI.clientWidth*L.s-LS.clientWidth)/2),my=Math.max(0,(LI.clientHeight*L.s-LS.clientHeight)/2);
  L.x=Math.min(mx,Math.max(-mx,L.x));L.y=Math.min(my,Math.max(-my,L.y));
}
function lbZoom(s,cx,cy){
  const n=Math.min(6,Math.max(1,s)),k=n/L.s;
  L.x=cx-(cx-L.x)*k;L.y=cy-(cy-L.y)*k;L.s=n;
  if(n===1){L.x=0;L.y=0}
  lbClamp();lbDraw();LI.style.cursor=n>1?"grab":"zoom-in";
}
function lbSet(i){
  const n=L.list.length;L.i=(i+n)%n;L.s=1;L.x=0;L.y=0;lbDraw();LI.style.cursor="zoom-in";
  LI.alt=L.ad?L.ad.title:"";LI.src=L.list[L.i];
  $("#lbCnt").textContent=(n>1?(L.i+1)+" / "+n+" · ":"")+"двойное касание — приблизить";
  $("#lbPrev").hidden=$("#lbNext").hidden=n<2;
}
async function openLb(a,k){
  L.ad=a;L.list=a.photos.slice();LB.hidden=false;
  document.documentElement.style.overflow="hidden";
  try{history.pushState({lb:1},"")}catch(e){}
  lbSet(k);LB.focus();
  if(a.hq&&!a.local){
    $("#lbHint").hidden=false;
    try{
      let f=fullCache[a.id];
      if(!f){f=await readPhotos(a.id);if(f)fullCache[a.id]=f}
      if(L.ad===a&&f&&f.length){L.list=a.photos.map((p,j)=>f[j]||p);LI.src=L.list[L.i]}
    }catch(e){}
    if(L.ad===a)$("#lbHint").hidden=true;
  }
}
function closeLb(pop){
  if(LB.hidden)return;
  LB.hidden=true;L.ad=null;L.p.clear();L.g=null;LI.removeAttribute("src");
  document.documentElement.style.overflow="";
  if(!pop&&history.state&&history.state.lb)history.back();
}
addEventListener("popstate",()=>closeLb(true));
$("#lbClose").onclick=()=>closeLb();
$("#lbPrev").onclick=()=>lbSet(L.i-1);
$("#lbNext").onclick=()=>lbSet(L.i+1);
addEventListener("keydown",e=>{
  if(LB.hidden)return;
  if(e.key==="Escape")closeLb();
  else if(e.key==="ArrowLeft")lbSet(L.i-1);
  else if(e.key==="ArrowRight")lbSet(L.i+1);
  else if(e.key==="+"||e.key==="=")lbZoom(L.s*1.5,0,0);
  else if(e.key==="-")lbZoom(L.s/1.5,0,0);
});
const lbRel=e=>{const r=LS.getBoundingClientRect();return[e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]};
LS.addEventListener("pointerdown",e=>{
  try{LS.setPointerCapture(e.pointerId)}catch(x){}
  L.p.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(L.p.size===1)L.g={x:e.clientX,y:e.clientY,tx:L.x,ty:L.y,t:Date.now(),mv:0,tg:e.target};
  else if(L.p.size===2){const[a,b]=[...L.p.values()];L.g={pinch:1,d:Math.hypot(a.x-b.x,a.y-b.y)||1,s:L.s,mv:99}}
});
LS.addEventListener("pointermove",e=>{
  if(!L.p.has(e.pointerId))return;
  L.p.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const g=L.g;if(!g)return;
  if(g.pinch){
    if(L.p.size>=2){const[a,b]=[...L.p.values()],r=LS.getBoundingClientRect();
      lbZoom(g.s*Math.hypot(a.x-b.x,a.y-b.y)/g.d,(a.x+b.x)/2-r.left-r.width/2,(a.y+b.y)/2-r.top-r.height/2)}
    return;
  }
  const dx=e.clientX-g.x,dy=e.clientY-g.y;g.mv=Math.max(g.mv,Math.abs(dx),Math.abs(dy));
  if(L.s>1){L.x=g.tx+dx;L.y=g.ty+dy;lbClamp();lbDraw()}
});
function lbUp(e){
  if(!L.p.has(e.pointerId))return;
  L.p.delete(e.pointerId);
  const g=L.g;
  if(L.p.size===0&&g&&!g.pinch){
    const dx=e.clientX-g.x,dy=e.clientY-g.y,now=Date.now();
    if(g.mv<10&&now-g.t<450){
      if(g.tg===LI){
        if(now-L.tap<350){const[cx,cy]=lbRel(e);lbZoom(L.s>1?1:2.5,cx,cy);L.tap=0}else L.tap=now;
      }else closeLb();
    }else if(L.s===1&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.3&&L.list.length>1){lbSet(L.i+(dx<0?1:-1))}
  }
  if(L.p.size===0)L.g=null;
  else if(L.p.size===1&&g&&g.pinch){const v=[...L.p.values()][0];L.g={x:v.x,y:v.y,tx:L.x,ty:L.y,t:0,mv:99}}
}
LS.addEventListener("pointerup",lbUp);
LS.addEventListener("pointercancel",lbUp);
LS.addEventListener("wheel",e=>{e.preventDefault();const[cx,cy]=lbRel(e);lbZoom(L.s*(e.deltaY<0?1.2:1/1.2),cx,cy)},{passive:false});


[["#pmin","pmin"],["#pmax","pmax"],["#nickf","nick"]].forEach(([s,k])=>{$(s).value=fl[k];$(s).oninput=e=>{fl[k]=e.target.value;render()}});
$("#phf").checked=!!fl.photo;$("#verf").checked=!!fl.ver;$("#verf").onchange=e=>{fl.ver=e.target.checked?1:0;render()};
(function(){
  const q=$("#pq"),R=[["до 1 млн",0,1e6],["1–10 млн",1e6,1e7],["10–100 млн",1e7,1e8],["100 млн+",1e8,0]];
  R.forEach(([t,a,b])=>{const x=document.createElement("button");x.type="button";x.className="pqb";x.textContent=t;
    x.onclick=()=>{const on=pnum(fl.pmin)===a&&pnum(fl.pmax)===b;fl.pmin=on?"":(a?String(a):"");fl.pmax=on?"":(b?String(b):"");$("#pmin").value=fl.pmin;$("#pmax").value=fl.pmax;render()};q.append(x)});
})();
(async function(){
  async function lv(){try{const r=await net(DB+"/verified.json",{cache:"no-store"});if(!r.ok)return;const j=await r.json(),n=new Set(Object.keys(j&&typeof j==="object"?j:{}).map(k=>k.toLowerCase()));
    if(n.size!==VERS.size||[...n].some(k=>!VERS.has(k))){VERS.clear();n.forEach(k=>VERS.add(k));render()}}catch(e){}}
  lv();setInterval(()=>{if(!document.hidden)lv()},180000);
})();$("#phf").onchange=e=>{fl.photo=e.target.checked?1:0;render()};
$("#per").value=String(fl.period);$("#per").onchange=e=>{fl.period=+e.target.value;render()};
$("#tf").value=st.type;$("#sort").value=st.sort;
$("#fp").open=!!(fl.photo||fl.period||fl.nick||fl.ver);
$("#frs").onclick=resetAll;

layout(CFG.page);
if(CFG.forceBuy)setKind("buy");
render();showCache();fetchAds();setInterval(()=>{if(!document.hidden)fetchAds()},45000);

function resetAll(){
  Object.assign(fl,{pmin:"",pmax:"",photo:0,period:0,nick:"",ver:0});st.fav=false;st.type="";st.cat="";st.q="";st.sort="new";st.srv="";setSrv("");layout(CFG.page);
  ["#pmin","#pmax","#nickf","#q"].forEach(s=>$(s).value="");$("#phf").checked=false;$("#verf").checked=false;$("#per").value="0";$("#tf").value="";$("#sort").value="new";$("#sf").value="";
  render();toast("Фильтры сброшены");
}
function actBar(){
  const p=[];
  if(st.srv)p.push("сервер "+st.srv);if(st.type)p.push(st.type==="buy"?"только покупка":"только продажа");if(st.cat)p.push("раздел «"+st.cat+"»");if(st.q.trim())p.push("поиск «"+st.q.trim()+"»");
  if(pnum(fl.pmin)||pnum(fl.pmax))p.push("цена "+(pnum(fl.pmin)?fmt(pnum(fl.pmin)):"0")+" – "+(pnum(fl.pmax)?fmt(pnum(fl.pmax)):"∞"));if(fl.photo)p.push("только с фото");if(fl.ver)p.push("только проверенные");if(st.fav)p.push("избранное");if(fl.period)p.push("за выбранный период");if(String(fl.nick).trim())p.push("ник «"+fl.nick+"»");
  const b=$("#actF");b.innerHTML="";if(!p.length)return;
  const n=$("#grid").querySelectorAll(".card").length,d=document.createElement("div");d.className="note";
  d.append("Показано "+n+" из "+ads.length+". Фильтры: "+p.join(", ")+". ");
  const x=document.createElement("button");x.type="button";x.className="btn ghost";x.style.cssText="min-height:34px;padding:6px 14px;margin-left:6px";x.textContent="Показать все";x.onclick=resetAll;d.append(x);b.append(d);
}
