const SRC="cat.png";
const PAL={"röd":"#ff1414","orange":"#ff8a10","gul":"#fff200","grön":"#14ff14","turkos":"#10c8c4","blå":"#1414ff","lila":"#8c14ff","rosa":"#ff62b0","brun":"#9a5a2c","grå":"#a0a2a4","svart":"#2f2b2b","kräm":"#fbeccb"};
const FORCE=(location.hash||"").toLowerCase(),NOW=new Date();
const XM=NOW.getMonth()===11||(NOW.getMonth()===0&&NOW.getDate()<=6)||FORCE==="#jul"||FORCE==="#julafton";
const EVE=(NOW.getMonth()===11&&NOW.getDate()>=24&&NOW.getDate()<=26)||FORCE==="#julafton";
const MAX=100;
const SURP={olika:"olikögd katt",pixel:"pixelkatt",regn:"regnbågskatt",kam:"kameleont",pepp:"pepparkakskatt"};
const hsl=(h,s,l)=>{const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))};return [f(0),f(8),f(4)]};
const pl=p=>p.prim?(["röd","gul","blå"].includes(p.prim)?"Primärfärg":"Sekundärfärg"):"";
const ALLC=()=>Object.keys(PAL).concat(["helsvart","helvit"]);
const GENES={
 H:{n:"Grundfärg",a:Object.keys(PAL)},
 K:{n:"Teckningsfärg",a:Object.keys(PAL)},
 P:{n:"Mönster",a:["T","M","B","S"]},
 S1:{n:"Mönsterstorlek 1",a:["g","k"]},S2:{n:"Mönsterstorlek 2",a:["g","k"]},
 T1:{n:"Mönstertäthet 1",a:["m","f"]},T2:{n:"Mönstertäthet 2",a:["m","f"]},
 Z:{n:"Äkta färg",a:["s","v","n"]},
 PW:{n:"Strumpor",a:["W","o"]},TT:{n:"Vit svansspets",a:["W","o"]},
 N1:{n:"Nyans 1",a:["h","l"]},N2:{n:"Nyans 2",a:["h","l"]},N3:{n:"Nyans 3",a:["h","l"]}
};
const FN=["Saga","Molly","Nala","Tindra","Luna","Stina","Fia","Bella","Ruda","Pippi","Kajsa","Maja","Vilda","Tussan","Smulan","Ella"];
const MN=["Murre","Måns","Pelle","Tiger","Simba","Nisse","Gosse","Charlie","Sixten","Totte","Zorro","Edvard","Albin","Sotis","Max"];
let S={at:{name:"",sex:"female",col:"röd",mark:"blå",pat:"T",size:2,dens:2,paws:false,tip:false},artc:false,pit:{s:0,v:0},seenFaq:false,ps:{},pend:[],chk:{},gone:{},disc:{},bd:{},lim:12,mkm:false,mk:{},rel:false,proj:[],col:"",favO:false,log:[],finds:[],note:null,fc:"",tt:"",tc:"",tip:null,cats:[],n:0,view:"list",sel:null,m:"",f:"",litter:[],q:"",sex:"",type:"",sort:"age",pics:true,genes:false,reset:false};
let IMG={},MASK=null,OUT=null;

function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function save(){try{localStorage.setItem("djurnu-prototyp-v1",JSON.stringify({cats:S.cats,n:S.n,log:S.log,proj:S.proj,pend:S.pend,gone:S.gone,disc:S.disc,bd:S.bd,faq:S.seenFaq,pit:S.pit,rv:2,sf:2}))}catch(e){}}
function load(){try{const d=JSON.parse(localStorage.getItem("djurnu-prototyp-v1")||"null");if(d&&d.cats&&d.cats.length){S.cats=d.cats;S.n=d.n;S.log=d.log||[];S.proj=d.proj||[];S.pend=d.pend||[];S.gone=d.gone||{};S.disc=d.disc||{};S.bd=d.bd||{};S.pit=d.pit||{s:0,v:0};if(d.sf!==2){S.cats.concat(S.pend).forEach(c=>{if(c.g){c.g.PW=["o","o"];c.g.TT=["o","o"]}})}if(d.rv!==2){["röd","gul","blå"].forEach(x=>delete S.bd[x])}S.seenFaq=d.faq!==undefined?d.faq:true;S.cats.forEach(fillGenes);S.cats.forEach(record);twinCheck();return true}}catch(e){}return false}
const byId=id=>S.cats.find(c=>c.id===id);

/* Genetik */
function expr(c,g){return [...c.g[g]].sort((x,y)=>GENES[g].a.indexOf(x)-GENES[g].a.indexOf(y))[0]}
const hexRGB=h=>{const n=parseInt(h.slice(1),16);return [n>>16,n>>8&255,n&255]};
const boost=rgb=>{const m=(rgb[0]+rgb[1]+rgb[2])/3;if(Math.max(...rgb)-Math.min(...rgb)<25)return rgb;return rgb.map(v=>Math.max(0,Math.min(255,Math.round(m+(v-m)*1.45))))};
const rgb2hsl=([r,g,b])=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;
 if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return [h,s,l]};
const KP=[[0,0],[60,120],[120,180],[180,210],[240,240],[270,300],[360,360]];
const wheel=(x,f,t)=>{for(let i=0;i<KP.length-1;i++){const a=KP[i][f],b=KP[i+1][f];if(x>=a&&x<=b)return KP[i][t]+(x-a)/(b-a)*(KP[i+1][t]-KP[i][t])}return x};
function mixPaint(a,b){const A=rgb2hsl(a),B=rgb2hsl(b);if(A[1]<.2||B[1]<.2)return null;
 const ha=wheel(A[0],0,1),hb=wheel(B[0],0,1);let d=hb-ha;if(d>180)d-=360;if(d<-180)d+=360;if(Math.abs(d)>=160)return null;
 return hsl(wheel((ha+d/2+360)%360,1,0),Math.min(1,(A[1]+B[1])/2*1.05),(A[2]+B[2])/2)}
const avg=(g,k,mx)=>{const a=hexRGB(PAL[g[k][0]]),b=hexRGB(PAL[g[k][1]]);if(g[k][0]===g[k][1])return a;
 if(mx){const m=mixPaint(a,b);if(m)return m}
 return boost(a.map((v,i)=>Math.round((v+b[i])/2)))};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function colName(rgb){let best="",bd=1e9;for(const n in PAL){const d=dist(rgb,hexRGB(PAL[n]));if(d<bd){bd=d;best=n}}return best}
function pheno(c){
 const pat=expr(c,"P");
 let shade=0;for(const k of ["N1","N2","N3"])shade+=c.g[k].filter(a=>a==="h").length;
 const cnt=(ks,a)=>ks.reduce((s,k)=>s+c.g[k].filter(x=>x===a).length,0);
 const size=cnt(["S1","S2"],"g"),dens=cnt(["T1","T2"],"m");
 let base=avg(c.g,"H",c.mx),mark=avg(c.g,"K",c.mx),special=false,tb=null,look=null;
 const z=(c.g.Z||["n","n"]).slice().sort().join("");
 if(z==="ss")tb=look="svart";else if(z==="vv")tb=look="vit";
 else if(z==="sv"){const q=(c.seed||Math.floor(Math.random()*1e6))%10;look=q<4?"svart":q<8?"vit":"grå"}
 let color;
 if(look==="svart"){base=mark=[0,0,0];color="helsvart";special=true}
 else if(look==="vit"){base=mark=[255,255,255];color="helvit";special=true}
 else if(look==="grå"){base=mark=[128,128,128];color="grå";special=true}
 else color=colName(base);
 if(color==="grå"&&!special){const l=(base[0]+base[1]+base[2])/3;base=base.map(v=>Math.round(l+(v-l)*.35))}
 if(c.surp==="regn"){color="regnbåge";special=true}
 else if(c.surp==="kam"){const h=(Date.now()/12)%360;base=hsl(h,.9,.5);mark=hsl((h+180)%360,.9,.4);color="kameleont";special=true}
 else if(c.surp==="pepp"){base=[150,96,48];mark=[255,255,255];color="pepparkaka";special=true}
 const type={T:"Randig",M:"Fläckig",B:"Tvåfärgad",S:"Enfärgad"}[pat];
 if(c.legend){const L={"Findus":{b:[255,140,16],m:[255,140,16],p:"T",t:"Randig",s:2,d:2},"Katten Jansson":{b:[20,30,90],m:[255,210,40],p:"M",t:"Fläckig",s:3,d:3},"Guldkatten":{b:[212,175,55],m:[255,235,130],p:"S",t:"Enfärgad",s:2,d:2},"Månkatten":{b:[200,210,235],m:[140,150,200],p:"M",t:"Fläckig",s:2,d:3},"Santas little helper":{b:[214,40,40],m:[46,158,58],p:"B",t:"Tvåfärgad",s:2,d:2}}[c.legend];
  return {base:L.b,mark:L.m,pat:L.p,shade:3,size:L.s,dens:L.d,type:L.t,color:"legend",special:true,tb:null}}
 let prim=null;if(!special){const PP={"röd":[255,0,0],"gul":[255,255,0],"blå":[0,0,255],"orange":[255,128,0],"grön":[0,255,0],"lila":[128,0,255]};for(const n in PP)if(dist(base,PP[n])<=45&&shade>=2&&shade<=4)prim=n}
 return {base,mark,pat,shade,size,dens,type,color,special,tb,prim,paws:(c.g.PW||[]).includes("W"),tip:(c.g.TT||[]).includes("W")};
}
function randAllele(g){const a=GENES[g].a;if(g==="Z")return"n";if(g==="PW"||g==="TT")return Math.random()<.2?"W":"o";return a[Math.floor(Math.random()*a.length)]}
function founder(sex){const g={};for(const k in GENES)g[k]=[randAllele(k),randAllele(k)];return mk(sex,g,null,null)}
function pickName(sex){const l=sex==="female"?FN:MN;const used=S.cats.map(c=>c.name).concat(S.pend.map(c=>c.name));const free=l.filter(n=>!used.includes(n));
 return free.length?free[Math.floor(Math.random()*free.length)]:l[Math.floor(Math.random()*l.length)]+" "+(S.n+1)}
