/* CLIMAS and course examples are illustrative. The classroom examples show
   teaching concepts without representing observations from an actual class. */
(()=>{
'use strict';
const {sin,cos,PI}=Math,TAU=PI*2,seed=i=>{const v=Math.sin(i*38.476)*88432;return v-Math.floor(v)};
const dark='#143d32',ink='#163c35',gold='#eab34f',sand='#f6dc9f',lime='#d4eb9c',mint='#8cd8be',white='#fff3d7',coral='#d26a47';
const lerp=(a,b,p)=>a+(b-a)*p,mod=(x,n)=>(x%n+n)%n;
let g,t,a,r,l,f,c,o,tree,txt,ease;
function view(fn){return(ctx,time,art,...args)=>{
 g=ctx;t=time;a=art;({rect:r,line:l,fill:f,circle:c,oval:o,text:txt,tree,ease}=a);
 g.save();g.lineJoin=g.lineCap='round';fn(...args);g.restore()
}}
const bold=(s,x,y,size=25,col=ink,align='left')=>txt(s,x,y,size,col,align,700);
const center=(s,x,y,size,col)=>bold(s,x,y,size,col,'center');
const tint=(x,y,X,Y,...colors)=>{const grad=g.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));return grad};
function local(x,y,z,k,fn){g.save();g.translate(x,y);g.rotate(z);g.scale(k,k);fn();g.restore()}
function ring(x,y,rad,stroke,w=2,start=0,end=TAU){g.beginPath();g.arc(x,y,rad,start,end);g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
function pointer(x,y,d,color,s=12){local(x,y,d,s,()=>f([[.62,0],[-.64,-.5],[-.32,0],[-.64,.5]],color))}
function paper(x,y,w,h){
 r(x+6,y+10,w,h,'#1c291e27',7);r(x+1,y+5,w,h,'#9e8a63',7);r(x,y,w,h,tint(x,y,x+w,y+h,'#fff9dd','#f6e6c6'),7)
}
function pattern(){
 r(0,0,900,680,tint(0,0,900,680,'#123932','#245d4a','#103932'));
 for(let i=0;i<19;i++){
  g.beginPath();g.ellipse(450,340,142+i*30,71+i*26,-.16,0,TAU);g.strokeStyle='#dcebad10';g.lineWidth=1.25;g.stroke()
 }
 for(let j=0;j<102;j++)c(seed(j)*900,seed(j+100)*680,1.2+seed(j+207)*2,'#fff7b92e')
}
const topics=['Floods','Energy','Heat','Health'];
const samples=['Rain floods low streets','Power use rises in summer','Hot days last longer','Heat affects older adults'];
function topic(i,x,y,rad,active){
 c(x+3,y+5,rad+4,'#1131274d');c(x,y,rad+4,active?gold:'#8cab7d');c(x,y,rad+1,ink);
 window.storyArt.climateDetail(g,t,a,x,y,rad-1,i)
}
function evidence(){
 pattern();
 center('Evidence from reports',450,56,39,white);
 for(let i=0;i<4;i++){
  const active=Math.floor(t/2.5)%4===i;
  const x=46+i%2*414,y=104+Math.floor(i/2)*245;
  const q=active?sin(PI*(t%2.5)/2.5):0;
  local(x,y-7*q,0,1,()=>{
   r(9,8,390,217,'#cbb687',10);paper(0,0,390,217);r(19,24,6,34,active?'#d48921':'#94a56c');
   bold(topics[i],40,43,30);
   topic(i,306,84,57,active);
   for(let j=0;j<5;j++)r(24,80+j*13,115+seed(j+11*i)*82,4,'#aea48994',2);
   if(q)r(14,161,360*ease((t%2.5)*1.8),35,'#f2c47095',4);
   bold(samples[i],25,179,22)
  })
 }
 center('Illustrative excerpts',450,633,24,'#c4d9bb')
}
function nlp(){
 pattern();center('Natural language processing',450,54,37,white);
 paper(51,115,462,467);
 bold('Example passages',83,158,27,ink);l([[83,187],[479,187]],'#c1b690',2);
 for(let i=0;i<4;i++){
  const y=236+89*i,q=ease((t-i*2.7)*.87),active=Math.min(3,Math.floor(t/2.7))===i;
  const term=['floods','Power use','Hot days','older adults'][i];
  const piece=samples[i].split(term)[0];
  g.font='700 24px Cambria, Georgia, serif';const x=83+g.measureText(piece).width,w=g.measureText(term).width;
  r(x-3,y-17,(w+6)*q,34,active?'#f6c765':'#c8d5a5',3);
  bold(samples[i],83,y,24);r(83,y+27,260+seed(i)*128,4,'#cdbd9c',2);
  l([[524,y],[652,y]],'#8ab399',2,[4,6]);
  if(q>0)l([[524,y],[524+128*q,y]],gold,3);
  const k=mod(t*.52,1);
  if(active)c(524+k*125,y,6,gold);
  r(655,y-27,169,54,q>.88?white:'#336450',27);center(topics[i],739,y+1,23,q>.88?ink:'#a1bda0');
  if(active&&q<1)r(x+q*w,y-21,3,45,coral,1)
 }
 center('Topics',740,158,27,white);
 center('Find related terms in different passages',450,631,24,'#cce0c3')
}
function ontology(){
 pattern();
 const labels=['Floods','Energy','Heat','Health'];
 const pts=[[155,157],[734,157],[155,491],[734,491]],active=Math.floor(t/3.5)%4;
 const rels=[[0,3,'can affect'],[2,1,'can raise demand for'],[2,3,'can affect'],[1,3,'supports care for']];
 // The recurring links make the relationships visible alongside the categories.
 for(let [x,y] of pts)l([[x,y],[450,333]],'#a0bc85',3);
 const [i,j,verb]=rels[active],[x1,y1]=pts[i],[x2,y2]=pts[j];
 const p=(t%3.5)/3.5;
 const horiz=y1===y2,vert=x1===x2;
 const mid=horiz?[450,y1-110]:vert?[x1-180,325]:[450,71];
 const route=u=>[(1-u)**2*x1+2*u*(1-u)*mid[0]+u*u*x2,(1-u)**2*y1+2*u*(1-u)*mid[1]+u*u*y2];
 l(Array.from({length:61},(_,k)=>route(k/60)),gold,4);
 for(let k=0;k<4;k++)c(...route(mod(k/4+p,1)),6,'#fff0a9');
 pts.forEach(([x,y],k)=>{
  const chosen=k===i||k===j;topic(k,x,y,90+3*sin(t*1.7+k),chosen);
  center(labels[k],x,y+119,29,chosen?gold:white)
 });
 c(450,330,116,gold);c(450,330,111,ink);c(450,330,104,white);
 center('Climate',450,312,37,ink);center('risk',450,354,38,ink);
 const relation=['Floods can affect health','Heat can raise demand for energy','Heat can affect health','Energy supports health services'][active];
 r(176,13,548,48,'#0d322be8',24);center(relation,450,37,25,white);
 for(let x of [0,900])for(let y of [0,680])tree(x,y,65,x+y+1)
}
function agenda(){
 pattern();
 paper(118,53,666,564);r(118,53,40,564,'#e1c798',5);
 for(let i=0;i<11;i++){
  c(142,87+i*49,7,'#927549');l([[101,86+i*49],[143,86+i*49]],'#e7bc76',7);
  l([[101,85+i*49],[143,85+i*49]],'#fff4bb',2)
 }
 bold('Climate assembly',192,107,40);txt('Example discussion agenda',193,150,24,'#5c6e58');
 const questions=['Which streets flood most often?','How can we meet peak demand?','Where would shade help most?','Who needs support in a heat wave?'];
 for(let i=0;i<4;i++){
  const y=225+i*103,active=Math.floor(t/3)===i,q=ease((t-3*i)/1.25);
  if(active)r(177,y-43,584,89,'#ebcc896e',12);
  topic(i,230,y,31,active);bold(topics[i],285,y-16,21,'#826035');
  bold(questions[i],285,y+14,23);
  if(q>0)l([[285,y+34],[285+395*q,y+34]],'#ae683363',2)
 }
 for(let x of [0,900])for(let y of [0,680])tree(x,y,110,x+y+1)
}
function deskPlant(x,y,k){
 local(x,y,0,k,()=>{
  o(9,3,62,9,'#46231355');
  for(let i=0;i<14;i++){
   const xx=(i%2?-1:1)*(8+seed(i)*54),yy=-91-seed(i+11)*70;
   l([[0,-29],[xx*.4,yy+44],[xx,yy]],'#33512c',4);
   local(xx+sin(t+i)*1.7,yy,(xx>0?1:-1)*(.44+.55*seed(i+4)),1,()=>{
    o(0,0,14,35,['#234d2e','#316543','#628241','#759148'][i%4]);l([[0,29],[0,-31]],'#a3b558',1.45)
   })
  }
  f([[-43,-55],[43,-55],[30,0],[-30,0]],tint(-43,0,43,0,'#9f4928','#e3884e','#8d4022'));r(-46,-61,92,13,'#d07347',3)
 })
}
function classroom(i){
 r(0,0,900,680,tint(0,0,900,480,'#f0dfb9','#d1b789','#ebd7aa'));
 r(0,0,108,560,tint(0,0,0,480,'#88bcbf','#ffefb9'));
 for(let j=0;j<8;j++)tree(27+sin(t+j)*3,124+j*70,72+seed(j)*37,j+1);
 for(let j=0;j<5;j++)r(0,4+j*131,109,10,'#e3c993');
 r(43,0,8,572,'#e9d09e');r(100,0,11,566,'#a48758');
 for(let j=0;j<8;j++)r(0,j*17,104,9,'#775a32a0');
 r(0,545,900,61,'#91744f');
 r(83,53,748,494,'#51332855',7);
 r(74,42,746,492,tint(0,30,0,520,'#a66a3f','#c79654','#7a4a25'),8);
 r(81,48,732,480,'#603820',7);r(87,54,720,468,tint(89,60,763,516,'#21564b','#173f36','#12382f'),3);
 for(let j=0;j<480;j++)r(95+689*seed(j),62+448*seed(8+j),7+13*seed(j+43),1.1,'#fffac30a',1);
 f([[87,54],[265,54],[133,522],[87,522]],'#fff6c208');
 r(66,520,764,11,'#d8a061',4);r(66,531,765,7,'#744323',3);
 r(651,493,108,27,'#352c1e',3);r(654,493,102,14,'#b38b65',4);
 r(540,513,57,7,white,3);r(603,512,31,8,gold,2);
 const names=['Traffic counts','A programming exercise','Water clarity','Urban drainage','Irrigation'];
 center(names[i],447,107,34,white);
 l([[148,146],[746,146]],'#b1d4b170',1.8);
 const sample=[counting,programming,waterLab,drainage,irrigation][i];sample();
 r(0,589,900,91,tint(0,590,0,695,'#d8a467','#a66a3d'));
 for(let j=0;j<65;j++){const x=seed(j+7)*940-85,y=591+seed(j)*90;r(x,y,90+seed(j)*150,1.5,'#78472836')}
 for(let j=0;j<3;j++){
  let x=65+j*16,y=618-j*24,w=240-j*19;
  r(x,y,w,24,['#1b594a','#752b22','#335159'][j],6);r(x+18,y+4,w-21,16,'#f1ddb7',2);r(x+24,y+9,w-36,1,'#c3a777');
  r(x+3,y+19,w-7,4,'#2d211d7a')
 }
 local(379,629,-.04,1,()=>{
  paper(0,-32,255,55);l([[123,-31],[123,22]],'#b9a382',2);
  for(let j=0;j<5;j++)for(let k=0;k<2;k++)r(17+127*k,-21+j*8,69+seed(j)*19,2,'#8d866255');
  local(73,13,-.18,1,()=>{r(0,0,150,9,'#dc8832',4);r(130,0,13,9,'#75745e');f([[0,0],[-12,5],[0,9]],'#e4ba71')})
 });
 deskPlant(845,625,1.02)
}
function counting(){
 const p=mod(t,12),X=440;
 r(137,197,622,145,'#344b47',8);
 for(let y of [203,335])l([[137,y],[759,y]],white,3);
 l([[141,270],[755,270]],'#ffedc3',2,[19,17]);
 let n=0;
 g.save();g.beginPath();g.rect(137,190,622,155);g.clip();
 for(let j=0;j<9;j++){
  let s=j%2?1:-1;
  const x=X+s*(p-.85-1.23*j)*134;
  if((x-X)*s>=0)n++;
  if(x>70&&x<830) a.car(x,j%2?237:302,s>0?0:PI,j%4===1?98:74,['#ca6847','#e9b247','#9bd2be','#a8c2d1'][j%4],j%4===1)
 }
 g.restore();
 l([[X,182],[X,361]],lime,3,[6,6]);c(X,181,5,lime);c(X,361,5,lime);
 txt('Field tally',164,416,24,white);
 for(let i=0;i<9;i++){
  const x=326+i*21+(i>=5?31:0);
  if(i===4){if(i<n)l([[x-97,432],[x-1,391]],gold,5)}
  else l([[x,434],[x+7,387]],i<n?white:'#eaf3bd30',5)
 }
 center(n,665,406,48,gold);center(n===1?'vehicle':'vehicles',665,450,21,white)
}
function programming(){
 const data=[3,7,4,9,5],n=Math.min(5,Math.floor(t/2)),sum=data.slice(0,n).reduce((u,v)=>u+v,0);
 const sub=mod(t,2),step=ease(sub/1.2);
 for(let j=0;j<5;j++){
  let x=211+118*j;
  r(x-41,187,82,64,n===j?'#f5ca76':n>j?'#4b7460':'#255344',10);
  center(data[j],x,220,34,n===j?ink:white);
  if(j===n){pointer(x,174,PI/2,white,13);c(x,262+33*step,4,gold)}
 }
 bold('total = 0',161,308,27,mint);bold('for value in counts',161,357,27,white);
 bold('total = total + value',199,406,27,gold);
 r(554,295,187,147,'#0a312a',14);center('Running total',648,327,22,white);center(sum,648,388,58,lime);
 for(let i=0;i<5;i++)r(161+i*117,467,100,4,i<n?mint:i===n?gold:'#28604f',2)
}
function waterLab(){
 for(let j=0;j<3;j++){
  const x=245+j*205;
  r(x-54,196,108,222,'#d1ede821',18);r(x-49,243,98,170,[tint(0,233,0,414,'#c9944f','#bd8c49'),tint(0,240,0,415,'#82c7a6','#528d77'),tint(0,240,0,414,'#94d8d9','#368e8e')][j],15);
  o(x,252,49,11,['#edc56e','#b1d7a5','#bce9da'][j]);o(x,198,55,12,'#9ebcbc');o(x,198,51,9,'#17483c');
  for(let i=0;i<[119,54,9][j];i++)c(x+(seed(i)*2-1)*42+sin(t*2+i)*3,268+mod(seed(i+101)*133-t*11,133),2+seed(i),i%2?'#f6f1c195':'#293a2c8c');
  r(x-45,218,5,171,'#eeffff99',4);
  for(let i=0;i<8;i++)r(x+(i%2?37:27),224+i*22,i%2?12:22,2,white);
  center(['More particles','Fewer particles','Clearer water'][j],x,456,22,white)
 }
 const y=320+23*sin(t*.94);
 l([[138,y],[756,y]],'#ffd15d63',10);l([[138,y],[756,y]],'#ffe286',2);
 c(141+mod(t/3,1)*608,y,6,white)
}
function drainage(){
 const rain=ease(t/2)*(1-ease((t-7)/2));
 f([[139,277],[409,336],[750,300],[750,401],[139,401]],'#775b40');
 l([[139,277],[409,336],[750,300]],'#d9cc9e',7);
 for(let j=0;j<7;j++){
  let x=143+j*90,y=199+11*sin(j*1.5+t);
  if(j===2||j===3)continue;
  o(x+24,y,39,14,'#a1c6bb');c(x+27,y-11,16,'#a1c6bb');c(x+5,y-8,12,'#a1c6bb')
 }
 g.save();g.globalAlpha=.14+.86*rain;
 for(let j=0;j<120;j++){
  let x=145+600*seed(j),end=x<410?278+(x-139)*.216:336-(x-409)*.107,y=217+mod(seed(j+77)*80+t*260,end-230);
  l([[x,y],[x-2,y+10]],'#a0e2e2',2)
 }
 g.restore();
 const pipe='#bdc3a8';
 l([[409,338],[409,386],[747,386]],pipe,40);l([[409,338],[409,386],[747,386]],'#163735',27);
 l([[409,338],[409,390],[747,390]],'#4aa49a',5+10*rain);
 for(let j=0;j<13;j++){
  let x=419+mod(t*64+25*j,319);l([[x,388],[x+12,388]],'#c1f4f3',2)
 }
 for(let j=0;j<25;j++){
  const u=mod(t*.6+seed(j),1),x=lerp(j%2?139:747,408,u),y=x<410?278+(x-139)*.216:336-(x-409)*.107;
  c(x,y-5,2+2*rain,'#93e0ea')
 }
 r(379,330,60,9,'#1a2e2a');for(let j=0;j<8;j++)r(383+j*7,329,3,9,white);
 center('Inlet',406,208,22,white);l([[407,230],[407,301]],gold,2);pointer(407,307,PI/2,gold,12);
 bold('Surface runoff',150,448,24,white);bold('Storm drain',566,448,24,white)
}
function irrigation(){
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  let x=298+i*111,y=178+j*163;
  r(x,y,95,120,['#86a55a','#bbad5b','#6a9658'][(j+i)%3],5);
  for(let k=0;k<9;k++)r(x+5+k*10,y+6,3,108,'#ebdb8b62',2)
 }
 const pts=u=>[201+24*sin(u*6.4),174+u*293];
 l(Array.from({length:62},(_,i)=>pts(i/61)),sand,80);
 l(Array.from({length:62},(_,i)=>pts(i/61)),'#39978e',69);
 for(let j=0;j<32;j++){
  const q=mod(t/6+j/32,1),[x,y]=pts(q);r(x+seed(j)*46-24,y,2,9,'#c4eadc',1)
 }
 l([[204,320],[742,320]],'#5ec3bd',16);
 for(let i=0;i<4;i++){
  let X=346+i*111;
  for(let d of [1,-1]){
   l([[X,320],[X,320+113*d]],'#6ce0d8',8);
   for(let j=0;j<4;j++)c(X,320+mod(t*55+28*j,110)*d,2.8,white)
  }
  pointer(294+111*i,320,0,white)
 }
}
function transport(){
 // CCE 3300 teaching example, independent of the measured MDOT data.
 r(0,0,900,680,'#aec68b');
 for(let j=0;j<20;j++){
  let x=j*52-19;tree(x,32+sin(j+t*.6)*5,38+seed(j)*26,j);tree(x,389+sin(j*2+t*.4)*6,42+seed(j+17)*24,j+4)
 }
 r(0,94,900,245,'#d5cdb2');r(0,113,900,207,'#4e5753');
 for(const y of [123,310])l([[0,y],[900,y]],white,3);
 l([[0,215],[900,215]],white,3,[39,26]);
 let n=0;const front=t*106-95;
 for(let j=0;j<12;j++){
  const x=front-179*j+(j%2?7:0);
  a.car(x-55,j%2?264:168,0,110,['#d76334','#f2bb4f','#ece2c4','#468883'][j%4]);
  if(x>=170)n++
 }
 for(const x of [170,700]){
  l([[x,93],[x,339]],ink,8);l([[x,93],[x,339]],lime,4,[8,6]);
  c(x,94,11,dark);c(x,94,6,lime)
 }
 a.tag('A',170,60,dark,22);a.tag('B',700,60,dark,22);
 a.tag('Illustrative trip',446,56,dark,22);
 r(0,446,900,240,dark);bold('Transportation Engineering',42,497,34,white);
 bold('CCE 3300',852,496,25,lime,'right');l([[42,532],[852,532]],'#f7edc447',1.4);
 const travel=Math.max(0,Math.min(5,(front-170)/106));
 for(const [i,[k,v]] of [['Vehicles past A',String(n)],['First car from A to B',travel.toFixed(1)+' s'],['Example distance','75 m']].entries()){
  const x=[42,320,643][i];txt(k,x,576,23,'#d1e2cb');bold(v,x,628,39,i===1?gold:white)
 }
}
let icons;
function buildIcons(){
 const board=document.createElement('canvas');board.width=board.height=204;
 const b=board.getContext('2d',{willReadFrequently:true});b.fillStyle=b.strokeStyle='white';b.lineCap=b.lineJoin='round';
 function path(w,pts){b.beginPath();b.lineWidth=w;for(const [x,y] of pts)b.lineTo(x,y);b.stroke()}
 function grid(){
  const d=b.getImageData(0,0,204,204).data,m=[];
  for(let i=0;i<34;i++)for(let j=0;j<34;j++)if(d[4*((3+j*6)*204+i*6+3)+3]>92)m.push([i,j]);
  b.clearRect(0,0,204,204);return m
 }
 b.beginPath();b.arc(119,23,17,0,TAU);b.fill();
 path(33,[[107,62],[95,110]]);path(17,[[45,105],[66,71],[104,54],[128,81],[155,96]]);
 path(21,[[40,190],[73,150],[94,107],[127,148],[148,190]]);
 const walk=grid();
 for(const [x,h] of [[58,47],[85,19],[112,30],[139,46]])path(18,[[x,h],[x,114]]);
 b.beginPath();b.roundRect(49,94,99,84,24);b.fill();b.fillRect(67,157,68,37);
 path(22,[[22,104],[44,141],[77,158]]);
 return [walk,grid()]
}
function signal(){
 // A single head, without scenery. These display timings are illustrative.
 const q=t%16,walking=q<6,clearing=q>=6&&q<12,lit=!clearing||q%1<.57;
 const shade=walking?'#fffae3':'#ff893b',count=Math.max(0,12-Math.floor(q));
 icons??=buildIcons();
 if(a.night){
  g.shadowColor=lit?shade+'36':'#ffc76512';g.shadowBlur=34;
  r(273,86,354,509,'#2c493e',37);g.shadowBlur=0
 }else r(273,86,354,509,'#102822',37);
 r(284,97,332,487,a.night?'#608274':'#355148',29);r(286,99,328,483,a.night?'#040f0d':'#10221f',27);
 for(let j=0;j<34;j++)for(let i=0;i<34;i++)c(318+8*i,143+8*j,2.9,'#20312c');
 if(lit){
  g.beginPath();
  for(const [i,j] of icons[walking?0:1]){
   const x=318+8*i,y=143+8*j;
   g.moveTo(x+3.56,y);g.arc(x,y,3.56,0,TAU)
  }
  if(a.night){g.shadowColor=shade;g.shadowBlur=9}
  g.fillStyle=shade;g.fill();g.shadowBlur=0
 }
 const state=walking?'Walk':'Don’t walk';
 if(count){
  center(state,409,498,walking?37:32,shade);
  const codes=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
  for(const [j,n] of [Math.floor(count/10),count%10].entries()){
   const x=491+44*j,y=464;
   for(const [i,[dx,dy,v]] of [[0,0,0],[29,0,1],[29,34,1],[0,68,0],[0,34,1],[0,0,1],[0,34,0]].entries()){
    const on=(j||count>=10)&&codes[n].includes('abcdefg'[i]);
    r(x+dx,y+dy,v?6:35,v?38:6,on?'#ffb05a':'#1e3029',3)
   }
  }
 }else center(state,450,498,39,shade)
}
window.storyArt.lesson={evidence:view(evidence),nlp:view(nlp),ontology:view(ontology),agenda:view(agenda),classroom:view(classroom),transport:view(transport),signal:view(signal)};
})();

