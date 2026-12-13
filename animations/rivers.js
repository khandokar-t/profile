/* Journey studies. The vehicle, street, section and climate scenes are
   illustrations. The annual counts are transcribed from the project chart. */
(() => {
'use strict';
const {sin,cos,PI,abs,floor}=Math, TAU=PI*2;
const pine='#103d34', jade='#23735b', ink='#18383a', paper='#fff3d3', gold='#f5b546',
 red='#cc5734', brass='#945128', blue='#327585', dark='#172e30';
const mod=(x,n)=>x-n*floor(x/n), ran=i=>mod(sin(543.71*i+7)*33647,1);
const mix=(a,b,k)=>a+(b-a)*k;
const coats=[red,'#f7b236','#387e8c','#22674f','#efddaf','#806287','#c24e48'];
let grain;
function studio(g,a,t) {
 const {rect:r,line:l,circle:c,oval:o,fill:f,text:txt,tree,person}=a;
 const at=(x,y,z,s,fn)=>{g.save();g.translate(x,y);g.rotate(z);g.scale(s,s);fn();g.restore()};
 const veil=(k,fn)=>{if(k>0){g.save();g.globalAlpha*=a.clamp(k);fn();g.restore()}};
 const grad=(y,h,...cs)=>{let q=g.createLinearGradient(0,y,0,h);cs.forEach((x,i)=>q.addColorStop(i/(cs.length-1),x));return q};
 const path=(d,col,w=0)=>{const p=new Path2D(d);if(w){g.strokeStyle=col;g.lineWidth=w;g.stroke(p)}else{g.fillStyle=col;g.fill(p)}};
 const label=(s,x,y,h=26,col=pine)=>txt(s,x,y,h,col,'center',700);
 const mask=(x,y,rad,fn)=>{g.save();g.beginPath();g.arc(x,y,rad,0,TAU);g.clip();fn();g.restore()};
 function glaze(){
  if(!grain){
   grain=document.createElement('canvas');grain.width=grain.height=256;
   const q=grain.getContext('2d');
   for(let i=0;i<3100;i++){q.fillStyle=i%2?'#46290616':'#fff9e627';q.fillRect(ran(i)*256,ran(i+.7)*256,.55+ran(3*i),.7+ran(5*i))}
  }
  r(0,0,900,680,g.createPattern(grain,'repeat'))
 }
 function sky(y,sun=666) {
  r(-4,-4,908,y+5,grad(0,y,'#e8dbb8','#ffedc8','#f9c484'));
  c(sun,y*.37,53,'#fffbdf');
  for(let i=0;i<90;i++)r(mod(ran(i)*1180+t*(2+i%4),1180)-260,y*(.2+.7*ran(i+4)),19+ran(i+7)*209,1+ran(i*5)*3,'#fff7d32b',4);
  for(let i=0;i<5;i++){
   let x=mod(t*21+29*i+137,1090)-80,h=y*.425+sin(i+1)*10+sin(.67*t+i)*6,v=4*sin(i+4.8*t);
   l([[x-7,h+v],[x,h],[x+7,h+v]],'#664c33',1.8)
  }
 }
 function building(x,y,w,h,n,main=false){
  let color=['#df9867','#f4da9d','#dbb782','#bd7652','#a1b3a6','#d19675','#efd9a9'][n%7];
  const slots=Math.max(2,floor(w/22)),floors=Math.max(1,floor(h/34)),dx=w/slots,dy=h/floors;
  f([[x,y-h],[x+w,y-h],[x+w-10,y-h-8],[x-10,y-h-8]],'#e4d3ac');
  f([[x-10,y-h-8],[x,y-h],[x,y],[x-10,y]],'#715b49');
  r(x,y-h,w,h,color);r(x+w*.22,y-h-17,w*.28,11,'#967356');
  if(n%3===0){r(x+w*.66,y-h-25,w*.17,19,ink,4);r(x+w*.72,y-h-28,4,5,ink)}
  for(let j=0;j<floors;j++){
   let yy=y-h+j*dy;
   for(let i=0;i<slots;i++){
    let xx=x+(i+.2)*dx;
    r(xx-1,yy+.18*dy,.59*dx+2,.61*dy,'#fff4cd8c');
    r(xx,yy+.2*dy,.59*dx,.58*dy,ran(n+j*.5+i)>.75?'#626455':'#344648');
    r(xx+.28*dx,yy+.2*dy,1,.58*dy,color);
    if(main)r(xx,yy+.54*dy,dx*.6,1,color)
   }
   r(x-2,yy-2,w+4,3,'#efdfbc');r(x,yy+1,w,dy*.114,'#472b203c')
  }
 }
 function city(y,h,sun=674){
  sky(y,sun);
  for(let layer=0;layer<2;layer++){
   for(let i=0,x=-75;x<924;i++){
    const w=40+ran(i*3+layer)*48,H=h*(layer?.2:.5)+h*ran(i*5+layer)*.49;
    building(x,y,w,H,i+layer);x+=w+2
   }
   r(0,y-h-40,900,h+41,layer?grad(y-h-40,y,'#ffedbb00','#ffedbb55','#efc58668'):grad(y-h-40,y,'#f8deb900','#f8deb9ac','#f8deb9bc'))
  }
  for(let j=0;j<38;j++)tree(25*j,y,14+ran(j)*26,j)
 }
 function water(y,h) {
  r(-1,y,902,h-y+1,grad(y,h,'#78b6ac','#23818a','#145159'));
  for(let i=0;i<95;i++)r(658+sin(i*15+t)*45+ran(i)*67-48,y+ran(2*i)*(.92*(h-y)),4+ran(i*3)*51,1+ran(i*7)*4,'#fff2ab7e',3);
  for(let i=0;i<249;i++)r(mod(980*ran(i*4)+t*(8+13*ran(i)),980)-80,y+ran(i+2)*(h-y)+sin(3*t+i)*1.5,6+ran(i*5)*46,ran(i)*3+.86,i%3?'#fffdd336':'#082a2831',3)
 }
 function stall(x,y,s,title='Fruit market'){
  at(x,y,0,s,()=>{
   r(-120,-168,240,168,'#683e29');
   for(let j=0;j<12;j++)r(-120+20*j,-161,2,155,'#d98c5d42');
   r(-114,-113,228,91,'#452e23');r(-130,-42,260,42,'#8b5037');
   for(let j=0;j<7;j++)r(-126+j*37,-38,33,34,'#af7443');
   r(-117,-176,234,51,pine);r(-115,-172,230,2,gold);label(title,0,-149,32,paper);
   for(let j=0;j<14;j++){
    const x=-126+j*18,col=j%2?paper:'#df5a32';
    f([[x,-121],[x+18,-121],[x+18,-101],[x,-101]],col);c(x+9,-101,9,col)
   }
   for(let j=0;j<7;j++)basket(j*37-111,-43,.84,j)
  })
 }
 function basket(x,y,s,j){
  at(x,y,0,s,()=>{
   for(let k=0;k<13;k++){let u=ran(k*9)*36-18,d=-11-ran(k)*10+abs(u)*.37;c(u,d,5,[gold,'#8bac3f','#f37c30'][j%3]);c(u-2,d-2,1.4,'#fff3ac')}
   f([[-22,-12],[22,-12],[17,0],[-17,0]],'#af6238');r(-22,-13,44,4,'#ffc371');r(-19,-6,38,2,'#e89144')
  })
 }
 function boat(x,y,s,goods=true){
  at(x,y+2*sin(2*t+x*.001),.012*sin(t*2),s,()=>{
   o(-2,4,150,11,'#14232564');
   for(let i=0;i<17;i++)r(-125+ran(5*i)*215,8+i*2,16+6*sin(3*t+i),2,'#121c274d');
   path('M-164 -40 Q-48 -18 143 -44 L170 -54 Q149 -18 100 0 L-121 0 Q-155 -19 -164 -40',ink);
   path('M-155 -26 Q-22 -2 154 -36 L134 -20 Q-55 2 -146 -17',red);
   path('M-162 -39 Q-42 -17 145 -43 L167 -53',gold,4);
   r(-118,-93,72,60,goods?'#df8952':'#dce0b4');r(-112,-86,60,38,ink);
   for(let i=0;i<4;i++)r(-113+i*19,-87,3,43,paper);
   o(-65,-58,9,10,red);c(-65,-72,7,'#b87f57');o(-67,-77,7,4,'#372a1e');
   r(-126,-98,89,9,pine);r(-119,-46,74,6,paper);
   l([[-87,-98],[-87,-141]],ink,3);
   f([[-86,-139],[-55,-131+sin(5*t)*4],[-86,-121]],jade);c(-75,-130,5,red);
   for(let j=0;j<5;j++)c(-110+j*44,-10,2.5,'#e9bc71');
   if(goods)for(let k=0;k<4;k++)basket(-17+39*k,-30-k*2.3,.9,k);
   else{
    for(let i=0;i<5;i++){const x=-15+i*25;o(x,-42,9,13,coats[i]);c(x,-58,6,'#b8764a');o(x,-61,6,4,'#2a2722')}
    r(-35,-72,151,6,red);for(let i=0;i<6;i++)r(-28+i*27,-68,3,33,paper);
    l([[-31,-32],[109,-39]],'#e6d895',6)
   }
   for(let i=0;i<21;i++)r(-139-mod(t*38+i*9.2,134),sin(3*t+i)*3+ran(i)*9,9+ran(i)*24,2,'#d5fff6a3',2)
  })
 }
 function wood(){
  r(0,0,900,680,grad(0,680,'#c59461','#b17b50','#996445'));
  for(let j=0;j<195;j++){
   const y=j*3.6,k=ran(j)*20;
   path('M-5 '+y+' q 202 '+(-k)+' 418 0 t 541 0',j%29?j%2?'#81553144':'#ffe1a620':'#63402473',j%29?1:4)
  }
 }
 function sheet(x,y,w,h,col=paper){
  r(x+9,y+13,w,h,'#301c143f',5);r(x+3,y+4,w,h,'#c8b68e',4);r(x,y,w,h,col,4);
  r(x+2,y+3,w-5,h*.14,grad(y,y+h*.14,'#ffffff42','#ffffff00'))
 }
 function cup(x,y,s){
  at(x,y,0,s,()=>{
   c(9,13,66,'#3b241b44');c(0,0,66,'#dbc393');c(0,-3,65,'#fff6de');c(0,-3,52,'#dbcbab');
   o(45,5,20,12,paper);o(47,5,12,7,'#b09368');c(0,1,46,'#fcf3dc');c(0,-4,40,'#67371c');c(3,-2,36,'#492919');o(-19,-24,9,3,'#f6d8ad6e');
   for(let j=0;j<3;j++)path('M'+(-18+j*16)+' -18 q '+(15*cos(t*1.8+j))+' -20 0 -37 t 0 -34','#ffefd88c',2.6)
  })
 }
 function pencil(x,y,z,s){
  at(x,y,z,s,()=>{
   r(-7,-10,182,25,'#35211644',8);r(0,-12,150,22,'#ce772a');r(0,-12,150,7,gold);r(0,-12,150,2,'#ffdb70');
   f([[-34,0],[0,-12],[0,10]],'#e2b97d');f([[-34,0],[-23,-4],[-23,3]],'#1d302d');
   r(147,-12,22,22,red,5);r(139,-12,13,22,'#9e9a78');r(139,-11,13,7,'#efe6c2')
  })
 }
 function vignette(){
  let q=g.createRadialGradient(450,318,251,450,318,605);q.addColorStop(0,'#48211000');q.addColorStop(1,'#371b1034');r(0,0,900,680,q)
 }
 return {at,veil,grad,path,label,mask,glaze,sky,building,city,water,boat,basket,stall,wood,sheet,cup,pencil,vignette}
}
function choice(name,note,duration,preview,paint){
 return {name,note,duration,preview,draw(g,t,a){
  // Scrubbing to the right edge should keep the last year on screen.
  t=Math.max(0,Math.min(t,duration-1e-6));
  g.save();g.lineCap=g.lineJoin='round';g.beginPath();g.rect(0,0,900,680);g.clip();
  const p=studio(g,a,t);paint(g,t,a,p);p.glaze();g.restore()
 }}
}
const totals=[345,322,287,211,324,314,327,331,329,329,330,329];
function easyBike(g,t,a,p){
 const {rect:r,line:l,circle:c,fill:f,text:txt,oval:o,tree,person}=a;
 const {city,at,building,grad,stall,path,vignette}=p;
 city(342,188);
 for(let j=-1;j<2;j++){
  const x=j*1000-1000*t/12;
  for(let i=0;i<7;i++)building(x+36+i*143,406,136,172+ran(i)*83,i+1,true);
  for(let k=0;k<4;k++)path('M'+x+' '+(211+k*6)+' q 230 77 500 0 t 500 0','#372e2a8c',1.3);
  for(let k=0;k<2;k++){
   r(x+500*k,179,9,230,'#5b5043');r(x+500*k-12,205,34,7,'#403d37');
   stall(x+162+k*500,418,.91,['Fruit market','Tea stall'][k])
  }
 }
 r(0,416,900,68,'#d2bc92');r(0,453,900,227,grad(450,680,'#646764','#484e4c'));
 for(let i=0;i<20;i++){
  const x=mod(i*50-1000*t/12,1000)-50;
  r(x,438,50,15,i%2?paper:'#495350');l([[x,437],[x+49,437]],'#f6dda6',2);
  if(!(i%4))r(x-62,606,114,8,'#f9e4b6');
  for(let j=0;j<7;j++)r(x+18*ran(j),476+ran(45*i+j)*170,9+ran(j)*28,1.7,'#20272a3b')
 }
 for(let i=0;i<9;i++){
  let x=mod(114*i-1000*t/12+(i%2?0:cos(i+t*.53)*62),1000)-40;
  person(x,426+i%3*5,i%2?0:PI,78+ran(i)*17,coats[i%7],i%2?.15:t*4+i)
 }
 for(let j=-1;j<2;j++)for(let i=0;i<2;i++){
  let x=358+i*491+j*1000-t*1000/12;
  r(x-12,249,23,187,'#634731');l([[x-7,432],[x-7,262]],'#957343',5);
  for(let v=-1;v<=1;v++){l([[x,351],[x+v*59,240]],'#564738',10);tree(x+57*v,222+34*abs(v),79,v+3)}
 }
 function wheel(x,y) {
  at(x,y,t*(TAU*5/12),1,()=>{
   c(0,0,43,'#202424');c(0,0,33,'#e7d8af');c(0,0,30,'#395051');
   for(let j=0;j<10;j++){let b=j*TAU/10;l([[0,0],[30*cos(b),30*sin(b)]],'#cabea5',2.4)}
   c(0,0,14,'#8b9786');c(0,0,8,ink);c(0,0,4,gold)
  })
 }
 at(445+39*sin(t*TAU/12),556,0,1.09,()=>{
  o(-7,38,250,25,'#181e214f');
  wheel(168,0);
  at(0,.92*sin(t*TAU),0,1,()=>{
   path('M-222 -193 L115 -193 L197 -94 L181 -18 L-223 -19Z','#123b3f');
   r(-215,-181,325,112,'#c47438',10);
   r(-199,-167,269,94,'#446e68',11);
   for(let i=0;i<4;i++){
    let x=-186+i*70;
    f([[x,-161],[x+54,-161],[x+26,-105],[x,-105]],'#c9dabe44')
   }
   for(let j=0;j<3;j++){
    let x=-170+j*66;
    r(x-12,-138,12,64,'#8c4930',7);r(x-4,-88,46,14,'#a65a3c',6);
    o(x+14,-103,20,35,[red,'#f4c657','#75afb6'][j]);c(x+16,-145,15,'#b77451');o(x+12,-152,17,13,'#332821');o(x+3,-145,8,14,'#332821');
    if(j===1){o(x+11,-156,19,10,'#7b3f42');c(x+2,-140,11,'#7b3f42');l([[x+2,-145],[x+19,-107]],'#994a43',9)}
    if(j===2){r(x-2,-160,29,7,paper,3);o(x+11,-160,14,4,paper)}
    l([[x+11,-123],[x+20,-106],[x+32,-96]],'#bc794b',7);l([[x+11,-123],[x+15,-115]],['#c6412a','#ecb741','#4d9095'][j],11)
   }
   path('M70 -82 L55 -139 Q64 -159 85 -140 L109 -98 L119 -80Z','#f4eace');
   c(71,-153,18,'#b4774f');o(66,-165,19,10,'#322921');r(51,-166,10,19,'#332921',4);
   l([[78,-130],[97,-112],[135,-100]],'#bd7449',12);l([[75,-133],[88,-117]],paper,16);
   l([[165,-29],[136,-103],[120,-105]],'#263839',8);
   f([[118,-188],[182,-104],[157,-113],[125,-146]],'#dae9deaf');l([[113,-193],[190,-92]],'#c5ac79',5);
   for(let x of [-211,-64,24,115])l([[x,-193],[x,-56]],'#f4c24a',5);
   r(-235,-211,369,23,red,11);r(-238,-202,378,9,'#ffd55a',5);
   for(let i=0;i<18;i++)f([[-231+i*20,-192],[-221+i*20,-182],[-211+i*20,-192]],i%2?gold:red);
   path('M-232 -91 L14 -91 L25 -46 L105 -46 L137 -90 L197 -92 L208 -66 L182 -30 L-228 -29Z',jade);
   path('M-229 -82 L9 -82 L17 -41 L111 -41 L143 -82 L203 -82',gold,6);
   r(-234,-40,344,12,'#203532');r(-232,-39,348,4,'#bca486');
   for(let j=0;j<5;j++){let x=-202+j*43;f([[x-14,-64],[x,-75],[x+14,-64],[x,-53]],'#bde3b4');c(x,-64,7,red);c(x,-64,3,gold)}
   r(-235,-82,10,29,'#ee542d',3);r(194,-83,15,18,paper,5);
   path('M117 -23 Q167 -84 221 -24','#2e4439',14);path('M117 -26 Q167 -87 221 -27',gold,7);
   l([[100,-115],[124,-103],[132,-102]],'#bc794b',9);l([[144,-82],[172,0]],'#d5cea9',7);
   l([[157,-128],[157,-155],[170,-158]],ink,4);o(174,-159,9,8,ink)
  });
  wheel(-143,0);
  path('M-196 -18 Q-148 -96 -87 -19',ink,15);path('M-196 -24 Q-148 -99 -87 -23',red,10);
  path('M-196 -27 Q-148 -102 -87 -26',gold,3)
 });
 vignette();
 txt('Battery-powered easy-bike',34,50,39,pine,'left',700);
 txt('One of the vehicle types in the study',36,92,25,ink);
}
function crossing(g,t,a,p){
 const {rect:r,line:l,circle:c,tree,person,car,fill:f,text:txt,ease}=a;
 const {at,label,grad}=p;
 r(0,0,900,680,'#97b363');
 for(let k=0;k<2;k++)for(let i=0;i<9;i++){
  let x=32+k*790,y=i*119-49;
  r(x-56,y,112,100,'#56483945');r(x-62,y-7,109,98,'#f2d595');r(x-55,y,95,85,i%3?'#bb7045':'#bbb295');
  for(let j=0;j<8;j++)r(x-52+j*11,y,3,85,'#e7c39691')
 }
 r(159,0,582,680,'#dccaa1');
 for(let y=-50;y<730;y+=45)r(159,y,582,1.5,'#a8875a66');
 r(240,0,420,680,grad(0,680,'#515e5e','#3d494b'));
 for(let x of [250,647])r(x,0,3,680,paper);
 for(let x of [446,454]){r(x,0,3,231,gold);r(x,451,3,236,gold)}
 for(let i=0;i<13;i++)r(263+i*30,285,19,108,'#f4eacb');
 r(255,226,190,8,paper);r(461,446,182,8,paper);
 // Traffic in Bangladesh keeps left. Both lanes stop clear of the crossing.
 function trike(x,y,angle){
  at(x,y,angle,1,()=>{
   r(-32,-58,75,138,'#1930304f',15);r(-36,-58,72,116,jade,12);
   for(const dx of [-32,32]){r(dx-6,-49,12,37,dark,5);r(dx-6,29,12,12,dark,5)}
   r(-7,49,14,29,ink,6);r(-26,25,52,35,red,14);r(-19,27,38,22,'#224443',6);
   r(-37,-61,74,91,'#efac42',8);r(-32,-55,64,79,'#c34c2e',7);r(-28,-50,56,69,'#e35f30',3);
   for(let i=0;i<4;i++)r(-27,-46+i*17,54,2,'#fff0ad63');
   r(-7,53,14,8,paper,2)
  })
 }
 for(let dir of [1,-1]){
  let u=t+(dir>0?0:.3);
  // Smooth braking into a hold, followed by a gradual pull away.
  let q=u<3?-56*(3-u)**2:u<12?0:44*(u-12)**2;
  for(let j=0;j<3;j++){
   let y=dir>0?145+q-j*197:538-q+j*197;
   if(j===0&&dir===1)trike(346,y,0);
   else car(450-dir*99,y,dir*PI/2,147,coats[j+(dir>0?2:0)])
  }
 }
 for(let j=0;j<6;j++){
  let z=(j%3)*.55,w=ease((t-3.4-z)/6.8),d=j<3?1:-1;
  let x=450+d*(-254+w*508-114*(1-ease(t/2.6))+117*ease((t-12)/4))-d*(j%3-1)*14;
  let y=302+(j%3)*17+(j<3?0:54);
  person(x,y,d===1?0:PI,32,coats[j],(t<2.6||t>12||w>0&&w<1)?t*6+j:0)
 }
 for(let k=0;k<2;k++)for(let j=0;j<10;j++){
  let y=j*81-35;
  tree((k?804:95)+sin(j)*34,y,53+ran(j)*41,j+k)
 }
 r(0,0,900,162,grad(0,162,'#102d28e8','#0f352c78','#0c342900'));
 label('Pedestrians in the crash records',450,54,36,paper);
 r(0,517,900,163,grad(517,680,'#14332a00','#112e29ab','#0d3027f1'));
 label('Collisions with pedestrians were the most frequent type.',450,622,26,paper);
 txt('Illustrative crossing',450,655,20,'#e5d4ad','center')
}
function cityChart(g,t,a,p){
 const {rect:r,line:l,circle:c,text:txt,ease,tree}=a;
 const {label,city,grad}=p;
 city(554,289);
 r(0,0,900,554,grad(0,554,'#ffe7bc00','#f8e2b795','#f8e2b7ca'));
 r(0,546,900,134,pine);
 const index=floor(t/1.5);
 for(let i=0;i<12;i++){
  let count=totals[i],x=64+i*70,y=546-count*1.05;
  let selected=i===index,col=selected?(i>6?'#c05f24':'#124636'):i>6?'#d78a37':'#347b68';
  let pulse=.5-.5*cos(t*TAU/1.5);
  if(selected){r(x-32,114,64,484,'#fff7c894',12);r(x-29,553,58,32,paper,5)}
  r(x-24,y,48,546-y,col,2);
  for(let k=0;k<floor((546-y-5)/26);k++)for(let u=0;u<3;u++){
   let h=540-(k+1)*26;
   r(x-18+13*u,h,9,16,selected&&ran(k+u*3)<pulse?'#fff1af':ran(k*u+i+u)>.49?'#f8eec556':'#0b362645',1)
  }
  r(x-25,y-1,50,4,selected?gold:ink);
  label(count,x,y-22,24,i<7?pine:'#743616');
  txt(2009+i,x,569,21,selected?ink:paper,'center',selected?700:400)
 }
 txt('Annual crashes',38,51,38,pine,'left',700);txt('Bangladesh',39,91,24,pine);
 for(let i=0;i<2;i++){c(471+i*216,59,10,i?'#c37a31':jade);txt(i?'Forecast':'Police records',493+216*i,60,25,pine)}
 label((2009+index)+(index<7?' police records':' forecast')+'     '+totals[index]+' crashes',450,635,30,paper);
 for(let j=0;j<4;j++){tree(j*44-35,674,61-j*7,j);tree(928-j*44,675,64-j*8,j+1)}
}
function ledger(g,t,a,p){
 const {rect:r,line:l,circle:c,text:txt,ease,oval:o}=a;
 const {at,wood,sheet,cup,pencil,label,grad,vignette}=p;
 wood();
 at(445,336,-.038,1,()=>{
  r(-390,-253,798,535,'#34271955',22);r(-397,-264,794,528,pine,21);
  r(-391,-257,781,514,'#266449',15);r(-383,-250,766,500,gold,9);
  r(-380,-247,760,497,'#bdab82',8);r(-380,-248,760,492,paper,7);
  r(-32,-248,64,491,grad(-242,242,'#ede3bd66','#9b8d6320'));
  for(let j=0;j<2;j++){
   let x=-341+j*372;
   txt(j?'Forecast':'Police records',x,-194,35,pine,'left',700);
   txt('Year',x,-137,22,'#785939');txt('Crashes',x+275,-137,22,'#785939','right');
   l([[x,-115],[x+289,-115]],'#b39664',2);
   let last=j?5:7;
   for(let i=0;i<last;i++){
    let k=i+j*7,y=i*45-91;
    if(k===floor(t/1.65))r(x-9,y-18,302*ease(mod(t,1.65)*3),36,'#f8be5d91',6);
    l([[x,y+21],[x+289,y+21]],'#b396647e',1.2);
    txt(2009+k,x,y,26,ink);txt(totals[k],x+275,y,29,j?brass:jade,'right',700)
   }
  }
  r(-5,-247,10,491,'#523c222e');l([[0,-247],[0,242]],'#463a2459',2);
  txt('About 330 per year',34,180,28,brass,'left',700);
  for(let y=-216;y<233;y+=49){
   c(-16,y,5,ink);c(16,y,5,ink);l([[-16,y],[16,y]],'#8e6838',6);l([[-16,y-2],[16,y-2]],'#dbc69e',3)
  }
  const k=floor(t/1.65),next=Math.min(11,k+1),q=ease((mod(t,1.65)-1.22)/.43);
  let y=mix(k%7,next%7,q)*45-64,side=mix(+(k>6),+(next>6),q);
  pencil(mix(-37,335,side),y-12*sin(PI*q),1.32-.2*side-.12*sin(q*PI),.87)
 });
 cup(829,66,.92);vignette()
}
window.options.forecast=[
 choice('The easy-bike','A battery-powered three-wheeler passes through an illustrated street in Bangladesh. Easy-bikes were one example of the vehicles covered by the study.',12,4.2,easyBike),
 choice('At the crossing','Pedestrian collisions were the most frequent crash type in the police records. The illustration shows traffic stopping for people on foot.',17,7,crossing),
 choice('Annual crash skyline','Each building represents one year, with height proportional to the crash count. Green shows police records and amber shows projections.',18,12.7,cityChart),
 choice('The study ledger','Read the yearly totals from left to right. The seven years of police records end in 2015 and the five forecast years begin in 2016.',19.8,13.9,ledger),
 choice('The forecast line','The model used monthly police records to project crashes through 2020. The chart shows the annual totals, with forecasts in amber.',16,4,(g,t,a)=>window.scenes.crash.draw(g,t+.1,1,a))
];
// The channel and the two riverfront scenes are concept drawings.
// Their dimensions and precisely placed structures do not represent survey data.
function channelSection(g,t,a,p){
 const {rect:r,line:l,circle:c,oval:o,fill:f,text:txt,ease,tree,person}=a;
 const {city,water,at,boat,veil,label,grad}=p;
 const q=ease((t-2.5)/5.5)-ease((t-14)/5);
 city(291,143);
 for(let d=0;d<2;d++){
  let x=d?822:78;
  r(x-111,276,207,28,'#b78f63');r(x-111,276,207,8,'#dcc597');
  for(let i=0;i<5;i++)tree(d?903-i*19:19*i,258-19*ran(i+d),34+16*ran(i),i);
  veil(q,()=>{
   for(let j=0;j<3;j++)person(d?740+j*42:95+j*35,276,0,28+j*2,coats[j+d],j*.15);
   for(let j=0;j<5;j++){let a=x-83+j*40;r(a,253,3.5,25,pine)}
   r(x-83,253,164,3,pine)
  })
 }
 // Animate removal of sediment by interpolating the channel profile.
 function bed(x,k){
  const v=Math.min(1,abs((x-450)/288));
  const s=1-v;
  let narrow=282+136*(1-v**1.08)+13*sin(x*.051)*s+21*cos(x*.026)*s;
  let restored=282+243*Math.min(1,s*1.95);
  return mix(narrow,restored,k)
 }
 const edge=k=>Array.from({length:151},(_,i)=>[i*6,bed(i*6,k)]);
 const waterY=385-55*q;
 r(0,282,900,398,grad(282,680,'#8a5e39','#593f2c','#342821'));
 for(let j=0;j<=8;j++){
  const top=edge(1).map(([x,y])=>[x,y+j*34+sin(x*.016+j)*Math.min(16,j*4)]);
  f([...top,[900,680],[0,680]],['#674534','#bc8252','#895e45','#754736','#ac6846','#673e2f','#8d5139','#52362e','#6a4633'][8-j])
 }
 f([...edge(0),...edge(1).reverse()],'#827152');
 for(let j=0;j<870;j++){
  let x=ran(j)*900,y=bed(x,0)+ran(j*78+1)*(690-bed(x,0));
  o(x,y,1+ran(j+11)*5,1+ran(j)*2,j%2?'#31221463':'#f4d49c50')
 }
 const bottom=edge(q);
 f([[162,281],[738,281],...bottom.slice(27,124).reverse()],'#daded1');
 r(161,280,578,53,grad(280,333,'#e8c899','#e8c89900'));
 g.save();
 g.beginPath();for(let [x,y] of bottom)g.lineTo(x,y);g.closePath();g.clip();
 r(0,282,900,280,grad(282,535,'#e8c696','#f0d297'));
 water(waterY,541);
 veil(1-q,()=>r(0,waterY,900,190,'#675634a8'));
 for(let i=0;i<15;i++){
  let x=mod(i*137+t*31,680)+105,y=waterY+37+31*(i%4)+sin(i+2*t)*4;
  l([[x-46,y+6],[x-31,y],[x-8,y]],'#caefbf66',1.8)
 }
 r(0,waterY,900,3,'#faf1b5');g.restore();
 l(bottom,'#524430',8);
 for(let k=0;k<2;k++)for(let j=0;j<70;j++){
  let x=k?728-j*2.9:172+j*2.9;
  let y=bed(x,q);
  if(j%2) o(x,y,7+ran(j)*4,5+ran(3*j)*4,['#654d3c','#78654e','#695b4b','#8f805d'][j%4]);
  if(j<10&&j%2===0)for(let v=-2;v<3;v++)l([[x,y-5],[x+v*5,y-15-15*ran(v+j)]],v%2?'#839233':jade,3)
 }
 veil(1-q,()=>{
  for(let j=0;j<54;j++){
   let x=216+ran(j)*472,y=Math.min(394,bed(x,0))-9;
   at(x,y,ran(j)*5.4,.72+ran(j+2)*.5,()=>{
    r(-6,-6,12,12,['#ac9a75','#5d5436','#937e5b','#ded5ae','#aa653e'][j%5],3);r(-4,-5,10,2,'#432d2547')
   })
  }
 });
 veil(q,()=>{l(edge(0).slice(34,116),'#fff5bb',2.8,[8,9])});
 if(t>7&&t<15)veil(ease((t-7)/1.1)-ease((t-13.2)/1.8),()=>boat(450+(t-11)*26,331,.65));
 txt(q<.5?'Shallow channel':'Proposed dredging',32,48,39,pine,'left',700);
 txt('Illustrative cross section',868,51,24,pine,'right');
 r(0,526,900,154,grad(526,680,'#34291d00','#261f15af','#221e19cb'));
 label(q<.5?'Waste and sediment obstruct the old channel.':'The dotted line shows the former riverbed.',450,599,28,paper);
 txt(q<.5?'Water has little room to flow.':'The proposal also protects the banks with stone and planting.',450,641,22,paper,'center')
}
function riverMarket(g,t,a,p){
 const {rect:r,line:l,circle:c,oval:o,fill:f,text:txt,tree,person}=a;
 const {city,building,water,boat,stall,at,basket,path,grad}=p;
 city(320,183);
 for(let j=0;j<9;j++)building(-121+j*149,343,140,118+ran(40*j)*78,j+1,true);
 for(let j=0;j<5;j++){tree(105+j*198,296,46+ran(j)*25,j)}
 r(0,328,900,78,'#c29e73');r(0,342,900,32,'#d5b88b');
 for(let j=0;j<3;j++){
  let x=110+j*340;
  stall(x,343,1.1,['Produce','Fruit market','Produce'][j]);
  f([[x-166,149],[x-107,116],[x+115,116],[x+164,149]],'#9c4b31');
  for(let i=0;i<21;i++){
   let xx=(i-10)*10;
   l([[x+xx,117],[x+xx*1.46,148]],'#e69658',3);
  }
  r(x-169,144,338,6,'#562815')
 }
 for(let j=0;j<10;j++){
  let d=j<5?1:-1,x=mod(j*201+t*d*51,1020)-60;
  person(x,j<5?339:369,d>0?0:PI,60+j%3*2,coats[j%7],j+t*4.5);
  if(!(j%2)){
   let hands=j<5?315:345;
   l([[x-d*4,hands-16],[x+d*9,hands-3],[x+d*18,hands-1]],'#ba7952',4);
   basket(x+d*21,hands,.76,j)
  }
 }
 r(0,372,900,50,'#8c5938');r(0,372,900,7,'#e3c18a');
 for(let j=0;j<34;j++){r(28*j,380,25,25,'#aa764c');r(28*j,385,25,2,'#ecb57640')}
 water(402,692);
 for(let j=0;j<7;j++){
  let x=142*j+26;
  r(x,357,16,63,'#634432',3);r(x,358,16,7,paper);r(x,366,16,5,red);
  o(x+8,418,15,4,'#312b208c');if(j<6)path('M'+(x+8)+' 370 q 71 32 142 0','#44372d',2.5)
 }
 r(0,402,900,39,grad(402,441,'#2b282040','#2c392e00'));
 at(mod(1120-61*t,1220)-156,468,0,1,()=>{g.scale(-1,1);boat(0,0,.63,false)});
 for(let i=0;i<2;i++)boat(mod(t*83+i*830+371,1660)-369,570,1.43,true);
 for(let j=0;j<3;j++){tree(-33+j*43,648+j*34,91-j*10,j);tree(894-j*59,656+j*39,90-j*7,j+2)}
 r(0,545,900,135,grad(545,680,'#0a332900','#0c3429bd','#092a21ee'));
 txt('A landing for the market',34,48,39,pine,'left',700);txt('Proposed river freight',868,50,24,pine,'right');
 txt('Sadarghat to Gabtoli via the restored channel',450,633,28,paper,'center',700)
}
function bridge(g,t,a,p){
 const {rect:r,line:l,circle:c,oval:o,fill:f,text:txt,tree,person}=a;
 const {city,water,boat,path,grad,label}=p;
 city(418,211,685);
 r(0,0,900,418,grad(0,418,'#ffaa4600','#ec813743','#cc63354f'));
 for(let j=0;j<4;j++)for(let x of [12+j*64,897-j*64])tree(x,406,58+ran(j)*21,j);
 water(428,690);
 for(let k=0;k<2;k++){
  let x=77+k*746;
  f([[x-47,324],[x+47,324],[x+37,477],[x-37,477]],'#baa580');
  r(x-38,327,76,39,'#573e2d6b');
  for(let i=-1;i<=1;i++)r(x+i*17-4,355,8,110,'#a58861');
  r(x-57,456,114,26,'#846a4c');r(x-57,456,114,6,'#dab989');
  for(let i=0;i<21;i++)r(x-59+19*sin(i+t*3),481+i*4,112,3.1,'#d5a97157');
  for(let i=0;i<21;i++)r(x-38+ran(i)*89,481+i*4,11,2,'#45392d8c')
 }
 const arch='M63 317 Q450 -92 837 317',high='M63 318 Q450 -39 837 318';
 path(arch,'#173a36',22);path(arch,'#357461',15);path(arch,'#ebb760',3);
 path(high,pine,7);
 for(let j=0;j<=18;j++){
  let x=63+j*43,q=j/18,y=317-818*q*(1-q);
  l([[x,y],[x,311]],'#1c403b',3);c(x,y,4.6,gold);
  if(j<18)l([[x,y],[x+43,318-714*(q+1/18)*(1-q-1/18)]],pine,4)
 }
 for(let j=0;j<8;j++){
  let x=139*j-35;
  c(x,196,23,'#fff0a648');c(x,196,16,'#ffeb9e64');
  l([[x,305],[x,206]],ink,5);r(x-11,181,22,30,gold,6);r(x-7,184,14,22,'#fff5bd',4);r(x-15,177,30,8,pine,5);c(x,174,5,pine)
 }
 for(let j=0;j<11;j++){
  let d=j%3?1:-1,x=mod(j*91+d*t*50,1000)-40;
  person(x,308-(j%2)*6,d>0?0:PI,54+ran(j)*8,coats[j%7],t*4.6+j)
 }
 r(0,306,900,31,pine);r(0,307,900,6,'#f7be68');r(0,316,900,8,'#5c785f');
 for(let j=0;j<74;j++){r(j*13,276,2.6,30,ink);c(j*13,321,2,'#efd38e')}
 r(0,273,900,5,'#173f3d');r(0,272,900,2,'#eeae46');
 for(let j=0;j<5;j++){
  tree(2+j*22,375+34*j,74-j*8,j);tree(906-j*24,375+32*j,77-j*7,1+j)
 }
 boat(mod(t*66+213,1320)-202,555,1.13,false);
 for(let j=0;j<4;j++){tree(16+j*49,636+j*34,104-j*7,j);tree(851-j*59,649+j*37,115-j*9,j+1)}
 r(0,550,900,130,grad(550,680,'#0a332900','#0c3429bd','#092a21ee'));
 txt('Crossing the channel',36,50,40,pine,'left',700);txt('Illustrative proposal',866,52,24,pine,'right');
 label('A bridge for walking, with room for boats below',450,635,27,paper)
}
window.options.capstone=[
 choice('A changing channel','The moving comparison reveals a proposal for the blocked channel. The buildings, bridges and channel alignment are illustrative.',22,0,(g,t,a)=>window.trialScenes.corridor(g,t,a)),
 choice('The river plan','Follow the proposed channel past the fruit market toward Showarighat. The plan shows how paths and crossings could connect the riverfront.',20,6,(g,t,a)=>window.scenes.capstone.draw(g,t,1,a)),
 choice('Below the water','This illustrative section shows how dredging could open up the channel. Stone and vegetation are examples of bank protection considered in the proposal.',20,10,channelSection),
 choice('The market landing','A cargo boat passes the fruit market in this view of the proposed freight route between Sadarghat and Gabtoli.',20,5.3,riverMarket),
 choice('Across the channel','A passenger boat passes below people crossing between the banks. The arch illustrates one possible form for a footbridge.',20,6.6,bridge)
];
const agenda=['Flood readiness','Clean energy','Heat and health'];
// Small animated views of the example topics used in the original CLIMAS study.
function weather(g,t,a,p,x,y,rad,type){
 const {rect:r,line:l,fill:f,circle:c,oval:o,tree}=a;
 const {mask,at,grad,building,path}=p;
 mask(x,y,rad,()=>at(x,y,0,rad/120,()=>{
  r(-123,-123,246,246,grad(-120,90,...[
   ['#619bad','#c4d0bb'],['#6ac3b4','#faedb9'],['#f2b25c','#ffdda6'],['#adcfc5','#ffe6be']
  ][type]));
  function wind(xx,yy,s){
   at(xx,yy,0,s,()=>{
    f([[-6,105],[-1,0],[3,0],[9,105]],'#fff8df');
    for(let j=0;j<3;j++)at(0,0,t*1.54+j*TAU/3,1,()=>{
     f([[0,0],[-7,-19],[0,-64],[2,-25]],'#fdf6df');l([[0,-64],[-2,-56]],red,2)
    });
    c(0,0,6,pine);c(-1,-1,4,paper)
   })
  }
  function cloud(x,y,s,col){
   at(x,y,0,s,()=>{r(-41,-8,82,23,col,12);c(-21,-10,18,col);c(4,-16,23,col);c(23,-5,16,col)})
  }
  if(type===0){
   for(let i=0;i<3;i++)cloud(i*78-83+7*sin(i+t*.81),-59-11*sin(i),1,'#527782');
   for(let j of [-1,1]){r(80*j-3,8,7,45,'#67432d');tree(j*80,8,32,j+1)}
   r(-50,-12,100,96,'#edb662');f([[-50,-12],[0,-46],[50,-12]],'#edb662');
   l([[-61,-10],[0,-48],[61,-10]],'#a53f2b',11);r(-12,11,24,47,ink);
   for(let x of [-40,19]){r(x,4,20,23,paper);r(x+3,7,14,16,'#4b8080')}
   for(let i=0;i<6;i++){
    let yy=22+i*19+7*sin(t);
    r(-140,yy,280,31,i%2?'#397788':'#499aa2');
    for(let j=-7;j<=6;j++)o(j*21+7*sin(t*2+i),yy,12,6,i%2?'#397788':'#499aa2')
   }
   for(let j=0;j<64;j++){
    let x=mod(ran(j)*270-t*31,270)-136,y=mod(j*22+t*172,242)-130;
    l([[x,y],[x-3,y+9]],'#e3fffbae',1.6)
   }
  }else if(type===1){
   c(55,-51,24,'#fff3b4');cloud(-75+17*sin(t*.41),-60,.72,'#f8efce');
   o(56,109,225,99,'#648f50');
   wind(55,3,.67);wind(-36,-32,1.16);o(-70,127,251,84,'#275c43');
   f([[-27,51],[78,51],[96,92],[-9,92]],'#2b5262');
   for(let j=0;j<=5;j++)l([[-27+j*21,51],[-9+j*21,92]],paper,1.5);
   for(let j=0;j<=3;j++)l([[-27+j*6,51+j*13.7],[78+j*6,51+j*13.7]],paper,1.5)
  }else if(type===2){
   for(let j=0;j<12;j++)at(0,-48,j*PI/6+t*.08,1,()=>l([[0,41],[0,51+sin(j+t)*4]],'#fffaaf',5));
   c(0,-48,32,'#fff5b6');
   for(let j=0;j<5;j++)building(j*56-136,104,55,56+ran(j+4)*64,j);
   for(let j=0;j<3;j++)path('M'+(-44+j*45)+' 78 q '+(sin(2*t+j)*22)+' -21 0 -36 t 0 -29','#fff2bdcf',5)
  }else{
   for(let j of [-1,1])tree(j*87,14,41,j+3);
   r(-75,-20,150,109,'#afbaac');r(-42,-71,84,163,'#f5e5ba');
   r(-45,-74,90,10,pine);r(-7,-58,14,42,red);r(-21,-44,42,14,red);
   for(let i=0;i<7;i++)for(let j=0;j<3;j++)r(-65+i*20,1+j*19,10,12,'#436964');
   r(-17,40,34,42,pine);r(-140,72,280,44,'#56766f');
   let x=mod(t*53+175,370)-182;
   r(x-27,46,46,30,paper,3);r(x+17,56,18,20,paper,4);r(x+21,59,10,9,ink);r(x-9,50,5,20,red);r(x-16,57,19,5,red);
   for(let j=0;j<2;j++)c(x-15+j*37,77,7,ink)
  }
 }))
}
function table(g,t,a,p){
 const {rect:r,line:l,circle:c,oval:o,fill:f,text:txt,tree,ease}=a;
 const {at,label,wood,grad,sheet,vignette}=p;
 wood();r(0,0,900,680,'#472e1b42');
 c(450,340,382,'#183f33');c(450,340,367,'#b7a15c');c(450,340,364,'#215448');
 for(let j=0;j<68;j++)at(450,340,j*TAU/68,1,()=>f([[-7,334],[0,359],[7,334],[0,319]],'#efcf794c'));
 for(let i=0;i<8;i++){
  at(450,340,i*PI/4+.3927,1,()=>{
   r(-66,224,132,113,'#372c21',29);r(-64,219,126,109,'#c79054',26);
   r(-60,226,118,96,'#613b2e',22)
  })
 }
 c(458,355,241,'#0c291fbf');c(450,340,241,'#834328');c(450,340,236,'#f7c584');c(450,340,230,'#dba164');
 for(let i=0;i<140;i++)c(450,340,227-i*1.37,i%2?'#80412a15':'#ffdc9914');
 // 8 seated participants, moving sleeves and hands, individual notes.
 for(let i=0;i<8;i++){
  at(450,340,i*PI/4+.3927,1,()=>{
   const skin=['#c88455','#efbf94','#905e43','#af6b4f'][i%4],coat=coats[i%7],hair=['#272625','#6a452d','#493431','#c8b79d'][i%4];
   let tilt=.13*sin(t*1.23+i),active=floor(t/2.25)===i;
   sheet(-34,165,61,75,'#fff4d5');for(let k=0;k<6;k++)r(-27,175+k*9,32+ran(k)*14,2,'#977d58');
   c(50,175,14,paper);c(50,175,11,'#7f4935');c(48,172,7,'#613825');
   o(0,273,68,34,coat);
   for(let d of [-1,1]){
    const X=d*(27+12*sin(i+t*d)),Y=204+11*cos(i+1.4*t)+2*d;
    l([[d*44,274],[d*55,236],[X,Y]],coat,24);
    l([[X,Y],[X*.7,Y-13]],skin,14);
    if(d===1)l([[X+11,Y-5],[X-11,Y-20]],ink,3)
   }
   at(0,269,tilt,1,()=>{
    o(0,3,37,38,'#201b183b');c(0,0,34,skin);o(0,6,37,34,hair);
    if(i%3===0)c(1,31,19,hair);
    if(i%2===0){
     for(let k=0;k<7;k++)o(-21+k*7,-8+sin(k)*5,8,12,'#19141126')
    }else l([[-21,9],[-9,23],[14,25]],'#ffedb62a',3)
   });
   if(active){c(-50,176,14,'#eb8d4188');c(-50,176,9,red)}
   l([[-50,176],[-50,198]],ink,4);c(-50,178,6,ink);c(-50,176,3,active?gold:'#7a8978')
  })
 }
 const k=floor(t/6)%3;
 c(450,340,159,pine);c(450,340,153,'#e4af65');c(450,340,150,pine);
 label('Example agenda',450,268,30,paper);
 for(let j=0;j<3;j++){
  let y=321+44*j;
  if(k===j)r(332,y-17,236,36,gold,18);
  txt(agenda[j],450,y,24,k===j?pine:paper,'center',700)
 }
 for(let x of [0,900])for(let y of [0,680]){tree(x,y,109,x+y);tree(x?877:12,y?586:83,65,x+y+1)}
 vignette()
}
// The presentation reuses these four animated topic illustrations.
if(window.storyArt) window.storyArt.climateDetail=(g,t,a,x,y,r,i)=>weather(g,t,a,studio(g,a,t),x,y,r,i);
function network(g,t,a,p){
 const {rect:r,line:l,circle:c,oval:o,text:txt,tree}=a;
 const {label,grad,at}=p;
 r(0,0,900,680,grad(0,680,'#0e372e','#215848','#0d332c'));
 // Fine rings and smaller dots represent the connections in a topic map.
 for(let i=0;i<16;i++){
  g.beginPath();g.ellipse(450,340,164+i*28,97+i*24,-.18,0,TAU);g.strokeStyle='#ffefaf11';g.lineWidth=1.3;g.stroke()
 }
 for(let j=0;j<84;j++)c(ran(j)*900,ran(j+9)*680,1.2+ran(5*j)*2,'#f8eaac55');
 const xy=[[205,157],[694,157],[205,478],[694,478]],active=floor(t/4)%4;
 for(let j=0;j<4;j++){
  let [x,y]=xy[j];
  l([[x,y],[450,340]],active===j?'#f8ce79':'#93ae79',4);
  for(let i=0;i<3;i++){
   let v=mod(t/3+i/3,1);
   c(mix(x,450,v),mix(y,340,v),active===j?8:4,paper)
  }
 }
 for(let j=0;j<4;j++){
  let [x,y]=xy[j],rad=119+(active===j?5*sin(t*PI/4)**2:0);
  c(x+6,y+7,rad+7,'#0c1d1aad');c(x,y,rad+6,active===j?gold:'#9dba8b');c(x,y,rad+2,pine);
  weather(g,t,a,p,x,y,rad-2,[0,1,2,3][j]);
  label(['Floods','Energy','Heat','Health'][j],x,y+159,32,active===j?gold:paper)
 }
 c(450,340,112,gold);c(450,340,107,pine);c(450,340,101,paper);
 label('Climate',450,318,40);label('risk',450,363,41);
 for(let x of [0,900])for(let y of [0,680])tree(x,y,66,x+y+1)
}
function desk(g,t,a,p){
 const {rect:r,line:l,text:txt,circle:c,ease}=a;
 const {wood,label,sheet,at,cup,pencil,vignette}=p;
 const k=floor(t/6)%3,q=mod(t,6);
 wood();
 at(39,72,-.095,1,()=>sheet(0,0,368,515));
 at(61,64,.039,1,()=>{
  sheet(0,0,388,532);r(26,32,10,36,red);
  txt('Example report',54,52,34,pine,'left',700);
  for(let i=0;i<3;i++){
   let y=118+i*137;
   if(i===k)r(25,y-19,327*ease(q/1.5),39,'#f4c361',5);
   txt(['Flooding','Solar energy','Extreme heat'][i],33,y,27,pine,'left',700);
   for(let j=0;j<4;j++){
    let x=34;
    for(let h=0;h<(j===3?3:5);h++){
     let w=39+ran(j*8+h+i)*24;
     r(x,y+32+j*16,w,6,h%2?'#aa997e':'#87765c',2);x+=w+10
    }
   }
  }
 });
 at(501,142,-.031,1,()=>{
  r(9,8,327,419,'#38251149',15);r(0,0,327,419,pine,13);
  sheet(15,15,297,388);r(100,-20,127,54,'#be934d',8);r(107,-15,112,27,'#e4bc76',6);c(162,-2,9,'#876643');
  label('Agenda topics',164,76,31);
  for(let j=0;j<3;j++){
   let y=158+j*84;
   if(j===k)r(30,y-27,268*ease((q-2)/1),55,'#c9dca9',7);
   c(56,y,15,pine);label(j+1,56,y+1,18,paper);
   txt(agenda[j],83,y,23,pine,'left',700)
  }
 });
 // The lens follows the report term paired with the highlighted agenda topic.
 let next=(k+1)%3,y=201+139*mix(k,next,ease(q-5));
 let x=369+14*sin(t*TAU/6);
 at(x,y,0,1,()=>{
  const angle=.72-.19*sin(t);
  at(0,0,angle,1,()=>{r(53,-10,103,28,'#6c451c88',10);r(54,-12,97,23,pine,8);r(58,-11,24,22,'#cf9754',3)});
  c(5,8,64,'#3a240d3b');c(0,0,64,'#9c6c34');c(0,0,60,gold);
  weather(g,t,a,p,0,0,55,k)
 });
 cup(803,57,.95);pencil(191,632,.032,1.17);vignette()
}
function neighborhood(g,t,a,p){
 const {rect:r,line:l,text:txt,circle:c,oval:o,tree,fill:f,ease,person}=a;
 const {building,city,water,at,grad,label}=p;
 const k=ease((t-6)/4)-ease((t-16)/4),pulse=.5+.5*sin(t*2);
 city(395,222,691);
 r(0,0,900,415,'rgba(235,124,41,'+(.08+.11*pulse)+')');
 for(let i=0;i<14;i++)at(691,139,i*TAU/14+t*.059,1,()=>l([[0,57],[0,76+pulse*16]],'#ffed9c',6));
 c(691,139,51+20*pulse,'#ffeb973e');c(691,139,47,'#fffaad');
 r(0,0,900,415,'rgba(56,90,110,'+(.68*k)+')');
 for(let i=0;i<5;i++)building(i*208-53,462,176,152+ran(i+2)*123,i,true);
 for(let i=0;i<3;i++){
  let x=98+i*321;
  r(x,331,18,146,'#5c3a26');
  for(let j=-1;j<2;j++){
   l([[x+10,424],[x+j*48,343]],'#694731',11);tree(x+j*40,301+abs(j)*34,71-j*8,i+j)
  }
 }
 r(0,453,900,52,'#d6bd92');r(0,501,900,179,'#515755');
 for(let j=0;j<18;j++){r(j*50,495,50,13,j%2?'#dfd7b8':'#3b473f');if(j%4===1)r(j*50,576,86,5,paper)}
 for(let i=0;i<8;i++){
  let x=mod(i*123+t*50,1000)-40;
  person(x,480+i%3*4,0,60,coats[i%7],t*4.6+i);
  if(i%3===0){
   l([[x+10,455],[x+10,396]],ink,3);
   f([[x-38,407],[x-20,393],[x+11,384],[x+41,394],[x+54,407]],coats[(i+1)%7]);
   f([[x-16,407],[x+11,384],[x+28,407]],paper)
  }
 }
 // The two weather examples use the same imagined street.
 p.veil(1-k,()=>{
  for(let j=0;j<5;j++)p.path('M'+(125+j*171)+' 572 q '+(12*sin(t*2+j))+' -21 0 -42 t 0 -40','#ffedb479',3.3)
 });
 p.veil(k,()=>{
  r(0,0,900,680,'#14355747');
  let top=681-k*203;
  water(top,695);
  for(let i=0;i<170;i++){
   let x=mod(1030*ran(i)-t*65,1030)-70,y=mod(i*211+t*401,740)-55;
   l([[x,y],[x-4,y+24]],'#e4f6ecaa',1.7)
  }
  for(let i=0;i<41;i++)o(ran(i)*900,top+ran(23*i)*191,5+4*sin(i+4*t),2,'#c5efe485')
 });
 r(0,0,900,130,grad(0,130,'#ffebc1','#ffebc1da','#ffebc100'));
 txt('One street, two questions',34,51,38,pine,'left',700);txt('Example agenda',865,53,25,pine,'right');
 r(0,542,900,138,grad(542,680,'#09292400','#0b332ada','#0c3029f4'));
 p.veil(1-k,()=>label('How can we protect people from extreme heat?',450,627,31,paper));
 p.veil(k,()=>label('How should we prepare for floods?',450,627,31,paper))
}
function laptop(g,t,a,p){
 const {rect:r,line:l,circle:c,fill:f,text:txt,tree,ease,oval:o}=a;
 const {at,city,grad,label,veil,vignette}=p;
 city(358,245);
 for(let i=0;i<6;i++){tree(i*188-15,353,84+i*3,i+2)}
 r(0,0,900,438,'#faebba33');r(0,0,47,422,'#725339');r(858,0,42,422,'#725339');
 for(let i of [250,648]){r(i,0,18,392,'#84684e');r(i+13,0,6,392,'#fff3c6')}
 r(0,356,900,57,'#926a44');r(0,400,900,280,grad(400,680,'#f2c286','#b47947'));
 for(let j=0;j<66;j++)l([[0,402+4.5*j],[900,402+4.5*j+sin(j)*19]],'#906a4548',1);
 // A fictional demonstration of text analysis, drawn on a laptop screen.
 o(459,615,435,44,'#512e1c53');
 r(109,56,684,436,'#23342e',24);r(119,66,664,416,'#3f4945',18);r(132,85,638,379,pine,7);c(450,74,4,'#081f20');
 let k=floor(t/6)%3,u=mod(t,6),col=['#9ed6d0','#e6d775','#f0ac7e'][k];
 let term=['Floods','Energy','Heat'][k],topic=agenda[k];
 txt('CLIMAS',163,128,29,paper,'left',700);txt('Example text analysis',731,129,22,paper,'right');
 l([[161,162],[742,162]],'#d3ce8d88',2);
 weather(g,t,a,p,281,312,110,k);
 txt('Report topic',437,211,23,'#bed4c5');
 let n=floor(ease(u/.94)*(term.length+1));
 txt(term.slice(0,n),436,257,39,col,'left',700);
 txt('Agenda suggestion',437,341,23,'#bed4c5');
 let h=floor(ease((u-2)/1.5)*(topic.length+1));
 let draft=topic.slice(0,h);
 txt(draft,436,389,34,paper,'left',700);
 if(mod(t*2,2)<1)r(438+g.measureText(draft).width,372,3,30,gold);
 for(let i=0;i<3;i++)r(439+i*18,296,11,5,u>1+i*.25?col:'#34705d',2);
 f([[109,490],[792,490],[863,618],[38,618]],'#a69d84');r(38,615,825,13,'#635e52',7);
 f([[113,492],[785,492],[847,609],[53,609]],'#d8ccb1');
 for(let j=0;j<5;j++)for(let i=0;i<14;i++){
  let x=143+i*44-j*(14-i*1.96),y=496+15*j;
  r(x,y,38+j*2,11,(j*14+i)===floor(t*7)%70?gold:'#394447',2)
 }
 r(351,575,197,28,'#b9ad93',5);r(356,577,186,23,'#c6bba1',5);
 // Potted plant on the desk, outside the screen.
 for(let j=0;j<11;j++){
  let x=49+(ran(j)-.5)*88,y=261+ran(j+11)*110;
  l([[45,424],[x,y]],'#37683d',4);
  at(x,y,sin(j)*.86+.06*sin(t),1,()=>{o(0,0,16,52,j%2?jade:'#5b8e42');r(-1,-32,2,82,'#98b662')})
 }
 f([[-3,405],[96,405],[81,494],[6,494]],'#b25933');r(-9,391,110,27,'#dc8750',6);
 c(859,444,36,paper);c(859,444,24,'#946743');r(812,398,54,93,paper,8);o(839,398,27,7,'#693a24');
 for(let i=0;i<2;i++)p.path('M'+(834+i*10)+' 385 q '+(11*sin(t*2+i))+' -25 0 -48 t 0 -38','#fffbdbba',3);
 vignette()
}
window.options.indetechs=[
 choice('At the assembly','The highlighted item moves through a sample agenda. The tool helped organizers find evidence for citizen discussions.',18,8,table),
 choice('A map of ideas','The lines show how a broad concept can link to more specific topics in reports. This example connects climate risk with floods, energy, heat and health.',16,2.2,network),
 choice('Reading the reports','A lens follows a term in an example report. The matching agenda topic lights up on the clipboard.',18,3.7,desk),
 choice('Two public questions','Heat and flooding change the same imagined street. Each view suggests a question that a climate assembly could discuss.',20,13,neighborhood),
 choice('On the laptop','The laptop pairs a report topic with a possible discussion item. The screen illustrates the idea behind the tool and uses example text.',18,10,laptop)
];
})();
