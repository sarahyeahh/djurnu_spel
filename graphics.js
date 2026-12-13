/* Djur.nu – graphics.js: Bildhantering och rendering */
const SRC="cat.png";
let IMG={},MASK=null,OUT=null;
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