function mk(sex,g,m,f){S.n++;return {id:"c"+S.n,name:pickName(sex),sex,g,seed:Math.floor(Math.random()*2147483647),motherId:m,fatherId:f,mx:2,bornAt:new Date(Date.now()+S.n).toISOString()}}
function fillGenes(c){for(const k in GENES)if(!c.g[k])c.g[k]=(k==="PW"||k==="TT")?["o","o"]:[randAllele(k),randAllele(k)]}
function inherit(m,f,bs=0,bv=0){const g={};for(const k in GENES)g[k]=[m.g[k][Math.random()<.5?0:1],f.g[k][Math.random()<.5?0:1]];
 const sh=x=>[...m.g.H,...f.g.H].filter(a=>a===x).length/4,ps=.0005+.03*sh("svart"),pv=.0005+.03*sh("kräm");
 g.Z=g.Z.map(a=>{if(a==="n"){const q=Math.random();return q<ps?"s":q<ps+pv?"v":"n"}return Math.random()<.9?a:"n"});
 if(Math.random()<.0003+.025*sh("svart")+bs)g.Z=["s","s"];else if(Math.random()<.0003+.025*sh("kräm")+bv)g.Z=["v","v"];
 return g}
function kitten(m,f,bs,bv){return mk(Math.random()<.5?"female":"male",inherit(m,f,bs,bv),m.id,f.id)}
function sim(m,f,n){const o={};for(let i=0;i<n;i++){const p=pheno({g:inherit(m,f),mx:2});const k=p.type+"|"+p.color;o[k]=(o[k]||0)+1}return o}
function chance(o,n,tt,tc){let s=0;for(const k in o){const q=k.split("|");if((!tt||q[0]===tt)&&(!tc||q[1]===tc))s+=o[k]}return s/n}
function outTxt(o,n,max){return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,max).map(e=>{const q=e[0].split("|");return Math.round(e[1]/n*100)+"% "+q[1]+", "+q[0].toLowerCase()}).join(" &middot; ")}
function geno(c,k){return [...c.g[k]].sort((x,y)=>GENES[k].a.indexOf(x)-GENES[k].a.indexOf(y)).join(GENES[k].a.length>3?" + ":"")}

