/* Journey alternatives for Dhaka, BUET and the waterbus thesis.
   These are original illustrations. Locations and objects are schematic.
   Sources: local CV, V4 content and BUET thesis, pp. 3, 49–50 and 68–69. */
(() => {
'use strict';
const {sin,cos,PI}=Math, TAU=PI*2,wrap=x=>x-Math.floor(x),mix=(x,y,q)=>x+q*(y-x);
const ink='#123f35',cream='#fff1cf',amber='#ffb845',red='#c4462e',deep='#182e35';
const tones=['#c85437','#378a80','#355d88','#e7a534','#f1e2bd','#883549','#236254'];
let g,t,p,A,r;
const random=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
const pick=list=>list[Math.floor(r()*list.length)];
function gradient(x,y,u,v,...colors){
 const d=g.createLinearGradient(x,y,u,v);
 colors.forEach((k,i)=>d.addColorStop(i/(colors.length-1),k));return d
}
const V=(a,b,...k)=>gradient(0,a,0,b,...k),H=(a,b,...k)=>gradient(a,0,b,0,...k);
function glow(x,y,R,color){
 const d=g.createRadialGradient(x,y,0,x,y,R);
 d.addColorStop(0,color);d.addColorStop(1,color.slice(0,7)+'00');box(x-R,y-R,2*R,2*R,d)
}
function box(x,y,w,h,k,d=0){g.fillStyle=k;if(d){g.beginPath();g.roundRect(x,y,w,h,d);g.fill()}else g.fillRect(x,y,w,h)}
function dot(x,y,w,k,h=w,a=0){g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fillStyle=k;g.fill()}
function path(points,fill,edge,width=1){
 let q;
 if(typeof points==='string')q=new Path2D(points);
 else if(points instanceof Path2D)q=points;
 else{q=new Path2D();q.moveTo(...points.slice(0,2));for(let j=2;j<points.length;j+=2)q.lineTo(points[j],points[j+1]);if(fill)q.closePath()}
 if(fill){g.fillStyle=fill;g.fill(q)}
 if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(q)}
 return q
}
const line=(pts,k,w=1)=>path(pts,null,k,w);
function txt(s,x,y,size,k=ink,align='center',style='bold'){
 g.font=style+' '+size+'px Cambria,serif';g.textBaseline='middle';g.textAlign=align;g.fillStyle=k;g.fillText(s,x,y)
}
function at(x,y,s,a,render){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);render();g.restore()}
function crop(q,render){g.save();g.clip(path(q));render();g.restore()}
const layers=new Map();
function layer(name,paint){
 if(!layers.has(name)){
  if(layers.size>15)layers.delete(layers.keys().next().value);
  const old=g,orig=r,canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=816;
  g=canvas.getContext('2d');g.scale(1.2,1.2);g.lineJoin=g.lineCap='round';r=random(2017);
  try{paint();layers.set(name,canvas)}finally{g=old;r=orig}
 }
 g.drawImage(layers.get(name),0,0,900,680)
}
function finish(){
 layer('texture',()=>{
  const img=g.createImageData(1080,816);
  for(let i=0;i<img.data.length;i+=4){let v=r()*255;img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=12}
  g.putImageData(img,0,0);
  const l=g.createRadialGradient(435,302,215,435,302,555);
  l.addColorStop(0,'#0d283000');l.addColorStop(1,'#11253433');box(0,0,900,680,l)
 })
}
function clouds(x,y,s,opacity=1){
 at(x,y,s,0,()=>{
  let q=random(32);g.globalAlpha*=opacity;
  for(let i=0;i<94;i++){
   const a=q()*232-116,b=(7+q()*16)*(1-Math.abs(a)/120),w=12+27*q();
   dot(a,5-b,w,'#fffbdd42',w*.44)
  }
 })
}
function sky(y=314){
 box(0,0,900,680,V(0,y,'#6bacbf','#cbe3d8','#fcd79d'));glow(631,112,179,'#ffedbdaa');
 dot(631,112,36,'#fff8cd');clouds(240,110,.92);clouds(715,136,1.38,.66);clouds(430,71,.43)
}
function skyline(y,k=1,shared=false){
 for(let j=0;j<3;j++){
  for(let x=-8;x<935;){
   const w=(13+40*r())*k,h=(34+100*r())*k*(1.35-.34*j),v=y-h;
   box(x,v,w,h,j?pick(['#d49e76','#ad6755','#cbaf86','#e4b67f','#66949a','#d8ceab']):'#719498');
   box(x+w*.77,v,w*.27,h,'#152c4044');box(x+4,v-9*k,w*.31,9*k,'#515753');
   for(let z=0;z<2;z++)box(x+r()*w,v,.85,-r()*22*k,'#52473d');
   for(let a=v+2;a<y;a+=12*k){
    box(x,a,w,1.1*k,'#ffd79a99');
    for(let b=x+1.3*k;b<x+w-4*k;b+=7*k)box(b,a+2*k,4.1*k,6*k,r()<.18?'#ffe2a2':'#2d394898')
   }
   x+=w
  }
  const haze=j===0?'#ffe3ba63':j===1?'#ffe6ae42':'#fff0ca24';
  if(!shared)box(0,0,900,y,haze)
 }
}
function flight(){
 for(let j=0;j<7;j++){
  const x=1050-wrap(p+j*.032+.27)*1250,y=63+sin(4*j)*20+sin(5*p*TAU+j)*6,f=sin(16*p*TAU+j)*6;
  line([x-9,y+f,x-3,y-2,x,y,x+3,y-2,x+9,y+f],'#334548',1.8)
 }
}
function foliage(x,y,R,light=false){
 const pal=light?['#40654b','#5e8846','#95ac44','#d1bc4e']:['#0e372e','#236046','#5a8731','#a1ac42'];
 for(let i=0;i<24;i++){
  let a=r()*TAU,h=R*Math.sqrt(r()),u=x+h*sin(a),v=y+h*cos(a)*.76;
  dot(u,v,R*.34,pal[0],R*.26);
  for(let j=0;j<37;j++){
   let b=r()*TAU,d=R*.35*Math.sqrt(r());
   dot(u+d*sin(b),v+d*cos(b),R*(.026+.072*r()),pal[1+Math.floor(1.63*r()+(cos(b)<-.38?.55:0))],R*(.015+.041*r()),r()*PI)
  }
 }
}
function tree(x,y,h){
 dot(x+28,y,h*.53,'#14372242',h*.062);
 line([x,y,x-4,y-h*.56,x+6,y-h*.95],'#513b27',h*.071);
 for(let i=0;i<6;i++){
  line([x,y-h*.49,x+.26*h*sin(i),y-h*(.72+.19*r())],'#654733',.032*h)
 }
 foliage(x,y-h*.93,h*.41);foliage(x-h*.23,y-h*.78,h*.27);foliage(x+h*.29,y-h*.87,h*.23,true)
}
function frameLeaves(){
 for(let j=0;j<2;j++)at(j*900,0,1,0,()=>{
  if(j)g.scale(-1,1);
  line([-12,178,30,69,174,-20],'#3e392a',18);
  for(let i=0;i<5;i++)foliage(40*i-14,82-32*i,46+21*r());
  for(let i=0;i<35;i++){
   const x=r()*183,y=123-x*.82+38*r();
   line([x,y-38,x+4,y+13],'#315838',1.38);
   for(let a=0;a<7;a++)dot(x+(a%2?10:-4),y+7*a-31,6+5*r(),pick(['#366736','#194730','#91a83a','#336d39']),3,a%2?.58:2.12)
  }
 })
}
function petals(count=23){
 for(let i=0;i<count;i++){
  let k=wrap(p*(i%2?2:3)+i*.329),a=TAU*k;
  dot((i*139.1)%900+sin(3*a+i)*34,-26+748*k,4.1+2*sin(i),i%3?'#db9b35':'#abbe47',1.9,2*a+i)
 }
}
function flag(x,y,w){
 line([x,y-6,x,y+w*1.1],'#3c5256',2.6);dot(x,y-7,3,amber);
 const rip=j=>sin(4*TAU*p-j*.09)*.08*j;
 let pts=[];
 for(let i=0;i<=w;i+=2)pts.push(x+i,y+rip(i));
 for(let i=w;i>=0;i-=2)pts.push(x+i,y+w*.59+rip(i));
 path(pts,'#07674a');dot(x+w*.446,y+w*.3+rip(w*.446),w*.19,'#f04130')
}
function pedestrian(x,y,S,i,face=1,phase=0,student=false){
 at(x,y,S,0,()=>{
  g.scale(face,1);
  const skin=['#a86641','#c68655','#85472d','#b47a47'][i%4],k=tones[i%7],swing=sin(phase);
  dot(13,0,27,'#19372a49',5);
  for(let v of [-1,1]){
   const X=v*17*swing,Y=-4-Math.max(0,v*cos(phase))*10;
   line([0,-40,X*.44+3,-22,X,Y],v>0?'#2a4146':'#132936',8);
   line([X-1,Y,X+7,Y+1],'#17232c',5)
  }
  line([3,-64,12,-51,7+14*swing,-37],skin,6.4);
  box(-4,-77,9,14,skin);dot(1,-82,10,skin,12);dot(-1,-88,11,'#25292d',7);dot(-5,-82,5,'#25292d',8);
  path('M-12 -64Q-7 -73 5 -68L10 -63L13 -36L-13 -36Z',k);
  if(i%3===1){
   path('M-11 -41L9 -42L15 -15L-15 -14Z',k);
   path('M7 -90Q-7 -101 -11 -85L-14 -68L-23 -59L-5 -61L9 -65L6 -74L-2 -80L0 -88Z',i%2?'#f4a149':'#b13747')
  }
  if(student){
   box(-19,-67,13,33,deep,5);line([-13,-60,-10,-68,4,-64],'#172c2c',3);
   box(-20,-52,8,11,'#426067',2)
  }
  line([-3,-62,-5,-48,-2-15*swing,-36],skin,6.2);
  line([-3,-62,-4,-52],k,9)
 })
}
function spoke(x,y,R,a){
 dot(x,y,R,'#16282e');dot(x,y,R*.89,'#b4a790');
 for(let j=0;j<24;j++)line([x,y,x+R*.85*cos(a+j*PI/12),y+R*.85*sin(a+j*PI/12)],j%2?'#536565':'#f9eeda',1.3);
 dot(x,y,R*.18,'#153336');dot(x,y,R*.06,cream)
}
function rickshaw(x,y,s,a){
 at(x,y,s,0,()=>{
  dot(5,2,161,'#1522245e',15);
  for(let X of [-73,99])spoke(X,-43,42,a);
  line([-73,-43,-2,-44,69,-96,99,-43],'#195348',7);
  line([-73,-43,-17,-95,-2,-44,-73,-43],red,6);
  line([-2,-44,-26,-108,62,-103,-2,-44],'#e5a431',5);
  line([99,-43,61,-112,41,-121],deep,6);
  path('M-109 -100L-125 -161Q-73 -226 -34 -159L-24 -93Z','#185855','#163333',5);
  path('M-130 -161Q-99 -218 -45 -197Q-17 -190 -15 -160Z',V(-199,-161,'#ffd062','#d84427'),ink,3);
  line([-130,-160,-13,-160],'#efb735',9);
  for(let i=0;i<9;i++){
   const X=-123+i*13;
   line([X,-159,X,-149-i%2*4],i%2?red:cream,3);dot(X,-147-4*(i%2),3,'#e8a63e')
  }
  for(let i=0;i<3;i++){
   const X=-108+i*25;
   for(let j=0;j<6;j++)dot(X+7*sin(j*PI/3),-122+7*cos(j*PI/3),4,i===1?amber:'#ff7851');
   dot(X,-122,4,cream)
  }
  box(-114,-100,94,17,'#b43929',5);box(-115,-95,93,5,amber);
  const q=cos(a*.5),v=sin(a*.5);
  dot(-2,-44,12,'#283136');dot(-2,-44,8,'#b3b194');
  for(let d of [-1,1]){
   const a=-2+d*q*17,b=-44+d*15*v;
   line([-2,-44,a,b],'#c9c3bd',3);line([a-7,b+3,a+10,b+3],deep,4);
   line([-16,-100,13+d*11*q,-72+d*v*8,a-2,b-5],d<0?'#174554':'#296266',12);
   line([a-5,b-2,a+8,b-1],'#281f1c',5)
  }
  line([-20,-101,3,-147],H(-30,8,'#b2763f','#efcc83','#ffe5b9'),26);dot(8,-167,16,'#a86340',18);dot(5,-178,18,'#212831',9);
  dot(20,-166,2.1,deep);dot(2,-164,4,'#ca7f53');line([4,-151,13,-151],'#53342d',2);
  line([-8,-181,18,-174],'#b93b2d',6);
  line([7,-145,21,-124,45,-121],'#905337',10);line([5,-146,13,-132],cream,15)
 })
}
function cityBus(x,y,s){
 at(x,y,s,0,()=>{
  dot(0,-1,181,'#1c242857',12);box(-178,-138,356,126,'#c33a2b',14);
  box(-178,-131,356,74,'#f0cd99',9);
  for(let i=0;i<9;i++){
   const x=-169+i*38;
   box(x,-126,34,54,V(-128,-68,'#234050','#5c8580'),3);
   dot(x+14,-96,7,deep);dot(x+14,-81,11,deep,9);line([x+3,-81,x+30,-122],'#b6ede638',8)
  }
  box(-177,-65,354,6,amber);box(-178,-53,356,10,'#196951');
  box(-138,-126,40,109,deep);box(-135,-121,34,73,'#40686b');box(-120,-126,4,108,deep);
  for(let X of [-76,132]){dot(X,-20,25,'#1b2932');dot(X,-20,14,'#bfb09f');dot(X,-20,8,'#41525a')}
  box(161,-40,16,11,cream,3)
 })
}
function avenue(){
 layer('avenue',()=>{
  sky(270);skyline(336,1.35);
  for(let i=0;i<10;i++)tree(101*i-14,378,120+74*r());
  box(0,368,900,312,V(369,656,'#e6d1a0','#c58655'));
  for(let i=0;i<39;i++)box(i*24,438,24,14,i%2?'#394138':'#ffbd46');
  box(0,452,900,228,V(452,680,'#787167','#564e44'));
  for(let k=0;k<11;k++)box(k*105,515,52,6,cream);
  for(let j=0;j<2200;j++)box(r()*900,458+r()*219,3*r(),1,j%2?'#00111638':'#fff0c933');
  for(let x of [112,770]){
   line([x,392,x,107,x-68,107],'#2b4541',6);
   box(x-83,104,47,12,deep,4);
   for(let j=0;j<4;j++)line('M-60 '+(137+7*j)+' Q382 '+(244+8*j)+' 960 '+(121+8*j),'#2638368c',1.55)
  }
  box(637,179,139,63,ink,5);box(641,183,131,55,'#fff2c8',4);box(643,185,127,51,ink,3);
  txt('Dhaka',707,212,32,cream)
 });
 flight();
 for(let i=0;i<10;i++)pedestrian(wrap(i*.101+p*(i%2?1:-1))*1000-50,i%2?394:424,.83,i,i%2?1:-1,p*TAU*13+i,i%3===0);
 at(1050-1450*wrap(p+.36),494,1,0,()=>{g.scale(-1,1);cityBus(0,0,.87)});
 for(let i=0;i<2;i++)rickshaw(wrap(i*.5+p+.446)*1580-345,608+i*31,i?1:1.49,p*TAU*16);
 layer('canopy',frameLeaves);petals(10)
}


