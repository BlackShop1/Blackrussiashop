layout("staff");
/* модераторы: список хранится в базе (добавляется из #tehadmin); если базы нет — показываем список по умолчанию */
(function(){
  const box=$("#modList");if(!box)return;
  const DEF=[{id:"adik",name:"adik",tg:"Adik2_0_0_2"}];
  const SH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>';
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  function draw(list){
    box.textContent="";
    if(!list.length){box.append(el("div","hint","Пока никого."));return}
    list.forEach(m=>{
      const a=el("a","mem");a.href="https://t.me/"+m.tg;a.target="_blank";a.rel="noopener noreferrer";
      const av=el("span","av");av.innerHTML=SH;
      const mi=el("span","mi");mi.append(el("em",0,"Модератор"),el("strong",0,m.name||m.tg),el("small",0,"@"+m.tg));
      a.append(av,mi,el("span","go","Написать"));box.append(a);
    });
  }
  (async()=>{
    try{
      const r=await net(DB+"/moderators.json",{cache:"no-store"});
      if(!r.ok)throw 0;
      const j=await r.json();
      if(!j||typeof j!=="object")return draw(DEF);
      const list=Object.entries(j).filter(([k,v])=>k[0]!=="_"&&v&&typeof v==="object")
        .map(([k,v])=>({id:String(v.id||k),name:String(v.name||"").slice(0,30),tg:String(v.tg||""),order:Number(v.order)||0,ts:Number(v.ts)||0}))
        .filter(m=>/^[A-Za-z0-9_]{5,32}$/.test(m.tg)).sort((a,b)=>a.order-b.order||a.ts-b.ts);
      draw(list);
    }catch(e){draw(DEF)}
  })();
})();