/* Bild */
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function tone(rgb,t){const to=t>0?255:0;t=Math.abs(t);return "rgb("+rgb.map(v=>Math.round(v+(to-v)*t)).join(",")+")"}
function buildMask(img){
 const w=img.naturalWidth,h=img.naturalHeight,cv=document.createElement("canvas");cv.width=w;cv.height=h;
 const x=cv.getContext("2d");x.drawImage(img,0,0);const id=x.getImageData(0,0,w,h),d=id.data;
 const ext=new Uint8Array(w*h),st=[0];ext[0]=1;
 while(st.length){const p=st.pop(),px=p%w,py=(p/w)|0;
  const nb=[px>0?p-1:-1,px<w-1?p+1:-1,py>0?p-w:-1,py<h-1?p+w:-1];
  for(const q of nb){if(q>=0&&!ext[q]&&d[q*4]>215){ext[q]=1;st.push(q)}}}
 const m=x.createImageData(w,h);
 for(let i=0;i<w*h;i++){m.data[i*4+3]=ext[i]?0:255}
 const mc=document.createElement("canvas");mc.width=w;mc.height=h;mc.getContext("2d").putImageData(m,0,0);
 MASK=mc;OUT=img;
}
function draw(c){
 const ph=pheno(c),r=mulberry(c.seed),W=OUT.naturalWidth,H=OUT.naturalHeight,s=W/640;
 const cv=document.createElement("canvas");cv.width=W;cv.height=H;const ctx=cv.getContext("2d");
 const L=document.createElement("canvas");L.width=W;L.height=H;const k=L.getContext("2d");
let tt=ph.special?0:(ph.shade-3)/3*0.18;if(tt<0&&(ph.base[0]*.3+ph.base[1]*.59+ph.base[2]*.11)>190)tt*=.25;
 let mc=ph.mark;if(dist(ph.base,mc)<90)mc=ph.pat==="B"?[mc[2],mc[0],mc[1]]:mc.map(v=>v*.6);
 if(dist(ph.base,mc)<90)mc=mc.map(v=>v*.6);
 const col=tone(mc,tt),light=tone(ph.base,tt);
 k.scale(s,s);k.fillStyle=light;k.fillRect(0,0,W/s,H/s);
 k.strokeStyle=col;k.fillStyle=col;k.lineCap="round";
 if(ph.pat==="T"){
  const w0=3.5+ph.size*2.6,gap=w0*(2.6-ph.dens*.38),tilt=(r()-.5)*.9,wig=10+r()*50,curve=r()*60;
  for(let x=-120;x<700;x+=gap*(.7+r()*.6)){k.lineWidth=w0*(.6+r()*.8);k.beginPath();k.moveTo(x,0);k.quadraticCurveTo(x+tilt*215+(r()-.5)*wig+curve,215,x+tilt*430+(r()-.5)*wig,430);k.stroke()}
  for(let y=5;y<175;y+=gap*(.7+r()*.6)){k.lineWidth=w0*(.6+r()*.8);k.beginPath();k.moveTo(55+r()*15,y);k.lineTo(145,y+r()*14-7);k.stroke()}
 }
 if(ph.pat==="M"){const n=Math.round((8+ph.dens*14)*(1+r()*.3)),rad=3.5+ph.size*3.6;
  for(let i=0;i<n;i++){k.beginPath();const a=rad*(.55+r()*.9);k.ellipse(70+r()*500,10+r()*400,a,a*(.7+r()*.5),r()*3,0,7);k.fill()}}
 if(ph.pat==="B"){const cx=310+(r()-.5)*170,cy=215+(r()-.5)*90,p1=r()*6,p2=r()*6;
  k.save();k.translate(cx,cy);k.rotate(r()*Math.PI);k.beginPath();k.moveTo(-800,0);
  for(let x=-800;x<=800;x+=16)k.lineTo(x,9*Math.sin(x/37+p1)+5*Math.sin(x/13+p2));
  k.lineTo(800,900);k.lineTo(-800,900);k.closePath();k.fill();k.restore()}
 if(c.legend){const L=c.legend;let g;
  const st=(x,y,z,col)=>{k.fillStyle=col;k.beginPath();k.moveTo(x,y-z);k.lineTo(x+z*.25,y-z*.25);k.lineTo(x+z,y);k.lineTo(x+z*.25,y+z*.25);k.lineTo(x,y+z);k.lineTo(x-z*.25,y+z*.25);k.lineTo(x-z,y);k.lineTo(x-z*.25,y-z*.25);k.closePath();k.fill()};
  if(L==="Findus"){g=k.createLinearGradient(0,0,0,430);g.addColorStop(0,"#ffe34a");g.addColorStop(.5,"#ff9a1a");g.addColorStop(1,"#e0301e")}
  else if(L==="Katten Jansson"){g=k.createLinearGradient(0,0,640,430);g.addColorStop(0,"#8a45f0");g.addColorStop(.5,"#3b2fa8");g.addColorStop(1,"#0e1a5c")}
  else if(L==="Santas little helper"){g=k.createLinearGradient(0,0,640,0);g.addColorStop(0,"#d62828");g.addColorStop(.42,"#d62828");g.addColorStop(.58,"#2e9e3a");g.addColorStop(1,"#2e9e3a")}
  else if(L==="Guldkatten"){g=k.createLinearGradient(0,0,640,430);g.addColorStop(0,"#fff1a8");g.addColorStop(.3,"#d4a017");g.addColorStop(.55,"#fff1a8");g.addColorStop(.8,"#b8860b");g.addColorStop(1,"#ffe680")}
  else{g=k.createRadialGradient(320,215,20,320,215,340);g.addColorStop(0,"#ffffff");g.addColorStop(.55,"#c9d6f5");g.addColorStop(1,"#6f7fc4")}
  k.fillStyle=g;k.fillRect(0,0,640,430);
  if(L==="Findus"){k.fillStyle="rgba(255,244,140,.6)";for(let i=0;i<22;i++){const x=60+r()*500,y=120+r()*310,h=40+r()*50;k.beginPath();k.moveTo(x,y);k.quadraticCurveTo(x-14,y-h*.5,x+(r()-.5)*12,y-h);k.quadraticCurveTo(x+14,y-h*.5,x,y);k.fill()}}
  else if(L==="Katten Jansson"){for(let i=0;i<70;i++)st(60+r()*500,10+r()*410,1.5+r()*5,"#fff")}
  else if(L==="Santas little helper"){k.fillStyle="#fff";for(let i=0;i<40;i++){k.beginPath();k.arc(60+r()*500,10+r()*410,1.5+r()*3,0,7);k.fill()}}
  else if(L==="Guldkatten"){for(let i=0;i<45;i++)st(60+r()*500,10+r()*410,2+r()*7,"#fffbe0")}
  else{k.fillStyle="rgba(111,127,196,.35)";for(let i=0;i<28;i++){k.beginPath();k.arc(60+r()*500,10+r()*410,3+r()*11,0,7);k.fill()}}
 }
if(c.surp==="regn"){const rc=["#ff2020","#ff8a10","#ffe600","#20d030","#10c8d0","#2050ff","#a030ff"];rc.forEach((col,i)=>{k.fillStyle=col;k.fillRect(0,i*62,640,63)})}
 if(c.surp==="pepp"){k.strokeStyle="#fff";k.fillStyle="#fff";k.lineWidth=4;k.lineCap="round";
  for(const x of [183,267,437,460]){k.beginPath();for(let i=0;i<5;i++)k.lineTo(x+(i%2?9:-9),325+i*14);k.stroke()}
  for(let i=0;i<9;i++){k.beginPath();k.arc(160+r()*300,190+r()*100,4,0,7);k.fill()}}
 if(ph.paws){k.fillStyle="#fff";for(const p of [[183,388],[267,384],[437,386],[460,384]]){k.beginPath();k.ellipse(p[0],p[1]-4,29,26,0,0,7);k.fill()}}
 if(ph.tip){k.fillStyle="#fff";k.beginPath();k.ellipse(96,26,24,28,0,0,7);k.fill()}
 k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation="destination-in";k.drawImage(MASK,0,0);
 ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H);ctx.drawImage(L,0,0);
 const dk=(ph.base[0]*.3+ph.base[1]*.59+ph.base[2]*.11)<70;
 if(dk){ctx.fillStyle="#bdbdbd";ctx.beginPath();ctx.ellipse(473*s,152*s,27*s,19*s,0,0,7);ctx.fill();ctx.fillStyle="#f0d34a"}else ctx.fillStyle="#fff";
 for(const [ei,e] of [[450,119],[497,119]].entries()){if(c.surp==="olika")ctx.fillStyle=ei?"#f0c030":"#3aa0ff";ctx.beginPath();ctx.arc(e[0]*s,e[1]*s,13*s,0,7);ctx.fill()}
 ctx.fillStyle="#f2b8c0";ctx.beginPath();ctx.arc(474*s,140*s,6*s,0,7);ctx.fill();
 ctx.globalCompositeOperation="multiply";ctx.drawImage(OUT,0,0);
 if(c.legend){ctx.globalCompositeOperation="source-over";ctx.fillStyle="#f2b800";for(let i=0;i<18;i++){const x=r()*W,y=r()*H,z=(5+r()*9)*s;ctx.beginPath();ctx.moveTo(x,y-z);ctx.lineTo(x+z*.3,y-z*.3);ctx.lineTo(x+z,y);ctx.lineTo(x+z*.3,y+z*.3);ctx.lineTo(x,y+z);ctx.lineTo(x-z*.3,y+z*.3);ctx.lineTo(x-z,y);ctx.lineTo(x-z*.3,y-z*.3);ctx.closePath();ctx.fill()}}
 if(c.legend==="Santas little helper"){ctx.globalCompositeOperation="source-over";ctx.save();ctx.scale(s,s);
  ctx.fillStyle="#d42a2a";ctx.strokeStyle="#222";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(430,72);ctx.quadraticCurveTo(470,20,540,32);ctx.quadraticCurveTo(515,50,512,72);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle="#fff";ctx.beginPath();ctx.ellipse(471,74,43,9,-0.05,0,7);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.arc(543,31,9,0,7);ctx.fill();ctx.stroke();ctx.restore()}
 if(c.surp==="pixel"){const pw=64,ph2=Math.round(64*H/W),sc=document.createElement("canvas");sc.width=pw;sc.height=ph2;sc.getContext("2d").drawImage(cv,0,0,pw,ph2);
  ctx.globalCompositeOperation="source-over";ctx.imageSmoothingEnabled=false;ctx.drawImage(sc,0,0,pw,ph2,0,0,W,H)}
 return cv.toDataURL("image/jpeg",.88);
}
const pic=c=>c.surp==="kam"?draw(c):(IMG[c.id]||(IMG[c.id]=draw(c)));

/* Vyer */
const INFO={H:"Kroppens färg. Kattens två alleler (färger) är en från varje förälder, och färgen blir ett snitt av dem.",K:"Färgen på ränder och fläckar, och på den andra halvan hos tvåfärgade katter. Ärvs som grundfärgen. Ligger den för nära grundfärgen ändras den så att den syns.",P:"T = randig, M = fläckig, B = tvåfärgad (halva katten i en färg och andra halvan i en annan, gränsen slumpas), S = enfärgad. Den första bokstaven i ordningen T, M, B, S visar sig. De andra kan gå vidare till ungarna.",S1:"Mönstrets storlek. g = grova ränder och stora fläckar, k = smala ränder och små fläckar. Fler g ger större mönster.",T1:"Mönstrets täthet. m = många, f = få. Fler m ger tätare ränder och fler fläckar.",N1:"Små gener som ljusar (h) eller mörkar (l) färgen. Fler h ger en ljusare katt och fler l en mörkare."};
INFO.Z="Mycket sällsynt. s = äkta svart, v = äkta vit, n = vanlig. Två s ger helsvart och två v helvit. En s och en v ger en slumpad svart, vit eller grå katt. Anlaget uppstår sällan hos avlade ungar, lättare i vissa släkter, ärvs inte alltid vidare, och äkta svarta och vita katter får mindre kullar.";
INFO.PW="Strumpor: W ger vita tassar. Ärvs dominant, så en W räcker.";INFO.TT="Vit svansspets: W ger en vit spets på svansen. Ärvs dominant.";
INFO.S2=INFO.S1;INFO.T2=INFO.T1;INFO.N2=INFO.N1;INFO.N3=INFO.N1;
const nm=c=>esc(c.name);
const sexTxt=c=>c.sex==="female"?"Tjej":"Kille";
const desc=c=>{const p=pheno(c);return p.type+", "+p.color};
function nav(){
 const tabs=[["list","Mina katter"],["mate","Para"+(S.pend.length?" ("+S.pend.length+" väntar)":"")],["find","Avelspartner"],["proj","Projekt"],["book","Upptäckarbok"]].map(([v,x])=>`<button data-a="view" data-v="${v}" class="${S.view===v?"on":""}">${x}</button>`).join("");
 document.getElementById("nav").innerHTML=`<div class="tabs">${tabs}</div><div class="acts"><button class="help${S.view==="faq"?" on":""}" data-a="view" data-v="faq">? Så funkar det</button><button class="add" data-a="add">+ Ny slumpkatt</button></div>`}
function helpBanner(){return !S.seenFaq&&S.view!=="faq"?`<div class="box" style="background:#d9ebff;border-color:#1a5fb4"><b>Ny här?</b> Börja med <span class="lnk" data-a="view" data-v="faq">Så funkar det</span>. <span class="lnk" data-a="hideHelp">Dölj</span></div>`:""}
function banner(){if(S.note&&!S.note.id)return `<div class="box" style="background:#fff3b0;border-color:#d9b400"><b>${esc(S.note.text)}</b></div>`;const c=S.note&&byId(S.note.id);return c?`<div class="box" style="background:#fff3b0;border-color:#d9b400"><div class="cat" data-a="open" data-id="${c.id}"><img src="${pic(c)}" alt=""><div><b>${esc(S.note.text)}</b><br>Tryck för att se katten.</div></div></div>`:""}
function found(){return S.disc}
function record(c){const p=pheno(c),k=p.color+"|"+p.type;
 if(p.color!=="legend"&&!["regnbåge","kameleont","pepparkaka"].includes(p.color)){if(c.motherId)S.disc[k]="b";else if(!S.disc[k])S.disc[k]="u"}
 if(c.motherId){if(c.legend)S.bd[c.legend]=true;if(c.surp)S.bd["s_"+c.surp]=true;if(p.tb)S.bd[p.tb]=true;if(p.prim)S.bd[p.prim]=true;
  for(const q of S.proj)if(!q.done&&pmatch(q,c))q.done={id:c.id,name:c.name}}}