function timber(){
 for(let j=0;j<9;j++){
  let y=j*82;
  box(0,y,900,82,V(y,y+82,pick(['#91613d','#ac7448','#bd8957']),'#70432c'));box(0,y,900,2,'#553b27');
  for(let k=0;k<57;k++){
   let x=r()*900,u=y+r()*80;
   line([x,u,x+61,u+3*sin(k),x+210,u],k%2?'#efc58e2a':'#4325242a',r()+.45)
  }
 }
}
function paper(x,y,w,h,color){
 box(x+10,y+16,w,h,'#240c1757',6);
 for(let i=9;i>0;i--)box(x+i*.36,y+i,w,h,i%2?'#a98960':'#ddc299',5);
 box(x,y,w,h,color,4)
}
function pencil(x,y,a,L,k){
 at(x,y,1,a,()=>{
  box(-7,5,L+8,13,'#30192051',5);box(0,0,L,12,k,1);box(0,0,L,4,'#fff5cf85');
  path([0,0,-22,6,0,12],'#dfbd86');path([-14,4,-22,6,-14,8],deep);box(L-17,0,14,12,'#afbdaf');box(L-4,0,11,12,red,2)
 })
}
function book(x,y,w,h,ang,k,title){
 at(x,y,1,ang,()=>{
  paper(0,0,w,h,k);box(0,0,11,h,'#12282c55');box(17,0,2,h,'#fff9d453');
  if(title){txt(title,w*.53,37,23,cream);box(31,58,w-57,1.3,'#e3b775')}
 })
}
function sunLeaves(){
 layer(A.night?'leafShadeNight':'leafShade',()=>{
  if(!A.night)for(let i=0;i<3;i++)path([48+i*342,-12,168+i*342,-12,620+i*342,690,499+i*342,690],'#fff7ba20');
  for(let i=0;i<50;i++){
   const x=r()*148,y=r()*760;
   dot(x,y,41,'#0b1e3214',13,sin(i))
  }
  for(let j=0;j<13;j++){
   const x=r()*122,y=r()*145;
   line([-10,-15,x,y],'#344931',4);
   dot(x,y,39,A.night?H(x-28,x+40,'#0c261e','#315b33','#928b46'):H(x-28,x+40,'#153e2e','#558a37','#ccbe54'),14,j*.23)
  }
 });
 for(let i=0;i<37;i++)dot(450+422*sin(i*31+p*TAU),wrap(i*.53-p)*742-24,1.5+sin(i),i%2?'#fff3ae7a':'#fffbd383')
}
function scholarship(){
 layer('study',()=>{
  timber();book(16,212,202,319,-.27,'#bf5736','Mathematics');book(-21,263,212,307,-.16,'#205764','Physics');
  at(188,65,1,-.046,()=>{
   paper(0,0,536,579,'#f2dfb8');box(18,12,507,551,'#f6edcf');box(34,18,2,535,'#c7827061');
   for(let j=0;j<14;j++){
    box(-12,29+j*39,28,6,deep,3);box(-11,30+j*39,25,2,'#bcc4ba')
   }
   for(let i=0;i<16;i++)box(47,84+i*28,454,1,'#316a7142');
   txt('Higher Secondary Certificate',272,61,26,ink,'center','italic');
   txt('2017',275,139,65,'#143f36');txt('Board Scholarship',277,221,46,ink);
   txt('Bangladesh',275,272,27,'#6f5642','center','italic');
   path([225,350,213,516,248,492,271,525,285,350],red);
   path([272,350,288,519,315,488,350,508,320,350],'#19694c');
   for(let j=0;j<30;j++){
    const a=TAU*j/30;dot(276+69*cos(a),390+69*sin(a),18,j%2?'#c58a33':'#e9ad42',9,a)
   }
   dot(276,390,73,H(204,352,'#a56620','#f2c962','#fff3a3','#ca872c'));dot(276,390,63,'#763c16');dot(276,390,60,'#efbf58');
   dot(276,390,52,ink);
   for(let x of [-1,1])for(let j=0;j<6;j++)dot(276+x*(10+29*sin(j*.38)),421-j*10,7.4,'#ebbd6a',3.4,x*(.48*j-.8));
   path([252,378,275,385,301,378,301,402,275,410,252,402],cream);line([275,385,275,410],amber,2)
  });
  pencil(700,530,-1.25,213,'#e79420');pencil(729,545,-1.25,245,'#275451');
  dot(824,159,85,'#39212058');dot(808,143,83,'#d5c6aa');dot(808,143,76,'#fff5cc');
  box(838,103,61,25,cream,10);dot(809,144,58,'#917350');dot(807,141,58,cream);dot(807,141,49,'#663a20');dot(807,141,45,'#42261c');
  dot(779,122,12,'#fff5e035',4,-.75)
 });
 const light=273+128*sin(TAU*p);

 g.save();g.beginPath();g.arc(482,441,73,0,TAU);g.clip();
 box(387,352,188,179,gradient(light+164,400,light+235,383,'#ffffff00','#fffbe898','#fff8d000'));g.restore();
 for(let j=0;j<3;j++){
  let ph=wrap(j/3+p*3),pts=[];
  for(let k=0;k<16;k++)pts.push(797+13*j+sin(ph*TAU-k*.31)*k*.6,131-4*k-52*ph);
  g.globalAlpha=sin(PI*ph)*.39;line(pts,cream,4)
 }
 g.globalAlpha=1;sunLeaves()
}

