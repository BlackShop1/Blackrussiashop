/* ---------- тех-админ: открывается по адресу сайта + #tehadmin ---------- */
(function(){
const ADMIN_H="45a7ac7ac56de1fe70ce7b7fbfa98c4a485bbba4d6ae62441d4c754232571913";
const ADM=$("#adm");
$("#admLogo").src="logo.png";
const h=(t,p,...k)=>{const e=document.createElement(t);if(p)for(const[a,v]of Object.entries(p)){if(a==="class")e.className=v;else if(a==="text")e.textContent=v;else if(a.startsWith("on"))e[a]=v;else if(v===true)e.setAttribute(a,"");else if(v!==false&&v!=null)e.setAttribute(a,v)}k.flat().forEach(c=>c!=null&&e.append(c));return e};
const ls={get:k=>{try{return localStorage.getItem(k)||""}catch(e){return""}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
async function db(method,path,body){
  const o={method,cache:"no-store"};if(body!==undefined)o.body=JSON.stringify(body);
  const r=await net(DB+path+".json",o);
  if(!r.ok){const e=new Error(method+" "+path+" → "+r.status);e.status=r.status;throw e}
  return method==="GET"||method==="PATCH"?r.json():null;
}
const touchBan=()=>db("PUT","/bts",Date.now());
const touchAds=()=>db("PUT","/last",Date.now()).catch(()=>{});
const permMsg=e=>e&&(e.status===401||e.status===403)?" База не разрешает запись: в Firebase → Realtime Database → Rules должно быть read/write: true.":"";

/* вход */
function showLogin(msg){
  $("#panel").hidden=true;$("#out").hidden=true;$("#login").hidden=false;$("#lerr").textContent=msg||"";
}
$("#lf").onsubmit=async e=>{
  e.preventDefault();
  const b=$("#lbtn"),l=$("#alg").value,p=$("#pw").value;
  if(!l.trim()||!p)return showLogin("Введите логин и пароль.");
  b.disabled=true;
  const ok=(await sha("bm|"+l.trim().toLowerCase()+"|"+p))===ADMIN_H;
  if(!ok){await new Promise(r=>setTimeout(r,900));b.disabled=false;$("#pw").value="";return showLogin("Неверный логин или пароль.")}
  ls.set("bm_adm",ADMIN_H);$("#pw").value="";b.disabled=false;enter();
};
$("#out").onclick=()=>{ls.del("bm_adm");$("#alg").value="";$("#pw").value="";showLogin("")};
async function enter(){
  $("#login").hidden=true;$("#panel").hidden=false;$("#out").hidden=false;
  await Promise.all([loadBans(),loadAds(),loadMods(),loadVers(),loadReps(),loadWinter()]);
}
document.querySelectorAll("#adm .tabs button").forEach(b=>b.onclick=()=>{
  document.querySelectorAll("#adm .tabs button").forEach(x=>x.setAttribute("aria-pressed",x===b));
  const T={bn:"#tBn",ads:"#tAds",mod:"#tMod",ver:"#tVer",rep:"#tRep",look:"#tLook"};
  Object.entries(T).forEach(([k,id])=>{$(id).hidden=b.dataset.t!==k});
});

/* ---------- баннеры ---------- */
let bans=[],BK="image";
const okLink=u=>/^https?:\/\/\S+$/i.test(u||"");
async function loadBans(){
  try{
    const j=await db("GET","/banners");
    bans=Object.entries(j&&typeof j==="object"?j:{}).map(([k,v])=>v&&typeof v==="object"?{id:String(v.id||k),order:Number(v.order)||0,kind:v.kind==="video"?"video":"image",src:typeof v.src==="string"?v.src:"",up:v.up?1:0,link:typeof v.link==="string"?v.link:"",sec:Number(v.sec)||6,ts:Number(v.ts)||0}:null).filter(Boolean).sort((a,b)=>a.order-b.order||a.ts-b.ts);
  }catch(e){toast("Не удалось загрузить баннеры."+permMsg(e));bans=[]}
  drawBans();
}
async function fillPreview(el,b){
  try{
    let u=b.src;
    if(b.up){u=await db("GET","/bmedia/"+encodeURIComponent(b.id))}
    if(typeof u!=="string"||!u)throw 0;
    el.textContent="";
    if(b.kind==="video")el.append(h("video",{src:u,muted:true,playsinline:true,controls:true,preload:"metadata"}));
    else el.append(h("img",{src:u,alt:"Баннер"}));
  }catch(e){el.textContent="нет превью"}
}
function drawBans(){
  $("#nB").textContent=bans.length;$("#bCount").textContent=bans.length+" / 5";
  const box=$("#bList");box.textContent="";
  if(!bans.length)box.append(h("div",{class:"empty",text:"Баннеров пока нет. На главной окно скрыто, пока не добавите первый."}));
  bans.forEach((b,i)=>{
    const pv=h("div",{class:"pv",text:"загрузка…"});fillPreview(pv,b);
    const ed=h("div",{class:"edit",hidden:true});
    const li=h("input",{value:b.link,placeholder:"https://t.me/…",inputmode:"url",autocapitalize:"off","aria-label":"Ссылка"});
    const se=h("input",{type:"number",min:3,max:30,value:b.sec,"aria-label":"Секунд"});
    ed.append(h("div",null,h("label",{text:"Ссылка при нажатии"}),li),b.kind==="image"?h("div",null,h("label",{text:"Секунд на экране (3–30)"}),se):null,
      h("div",{class:"btns"},h("button",{class:"btn sm",type:"button",text:"Сохранить",onclick:async ev=>{
        const l=li.value.trim();if(l&&!okLink(l))return toast("Ссылка должна начинаться с https://");
        ev.target.disabled=true;
        try{await db("PATCH","/banners/"+encodeURIComponent(b.id),{link:l,sec:Math.min(30,Math.max(3,parseInt(se.value,10)||6))});await touchBan();toast("Сохранено");await loadBans()}
        catch(e){toast("Не удалось сохранить."+permMsg(e));ev.target.disabled=false}
      }}),h("button",{class:"btn sm dark",type:"button",text:"Отмена",onclick:()=>ed.hidden=true})));
    box.append(h("div",{class:"bi"},pv,h("div",null,
      h("h3",{text:"№"+(i+1)+" · "+(b.kind==="video"?"Видео":"Фото")+(b.kind==="image"?" · "+b.sec+" сек":" · до конца видео")}),
      h("p",{text:b.link?"Ведёт на: "+b.link:"Без ссылки (не кликабельный)"}),
      h("p",{text:b.up?"Файл загружен на сайт":"Файл по ссылке: "+b.src}),
      h("div",{class:"btns"},
        h("button",{class:"btn sm dark",type:"button",text:"↑",disabled:i===0,"aria-label":"Выше",onclick:()=>move(i,-1)}),
        h("button",{class:"btn sm dark",type:"button",text:"↓",disabled:i===bans.length-1,"aria-label":"Ниже",onclick:()=>move(i,1)}),
        h("button",{class:"btn sm dark",type:"button",text:"Изменить",onclick:()=>ed.hidden=!ed.hidden}),
        h("button",{class:"btn sm",type:"button",text:"Удалить",onclick:()=>delBan(b)})),
      ed)));
  });
  $("#bf").hidden=bans.length>=5;
  if(bans.length>=5)$("#bList").append(h("p",{class:"hint",text:"Достигнут максимум — 5 баннеров. Удалите один, чтобы добавить новый."}));
}
async function move(i,d){
  const arr=bans.slice(),j=i+d;if(j<0||j>=arr.length)return;
  [arr[i],arr[j]]=[arr[j],arr[i]];
  const p={};arr.forEach((x,k)=>p[x.id+"/order"]=k+1);
  try{await db("PATCH","/banners",p);await touchBan();await loadBans()}catch(e){toast("Не удалось поменять порядок."+permMsg(e))}
}
async function delBan(b){
  if(!confirm("Удалить этот баннер?"))return;
  try{await db("DELETE","/banners/"+encodeURIComponent(b.id));if(b.up)await db("DELETE","/bmedia/"+encodeURIComponent(b.id)).catch(()=>{});await touchBan();toast("Баннер удалён");await loadBans()}
  catch(e){toast("Не удалось удалить."+permMsg(e))}
}
function setKind(k){
  BK=k;$("#kImg").setAttribute("aria-pressed",k==="image");$("#kVid").setAttribute("aria-pressed",k==="video");
  $("#bFile").accept=k==="video"?"video/mp4,video/webm,.mp4,.webm":"image/*";$("#bFile").value="";
  $("#bUrl").placeholder=k==="video"?"https://…/video.mp4":"https://…/banner.jpg";
  $("#secRow").hidden=k==="video";
  $("#bHint").textContent=k==="video"?"Видео mp4 или webm до 3 МБ. Звука не будет, оно играет по кругу до конца и переключается. Для больших видео лучше ссылка на файл.":"Фото лучше горизонтальное, примерно 2,4 : 1 (например 1800×750). Оно автоматически сожмётся.";
  drawPrev();
}
$("#kImg").onclick=()=>setKind("image");$("#kVid").onclick=()=>setKind("video");
let prevUrl="";
function drawPrev(){
  const b=$("#bPrev"),f=$("#bFile").files[0],u=$("#bUrl").value.trim();
  if(prevUrl){URL.revokeObjectURL(prevUrl);prevUrl=""}
  b.textContent="";
  let src="";
  if(f){prevUrl=src=URL.createObjectURL(f)}else if(/^https:\/\/\S+$/i.test(u))src=u;
  b.hidden=!src;if(!src)return;
  b.append(BK==="video"?h("video",{src,muted:true,playsinline:true,controls:true,preload:"metadata"}):h("img",{src,alt:"Предпросмотр"}));
}
$("#bFile").onchange=()=>{if($("#bFile").files[0])$("#bUrl").value="";drawPrev()};
$("#bUrl").oninput=()=>{if($("#bUrl").value)$("#bFile").value="";drawPrev()};
function loadImg(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error("img"))};im.src=u})}
function enc(im,max,q,lim){
  const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height;let k=Math.min(1,max/Math.max(W,H)),out="";
  for(let t=0;t<10;t++){
    const c=document.createElement("canvas");c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));
    const x=c.getContext("2d");x.fillStyle="#000";x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality="high";x.drawImage(im,0,0,c.width,c.height);
    out=c.toDataURL("image/jpeg",q);
    if(out.length<=lim)break;
    if(q>.55)q-=.07;else k*=.85;
  }
  return out;
}
const readData=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob)});
$("#bf").onsubmit=async e=>{
  e.preventDefault();
  const err=m=>{$("#berr").textContent=m;return false};err("");
  if(bans.length>=5)return err("Уже 5 баннеров — сначала удалите один.");
  const file=$("#bFile").files[0],url=$("#bUrl").value.trim(),link=$("#bLink").value.trim();
  const sec=Math.min(30,Math.max(3,parseInt($("#bSec").value,10)||6));
  if(link&&!okLink(link))return err("Ссылка при нажатии должна начинаться с https://");
  if(!file&&!url)return err("Выберите файл или вставьте ссылку на "+(BK==="video"?"видео.":"фото."));
  if(!file&&!/^(https:\/\/\S+|banners\/\S+)$/i.test(url))return err("Ссылка на файл должна начинаться с https://");
  const b=$("#bbtn");b.disabled=true;
  const id=uid();let up=0;
  try{
    const meta={id,order:bans.reduce((m,x)=>Math.max(m,x.order),0)+1,kind:BK,src:"",up:0,link,sec,ts:Date.now()};
    if(file){
      let data;
      if(BK==="image"){
        data=enc(await loadImg(file),1800,.84,520000);
        if(data.length>600000)return err("Фото слишком тяжёлое, выберите другое.");
      }else{
        const t=file.type||(/\.mp4$/i.test(file.name)?"video/mp4":/\.webm$/i.test(file.name)?"video/webm":"");
        if(!/^video\/(mp4|webm)$/.test(t))return err("Нужно видео в формате mp4 или webm.");
        if(file.size>3*1024*1024)return err("Видео больше 3 МБ. Вставьте ссылку на файл или сожмите видео.");
        data=await readData(new Blob([file],{type:t}));
      }
      await db("PUT","/bmedia/"+id,data);up=1;meta.up=1;
    }else meta.src=url;
    try{await db("PUT","/banners/"+id,meta)}catch(x){if(up)db("DELETE","/bmedia/"+id).catch(()=>{});throw x}
    await touchBan();
    $("#bf").reset();setKind(BK);$("#bSec").value=6;
    toast("Баннер добавлен");await loadBans();
  }catch(x){console.error(x);err("Не удалось добавить баннер."+permMsg(x))}
  b.disabled=false;
};