function release(ids){for(const id of ids){const c=byId(id);if(!c)continue;S.gone[id]={name:c.name,sex:c.sex,color:pheno(c).color,motherId:c.motherId,fatherId:c.fatherId}}
 S.cats=S.cats.filter(c=>!ids.includes(c.id));S.proj.forEach(p=>p.cats=p.cats.filter(x=>!ids.includes(x.id)));
 if(ids.includes(S.m))S.m="";if(ids.includes(S.f))S.f="";if(ids.includes(S.fc))S.fc="";save()}
function repCat(color,type){
 const pa={Randig:"T",Fläckig:"M",Tvåfärgad:"B",Enfärgad:"S"}[type];
 const sp=color==="helsvart"?["s","s"]:color==="helvit"?["v","v"]:["n","n"];
 const hc=color==="helsvart"||color==="helvit"?"svart":color;
 return {id:"rep",g:{H:[hc,hc],K:[hc,hc],P:[pa,pa],S1:["g","k"],S2:["g","k"],T1:["m","f"],T2:["m","f"],N1:["h","l"],N2:["h","l"],N3:["h","l"],Z:sp,PW:["o","o"],TT:["o","o"]},seed:(color+type).split("").reduce((a,ch)=>a*31+ch.charCodeAt(0)|0,7)};
}
function repPic(color,type){const k="rep|"+color+"|"+type;return IMG[k]||(IMG[k]=draw(repCat(color,type)))}
function silPic(){if(IMG.sil)return IMG.sil;const W=OUT.naturalWidth,H=OUT.naturalHeight,cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,W,H);
 const L=document.createElement("canvas");L.width=W;L.height=H;const k=L.getContext("2d");k.fillStyle="#b7bfae";k.fillRect(0,0,W,H);k.globalCompositeOperation="destination-in";k.drawImage(MASK,0,0);
 x.drawImage(L,0,0);x.globalCompositeOperation="multiply";x.drawImage(OUT,0,0);return IMG.sil=cv.toDataURL("image/jpeg",.8)}
function litterBadges(ks){const ph=ks.map(pheno),n=ks.length,out=[],u=a=>new Set(a).size,col=ph.map(p=>p.color),ty=ph.map(p=>p.type);
 if(u(col)>=4)out.push(["kRegn","Regnbågsfamiljen"]);
 if(u(ty)===4)out.push(["kLott","Mönsterlotteriet"]);
 const cnt={};ph.forEach(p=>{const k=[p.color,p.type,p.shade].join("|");cnt[k]=(cnt[k]||0)+1});
 if(Object.values(cnt).some(v=>v>=4))out.push(["kFyr","Fyrtal"]);
 const byC={};ph.forEach(p=>{(byC[p.color]=byC[p.color]||[]).push(p.type)});
 if(Object.values(byC).some(a=>a.length>=4&&u(a)===4))out.push(["kEn","En av varje"]);
 if(n>=4&&u(col)===n&&u(ty)===n)out.push(["kPerf","Den perfekta blandningen"]);
 return out.filter(o=>!S.bd[o[0]]).map(o=>{S.bd[o[0]]=true;return o[1]})}
function xmasCheck(){if(XM&&!S.bd.tre&&S.cats.filter(c=>pheno(c).color==="brun").length>=3){S.bd.tre=true;return "Tre gubbar! Nu har du tre bruna katter i huset, som i pepparkakssången. Ett julmärke är ditt."}return ""}
function twinCheck(){const g={};for(const c of S.cats){const p=pheno(c),k=[p.color,p.type,p.shade,p.size,p.dens].join("|"),gt=Object.keys(GENES).map(x=>geno(c,x)).join(",");(g[k]=g[k]||new Set()).add(gt);if(g[k].size>1){S.bd.twins=true;return}}}
function badges(){
 const D=S.disc,C=Object.keys(PAL),TY=["Enfärgad","Randig","Fläckig","Tvåfärgad"],has=(c,x)=>!!D[c+"|"+x],g=[],k=[],j=[];
 const grp=a=>a.map(x=>[x,!!S.bd[x]]),lst=a=>a.map(p=>p[0]+(p[1]?" (klar)":"")).join(", "),pr=grp(["röd","gul","blå"]),se=grp(["orange","grön","lila"]);
 g.push(["Helsvart",!!S.bd.svart,"Avla fram en äkta svart katt."],["Helvit",!!S.bd.vit,"Avla fram en äkta vit katt."],
  ["Primärfärger",pr.every(p=>p[1]),"Avla fram en renodlad röd, gul och blå katt: "+lst(pr)+"."],
  ["Sekundärfärger",se.every(p=>p[1]),"Avla fram en renodlad orange, grön och lila katt: "+lst(se)+"."]);
 for(const x of TY){const n=C.filter(c=>has(c,x)).length;g.push([x+" garderob",n===C.length,"Ha en "+x.toLowerCase()+" katt i alla 12 vanliga färger ("+n+" av 12)."])}
 const rb=["röd","orange","gul","grön","blå","lila"].filter(c=>TY.some(x=>has(c,x))).length;
 g.push(["Regnbågen",rb===6,"Ha katter i röd, orange, gul, grön, blå och lila ("+rb+" av 6)."]);
 const best=Math.max(...C.concat(["helsvart","helvit"]).map(c=>TY.filter(x=>has(c,x)).length));
 g.push(["Alla fyra mönster",best===4,"Ha alla fyra mönster i samma färg ("+best+" av 4)."]);
 const nb=Object.values(D).filter(v=>v==="b").length,nd=Object.keys(D).length;
 [[10,"I"],[25,"II"],[50,"III"]].forEach(a=>g.push(["Genetikern "+a[1],nb>=a[0],"Avla fram "+a[0]+" olika kombinationer av färg och mönster ("+Math.min(nb,a[0])+" av "+a[0]+")."]));
 g.push(["Konstnären",artUnlocked()||!!S.bd.artcat,"Avla fram alla 56 utseenden ("+nb+" av 56)."],["Hela boken",nd>=56,"Upptäck alla 56 utseenden ("+nd+" av 56)."],["Dolda skillnader",!!S.bd.twins,"Ha två katter som ser exakt likadana ut men har olika gener."]);
 for(const n of ["Findus","Katten Jansson"])g.push([S.bd[n]?"Legend: "+n:"Hemligt märke",!!S.bd[n],"Något mycket, mycket sällsynt."]);
 for(const n of ["Guldkatten","Månkatten"])if(S.bd[n])g.push(["Legend: "+n,true,""]);
 k.push(["Regnbågsfamiljen",!!S.bd.kRegn,"En kull med minst 4 olika färger."],["Mönsterlotteriet",!!S.bd.kLott,"En kull där alla fyra mönster finns."],["Fyrtal",!!S.bd.kFyr,"En kull med fyra ungar med exakt samma utseende."],["En av varje",!!S.bd.kEn,"En kull med fyra ungar i samma färg men olika mönster."],["Den perfekta blandningen",!!S.bd.kPerf,"En kull där alla ungar har olika färg och mönster."]);
 const s=[];for(const a of [["olika","Olikögd"],["pixel","Pixelkatt"],["regn","Regnbågskatt"],["kam","Kameleont"]])s.push([S.bd["s_"+a[0]]?"Överraskning: "+a[1]:"Hemligt märke",!!S.bd["s_"+a[0]],"Något oväntat i en kull."]);
 j.push([S.bd.s_pepp?"Julöverraskning: Pepparkakskatten":"Hemligt julmärke",!!S.bd.s_pepp,"Något som bara dyker upp i juletid."],[S.bd.tre?"Tre gubbar":"Hemligt julmärke",!!S.bd.tre,"Något som hör julen till."]);
 const sa=!!S.bd["Santas little helper"];j.push([sa?"Legend: Santas little helper":"Hemligt julmärke",sa,"Något som bara dyker upp i juletid."]);
 return {g,k,s,j}}