function wing(){
 layer('altitude',()=>{
  box(0,0,900,680,V(0,680,'#105579','#90c4cd','#fce3ba','#c2b882','#4a7964'));
  glow(302,236,223,'#fff5b4df');dot(302,236,27,'#fffddd');
  for(let i=0;i<440;i++){
   let x=r()*900,y=361+330*r(),w=16+48*r();
   path([x,y,x+w,y-8,x+w+16,y+11,x+16,y+16],pick(['#497e6755','#2364543a','#ffe28e41']))
  }
  const river='M608 337 C 563 398 355 352 418 424 C482 491 663 414 680 475 C706 565 290 460 338 715';
  line(river,'#dfbd86',46);line(river,'#5f9ea7',39);
  box(0,300,900,200,V(302,500,'#ffddac','#ffe4b000'))
 });
 for(let j=0;j<20;j++){
  const q=wrap(p+j*.291),x=-305+1510*q,y=255+j*22;
  clouds(x,y,.66+1.32*wrap(j*.161),.4+.38*cos(j)**2)
 }
 const y=sin(TAU*p*3)*2.35;
 at(0,y,1,0,()=>{
  path('M260 628L538 468Q679 390 747 334L765 353L580 560L499 667Z',V(335,593,'#97aeb5','#e9f4ed','#658393'));
  path('M122 585L474 429L746 334L752 354L490 556L353 689L122 695Z',gradient(285,427,461,617,'#ccd4cf','#fff6df','#a9bac2','#8298a0'));
  path('M725 345L712 267Q714 255 728 254L764 352L726 372Z','#166550');
  path([718,261,728,255,763,348,744,356],red);
  line([127,584,474,429,726,342],'#fff8d7',5);
  line([145,646,403,513,724,353],'#607789',1.6);
  for(let i=0;i<7;i++){
   const w=i/7,x=266+w*425,y=521-w*154;
   line([x,y,x+80-57*w,y+125-101*w],'#576d813d',2)
  }
  for(let [x,v] of [[468,557],[584,482],[667,422]])path([x,v,x+19,v-8,x+68,v+5,x+51,v+10],'#7693a2');
  glow(368,489,76,'#ffdb7b8c')
 });
 layer('window',()=>{
  const hole='M185 650Q114 598 100 369Q91 121 192 55Q255 9 453 9Q677 8 735 70Q823 172 802 403Q785 614 687 660L600 711H284Z';
  g.save();g.beginPath();
  const frame=new Path2D(hole);frame.rect(-90,-90,1080,920);
  g.fillStyle=H(0,900,'#253e46','#c2c1b5','#919ba0','#b6b9b6','#132e3d');g.fill(frame,'evenodd');g.restore();
  line(hole,'#394b55',45);line(hole,'#879191',32);line(hole,'#213944',18);line(hole,'#151f27',7);
  box(0,0,900,147,V(0,147,'#1236477e','#18425700'));
  txt('Dhaka to Kalamazoo',450,125,39,ink)
 })
}
const channelPoint=y=>346+147*sin((y-78)/111);
function braided(){
 layer('riverAerial',()=>{
  box(0,0,900,680,'#d8bb83');
  for(let x=-14;x<907;x+=59)for(let y=-15;y<720;y+=64){
   box(x,y,55,59,pick(['#829156','#ded3b4','#8bb162','#bc9961']));
   for(let j=0;j<3;j++)for(let i=0;i<2;i++){
    const k=x+3+i*26,l=y+3+j*18;
    box(k+4,l+4,21,15,'#43373c62');box(k,l,21,15,pick(['#bf704d','#c79565','#558690','#e2d4ad']));
    box(k+3,l+2,6,4,'#3b48474d')
   }
  }
  for(let i=0;i<4;i++){
   const pts=[];
   for(let s of [1,-1])for(let j=-75;j<=75;j++){
    const y=341+5*j*s;
    pts.push(channelPoint(y)+s*([172,145,131,96][i]+14*sin(y/47)),y)
   }
   path(pts,['#64824c','#dda666','#3c9298','#418a8a'][i])
  }
  for(let i=0;i<1200;i++){let y=680*r();box(channelPoint(y)+r()*229-120,y,5+21*r(),1.4,'#e5fdff4d')}
 });
 r=random(600);
 for(let i=0;i<125;i++){
  const y=700*r(),x=channelPoint(y)+(205+118*r())*(i%2?1:-1);
  if(y>10&&y<680)A.tree(x,y,10+23*r(),i)
 }
 function craft(f,d){
  const y=-72+824*f,point=channelPoint;
  const x=point(y)+48*d;
  at(x,y,.92,-Math.atan2(point(y+2)-point(y-2),4)+(d<0?PI:0),()=>{
   for(let j of [-1,1])line([12*j,13,19*j,-31,23*j,-62],'#fff8e479',3);
   path('M-14 -37L14 -37L14 24Q10 38 0 42Q-10 38 -14 24Z',deep,cream,2);
   box(-11,-33,22,53,d===1?red:cream,3);box(-9,14,18,11,'#ead498',2);
   for(let j=0;j<3;j++)box(-7,-26+j*12,14,7,'#688792')
  })
 }
 for(let j=0;j<6;j++)craft(wrap(j/6+p*(j%2?1:-1)),j%2?1:-1);
 for(let [x,y,a] of [[423,341,-.38]]){
  at(x,y,1,a,()=>{
   box(-635,-71,1290,176,'#25353964');box(-635,-86,1290,169,'#c5c8b5');box(-635,-77,1290,151,'#53636a');
   for(let k of [-1,1]){
    box(-625,k*69,1250,2,cream);
    for(let j=-8;j<9;j++)box(j*76,k*37,33,1.7,cream)
   }
   for(let k of [-1,1])for(let h=0;h<48;h++)box(-625+25*h,76*k,23,4,h%2?'#ffde79':'#24302b');
   box(-625,-5,1250,10,'#a99a68');box(-625,-2,1250,4,'#64863e');
   for(let i=0;i<4;i++)for(let j=0;j<12;j++){
    let dir=i<2?1:-1;
    A.car(1280*wrap(p*dir+j/12+i*.047)-640,[-54,-20,20,54][i],dir===1?0:PI,j%7?56:81,tones[(i+j)%7],j%7===0)
   }
  })
 }
}