/* ---------- объявления ---------- */
let ads=[];
const hq={};
async function loadAds(){
  try{
    const j=await db("GET","/ads");
    ads=Object.entries(j&&typeof j==="object"?j:{}).map(([k,v])=>v&&typeof v==="object"&&!k.startsWith("_")?{id:String(v.id||k),type:v.type==="buy"?"buy":"sell",cat:String(v.cat||""),srv:String(v.srv||""),title:String(v.title||""),nick:String(v.nick||""),tg:String(v.tg||""),desc:String(v.desc||v.descr||""),price:Number(v.price)||0,ts:Number(v.ts)||0,hq:v.hq?1:0,photos:(Array.isArray(v.photos)?v.photos:[]).filter(p=>typeof p==="string"&&p.startsWith("data:image/")).slice(0,3)}:null).filter(Boolean).sort((a,b)=>b.ts-a.ts);
  }catch(e){toast("Не удалось загрузить объявления."+permMsg(e));ads=[]}
  drawAds();
}
const shown=()=>{const q=$("#aq").value.trim().toLowerCase().replace(/^@/,"");return q?ads.filter(a=>[a.title,a.desc,a.nick,a.tg,a.cat,a.srv].join(" ").toLowerCase().includes(q)):ads};
function drawAds(){
  $("#nA").textContent=ads.length;
  const list=shown(),box=$("#aList");box.textContent="";
  $("#aCount").textContent=list.length===ads.length?ads.length+" шт.":list.length+" из "+ads.length;
  $("#aall").hidden=!($("#aq").value.trim()&&list.length);
  $("#aall").textContent="Удалить найденные ("+list.length+")";
  if(!list.length)box.append(h("div",{class:"empty",text:ads.length?"Ничего не найдено.":"Объявлений пока нет."}));
  list.forEach(a=>{
    box.append(h("div",{class:"ad"+(a.type==="buy"?" buy":"")},
      h("button",{class:"th",type:"button","aria-label":"Открыть объявление",onclick:()=>openAd(a)},a.photos[0]?h("img",{src:a.photos[0],alt:""}):"нет фото"),
      h("div",null,
        h("h3",{text:a.title}),
        h("p",{text:(a.type==="buy"?"Куплю":"Продаю")+" · "+(a.srv?a.srv+" · ":"")+a.cat+" · "+(a.price?fmt(a.price):"договорная")}),
        h("p",null,a.nick+" · ",h("button",{class:"u",type:"button",text:isV(a.tg)?"✔ снять отметку":"✔ проверен",title:"Отметка «Проверенный продавец»",onclick:()=>toggleVer(a.tg,a.nick)}),"  ",h("button",{class:"u",type:"button",text:"@"+a.tg,title:"Показать все объявления этого пользователя",onclick:()=>{$("#aq").value=a.tg;drawAds()}}),a.ts?" · "+ago(a.ts):""),
        h("p",{class:"d",text:a.desc})),
      h("button",{class:"btn sm",type:"button",text:"Удалить",onclick:ev=>delAd(a,ev.target)})));
  });
}
async function dropAd(a){
  await db("DELETE","/ads/"+encodeURIComponent(a.id));
  db("DELETE","/photos/"+encodeURIComponent(a.id)).catch(()=>{});
}
async function delAd(a,btn){
  if(!confirm("Удалить объявление «"+a.title+"»?"))return;
  btn.disabled=true;
  try{await dropAd(a);await touchAds();ads=ads.filter(x=>x.id!==a.id);drawAds();toast("Объявление удалено")}
  catch(e){btn.disabled=false;toast("Не удалось удалить."+permMsg(e))}
}
$("#aall").onclick=async()=>{
  const list=shown();if(!list.length)return;
  if(!confirm("Удалить найденные объявления: "+list.length+" шт.? Это нельзя отменить."))return;
  const b=$("#aall");b.disabled=true;let n=0;
  for(const a of list){try{await dropAd(a);ads=ads.filter(x=>x.id!==a.id);n++}catch(e){}}
  await touchAds();b.disabled=false;drawAds();
  toast(n===list.length?"Удалено: "+n:"Удалено "+n+" из "+list.length+". Остальные не удалось.");
};
$("#aq").oninput=drawAds;
$("#aref").onclick=()=>loadAds();
const pvd=$("#pvd");
async function openAd(a){
  $("#pvt").textContent=a.title;const b=$("#pvb");b.textContent="";
  b.append(h("p",{text:(a.type==="buy"?"Куплю":"Продаю")+" · "+a.cat+" · "+(a.price?fmt(a.price):"цена договорная")+" · "+a.nick+" · @"+a.tg}),h("p",{text:a.desc,style:"white-space:pre-wrap;overflow-wrap:anywhere;margin:0"}));
  const imgs=a.photos.map(p=>h("img",{src:p,alt:a.title}));
  imgs.forEach(i=>b.append(i));
  pvd.showModal();
  if(a.hq){
    try{
      let f=hq[a.id];
      if(!f){f=await db("GET","/photos/"+encodeURIComponent(a.id));hq[a.id]=f}
      const arr=Array.isArray(f)?f:(f&&typeof f==="object"?Object.values(f):[]);
      arr.forEach((p,k)=>{if(imgs[k]&&typeof p==="string"&&p.startsWith("data:image/"))imgs[k].src=p});
    }catch(e){}
  }
}
$("#pvx").onclick=()=>pvd.close();
pvd.addEventListener("click",e=>{if(e.target===pvd)pvd.close()});