function bookView(){const f=found(),types=["Enfärgad","Tvåfärgad","Randig","Fläckig"];
 const n=Object.keys(f).length,b=Object.values(f).filter(v=>v==="b").length,sw={helsvart:"#000",helvit:"#fff"};
 const book=`<div class="box" style="border:3px solid #2f6b9e"><h2 class="hd hd-book">Upptäckarbok${n>=56?" <span style=\"color:#ffd95a\">★</span>":""}</h2><p class="small"><span style="border:2px dashed #d9a400;background:#fff8d6;padding:1px 6px">Upptäckt</span> du har haft en katt med utseendet. <span style="border:3px solid #2e8b2e;background:#dff3d8;padding:1px 6px"><b>Bekräftad</b></span> du har avlat fram en kattunge med utseendet. Grå siluett: ännu inte funnen. Hittills ${n} av 56 upptäckta och ${b} bekräftade.</p>
 <div style="overflow-x:auto"><table><tr><th>Färg</th>${types.map(x=>`<th>${x}${ALLC().every(c=>f[c+"|"+x])?" <span style=\"color:#d9a400\">★</span>":""}</th>`).join("")}</tr>${ALLC().map(c=>`<tr><td><span style="display:inline-block;width:12px;height:12px;background:${sw[c]||PAL[c]};border:1px solid #000"></span> ${c}${types.every(x=>f[c+"|"+x])?" <span style=\"color:#d9a400\">★</span>":""}</td>${types.map(x=>{const s=f[c+"|"+x];const st=s==="b"?"border:3px solid #2e8b2e;background:#dff3d8":s==="u"?"border:2px dashed #d9a400;background:#fff8d6":"border:2px solid #c9c9c9;background:#eee";
  return `<td style="${st};text-align:center;padding:3px"><img src="${s?repPic(c,x):silPic()}" style="width:80px;height:auto;display:block;margin:0 auto" alt=""><div class="small">${s==="b"?"<b>Bekräftad</b>":s==="u"?"Upptäckt":"Okänd"}</div></td>`}).join("")}</tr>`).join("")}</table></div></div>`;
 const B=badges(),gr=l=>`<div class="badges">${l.map(x=>`<div class="badge${x[1]?" got":""}"><b>${x[0]}</b><br><span class="small">${x[1]?"Uppnått!":x[2]}</span></div>`).join("")}</div>`;
 const bad=`<div class="box" style="border:3px solid #b8860b"><h2 class="hd hd-badge">Märken</h2><h3 class="sub">Katter och genetik</h3>${gr(B.g)}<h3 class="sub">Kullar</h3>${gr(B.k)}<h3 class="sub">Överraskningar</h3>${gr(B.s)}${XM||B.j.some(x=>x[1])?`<h3 class="sub">Jul</h3>${gr(B.j)}`:""}</div>`;
 const artBox=S.bd.artcat?"":artUnlocked()?`<div class="box art"><b>Konstnärens atelje är öppet!</b> Du har avlat fram alla utseenden. Som belöning får du designa en egen katt. <button class="btn" data-a="view" data-v="atelje">Öppna ateljén</button></div>`:"";
 return artBox+book+bad+logView()}
const pmatch=(p,c)=>(!p.tt||pheno(c).type===p.tt)&&(!p.tc||pheno(c).color===p.tc);
function projCard(p){
 const goal=[p.tc,p.tt&&p.tt.toLowerCase()].filter(Boolean).join(", ")||"inget särskilt mål";
 const done=p.done;
 return `<div class="box"><b>${esc(p.name)}</b> <span class="small">Mål: ${goal}</span>${done?`<div style="background:#dff3d8;border:1px solid #2e8b2e;padding:4px;margin:4px 0">Klart! ${byId(done.id)?`<span class="lnk" data-a="open" data-id="${done.id}">${esc(done.name)}</span>`:esc(done.name)} uppfyller målet.</div>`:""}
 ${p.cats.length?p.cats.map(x=>{const c=byId(x.id);return c?`<div class="cat"><input type="checkbox" id="pc_${p.id}_${c.id}"${(S.ps[p.id]||{})[c.id]?" checked":""}><img src="${pic(c)}" alt="" data-a="open" data-id="${c.id}"><div><b>${c.fav?"★ ":""}${nm(c)}</b> (${sexTxt(c)}, ${desc(c)})<br><input type="text" id="pn_${p.id}_${c.id}" value="${esc(x.note||"")}" placeholder="Anteckning" size="22"><br><span class="lnk" data-a="mateWith" data-id="${c.id}">Para</span> &middot; <span class="lnk" data-a="projRm" data-p="${p.id}" data-id="${c.id}">Ta bort</span></div></div>`:""}).join(""):'<div class="small">Inga kandidater än.</div>'}
 ${p.cats.length>1?`<p><button class="btn" data-a="projPair" data-p="${p.id}">Para markerade</button> <span class="small">Markera en tjej och en kille.</span></p>`:""}<div class="small"><span class="lnk" data-a="projDel" data-p="${p.id}">Radera projektet</span></div></div>`}
function projView(){const o=(v,x)=>`<option value="${v}">${x}</option>`;
 return `<div class="box"><h2 style="margin-top:0">Avelsprojekt</h2><p class="small">Ett projekt är ett mål, till exempel en viss färg och typ. Lägg katter du vill testa som kandidater med knappen Lägg i projekt på en katts sida.</p>
 <p><input type="text" id="pnm" placeholder="Namn på projekt" size="16"> <select id="ptt">${o("","Valfri typ")}${["Enfärgad","Tvåfärgad","Randig","Fläckig"].map(x=>o(x,x)).join("")}</select> <select id="ptc">${o("","Valfri färg")}${ALLC().map(x=>o(x,x)).join("")}</select> <button class="btn" data-a="newProj">Skapa</button></p></div>${S.proj.map(projCard).join("")}`}
function logStats(){const kids=S.log.reduce((s,e)=>s+e.kids.length,0),leg=S.log.reduce((s,e)=>s+e.kids.filter(k=>["Findus (","Katten Jansson (","Guldkatten (","Månkatten (","Santas little helper ("].some(n=>k.startsWith(n))).length,0);
 return S.log.length?`<p class="small"><b>Statistik:</b> ${S.log.length} kullar och ${kids} födda ungar, varav ${leg} legendariska. Kullar från innan dagboken fanns räknas inte med.</p>`:""}
function logView(){return `<details class="box"><summary style="cursor:pointer"><b>Avelsdagbok</b> <span class="small">(${S.log.length} parningar)</span></summary>${logStats()}${S.log.length?[...S.log].reverse().map(e=>`<p><b>${e.t.slice(0,10)}</b> ${esc(e.m)} och ${esc(e.f)} fick ${e.kids.length} ungar: ${e.kids.map(esc).join(", ")}.${e.fin.length?`<br><b>Nytt fynd:</b> ${e.fin.join(", ")}`:""}</p>`).join(""):"Inga parningar än."}</details>`}
function exportCode(){return "DJURNU1:"+btoa(unescape(encodeURIComponent(JSON.stringify({cats:S.cats,n:S.n,log:S.log,proj:S.proj,pend:S.pend,gone:S.gone,disc:S.disc,bd:S.bd,pit:S.pit,sf:2}))))}
function backupView(){return `<div class="box"><h2 style="margin-top:0">Säkerhetskopia</h2>
 <p>Spara koden nedan på ett säkert ställe, till exempel i en anteckningsapp eller i ett mejl till dig själv. Klistra in den längre ner för att få tillbaka katterna, till exempel på en annan enhet.</p>
 <p><b>Spara</b></p><textarea id="bk" readonly rows="5" style="width:100%">${exportCode()}</textarea>
 <p><button class="btn" data-a="bkCopy">Kopiera koden</button></p>
 <p><b>Återställ</b></p><textarea id="bi" rows="5" style="width:100%" placeholder="Klistra in koden här">${esc(S.bi||"")}</textarea>
 <p><button class="btn" data-a="bkImport">${S.bkc?"Säker? Det ersätter alla dina nuvarande katter":"Återställ från kod"}</button></p>
 <div><b>${esc(S.bkmsg||"")}</b></div></div>`}
const artUnlocked=()=>FORCE==="#konstnar"||Object.values(S.disc).filter(v=>v==="b").length>=56;
function artGenes(a,real){
 const order=GENES.P.a,i=order.indexOf(a.pat),rnd=x=>x[real?Math.floor(Math.random()*x.length):0],p2=rnd(order.slice(i));
 const pair=(n,hi,lo)=>n>=2?[hi,hi]:n===1?[hi,lo]:[lo,lo],sz=+a.size,de=+a.dens;
 const dom=on=>on?["W",real&&Math.random()<.5?"W":"o"]:["o","o"];
 return {H:[a.col,a.col],K:[a.mark,a.mark],P:[a.pat,p2],S1:pair(Math.min(2,sz),"g","k"),S2:pair(Math.max(0,sz-2),"g","k"),T1:pair(Math.min(2,de),"m","f"),T2:pair(Math.max(0,de-2),"m","f"),N1:["h","l"],N2:["h","l"],N3:["h","l"],Z:["n","n"],PW:dom(a.paws),TT:dom(a.tip)}}