function bricks(x,y,w,h,k='#af5438',q=1){
 box(x,y,w,h,k);
 for(let j=0;j<h;j+=10*q){
  box(x,y+j,w,.9,'#f5d9b144');
  for(let i=(j%(20*q)?10:0)*q;i<w;i+=25*q){
   box(x+i,y+j,1,10*q,'#fbcd9040');
   if(r()<.33)box(x+i,y+j+1,Math.min(24*q,w-i),8*q,'#501c2035')
  }
 }
}
function hall(x,y,s){
 at(x,y,s,0,()=>{
  bricks(-400,-278,800,278);
  for(let k=0;k<3;k++){
   let y=-239+86*k;
   box(-384,y-7,768,65,'#612f27');
   for(let j=0;j<21;j++){
    const x=-373+j*35.5;
    box(x,y,30,49,V(y,y+49,'#153736','#51716c'));
    box(x+15,y,1,49,'#bca97c');box(x,y+11,30,1.5,'#af9978');
    if(j%5!==k)path([x+2,y+43,x+29,y+21,x+29,y+36,x+13,y+48,x+2,y+48],'#c5dabb29')
   }
   box(-398,y+54,796,6,'#cca178');box(-398,y+60,796,5,'#6d2f24')
  }
  box(-409,-285,818,10,'#efd6a0');
  bricks(-116,-317,232,317,'#b65a40');box(-124,-323,248,12,'#eac18e');
  for(let i=0;i<8;i++){
   box(-98+i*25,-295,18,174,V(-292,-113,'#372525','#364943'));box(-99+i*25,-295,3,178,'#fac48a')
  }
  box(-91,-126,182,126,'#193335');
  for(let i=0;i<5;i++)box(-92+45*i,-119,6,119,'#ddbb89');
  box(-145,-141,290,30,'#eddfba');box(-153,-150,306,9,'#fff4cf');
  txt('BUET',0,-125,25,'#6f3827');box(-145,-111,290,9,'#32161543');
  for(let i=0;i<5;i++){box(-117-8*i,9*i,234+16*i,9,'#ecc599');box(-117-i*8,9*i+6,234+16*i,3,'#84513e')}
 })
}
function quad(){
 layer('courtyard',()=>{
  sky();skyline(317,.57);box(0,338,900,342,V(330,625,'#c1ce6d','#658c3d','#153f30'));
  for(let j=0;j<4200;j++)box(900*r(),338+335*r(),1.3,1+r()*4,j%2?'#153a1835':'#fff6a34f');
  for(let i=0;i<13;i++)tree(75*i,347,94+r()*103);
  hall(458,377,.74);
  path([373,403,555,403,840,680,85,680],V(403,662,'#f1d7a8','#b7875e'));
  box(0,453,900,71,'#e3bb93');
  for(let j=0;j<8;j++)line([0,453+j*10,900,453+j*10],'#94563255',1.4);
  for(let j=0;j<25;j++)line([36*j,453,36*j+22,524],'#94563266',1);
  for(let j=0;j<6;j++)tree(j%2?770+12*j:142-17*j,426,150+35*j);
  for(let j=0;j<25;j++){
   let x=r()*900;if(x>308&&x<610)continue;
   foliage(x,424,15+r()*17)
  }
  glow(226,163,155,'#ffcf6e80')
 });
 flight();flag(457,83,59);
 for(let i=0;i<8;i++){
  const face=i%2?1:-1;
  pedestrian(-89+1117*wrap(p*face+i*.134),face>0?469:518,face>0?.8:1.14,i,face,TAU*p*14+i,true)
 }
 layer('arches',()=>{
  box(0,552,900,140,V(552,678,'#a87953','#66432d'));
  for(let i=-5;i<6;i++)line([453+77*i,552,451+134*i,680],'#4c332092',2);
  for(let i=0;i<5;i++)box(0,554+i*29,900,2,'#664b3088');
  path([0,550,184,550,411,680,0,680],'#18252559');
  path([760,552,900,552,900,680,825,680],'#1825255c');
  const arch='M0 0H900V680H814V315Q814 84 460 60Q119 79 119 315V680H0Z';
  crop(arch,()=>bricks(0,-10,900,710,'#743522',2.4));
  line('M119 680V315Q119 79 460 60Q814 84 814 315V680','#391d1b',34);
  line('M108 680V315Q108 72 460 45Q827 72 827 315V680','#c18355',6);
  for(let x of [0,797]){
   box(x,282,121,25,'#c68c5c');box(x,306,130,12,'#613728');
   box(x,550,121,27,'#452a21');box(x,576,136,18,'#996844')
  }
  box(0,0,900,117,V(0,117,'#1c1d239a','#1c1d2300'))
 });
 petals(17)
}
function personBack(x,y,s,j){
 at(x,y,s,0,()=>{
  const cloth=tones[j%7],skin=['#a36340','#8a4d32','#c17a53'][j%3];
  box(-16,-126,32,44,skin,8);dot(0,-139,33,skin,43);dot(0,-152,35,'#25252a',33);
  dot(-32,-133,6,skin,10);dot(32,-133,6,skin,10);
  path('M-19 -108 Q-62 -97 -65 -73L-77 36L80 36L62 -83Q59 -98 17 -108Q8 -94 -19 -108Z',H(-73,81,'#27323a',cloth,cloth,'#956d49'));
  if(j%3===0){
   path('M-37 -135Q-32 -185 3 -188Q38 -187 39 -135L48 -87L71 -38Q30 0 -36 -19L-66 -56Q-38 -75 -37 -135Z',H(-41,60,'#7d3333','#ce573e','#f6aa4d'));
   line('M-52 -49Q12 1 49 -79M-46 -59Q9 -14 39 -94','#f4b850',3)
  }
  if(j%3===1){line([-17,-112,0,-100,18,-112],'#ebe2c9',6);dot(0,-148,34,'#201f23',30)}
  if(j%3===2){dot(13,-153,31,'#25262b',26);dot(20,-159,27,'#242329');line([-29,-137,-21,-129],'#524f3f',2)}
 })
}
function chapter(){
 layer('meeting',()=>{
  box(0,0,900,680,V(0,680,'#d5ae76','#efc696','#bb744a'));bricks(0,405,900,185,'#92503a');
  box(44,51,594,347,'#795339',6);box(55,62,571,326,'#cb9768');
  box(62,69,556,308,V(69,376,'#113633','#1e5748'));
  for(let j=0;j<9500;j++)box(63+r()*554,69+r()*307,1.18,.86,j%2?'#eff2e421':'#0f091619');
  txt('BUET',339,134,43,'#f9e3a5');txt('ASCE Student Chapter',339,190,37,cream);
  txt('2022 to 2023',339,233,24,'#e7c487','center','italic');
  for(let i=0;i<5;i++)box(478+20*i,370,15,5,cream,1.5);
  box(660,0,240,416,'#764f37');box(674,0,226,404,V(0,356,'#91d6db','#ffdfa6'));
  crop('M672 0H900V411H672Z',()=>{for(let i=0;i<7;i++)tree(647+r()*300,406,124+89*r())});
  for(let x of [661,780])box(x,0,12,418,'#663e2d');
  for(let y of [106,239,391])box(660,y,241,11,'#824b2d');
  glow(836,89,151,'#ffecae8b');
  box(0,470,900,210,'#5d3931');
  path([154,421,784,421,1035,680,-110,680],V(426,675,'#af6a43','#e0a166','#99663e'));
  for(let i=0;i<88;i++)box(0,422+r()*254,900,.72,'#63372829');
  for(let i=0;i<3;i++){
   at(137+i*264,498+i%2*53,.88,i%2?.1:-.1,()=>{
    paper(-68,-57,175,95,'#f7deaf');
    for(let j=0;j<5;j++)box(-44,-37+j*12,127-9*(j%2),2,'#375c5961');
    pencil(-10,14,-.42,122,'#0e5c58')
   })
  }
  for(let [x,y] of [[254,523],[594,514]]){
   dot(x-10,y+2,31,'#372c254f',9);box(x-14,y-46,28,45,'#b0dcda',5);box(x-9,y-52,18,8,'#166f77',3);
   box(x-14,y-31,28,20,'#448584')
  }
 });
 const length=TAU*p;
 for(let i=0;i<7;i++){
  const X=121+i*62,Y=336;
  const a=wrap(i/7-p);
  line([X,Y,X+31,Y-50,X+62,Y],a<.2?'#ffc568':'#e0ebd2',2.6);
  line([X,Y,X+62,Y],'#ffedb7',2.3)
 }
 line([151,286,524,286],'#e5ecdc',2);
 for(let i=0;i<4;i++){
  const x=[43,271,643,861][i],y=i%3===0?578:646;
  at(x,y,.98+.19*(i%3!==0),sin(length*2+i)*.016,()=>{
   if(i===1){
    const q=sin(length*2)*14;
    line([43,-65,97,-47,126+q,-98],'#aa6d45',22);line([55,-78,87,-48],'#357979',30);
    dot(128+q,-104,13,'#b47550');line([116+q,-110,156+q,-135],deep,4)
   }
   personBack(0,0,1,i);box(-74,-26,148,161,'#183c36',13);box(-67,-19,134,137,'#214d46',11);
   box(-53,-8,106,8,'#15342e',4)
  })
 }
 path([780,0,835,0,340,680,188,680],'#ffe4a817')
}
function bridge(){
 layer(A.night?'draftNight':'draft',()=>{
  timber();
  at(52,60,1,-.038,()=>{
   paper(0,0,798,574,A.night?'#0e3533':'#104b58');
   for(let j=0;j<80;j++){box(j*10,0,1,574,j%5?'#addfde1a':'#e4f5e644');if(j<58)box(0,j*10,798,1,j%5?'#addfde1a':'#e4f5e644')}
   txt(window.storyArt?'Civil engineering, BUET':'Civil engineering',71,64,32,'#f7e4bc','left');
   for(let i=0;i<6;i++){
    const x=69+i*32;
    line([x,148,x+16,108,x+32,148,x,148],'#ecf2ce',1.4)
   }
   line([85,108,245,108],'#edf7d5',2);
   path([660,28,760,129,554,129],'#ffdd8a16','#ffeecf',2);
   path([660,54,715,111,603,111],A.night?'#0e3533':'#104b58','#ffeecf',2);
   for(let x=0;x<26;x++)box(564+7.2*x,122,1,6,'#f3f0cd');
   pencil(605,157,-.06,163,'#e5a234')
  });
  path([88,418,790,398,872,529,49,554],'#28212d6f');
  for(let x of [164,698]){
   box(x-26,386,101,140,V(390,526,'#ad603a','#eab879'));
   for(let i=0;i<6;i++)box(x-26,387+i*21,101,2,'#ab6134');
   path([x+75,388,x+105,365,x+105,500,x+75,525],'#8a5032');
   box(x-38,513,122,12,'#834625')
  }
  pencil(86,604,-.08,329,'#e7b03c');
  if(A.night){
   const light=g.createRadialGradient(230,145,47,245,190,691);
   light.addColorStop(0,'#ffdb902a');light.addColorStop(.65,'#061d1a66');light.addColorStop(1,'#021413c7');
   box(0,0,900,680,light)
  }
 });
 // Offset timber trusses form a small explanatory bridge model.
 function bar(x,y,u,v,w){
  line([x+3,y+6,u+3,v+6],'#39262285',w+1);
  line([x,y,u,v],'#894022',w+4);line([x-1,y-2,u-1,v-2],'#e6a969',w);line([x-2,y-5,u-2,v-5],'#f8d596',2)
 }
 function truss(dx,dy){
  at(dx,dy,1,0,()=>{
   const Y=400,L=131;
   for(let i=0;i<5;i++){
    let x=L+125*i;
    bar(x,Y,x+62.5,250,13);bar(x+62.5,250,x+125,Y,13)
   }
   bar(193,250,694,250,14);bar(122,Y,761,Y,16);
   for(let i=0;i<=10;i++){
    let x=L+62.5*i,y=i%2?250:Y;
    dot(x,y,8,'#715033');dot(x,y,5,'#d7bd85');dot(x-2,y-2,1.7,'#fff8d5')
   }
  })
 }
 truss(32,-46);
 box(106,365,696,46,'#7d3b29');path([101,384,805,384,824,354,118,354],'#63695f');
 line([128,366,802,366],cream,1.85);
 const x=452-289*cos((p+.2)*TAU);
 at(x,369,.29,0,()=>{
  // Wheels roll forward on the model track and reverse on the return stroke.
  dot(0,-2,170,'#1a202550',9);
  box(-170,-124,340,106,red,19);box(-169,-119,338,67,cream,12);
  if(A.night)glow(165,-35,95,'#ffd989bc');
  for(let j=0;j<8;j++)box(-164+j*42,-110,35,51,A.night?'#ffca6a':'#234453',4);
  box(-168,-51,336,9,'#eab23a');
  for(let a of [-126,126])spoke(a,-20,23,x*.094)
 });
 truss(0,0);
 for(let i=0;i<5;i++)bar(193+125*i,250,225+125*i,204,7);
 sunLeaves()
}
function degree(){
 layer('graduation',()=>{
  sky(345);
  for(let i=0;i<12;i++)tree(i*81,472,150+122*r());
  hall(479,586,.82);
  for(let x of [20,90,799,847])tree(x,524,188+r()*126);
  box(0,532,900,148,V(531,680,'#324839','#1d302e'));
  for(let i=0;i<11;i++){
   const x=24+90*i,y=612+sin(i*.95)*42;
   dot(x,y-45,26,'#26302d',37);dot(x,y+30,60,'#213031',56);
   line([x-31,y-10,x,y+29,x+32,y-10],i%2?'#ce8532':'#14705b',9)
  }
  frameLeaves()
 });
 flight();
 for(let i=0;i<5;i++){
  const f=wrap(p*3+.2*i),y=648-(471-i*21)*sin(f*PI),x=149+i*151+sin(f*TAU)*39;
  at(x,y,i===2?1.55:.8+.3*sin(i*3),sin(f*TAU+i)*.5,()=>{
   path('M-46 2L-39 44Q1 27 39 44L45 2',V(1,44,'#101d28','#304751'));
   path([-84,0,-5,-37,86,-2,6,34],H(-84,86,'#12283a','#455467'),deep,2);
   line([1,1,53,15,58,62],amber,2);
   path([58,52,49,82,63,82],amber);dot(1,0,5,'#ddb855')
  })
 }
 petals(42);
 at(466,583,1,-.093,()=>{
  box(-220,-41,449,100,'#111f287d',8);
  box(-230,-57,448,104,V(-57,48,'#ebc382','#fff2c4','#ffe7b2','#cb914e'));
  for(let x of [-229,215]){box(x-9,-57,26,104,H(x-9,x+16,'#b27e45','#ffefbd','#bb8450'),7);dot(x+4,-56,12,'#b68545',4)}
  txt('B.Sc. in Civil Engineering',-3,-22,31);txt('May 2023',-4,18,24,'#914325')
 })
}