/* ---------- модераторы ---------- */
let mods=[];
const okTg=t=>/^[A-Za-z0-9_]{5,32}$/.test(t);
const cleanTg=v=>String(v||"").trim().replace(/^(https?:\/\/)?(www\.)?(t|telegram)\.me\//i,"").replace(/^@/,"").split(/[\/?#\s]/)[0];
async function loadMods(){
  try{
    let j=await db("GET","/moderators");
    if(j===null||typeof j!=="object"){
      /* первый запуск: заносим в базу уже существующего модератора */
      j={_init:1,adik:{id:"adik",name:"adik",tg:"Adik2_0_0_2",order:1,ts:Date.now()}};
      await db("PUT","/moderators",j);
    }
    mods=Object.entries(j).filter(([k,v])=>k[0]!=="_"&&v&&typeof v==="object").map(([k,v])=>({id:String(v.id||k),name:String(v.name||"").slice(0,30),tg:String(v.tg||""),order:Number(v.order)||0,ts:Number(v.ts)||0})).filter(m=>okTg(m.tg)).sort((a,b)=>a.order-b.order||a.ts-b.ts);
  }catch(e){toast("Не удалось загрузить модераторов."+permMsg(e));mods=[]}
  drawMods();
}
function drawMods(){
  $("#nM").textContent=mods.length;$("#mCount").textContent=mods.length+" / 20";
  const box=$("#mList");box.textContent="";
  if(!mods.length)box.append(h("div",{class:"empty",text:"Модераторов пока нет. На странице «Админы» рамка будет пустой."}));
  mods.forEach((m,i)=>{
    const ed=h("div",{class:"edit",hidden:true});
    const nm=h("input",{value:m.name,maxlength:30,"aria-label":"Имя"}),tg=h("input",{value:"@"+m.tg,autocapitalize:"off",spellcheck:"false","aria-label":"Telegram"});
    ed.append(h("div",{class:"row"},h("div",null,h("label",{text:"Имя"}),nm),h("div",null,h("label",{text:"Telegram"}),tg)),
      h("div",{class:"btns"},h("button",{class:"btn sm",type:"button",text:"Сохранить",onclick:async ev=>{
        const t=cleanTg(tg.value),n=nm.value.trim()||t;
        if(!okTg(t))return toast("Telegram: 5–32 символа, латиница, цифры и _");
        if(mods.some(x=>x.id!==m.id&&x.tg.toLowerCase()===t.toLowerCase()))return toast("Такой модератор уже есть");
        ev.target.disabled=true;
        try{await db("PATCH","/moderators/"+encodeURIComponent(m.id),{name:n.slice(0,30),tg:t});toast("Сохранено");await loadMods()}
        catch(e){toast("Не удалось сохранить."+permMsg(e));ev.target.disabled=false}
      }}),h("button",{class:"btn sm dark",type:"button",text:"Отмена",onclick:()=>ed.hidden=true})));
    box.append(h("div",{class:"mo"},
      h("div",{class:"mav",text:(m.name||m.tg).charAt(0).toUpperCase()}),
      h("div",{class:"mx"},h("h3",{text:m.name||m.tg}),h("p",null,h("a",{class:"u",href:"https://t.me/"+m.tg,target:"_blank",rel:"noopener noreferrer",text:"@"+m.tg})),
        h("div",{class:"btns"},
          h("button",{class:"btn sm dark",type:"button",text:"↑",disabled:i===0,"aria-label":"Выше",onclick:()=>moveMod(i,-1)}),
          h("button",{class:"btn sm dark",type:"button",text:"↓",disabled:i===mods.length-1,"aria-label":"Ниже",onclick:()=>moveMod(i,1)}),
          h("button",{class:"btn sm dark",type:"button",text:"Изменить",onclick:()=>ed.hidden=!ed.hidden}),
          h("button",{class:"btn sm",type:"button",text:"Удалить",onclick:()=>delMod(m)})),
        ed)));
  });
  $("#mf").hidden=mods.length>=20;
}
async function moveMod(i,d){
  const arr=mods.slice(),j=i+d;if(j<0||j>=arr.length)return;
  [arr[i],arr[j]]=[arr[j],arr[i]];
  const p={};arr.forEach((x,k)=>p[x.id+"/order"]=k+1);
  try{await db("PATCH","/moderators",p);await loadMods()}catch(e){toast("Не удалось поменять порядок."+permMsg(e))}
}
async function delMod(m){
  if(!confirm("Убрать модератора "+(m.name||m.tg)+" (@"+m.tg+")?"))return;
  try{await db("DELETE","/moderators/"+encodeURIComponent(m.id));toast("Модератор удалён");await loadMods()}
  catch(e){toast("Не удалось удалить."+permMsg(e))}
}
$("#mf").onsubmit=async e=>{
  e.preventDefault();
  const err=x=>{$("#merr").textContent=x;return false};err("");
  const t=cleanTg($("#mTg").value),n=$("#mName").value.trim()||t;
  if(!t)return err("Вставьте Telegram модератора, например @username.");
  if(!okTg(t))return err("Telegram: 5–32 символа, только латиница, цифры и _.");
  if(mods.some(x=>x.tg.toLowerCase()===t.toLowerCase()))return err("Этот модератор уже добавлен.");
  if(mods.length>=20)return err("Максимум 20 модераторов.");
  const b=$("#mbtn");b.disabled=true;
  try{
    const id=uid();
    await db("PUT","/moderators/"+id,{id,name:n.slice(0,30),tg:t,order:mods.reduce((m,x)=>Math.max(m,x.order),0)+1,ts:Date.now()});
    $("#mf").reset();toast("Модератор добавлен");await loadMods();
  }catch(x){err("Не удалось добавить."+permMsg(x))}
  b.disabled=false;
};


/* ---------- проверенные продавцы ---------- */
let vers=[];
const isV=tg=>vers.some(v=>v.tg.toLowerCase()===String(tg).toLowerCase());
async function loadVers(){
  try{
    const j=await db("GET","/verified");
    vers=Object.entries(j&&typeof j==="object"?j:{}).map(([k,v])=>({key:k,tg:String(v&&v.tg||k),note:String(v&&v.note||""),ts:Number(v&&v.ts)||0})).filter(v=>okTg(v.tg)).sort((a,b)=>b.ts-a.ts);
  }catch(e){toast("Не удалось загрузить проверенных."+permMsg(e));vers=[]}
  drawVers();if(typeof drawAds==="function")drawAds();
}
function drawVers(){
  $("#nV").textContent=vers.length;$("#vCount").textContent=vers.length+" шт.";
  const box=$("#vList");box.textContent="";
  if(!vers.length)box.append(h("div",{class:"empty",text:"Проверенных пока нет."}));
  vers.forEach(v=>box.append(h("div",{class:"vr"},
    h("div",{class:"vok"}),
    h("div",{class:"mx"},h("h3",{text:"@"+v.tg}),v.note?h("p",{text:v.note}):null),
    h("button",{class:"btn sm",type:"button",text:"Снять",onclick:()=>unVer(v)}))));
  box.querySelectorAll(".vok").forEach(e=>e.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.500 4.500L19 7.500"/></svg>');
}
async function addVer(tg,note){
  tg=cleanTg(tg);if(!okTg(tg))throw new Error("Telegram: 5–32 символа, латиница, цифры и _.");
  await db("PUT","/verified/"+encodeURIComponent(tg.toLowerCase()),{tg,note:String(note||"").slice(0,40),ts:Date.now()});
}
async function unVer(v){
  if(!confirm("Снять отметку «Проверен» с @"+v.tg+"?"))return;
  try{await db("DELETE","/verified/"+encodeURIComponent(v.key));toast("Отметка снята");await loadVers()}catch(e){toast("Не удалось снять."+permMsg(e))}
}
async function toggleVer(tg,nick){
  try{
    const cur=vers.find(v=>v.tg.toLowerCase()===String(tg).toLowerCase());
    if(cur)await db("DELETE","/verified/"+encodeURIComponent(cur.key));else await addVer(tg,nick);
    toast(cur?"Отметка снята":"Продавец отмечен как проверенный");await loadVers();
  }catch(e){toast(e.message&&!e.status?e.message:"Не удалось сохранить."+permMsg(e))}
}
$("#vf").onsubmit=async e=>{
  e.preventDefault();const err=x=>{$("#verr").textContent=x;return false};err("");
  const t=cleanTg($("#vTg").value);
  if(!t)return err("Вставьте Telegram продавца, например @username.");
  if(isV(t))return err("Этот продавец уже отмечен.");
  const b=$("#vbtn");b.disabled=true;
  try{await addVer(t,$("#vNote").value.trim());$("#vf").reset();toast("Продавец отмечен");await loadVers()}
  catch(x){err(x.status?"Не удалось сохранить."+permMsg(x):x.message)}
  b.disabled=false;
};

/* ---------- жалобы ---------- */
let reps=[];
async function loadReps(){
  try{
    const j=await db("GET","/reports");
    reps=Object.entries(j&&typeof j==="object"?j:{}).map(([k,v])=>v&&typeof v==="object"?{id:String(v.id||k),adId:String(v.adId||""),node:v.node==="buyouts"?"buyouts":"ads",title:String(v.title||""),tg:String(v.tg||""),nick:String(v.nick||""),reason:String(v.reason||""),text:String(v.text||""),ts:Number(v.ts)||0}:null).filter(r=>r&&r.adId).sort((a,b)=>b.ts-a.ts);
  }catch(e){toast("Не удалось загрузить жалобы."+permMsg(e));reps=[]}
  drawReps();
}
function drawReps(){
  $("#nR").textContent=reps.length;$("#rCount").textContent=reps.length+" шт.";
  const box=$("#rList");box.textContent="";
  if(!reps.length)box.append(h("div",{class:"empty",text:"Жалоб нет — всё спокойно."}));
  reps.forEach(r=>{
    const same=reps.filter(x=>x.adId===r.adId).length;
    box.append(h("div",{class:"rp"},h("div",{class:"mx"},
      h("h3",{text:r.title||"Объявление"}),
      h("p",{class:"why",text:r.reason+(same>1?" · всего жалоб на это объявление: "+same:"")}),
      r.text?h("p",{text:"«"+r.text+"»"}):null,
      h("p",{text:(r.node==="buyouts"?"Скупка":"Объявление")+" · "+r.nick+" · @"+r.tg+" · "+ago(r.ts)}),
      h("div",{class:"btns"},
        h("a",{class:"btn sm dark",href:(r.node==="buyouts"?"buyout.html":"ads.html")+"#ad="+encodeURIComponent(r.adId),target:"_blank",rel:"noopener noreferrer",text:"Открыть"}),
        h("button",{class:"btn sm",type:"button",text:"Удалить объявление",onclick:ev=>delByReport(r,ev.target)}),
        h("button",{class:"btn sm dark",type:"button",text:"Отклонить",onclick:()=>dismissRep(r)})))));
  });
}
async function dismissRep(r){
  try{await db("DELETE","/reports/"+encodeURIComponent(r.id));reps=reps.filter(x=>x.id!==r.id);drawReps();toast("Жалоба отклонена")}catch(e){toast("Не удалось отклонить."+permMsg(e))}
}
async function delByReport(r,btn){
  if(!confirm("Удалить объявление «"+r.title+"» и все жалобы на него?"))return;
  btn.disabled=true;
  try{
    const ph=r.node==="buyouts"?"/buyouts_ph/":"/photos/",last=r.node==="buyouts"?"/buyouts_last":"/last";
    await db("DELETE","/"+r.node+"/"+encodeURIComponent(r.adId));
    db("DELETE",ph+encodeURIComponent(r.adId)).catch(()=>{});db("PUT",last,Date.now()).catch(()=>{});
    for(const x of reps.filter(x=>x.adId===r.adId))await db("DELETE","/reports/"+encodeURIComponent(x.id)).catch(()=>{});
    reps=reps.filter(x=>x.adId!==r.adId);drawReps();toast("Объявление удалено");loadAds();
  }catch(e){btn.disabled=false;toast("Не удалось удалить."+permMsg(e))}
}
$("#rref").onclick=()=>loadReps();

/* ---------- оформление: зима ---------- */
let winOn=false;
function drawWin(){
  $("#winSw").setAttribute("aria-checked",winOn);$("#nL").textContent=winOn?"❄":"—";
  $("#winMsg").textContent=winOn?"Сейчас на сайте: зима включена.":"Сейчас на сайте: зима выключена.";
}
async function loadWinter(){
  try{const j=await db("GET","/settings/winter");winOn=j===true||j==="1"||j===1}catch(e){toast("Не удалось загрузить настройку."+permMsg(e))}
  drawWin();
}
$("#winSw").onclick=async ev=>{
  const b=ev.currentTarget,v=!winOn;b.disabled=true;
  try{await db("PUT","/settings/winter",v);winOn=v;try{localStorage.setItem("bm_winter",v?"1":"0")}catch(e){}toast(v?"Зима включена ❄":"Зима выключена");drawWin()}
  catch(e){toast("Не удалось сохранить."+permMsg(e))}
  b.disabled=false;
};

/* ---------- переключение: сайт / админка ---------- */
let started=false;
const wanted=()=>location.hash.toLowerCase()==="#tehadmin";
function route(){
  const on=wanted();
  document.body.classList.toggle("admin-mode",on);ADM.hidden=!on;
  document.title=on?"Тех-админ | Black Market":"Black Market";
  if(!on)return;
  window.scrollTo(0,0);
  if(!started){started=true;ls.get("bm_adm")===ADMIN_H?enter():showLogin("")}
}

addEventListener("hashchange",route);
route();
})();