function ateljeView(){const a=S.at,o=(v,x,cur)=>`<option value="${v}"${String(cur)===String(v)?" selected":""}>${x}</option>`;
 const cols=Object.keys(PAL),pv=draw({id:"artprev",g:artGenes(a,false),seed:4242,sex:a.sex,art:true}),num=(id,cur)=>`<select id="${id}">${[0,1,2,3,4].map(n=>o(n,n,cur)).join("")}</select>`;
 return `<p><span class="lnk" data-a="view" data-v="book">&laquo; Tillbaka</span></p><div class="box art"><h2 style="margin-top:0">Konstnärens atelje</h2><p class="small">Designa din egen katt. Utseendet blir precis som du väljer, men de dolda anlagen slumpas. Du kan bara skapa en.</p>
 <img class="big" src="${pv}" alt="">
 <p>Namn: <input type="text" id="at_name" value="${esc(a.name)}" placeholder="Valfritt" size="12"> Kön: <select id="at_sex">${o("female","Tjej",a.sex)}${o("male","Kille",a.sex)}</select></p>
 <p>Grundfärg: <select id="at_col">${cols.map(c=>o(c,c,a.col)).join("")}</select> Teckningsfärg: <select id="at_mark">${cols.map(c=>o(c,c,a.mark)).join("")}</select></p>
 <p>Mönster: <select id="at_pat">${o("T","Randig",a.pat)}${o("M","Fläckig",a.pat)}${o("B","Tvåfärgad",a.pat)}${o("S","Enfärgad",a.pat)}</select></p>
 <p>Storlek: ${num("at_size",a.size)} Täthet: ${num("at_dens",a.dens)} <span class="small">(0 till 4)</span></p>
 <p><label><input type="checkbox" id="at_paws"${a.paws?" checked":""}> Strumpor</label> <label><input type="checkbox" id="at_tip"${a.tip?" checked":""}> Vit svansspets</label></p>
 <p><button class="btn" data-a="artMake">${S.artc?"Säker? Du kan bara skapa en katt":"Skapa katten"}</button></p></div>`}
function faqView(){const q=(a,b)=>`<details style="border-bottom:1px dotted var(--line);padding:6px 0"><summary style="cursor:pointer"><b>${a}</b></summary><p>${b}</p></details>`;
 return `<div class="box"><h2 style="margin-top:0">Så funkar det</h2>`+[
 q("Vad är det här?","En liten avelssida där du parar virtuella katter och ser hur färg och mönster ärvs. Målet är att upptäcka så många utseenden som möjligt: 14 färger gånger 4 mönster är 56."),
 q("Hur funkar generna?","Varje katt har två anlag för varje egenskap, ett från mamman och ett från pappan. Ibland syns bara det ena. Det andra kan ändå gå vidare till ungarna, så två katter kan få en unge som inte liknar någon av dem. Under “Visa gener” på en katts sida ser du anlagen."),
 q("Hur bestäms färgen?","Grundfärgen blandas av de två färganlagen som målarfärg: gult och blått blir grönt, rött och gult blir orange och rött och blått blir lila. Färger som ligger mitt emot varandra, som rött och grönt, blir gråa eller bruna. Teckningsfärgen är en egen gen för ränder, fläckar och den andra halvan hos tvåfärgade katter. Små nyansgener gör katten lite ljusare eller mörkare, och därför kan syskon se olika ut."),
 q("Vilka mönster finns det?","Randig, fläckig, tvåfärgad och enfärgad. Randig visar sig före fläckig, som visar sig före tvåfärgad, och enfärgad kommer sist. Därför kan två randiga katter få en fläckig unge. Två andra gener styr hur stora och täta ränderna och fläckarna blir. Tvåfärgade katter har hälften av kroppen i varje färg, och var gränsen går slumpas."),
 q("Vad är dolda anlag?","Anlag som katten bär på men inte visar. Du kan bara ta reda på dem genom att avla: ju fler ungar en katt får, desto mer vet du."),
 q("Finns det äkta svarta och vita katter?","Ja, men de är mycket sällsynta och du får själv lista ut hur de uppstår. De ger märken i Upptäckarboken."),
 q("Hur parar jag katter?","Gå till Para, välj en mamma och en pappa och tryck på Para. Du kan också använda “Para den här katten” på en katts sida. Du får 2–5 ungar."),
 q("Vad händer med kullen?","Du bockar i de ungar du vill behålla, och resten släpps. Alla utseenden räknas ändå som upptäckta. Du måste hantera kullen innan du kan para igen."),
 q("Varför max 100 katter?","För att du ska behöva välja vilka anlag du tar med dig. Du kan släppa katter utan att förlora dina fynd, för Upptäckarboken, märkena och avklarade projekt sparas permanent. En släppt katt finns kvar i stamtavlan som “släppt”."),
 q("Vad betyder Upptäckt och Bekräftad?","Upptäckt betyder att du har haft en katt med utseendet, till exempel en slumpkatt. Bekräftad betyder att du har avlat fram en kattunge med utseendet."),
 q("Vad betyder Ensam i sitt slag?","Katten är den enda i din samling med sitt utseende. Tänk dig för innan du släpper den: fyndet finns kvar i boken, men du har inte längre anlagen för att få fram utseendet igen."),
 q("Vad används stjärnor och projekt till?","Stjärnan markerar katter du vill komma ihåg. Ett avelsprojekt är ett mål, till exempel blå och randig. Du lägger kandidater i projektet, skriver anteckningar och går direkt till parning. Projektet markeras som klart när du har avlat fram målet."),
 q("Vad gör Avelspartner?","Du väljer en katt och ett mål och får en grov fingervisning om vilka partners som är värda att testa: Osannolik, Möjlig eller Lovande. Resten får du prova dig fram till."),
 q("Hur sparas mina katter?","I webbläsaren du använder just nu. De följer inte med till en annan telefon, dator eller webbläsare, och de försvinner om du rensar webbläsardata. Under Mina katter, längst ner, finns Säkerhetskopia där du kan spara en kod och återställa från den.")
 ].join("")+`</div>`}
function render(){nav();const m=document.getElementById("main");let h;
 if(S.view==="list")h=listView();
 else if(S.view==="mate")h=mateView();
 else if(S.view==="find")h=findView();
 else if(S.view==="book")h=bookView();
 else if(S.view==="log")h=logView();
 else if(S.view==="proj")h=projView();
 else if(S.view==="faq")h=faqView();
 else if(S.view==="backup")h=backupView();
 else if(S.view==="atelje")h=ateljeView();
 else h=catView(byId(S.sel));
 m.innerHTML=helpBanner()+banner()+h;S.cel=false;if(S.view==="list")fill();
}
function opt(v,t,cur){return `<option value="${v}"${cur===v?" selected":""}>${t}</option>`}
function listView(){return `<div class="box"><div class="row">
 <label>Namn börjar på <input type="text" id="fq" size="6" value="${esc(S.q)}"></label>
 <label>Kön <select id="fs">${opt("","Alla",S.sex)}${opt("male","Kille",S.sex)}${opt("female","Tjej",S.sex)}</select></label>
 <label>Typ <select id="ft">${opt("","Alla",S.type)}${["Enfärgad","Tvåfärgad","Randig","Fläckig"].map(t=>opt(t,t.replace("ad","ade"),S.type)).join("")}</select></label>
 <label>Färg <select id="fcl">${opt("","Alla",S.col)}${[...new Set(S.cats.map(c=>pheno(c).color))].sort().map(x=>opt(x,x,S.col)).join("")}</select></label>
 <label>Sortering <select id="fo">${opt("age","Ålder: äldst först",S.sort)}${opt("ageD","Ålder: yngst först",S.sort)}${opt("name","Namn",S.sort)}${opt("color","Färg",S.sort)}</select></label>
 <label><input type="checkbox" id="fv"${S.favO?" checked":""}> Bara favoriter</label>
 <label><input type="checkbox" id="fp"${S.pics?" checked":""}> Visa bild</label></div></div><div class="box" id="grid"></div>
 <div class="small">Alla katter sparas i din webbläsare. <span class="lnk" data-a="view" data-v="backup">Säkerhetskopia</span> &middot; <span class="lnk" data-a="reset">${S.reset?"Klicka igen för att radera alla och börja om":"Börja om"}</span></div>`}