function launch(x,y,s){
 at(x,y,s,0,()=>{
  dot(0,3,169,'#17393968',9);
  for(let j=0;j<18;j++)box(-131+sin(j+TAU*p*6)*24,j*1.22,254,1,'#f3db9d61');
  path('M-157 -26L147 -24Q142 0 118 1L-112 1Q-146 -2 -157 -26Z',deep);
  box(-147,-28,287,10,red);
  for(let i=0;i<3;i++){
   const a=-134+i*22,y=-47-i*24;
   box(a,y,271-i*26,21,cream);box(a+4,y+4,261-i*26,13,'#245259');
   for(let X=a+4;X<130;X+=14)box(X,y+3,2.8,16,cream);
   box(a-4,y-4,276-i*26,4,'#cc9157')
  }
  box(-47,-115,52,18,cream);box(-40,-110,40,7,deep);box(24,-126,15,29,red);box(24,-126,15,7,deep);
  line([-51,-111,-43,-138,-33,-111],deep,2);
  for(let i=0;i<55;i++)dot(wrap(i*.213+5*p)*351-149,sin(29*i)*4+3,6,'#fff4d69a',1.5)
 })
}
function water(y){
 box(0,y,900,680-y,V(y,680,'#c0bb91','#328784','#206169','#103d52'));
 const q=random(911);
 for(let i=0;i<925;i++){
  const k=q(),x=950*q()-35,v=y+k*(680-y),z=i+TAU*p*(i%3+2);
  dot(x+11*cos(z),v+2*sin(z),1+q()*k*31,i%2?'#1b446744':'#f3ffea47',.62+k*.94)
 }
}
function cabin(){
 layer('shore',()=>{
  sky(332);skyline(290,.89);
  for(let x=0;x<936;x+=17)foliage(x,273,14+24*r(),r()>.55);
  box(0,278,900,16,'#8e583d');
  for(let j=0;j<117;j++){
   let x=r()*900,y=278+r()*11;
   box(x,y,11,8,'#853e24');path([x-4,y+2,x,y-3,x+9,y-3,x+16,y+2],pick([cream,red,amber,'#4b9a95']))
  }
  glow(615,211,225,'#ffd6998c')
 });
 flight();water(295);
 for(let i=0;i<85;i++){
  const z=i*.69+5*p*TAU;
  dot(616+84*sin(i*43)+19*sin(z),301+185*wrap(i*.233),16*(.5+.46*cos(z)),'#fff3a3bb',1.5)
 }
 launch(wrap(.35+p)*1330-209,338+1.7*sin(p*TAU*5),.73);
 launch(1090-wrap(p+.508)*1230,307+.75*sin(p*TAU*3),.39);
 at(0,sin(TAU*p*4)*2.1,1,0,()=>{
  box(0,376,900,7,V(376,383,'#eef0d9','#59616b'));
  for(let x=66;x<900;x+=126)box(x,376,5,120,'#6a756d');
  const win='M106 83H781Q846 83 846 154L846 423Q846 465 796 465H92Q50 465 50 426V137Q50 83 106 83Z';
  const frame=new Path2D(win);frame.rect(-80,-80,1100,950);
  g.fillStyle=V(0,682,'#7e6042','#e4c28a','#e0cd9f','#236157','#102e34');g.fill(frame,'evenodd');
  line(win,'#7a5c3f',24);line(win,'#fff1c8',14);line(win,'#263e44',8);
  crop(win,()=>{
   path([49,345,250,83,360,83,74,460,31,465],'#fff4d52b');
   path([560,462,815,89,839,171,635,463],'#fff6dc27');
   for(let x of [213,692]){
    box(x,87,17,375,H(x,x+17,'#524632','#ece0c4','#86765e'));box(x+4,261,9,31,'#7f644d',4)
   }
  });
  box(0,475,900,12,V(475,487,'#fff2b1','#956741'));
  box(0,0,900,27,V(0,27,'#132e35','#29535a'));
  for(let i=0;i<15;i++){dot(27+62*i,51,4,'#382c2c');dot(26+62*i,50,2.7,'#ffdda2')}
  for(let [x,k] of [[317,red],[591,'#18766c']]){
   at(x,19,1,sin(TAU*p*4+x)*.065,()=>{
    box(-5,0,10,58,'#604637');box(-8,10,16,15,'#adb7a8',3);
    line('M-36 97Q-40 91 0 51Q42 91 38 97Q-2 106 -36 97Z',k,11);
    line([-29,96,30,96],'#f1c178',4)
   })
  }
  for(let i=0;i<2;i++){
   let x=[70,756][i],y=[561,535][i];
   personBack(x,y,1.37,i);
   box(x-107,y-51,221,242,'#152e33',28);
   box(x-99,y-45,207,232,V(y-45,y+115,'#3d877d','#1d4b54'),26);
   box(x-69,y-43,144,64,'#e5cca0',13);
   for(let j=0;j<6;j++)box(x-70+28*j,y+29,2,90,'#12282464')
  }
  box(147,534,528,188,V(534,664,'#266969','#0f343d'),24);
  box(156,543,510,174,V(544,690,'#43877d','#0b3d49'),16);
  for(let j=0;j<20;j++)box(166+j*25,545,2,174,'#10262639');
  box(304,541,211,75,V(540,618,'#f9eec5','#d6b37d'),8);txt('MV Buriganga',409,577,23,ink)
 })
}
function portrait(x,y,q,i){
 at(x,y,q,0,()=>{
  const neg=i>=296;
  path('M-8 12Q-9 3 0 3Q9 3 8 12Z',neg?'#d75837':['#17625a','#184636','#2c8280'][i%3]);
  dot(0,-2,5,neg?'#a53726':'#335949',6)
 })
}
function survey(){
 layer('ticket',()=>{
  timber();book(-69,-8,367,662,-.24,'#236c69','');book(648,53,315,593,.18,'#a94126','');
  paper(54,42,790,575,'#fff1d3');
  box(54,42,790,111,ink);
  txt('Dhaka waterbus survey',120,90,39,cream,'left');
  txt('2023',802,90,29,amber,'right');
  box(54,147,790,6,amber);
  txt('Would you take the waterbus if it were faster than the road?',450,192,25,ink,'center','italic');
  for(let j=0;j<52;j++)box(69+j*15,512,7,2,'#ac8157');
  txt('95.5% said yes',89,563,38,ink,'left');dot(419,561,9,'#d75837');txt('No',438,563,24,ink,'left');
  txt('310 respondents',810,564,26,ink,'right');
  pencil(511,657,-.04,278,'#db9329')
 });
 for(let j=0;j<10;j++){
  for(let i=0;i<31;i++){
   const id=j*31+i,f=.5+.5*sin(TAU*(2*p-id/310));
   portrait(97+23.5*i,237+27.4*j-2.65*f,.91+.139*f,id)
  }
 }
 const q=wrap(p*2);
 box(91,589,239*(.5-.5*cos(q*TAU)),3,'#cf8a2c');sunLeaves()
}
function cutaway(){
 water(0);
 const phi=TAU*p;
 for(let j=0;j<2;j++){
  const width=j?704:546,base=114-j*23,x=base+16*sin(phi+j),y=184+320*j+4*sin(phi*3+j);
  at(x,y,1,0,()=>{
   const w=width,N=j?10:7;
   for(let k of [-1,1]){
    for(let i=0;i<94;i++){
     const u=wrap(i*.183-p*5),v=14*sin(i*27+p*TAU*5);
     dot(w-67-u*(w+115),k*(75+38*u)+v*.49,5+8*u,'#efffc677',1.57)
    }
   }
   const shape='M0 -74L'+(w-129)+' -74Q'+(w-47)+' -74 '+w+' 0Q'+(w-53)+' 74 '+(w-129)+' 74H0Z';
   at(6,13,1,0,()=>path(shape,'#11393c77'));
   path(shape,j?'#e3b34c':'#cc5131','#122d36',7);
   at(8,0,1,0,()=>{
    g.scale(.967,.897);path(shape,'#fdf0c9')
   });
   box(31,-57,47*N+9,114,'#c3b196',7);box(30,-54,47*N+12,108,'#8d866e',5);
   for(let m=0;m<N;m++){
    for(let row=0;row<5;row++){
     const X=39+47*m,Y=[-51,-31,-11,17,37][row];
     const active=wrap(p*2-(m*5+row)/(N*5))<.126;
     const k=j?'#08776e':'#284e69';
     box(X+3,Y+2,31,15,'#65492e',4);box(X,Y,31,15,active?'#e5a63e':k,4);
     box(X,Y,6,15,'#112e41',4);box(X+9,Y+2,19,2,'#e4ede04e');
     if(active)dot(X+16,Y+8,3.5,cream)
    }
   }
   box(33,6,47*N+4,9,'#ded4aa');
   for(let u of [-1,1]){
    line([26,u*64,w-162,u*64],j?'#a77a27':'#b06744',1.6);
    for(let q=0;q<11;q++)box(31+q*(w-158)/11,61*u,2.4,5*u,'#c89655')
   }
   const X=47*N+65;
   box(X,-42,50,82,deep,9);box(X+2,-38,42,74,'#47818a',8);
   line([X+2,0,X+48,0],cream,3);
   path([X+14,-29,X+17,-33,X+36,-19,X+35,-15],'#ffffff88');
   dot(X+77,0,23,cream);dot(X+77,0,19,'#cd532c');dot(X+77,0,12,'#eddaaf');
   for(let v of [-1,1])for(let i=0;i<4;i++)box(40+i*(w-177)/3,71*v-3,33,7,'#18303a',3)
  });
  box(35,22+320*j,358,58,'#082f39e6',9);box(699,22+320*j,166,58,'#082f39e6',9);
  txt(j?'Proposed hybrid vessel':'Original waterbus',58,53+320*j,28,cream,'left');
  txt(j?'50 seats':'35 seats',839,53+320*j,30,amber,'right')
 }
}

