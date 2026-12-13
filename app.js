/* Djur.nu – app.js: Start, navigation och händelser */
document.addEventListener("click",e=>{
    
 const t=e.target.closest("[data-a]");if(!t)return;const a=t.dataset.a,id=t.dataset.id;
 if(a==="view"){if(t.dataset.v==="faq"){S.seenFaq=true;save()}S.view=t.dataset.v;S.reset=false;S.note=null;S.rel=false;S.bkmsg="";S.bkc=false}
 else if(a==="open"){S.note=null;S.rel=false;S.sel=id;S.view="cat";window.scrollTo(0,0)}
 else if(a==="add")doAdd();
 else if(a==="more")S.lim+=12;
 else if(a==="mkmode"){S.mkm=!S.mkm;S.mk={};S.rel=false}
 else if(a==="mkall"){vis().slice(0,S.lim).forEach(c=>S.mk[c.id]=true);S.rel=false}
 else if(a==="relMk"){const ids=Object.keys(S.mk).filter(k=>S.mk[k]);if(!ids.length)return;if(S.rel!=="mk")S.rel="mk";else{release(ids);S.mk={};S.rel=false;S.note={text:ids.length+" katter släpptes."}}}
 else if(a==="relOne"){if(S.rel!==id)S.rel=id;else{release([id]);S.rel=false;S.view="list";S.note={text:"Katten släpptes."}}}
 else if(a==="keepAll"){const all=S.pend.every(c=>S.chk[c.id]);S.pend.forEach(c=>S.chk[c.id]=!all)}
 else if(a==="keep")doKeep();
 else if(a==="fav"){const c=byId(id);c.fav=!c.fav;save()}
 else if(a==="toProj"){const v=document.getElementById("pj").value,p=S.proj.find(x=>x.id===v);if(p){if(!p.cats.find(x=>x.id===id))p.cats.push({id,note:""});S.note={id,text:"Lades till i projektet "+p.name};save()}}
 else if(a==="newProj"){const nmv=document.getElementById("pnm").value.trim()||"Projekt "+(S.proj.length+1);S.proj.push({id:"p"+Date.now(),name:nmv,tt:document.getElementById("ptt").value,tc:document.getElementById("ptc").value,cats:[]});save()}
 else if(a==="projRm"){const p=S.proj.find(x=>x.id===t.dataset.p);if(p)p.cats=p.cats.filter(x=>x.id!==id);save()}
 else if(a==="projDel"){S.proj=S.proj.filter(x=>x.id!==t.dataset.p);save()}
 else if(a==="projPair"){const pid=t.dataset.p,sl=Object.keys(S.ps[pid]||{}).filter(k=>S.ps[pid][k]).map(byId).filter(Boolean);
  const fm=sl.filter(c=>c.sex==="female"),ml=sl.filter(c=>c.sex==="male");
  if(fm.length!==1||ml.length!==1){S.note={text:"Markera exakt en tjej och en kille i projektet."}}else{S.m=fm[0].id;S.f=ml[0].id;S.view="mate"}}
 else if(a==="artMake"){if(S.cats.length>=MAX){S.note={text:"Du har inga lediga platser. Släpp en katt först."}}
  else if(!S.artc){S.artc=true}
  else{const c=mk(S.at.sex,artGenes(S.at,true),null,null);c.art=true;if(S.at.name.trim())c.name=S.at.name.trim();S.cats.push(c);record(c);twinCheck();S.bd.artcat=true;S.artc=false;S.note={id:c.id,text:"Konstnärens katt är skapad!"};S.sel=c.id;S.view="cat";save()}}
 else if(a==="bkCopy"){const el=document.getElementById("bk");el.select();let ok=false;try{ok=document.execCommand("copy")}catch(e){}try{if(navigator.clipboard){navigator.clipboard.writeText(el.value).catch(()=>{});ok=true}}catch(e){}S.bkmsg=ok?"Koden är kopierad.":"Markera texten och kopiera den själv."}
 else if(a==="bkImport"){const v=(S.bi||"").trim();if(!v)return;
  if(!S.bkc){S.bkc=true;S.bkmsg=""}
  else{try{if(!v.startsWith("DJURNU1:"))throw 0;const d=JSON.parse(decodeURIComponent(escape(atob(v.slice(8)))));if(!d||!Array.isArray(d.cats))throw 0;
   S.cats=d.cats;S.n=d.n||d.cats.length;S.log=d.log||[];S.proj=d.proj||[];S.pend=d.pend||[];S.gone=d.gone||{};S.disc=d.disc||{};S.bd=d.bd||{};
   S.cats.forEach(fillGenes);S.cats.forEach(record);
   IMG={};if(d.sf!==2){S.cats.concat(S.pend).forEach(c=>{if(c.g){c.g.PW=["o","o"];c.g.TT=["o","o"]}})}S.pit=d.pit||{s:0,v:0};S.chk={};S.mk={};S.m="";S.f="";S.fc="";S.bi="";S.bkc=false;S.bkmsg="Dina katter är återställda.";save()}
  catch(e){S.bkc=false;S.bkmsg="Koden gick inte att läsa. Kontrollera att du kopierat hela koden."}}}
 else if(a==="hideHelp"){S.seenFaq=true;save()}
 else if(a==="findFor"){S.fc=id;S.view="find"}
 else if(a==="pair"){const c=byId(S.fc),p=byId(id);if(c.sex==="female"){S.m=c.id;S.f=p.id}else{S.f=c.id;S.m=p.id}S.view="mate"}
 else if(a==="tip")S.tip=S.tip===t.dataset.k?null:t.dataset.k;
 else if(a==="genes")S.genes=!S.genes;
 else if(a==="rename"){const v=document.getElementById("rn").value.trim();if(v){byId(id).name=v;save()}}
 else if(a==="mateWith"){const c=byId(id);if(c.sex==="female")S.m=id;else S.f=id;S.view="mate"}
 else if(a==="breed")doBreed();
 else if(a==="reset"){if(!S.reset){S.reset=true}else{S.cats=[];S.n=0;IMG={};S.litter=[];S.proj=[];S.log=[];S.finds=[];S.note=null;S.pend=[];S.chk={};S.gone={};S.disc={};S.bd={};S.pit={s:0,v:0};S.reset=false;seed();save()}}
 render();
});
document.addEventListener("change",e=>{
 const i=e.target.id;
 if(i.startsWith("at_")){const k=i.slice(3),el=e.target;S.at[k]=el.type==="checkbox"?el.checked:el.value;S.artc=false;render();return}
 if(i.startsWith("pc_")){const q=i.split("_");(S.ps[q[1]]=S.ps[q[1]]||{})[q[2]]=e.target.checked;return}
 if(i.startsWith("kp_")){S.chk[i.slice(3)]=e.target.checked;render();return}
 if(i.startsWith("sl_")){S.mk[i.slice(3)]=e.target.checked;S.rel=false;render();return}
 if(i.startsWith("pn_")){const q=i.split("_"),p=S.proj.find(x=>x.id===q[1]),c=p&&p.cats.find(x=>x.id===q[2]);if(c){c.note=e.target.value;save()}return}
 if(i==="fc"||i==="ftt"||i==="ftc"){S[{fc:"fc",ftt:"tt",ftc:"tc"}[i]]=e.target.value;render()}
 else if(i==="sm"){S.m=e.target.value;render()}else if(i==="sf"){S.f=e.target.value;render()}
 else if(["fs","ft","fo","fp","fcl","fv"].includes(i)){S.lim=12;S.col=document.getElementById("fcl").value;S.favO=document.getElementById("fv").checked;S.sex=document.getElementById("fs").value;S.type=document.getElementById("ft").value;S.sort=document.getElementById("fo").value;S.pics=document.getElementById("fp").checked;fill()}
});
document.addEventListener("input",e=>{if(e.target.id==="bi"){S.bi=e.target.value;S.bkc=false}if(e.target.id==="fq"){S.lim=12;S.q=e.target.value;fill()}});
if(EVE){document.body.classList.add("eve");const h1=document.querySelector("h1");if(h1)h1.textContent="God jul! Djur.nu – prototyp"}
const im=new Image();
im.onload=()=>{buildMask(im);if(!load()){seed();save()}render()};
im.src=SRC;