function vis(){
 const l=S.cats.filter(c=>(!S.q||c.name.toLowerCase().startsWith(S.q.toLowerCase()))&&(!S.sex||c.sex===S.sex)&&(!S.type||pheno(c).type===S.type)&&(!S.col||pheno(c).color===S.col)&&(!S.favO||c.fav));
 const cmp={age:(a,b)=>a.bornAt<b.bornAt?-1:1,ageD:(a,b)=>a.bornAt<b.bornAt?1:-1,name:(a,b)=>a.name.localeCompare(b.name,"sv"),color:(a,b)=>pheno(a).color.localeCompare(pheno(b).color,"sv")||a.name.localeCompare(b.name,"sv")};
 return l.sort((a,b)=>(b.legend?1:0)-(a.legend?1:0)||cmp[S.sort](a,b));
}
function fill(){
 const l=vis(),show=l.slice(0,S.lim),cnt={};
 for(const c of S.cats){const p=pheno(c),k=p.color+"|"+p.type;cnt[k]=(cnt[k]||0)+1}
 const favs=S.cats.filter(c=>c.fav).length,mkn=Object.values(S.mk).filter(Boolean).length;
 let h=`<div class="small">Du har ${S.cats.length} av ${MAX} katter (${favs} favoriter). Visar ${show.length} av ${l.length}.</div>
 <p><button class="btn" data-a="mkmode">${S.mkm?"Klar med markering":"Markera flera"}</button>${S.mkm?` <button class="btn" data-a="mkall">Markera alla som visas</button> <button class="btn" data-a="relMk">${S.rel==="mk"?"Säker? Släpp "+mkn+" för alltid":"Släpp markerade ("+mkn+")"}</button>`:""}</p>`;
 h+=show.length?show.map(c=>{const p=pheno(c),tag=cnt[p.color+"|"+p.type]===1?` <span class="small">[Ensam i sitt slag]</span>`:"";
  const inner=`${S.pics?`<img src="${pic(c)}" alt="">`:""}<div><b>${c.fav?"★ ":""}${nm(c)}</b>${tag}${c.legend?" <span class=\"small\">[Legend]</span>":""}${p.prim?" <span class=\"small\"><b>["+pl(p)+"]</b></span>":""}${c.surp?" <span class=\"small\"><b>["+SURP[c.surp]+"]</b></span>":""}<br>${sexTxt(c)}<br>${desc(c)}</div>`;
  return S.mkm?`<div class="cat${c.legend?" leg":c.art?" art":""}"><input type="checkbox" id="sl_${c.id}"${S.mk[c.id]?" checked":""}>${inner}</div>`:`<div class="cat${c.legend?" leg":c.art?" art":""}" data-a="open" data-id="${c.id}">${inner}</div>`}).join(""):"Inga katter matchar filtret.";
 if(l.length>show.length)h+=`<p><button class="btn" data-a="more">Visa fler</button></p>`;
 document.getElementById("grid").innerHTML=h;
}
function sel(id,sex,cur){return `<select id="${id}"><option value="">Välj...</option>${S.cats.filter(c=>c.sex===sex).map(c=>`<option value="${c.id}"${cur===c.id?" selected":""}>${nm(c)} (${desc(c)})</option>`).join("")}</select>`}
function mateView(){
 const m=byId(S.m),f=byId(S.f);
 const pv=c=>c?`<div style="width:46%"><img class="big" src="${pic(c)}" alt="" data-a="open" data-id="${c.id}" style="cursor:pointer"><div class="small">${c.sex==="female"?"Mamma":"Pappa"}</div><b class="lnk" data-a="open" data-id="${c.id}">${nm(c)}</b><br>${pheno(c).color}, ${pheno(c).type.toLowerCase()}<div class="small" style="margin-top:4px"><b>Genetisk information</b><br>Mönster: ${pheno(c).type.toLowerCase()} synligt (känt utseende)<br>Dolda anlag: ${S.cats.filter(k=>k.motherId===c.id||k.fatherId===c.id).length>=3?"delvis undersökta":"okänt (ej undersökt)"}</div></div>`:`<div style="width:46%" class="small">Ingen vald</div>`;
 return `<div class="box"><h2 style="margin-top:0">Para två katter</h2>
 <p>Mamma: ${sel("sm","female",S.m)}</p><p>Pappa: ${sel("sf","male",S.f)}</p>
 <div class="row" style="align-items:flex-start">${pv(m)}${pv(f)}</div><p><button class="btn" data-a="breed"${m&&f&&!S.pend.length&&S.cats.length<MAX?"":" disabled"}>Para!</button> <span class="small">${S.pend.length?"Hantera kullen nedan först.":S.cats.length>=MAX?"Inga lediga platser. Släpp några katter först.":""}</span></p></div>
 ${S.finds.length?`<div class="box" style="background:#fff3b0;border-color:#d9b400"><b>Nytt fynd i Upptäckarboken!</b><br>${S.finds.join(" &middot; ")}</div>`:""}${pendBox()}`}
function confetti(){const cols=["#f2b800","#e0301e","#2f7bff","#2fc23a","#a03cff","#ff62b0"];let h="";
 for(let i=0;i<50;i++)h+=`<i style="left:${Math.random()*100}%;background:${cols[i%6]};animation-delay:${(Math.random()*1.2).toFixed(2)}s;animation-duration:${(2+Math.random()*1.5).toFixed(2)}s"></i>`;return h}
function surpBanner(){return S.pend.filter(c=>c.surp).map(c=>`<div class="legbox" style="background:linear-gradient(135deg,#dff0ff,#ffe0f5);border-color:#7a6ad8"><div style="font-size:20px;font-weight:bold">Överraskning!</div>${esc(c.name)} är en ${SURP[c.surp]}.</div>`).join("")}
function legBanner(){const l=S.pend.find(c=>c.legend);return l?`<div class="legbox"><div class="conf">${S.cel?confetti():""}</div><div style="font-size:22px;font-weight:bold">Legendarisk katt!</div>${esc(l.legend)} har fötts i din kull.</div>`:""}
function pendBox(){if(!S.pend.length)return "";const free=MAX-S.cats.length,n=S.pend.filter(c=>S.chk[c.id]).length,cnt={};
 for(const c of S.cats){const p=pheno(c);cnt[p.color+"|"+p.type]=1}
 return `${legBanner()}${surpBanner()}<h2>Ny kull: välj vilka du vill behålla</h2><div class="box"><p class="small">Du har ${free} lediga platser. Katter du inte bockar i släpps när du bekräftar. Alla utseenden räknas ändå som upptäckta.</p><div class="litter">${S.pend.map(c=>{const p=pheno(c);return `<div${c.legend?' class="leg"':""}><img src="${pic(c)}" alt=""><label><input type="checkbox" id="kp_${c.id}"${S.chk[c.id]?" checked":""}> <b>${nm(c)}</b></label><br>${sexTxt(c)}, ${desc(c)}${c.legend?"<br><b>Legendarisk katt!</b>":""}${pheno(c).prim?"<br><b>"+pl(pheno(c))+": "+pheno(c).prim+"</b>":""}${c.isNew?"<br><b>Nytt fynd</b>":""}${!cnt[p.color+"|"+p.type]?'<br><span class="small">Ingen i samlingen har det här utseendet</span>':""}</div>`}).join("")}</div>
 <p><button class="btn" data-a="keepAll">Markera alla</button> <button class="btn" data-a="keep"${n>free?" disabled":""}>Bekräfta (behåll ${n}, släpp ${S.pend.length-n})</button> ${n>free?`<span class="small">För många markerade. Det finns ${free} lediga platser.</span>`:""}</p></div>`}
function findView(){
 const c=byId(S.fc),types=["Enfärgad","Tvåfärgad","Randig","Fläckig"];
 const o=(v,t,cur)=>`<option value="${v}"${cur===v?" selected":""}>${t}</option>`;
 let res="";
 if(c){
  const tg=[S.tc,S.tt&&S.tt.toLowerCase()].filter(Boolean).join(", ");
  const part=S.cats.filter(k=>k.sex!==c.sex).map(k=>{const m=c.sex==="female"?c:k,f=c.sex==="female"?k:c;const so=sim(m,f,200);return {k,so,ch:chance(so,200,S.tt,S.tc)}}).sort((a,b)=>b.ch-a.ch);
  res=part.length?`<div class="box">${part.map(p=>`<div class="cat" data-a="pair" data-id="${p.k.id}"><img src="${pic(p.k)}" alt=""><div><b>${nm(p.k)}</b> (${desc(p.k)})<br>${tg?`Chans för ${tg}: <b>${p.ch<.03?"Osannolik":p.ch<.25?"Möjlig":"Lovande"}</b>`:"Välj vad du vill få för att se vilka som är värda att testa."}</div></div>`).join("")}</div><div class="small">Tryck på en katt för att para.</div>`:"Det finns inga katter av motsatt kön. Lägg till fler med knappen ovan.";
 }
 return `<div class="box"><h2 style="margin-top:0">Hitta avelspartner</h2>
 <p>Katt: <select id="fc"><option value="">Välj katt...</option>${S.cats.map(k=>o(k.id,k.name+" ("+sexTxt(k)+", "+desc(k)+")",S.fc)).join("")}</select></p>
 <p>Jag vill få: <select id="ftt">${o("","Valfri typ",S.tt)}${types.map(x=>o(x,x,S.tt)).join("")}</select> <select id="ftc">${o("","Valfri färg",S.tc)}${ALLC().map(x=>o(x,x,S.tc)).join("")}</select></p>
 <p class="small">Du får bara en grov fingervisning. Resten får du prova dig fram till, för dolda anlag kan ge överraskningar.</p></div>${res}`}