function horizons(){
 layer('twoPlaces',()=>{
  box(0,0,900,680,V(0,430,'#5199b7','#bed6ce','#f9b57c'));
  glow(317,237,174,'#fced8f99');dot(317,237,41,'#fff1b6');
  clouds(220,163,.98);clouds(729,99,1.24,.82);
  crop('M0 50H503L437 471H0Z',()=>{
   skyline(433,1.25,true);
   for(let j=0;j<23;j++)foliage(j*21,405,23+15*r(),j%2);
   box(0,417,509,24,'#7a5445');
   for(let i=0;i<38;i++){
    let x=r()*500,y=424+r()*12;
    box(x,y,19,12,'#85422f');path([x-2,y,x+1,y-6,x+14,y-6,x+19,y],pick(['#ffd368','#da6946','#478488']))
   }
   glow(301,245,148,'#ffbc6b74')
  });
  for(let j=0;j<16;j++){
   const x=475+r()*500,h=61+r()*87;
   box(x,415-h,91,h,'#799190');
   for(let y=421-h;y<407;y+=9)for(let i=0;i<7;i++)box(x+i*12,y,7,5,'#809f97')
  }
  for(let x=446;x<978;x+=60)foliage(x,380,r()*61+24,true);
  box(456,435,500,280,'#82964a');
  at(693,448,.5,0,()=>{
   bricks(-243,-257,486,256,'#99472d');
   for(let i=0;i<12;i++){
    for(let j=0;j<3;j++){
     const x=-235+40*i,y=-222+76*j;
     box(x,y,31,57,cream);box(x+3,y+4,25,48,'#30454d');
     box(x+4,y+26,24,2,'#b8835e')
    }
   }
   box(-248,-265,496,21,'#e1c491');
   bricks(-65,-348,130,346,'#a55230');
   box(-79,-355,158,17,cream);
   path([-84,-356,0,-443,82,-356],'#25464c');
   line([0,-475,0,-440],ink,6);dot(0,-477,8,amber);
   dot(0,-287,37,'#603825');dot(0,-287,32,cream);
   line([-18,-295,0,-287,12,-308],ink,4);
   box(-39,-130,78,130,'#173a3d');box(-53,-176,106,42,cream);txt('WMU',0,-155,27)
  });
  for(let x of [476,535,848,914]){
   line([x,465,x+6,329],'#593e23',11);
   for(let i=0;i<130;i++){
    let a=r()*TAU,d=61*Math.sqrt(r());
    const a1=x+d*sin(a),b=334+d*cos(a);
    dot(a1,b,10+11*r(),pick(['#bc502a','#dd7926','#f2a335','#d5802f','#e8a845']));
    for(let m=0;m<14;m++)dot(a1+29*(r()-.5),b+28*(r()-.5),1+r()*4,pick(['#ffbd53','#c45421','#a3431d']),1.9,r()*PI)
   }
  }
  box(455,472,454,47,'#d9b581');box(448,519,464,161,'#5a6464');
  for(let j=0;j<6;j++)box(469+j*89,589,42,4,'#fff3d4')
 });
 crop('M0 441H472L418 683H0Z',()=>{
  water(441);
  for(let i=0;i<140;i++)dot(309+85*sin(i)+24*cos(i+TAU*p*5),447+206*wrap(.36*i),13*(.56+cos(i+TAU*p*6)*.52),'#fff5bc9c',1.25);
  launch(688-910*wrap(p+.34),522+1.75*sin(TAU*p*5),.83)
 });
 crop('M465 396H900V680H428Z',()=>{
  for(let j=0;j<6;j++){
   const face=j%2?-1:1;
   pedestrian(365+650*wrap(p*face+j/6),j%2?486:506,.54,j,face,TAU*p*13+j,true)
  }
  cityBus(234+907*wrap(p+.367),569,.48)
 });
 const x=1280*wrap(.36+p)-182,y=207-111*sin(x*PI/900);
 const trace=[];for(let i=0;i<=39;i++){
  const q=x-78-i*8;
  trace.push(q,207-111*sin(q*PI/900))
 }
 line(trace,'#fffceb99',3.6);
 at(x,y,1,Math.atan(-.387*cos(x*PI/900)),()=>{
  path('M-112 5L-139 -42L-118 -43L-81 -12L72 -12Q95 -13 109 2Q115 11 90 16L-76 14Z',V(-9,19,'#fffce4','#c9d5d2','#708691'));
  path([-138,-42,-119,-42,-85,-12,-119,-13],ink);
  dot(-115,-28,6,'#e44935');
  for(let j=-74;j<=68;j+=9)dot(j,-2,2.6,'#284753');
  path([78,-8,89,-8,101,-1,81,-1],'#1d434e');
  path([5,5,-66,48,-89,45,-32,4],H(-89,5,'#758895','#d9dfd9'));
  box(-8,12,45,17,'#1a6357',8);box(26,14,9,14,deep,3)
 });
 layer('citiesEdge',()=>{
  path([490,237,435,682,423,682,480,237],V(237,670,'#ffefd500','#ffe9bb'));
  for(let i=0;i<9;i++)foliage(467-i*4,387+12*i,22,true);
  box(0,554,900,126,V(554,679,'#0c232600','#0c2326e0'));
  txt('Dhaka',187,617,37,cream);txt('Kalamazoo',674,617,37,cream);
  txt('Bangladesh',187,654,22,cream,'center','italic');txt('Michigan',674,654,22,cream,'center','italic')
 })
}