function ped(id,d){const c=byId(id)||(S.gone[id]&&{...S.gone[id],id,gone:true});if(!c)return `<div class="pn empty">okänd</div>`;
 const kids=d>0&&(c.motherId||c.fatherId)?`<div class="pk">${ped(c.motherId,d-1)}${ped(c.fatherId,d-1)}</div>`:"";
 return `<div class="pr"><div class="pn${c.gone?" empty":""}"${c.gone?"":` data-a="open" data-id="${c.id}"`}><b>${nm(c)}</b><br>${c.sex==="female"?"Tjej":"Kille"}, ${c.gone?c.color+" (släppt)":pheno(c).color}</div>${kids}</div>`}
function catView(c){
 if(!c)return "Katten hittades inte.";
 const kids=S.cats.filter(k=>k.motherId===c.id||k.fatherId===c.id);const p=pheno(c);
 return `<p><span class="lnk" data-a="view" data-v="list">&laquo; Tillbaka</span></p><div class="box">
 <img class="big${c.legend?" leg":c.art?" art":""}" src="${pic(c)}" alt="">
 <h2>${nm(c)}${c.legend?" (Legend)":c.art?" (Konstnärens katt)":""}</h2><div class="row"><input type="text" id="rn" value="${esc(c.name)}"><button class="btn" data-a="rename" data-id="${c.id}">Byt namn</button></div>
 <p>${sexTxt(c)}. Född ${c.bornAt.slice(0,10)}.<br>Färg: ${p.color}. Typ: ${p.type}.${p.prim?`<br><b>${pl(p)}: ${p.prim}</b>`:""}${p.paws||p.tip?`<br>Särdrag: ${[p.paws&&"strumpor",p.tip&&"vit svansspets"].filter(Boolean).join(", ")}`:""}${c.surp?`<br><b>Överraskning: ${SURP[c.surp]}</b>`:""}</p>
 <button class="btn" data-a="mateWith" data-id="${c.id}">Para den här katten</button> <button class="btn" data-a="findFor" data-id="${c.id}">Hitta partner</button> <button class="btn" data-a="fav" data-id="${c.id}">${c.fav?"Ta bort stjärna":"Markera med stjärna"}</button> <button class="btn" data-a="relOne" data-id="${c.id}">${S.rel===c.id?"Säker? Släpp för alltid":"Släpp katten"}</button>
 <p>Lägg i projekt: <select id="pj">${S.proj.length?S.proj.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join(""):"<option value=\"\">Inga projekt än</option>"}</select> <button class="btn" data-a="toProj" data-id="${c.id}">Lägg till</button></p>
 <p><span class="lnk" data-a="genes">${S.genes?"Dölj gener":"Visa gener"}</span></p>
 ${S.genes?`<table>${Object.keys(GENES).map(k=>`<tr><td title="${INFO[k]}">${GENES[k].n} <span class="lnk" data-a="tip" data-k="${k}">(?)</span></td><td>${geno(c,k)}</td></tr>${S.tip===k?`<tr><td colspan="2" class="small" style="max-width:300px">${INFO[k]}</td></tr>`:""}`).join("")}</table>`:""}</div>
 <h2>Stamtavla</h2><div class="box" style="overflow-x:auto">${ped(c.id,2)}</div>
 <h2>Avkomma</h2><div class="box">${kids.length?kids.map(k=>`<div class="cat" data-a="open" data-id="${k.id}"><img src="${pic(k)}" alt=""><div><b>${nm(k)}</b><br>${sexTxt(k)}, ${desc(k)}</div></div>`).join(""):"Inga ungar än."}</div>`}

document.addEventListener("click",e=>{
 const t=e.target.closest("[data-a]");if(!t)return;const a=t.dataset.a,id=t.dataset.id;
 if(a==="view"){if(t.dataset.v==="faq"){S.seenFaq=true;save()}S.view=t.dataset.v;S.reset=false;S.note=null;S.rel=false;S.bkmsg="";S.bkc=false}
 else if(a==="open"){S.note=null;S.rel=false;S.sel=id;S.view="cat";window.scrollTo(0,0)}
 else if(a==="add"){if(S.cats.length>=MAX){S.note={text:"Du har inga lediga platser. Släpp några katter först."}}else{const c=founder(Math.random()<.5?"female":"male");S.cats.push(c);record(c);twinCheck();S.note={id:c.id,text:"En ny katt dök upp: "+c.name+" ("+desc(c)+")"};const xm=xmasCheck();if(xm)S.note.text+=" "+xm;save()}window.scrollTo(0,0)}
 else if(a==="more")S.lim+=12;
 else if(a==="mkmode"){S.mkm=!S.mkm;S.mk={};S.rel=false}
 else if(a==="mkall"){vis().slice(0,S.lim).forEach(c=>S.mk[c.id]=true);S.rel=false}
 else if(a==="relMk"){const ids=Object.keys(S.mk).filter(k=>S.mk[k]);if(!ids.length)return;if(S.rel!=="mk")S.rel="mk";else{release(ids);S.mk={};S.rel=false;S.note={text:ids.length+" katter släpptes."}}}
 else if(a==="relOne"){if(S.rel!==id)S.rel=id;else{release([id]);S.rel=false;S.view="list";S.note={text:"Katten släpptes."}}}
 else if(a==="keepAll"){const all=S.pend.every(c=>S.chk[c.id]);S.pend.forEach(c=>S.chk[c.id]=!all)}
 else if(a==="keep"){const kp=S.pend.filter(c=>S.chk[c.id]);if(kp.length>MAX-S.cats.length)return;kp.forEach(c=>S.cats.push(c));S.note={text:"Du behöll "+kp.length+" av "+S.pend.length+" katter."};S.pend=[];S.chk={};twinCheck();const xm=xmasCheck();if(xm)S.note.text+=" "+xm;save()}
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
 else if(a==="breed"){const m=byId(S.m),f=byId(S.f);if(!m||!f||S.pend.length||S.cats.length>=MAX)return;const rare=pheno(m).tb||pheno(f).tb,n=rare?1+Math.floor(Math.random()*3):2+Math.floor(Math.random()*4),before={...S.disc};S.pend=[];S.chk={};
  const shh=x=>[...m.g.H,...f.g.H].filter(a=>a===x).length/4,qs=shh("svart")>=.5,qv=shh("kräm")>=.5,bs=qs?Math.min(.15,.003*S.pit.s):0,bv=qv?Math.min(.15,.003*S.pit.v):0;
  for(let i=0;i<n;i++){const k=kitten(m,f,bs,bv);const x=Math.random();if(XM&&pheno(m).color==="röd"&&pheno(f).color==="röd"&&Math.random()<.03)k.legend="Santas little helper";else if(x<.0001)k.legend=x<.00005?"Guldkatten":"Månkatten";else if(x<.001)k.legend=x<.00055?"Findus":"Katten Jansson";if(k.legend)k.name=k.legend;
  else{const y=Math.random();
   if(XM&&pheno(m).color==="brun"&&pheno(f).color==="brun"&&Math.random()<.05){k.surp="pepp";k.name="Pepparkaka"}
   else if(y<.008)k.surp="olika";else if(y<.013)k.surp="pixel";else if(y<.017)k.surp="regn";else if(y<.020)k.surp="kam"}const p=pheno(k);k.isNew=!k.legend&&!S.disc[p.color+"|"+p.type];S.pend.push(k);record(k)}
  if(S.pend.some(k=>pheno(k).tb==="svart"))S.pit.s=0;else if(qs)S.pit.s++;if(S.pend.some(k=>pheno(k).tb==="vit"))S.pit.v=0;else if(qv)S.pit.v++;
  S.cel=S.pend.some(c=>c.legend);const after=S.disc;S.finds=Object.keys(after).filter(k=>after[k]!==before[k]).map(k=>k.replace("|",", ").toLowerCase());
  litterBadges(S.pend).forEach(x=>S.finds.push("Kullmärke: "+x));
  S.pend.filter(c=>c.surp).forEach(c=>S.finds.push("Överraskning: "+SURP[c.surp]));
  S.log.push({t:new Date().toISOString(),m:m.name,f:f.name,kids:S.pend.map(c=>c.name+" ("+desc(c)+")"),fin:S.finds});save()}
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

function seed(){for(const s of ["female","female","male","male"]){const c=founder(s);S.cats.push(c);record(c)}}
if(EVE){document.body.classList.add("eve");const h1=document.querySelector("h1");if(h1)h1.textContent="God jul! Djur.nu – prototyp"}
const im=new Image();
im.onload=()=>{buildMask(im);if(!load()){seed();save()}render()};
im.src=SRC;