function choice(name,note,duration,preview,render,own=true){
 return {name,note,duration,preview,draw(ctx,seconds,art){
  g=ctx;t=seconds;p=wrap(seconds/duration);A=art;r=random(2023);
  g.save();g.lineJoin=g.lineCap='round';
  try{render();if(own)finish()}finally{g.restore()}
 }}
}
window.options.dhaka=[
 choice('Rickshaw ride','A painted rickshaw shares the road with a city bus. Beyond the curb, pedestrians pass under the trees of an imagined Dhaka street.',18,.5,avenue),
 choice('Scholarship notebook','A notebook commemorates the board scholarship awarded for my Higher Secondary Certificate results in 2017.',16,2,scholarship),
 choice('From the air','A view from an aircraft window connects my start in Dhaka with graduate study in Kalamazoo. The landscape is illustrative.',20,5,wing),
 choice('Above the river','An overhead view follows boats beneath a busy bridge. This imagined crossing shows how road and river travel share the city.',20,3,braided),
 choice('Two horizons','An aircraft crosses a shared sky between an imagined Dhaka landing and a Michigan campus. The scene connects my home city with my graduate studies.',18,2.3,horizons)
];
window.options.buet=[
 choice('Through the arcade','From a shaded brick archway, watch students cross the courtyard. This campus illustration represents my undergraduate years at BUET.',16,2.5,quad),
 choice('Student chapter','An illustrated meeting of BUET’s ASCE student chapter. I served as Deputy Secretary for Internal Affairs from 2022 to 2023.',15,3,chapter),
 choice('Bridge model','A small vehicle crosses a model truss bridge on a drawing board. This visual example connects civil engineering with my transportation major.',14,2,bridge),
 choice('Graduation day','A shower of mortarboards marks my May 2023 graduation with a B.Sc. in Civil Engineering.',16,1,degree),
 choice('Campus walk','Follow the path to an illustrated BUET academic building as students leave the front steps.',18,5,()=>window.scenes.buet.draw(g,t,0,A))
];
window.options.waterbus=[
 choice('MV Buriganga','The waterbus approaches a landing beside commuters and smaller boats. Its name comes from the original fleet, with illustrative colors and surroundings.',24,3,()=>window.trialScenes.waterbus(g,t,A),false),
 choice('Four river stops','Two waterbuses follow the original 16 km route. The four stops use thesis coordinates, with an approximate river alignment.',24,7,()=>window.scenes.waterbus.draw(g,t*47/24,0,A),false),
 choice('Passenger view','From a seat inside the waterbus, watch launches move past the cabin windows. The interior is an illustration.',20,3,cabin),
 choice('Survey responses','Each figure represents one of 310 respondents. In the 2023 survey, 95.5% said they would take the waterbus if it were faster than road travel.',14,3,survey),
 choice('Seats on board','Compare the original 35 seats with the proposed 50 seats. The cutaways illustrate capacity, and the seat layouts are schematic.',18,2,cutaway)
];
})();
