/* The campus, streetscape and field demonstrations are illustrations.
   The forecast series is transcribed from the V4 ICACE chart. */
(()=>{
'use strict';
const PI=Math.PI, tau=PI*2,mod=(x,n)=>(x%n+n)%n;
const forest='#104839',cream='#fff1cb',orange='#e69538',mint='#d6f08c',navy='#102f32';
const coats=['#ca5037','#f0b639','#247771','#eeecdb','#366388'];
const seq=i=>mod(Math.sin(i*49.681)*48273,1);
let city,world,traffic,lastT=0;
function cityView(g,t,art,shot,track=false){
 if(!city){
  world=document.createElement('canvas');
  city=createStreet(world,i=>['','Education','Experience','Research Stop','ITS Lab'][i]);city.resize(900,680);
  traffic=createFlow()
 }
 const dt=Math.max(0,Math.min(.12,t-lastT));lastT=t;
 const [a,v,zoom,x,y,dx,dy]=shot;
 const view=city.draw(traffic.step(dt),{a,v,zoom,x,y,dx,dy},art.night?'night':'day',track,t);
 g.drawImage(world,0,0,900,680);
 return view
}
function sky(g,art){
 const grad=g.createLinearGradient(0,0,0,360);
 grad.addColorStop(0,art.night?'#0e2e32':'#a4d8d2');grad.addColorStop(1,art.night?'#4c6d62':'#fff2c9');
 art.rect(0,0,900,680,grad);
 art.circle(712,111,51,art.night?'#fff2cc':'#ffefbc');
 if(art.night)for(let i=0;i<70;i++)art.circle(seq(i)*900,seq(1.41+i)*175,.4+seq(77+i)*1.26,'#f8ebc693')
}
function birds(g,t,A){
 for(let i=0;i<3;i++){
  const x=mod(467+t*24,1060)-50-i*35,y=68+(i===1?-11:9)+Math.cos(t*1.3+i)*5,d=Math.sin(t*5.55+i)*6;
  A.line([[x-9,y-4+d],[x-4,y-3+d*.42],[x,y],[x+4,y-3+d*.42],[x+9,y-4+d]],'#23433e',2.25)
 }
}
function roadsideTrees(A,y,skip=false){
 for(let i=0;i<12;i++){
  const x=i*86-12,h=96+seq(i+61)*66;
  if(skip&&x>254&&x<650)continue;
  A.oval(x+15,y,54,10,'#1835213f');
  A.rect(x-6,y-h,13,h,A.night?'#312f27':'#695542',3);
  A.line([[x-24,y-h*.72],[x,y-h*.4],[x+27,y-h*.67]],'#534633',6);
  A.tree(x,y-h,h*.48,i);A.tree(x-22,y-h*.78,h*.31,i+2)
 }
}
function wheels(g,A,x,y,r){
 A.circle(x,y,r,'#172628');A.circle(x,y,r*.71,'#b8bfac');A.circle(x,y,r*.52,'#4a5a56');A.circle(x,y,r*.18,'#d4dbcc')
}
function lamp(g,A,x,y,h){
 const {oval,line,night,circle}=A;
 oval(x+12,y,21,6,'#16282e4b');
 line([[x,y],[x,y-h]],'#273936',6);line([[x,y-3],[x,y-h*.19]],'#203d38',12);
 if(night){
  const light=g.createRadialGradient(x,y-h,0,x,y-h,83);light.addColorStop(0,'#ffebac87');light.addColorStop(1,'#ffcf8000');circle(x,y-h,83,light)
 }
 oval(x,y-h,14,17,night?'#fff2ab':'#ffedca');oval(x,y-h-12,17,6,'#284539');circle(x,y-h-20,3,'#314137')
}
function bench(A,x,y){
 A.oval(x+10,y,69,8,'#18332a44');
 for(let i of [-1,1])A.rect(x+40*i,y-46,5,47,'#284437',2);
 for(let j=0;j<3;j++)A.rect(x-53,y-45+j*9,106,7,j===2?'#8a4e2c':'#b36b3d',2);
 A.rect(x-58,y-19,116,7,'#724031',3);A.rect(x-58,y-22,116,5,'#ce8956',3)
}
function bus(g,A,x,y){
 const {rect,line,oval}=A;
 g.save();g.translate(x,y);oval(158,5,183,14,'#1028215e');
 rect(0,-118,324,112,A.night?'#a13f29':'#ca563d',16);rect(0,-111,324,73,cream,10);
 for(let i=0;i<8;i++){
  let x=7+i*39;
  rect(x,-103,36,49,A.night?'#a77c51':'#24454a',4);
  line([[x+3,-58],[x+33,-95]],'#add3cc33',6);
  if(i!==2&&i!==5){A.circle(x+19,-75,7,'#223737');rect(x+6,-68,24,13,'#1b3735',5)}
 }
 rect(0,-48,324,7,'#10886c');
 for(let x of [51,261])wheels(g,A,x,-9,20);
 rect(190,-99,41,87,'#283f3e',3);rect(195,-92,30,60,'#36575a',2);line([[210,-96],[210,-16]],'#1a302d',3);
 rect(310,-34,16,10,'#ffdfa0',4);rect(0,-31,7,11,'#fd9a49',2);
 for(let i=0;i<3;i++)line([[89,-30+i*5],[168,-30+i*5]],'#f4d49e',1.5);
 g.restore()
}
function rickshaw(g,t,A,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);
 const {circle,rect,oval,line,fill}=A;
 oval(78,4,102,10,'#1036234a');
 for(let x of [19,133]){
  circle(x,-28,28,'#233131');circle(x,-28,24,'#a4ae9b');
  for(let k=0;k<10;k++){const a=k*PI/5+t*4;line([[x,-28],[x+Math.cos(a)*24,-28+Math.sin(a)*24]],'#e4ddbe',1.5)}
  circle(x,-28,6,'#1e3632')
 }
 line([[19,-28],[79,-27],[115,-67],[133,-28],[112,-78],[97,-79]],'#0b6556',6);
 line([[19,-28],[68,-65],[79,-27],[19,-28]],'#db933d',5);
 rect(-11,-68,66,15,'#c85232',4);
 fill([[-14,-68],[-28,-116],[39,-120],[26,-68]],'#1e635b');
 oval(7,-117,43,23,'#ebae3f');rect(-36,-119,87,9,'#cf5337',4);
 for(let i=0;i<6;i++)circle(i*11-19,-89,4.3,i%2?cream:'#e4753a');
 const q=Math.cos(t*5),r=Math.sin(t*5);
 for(let d of [-1,1])line([[70,-63],[90+4*d*q,-45+r*6*d],[79+12*d*q,-27+r*10*d]],'#213844',9);
 line([[70,-63],[80,-96]],'#247b79',20);line([[83,-90],[95,-78],[108,-78]],'#8b512f',6);
 circle(83,-111,12,'#aa6740');oval(82,-118,13,7,'#2c3026');
 g.restore()
}
scenes.start={modes:[],draw(g,t,m,A){
 const {rect,fill,night,line,tree,person,tag}=A;sky(g,A);birds(g,t,A);
 for(let j=0;j<2;j++)for(let i=0;i<24;i++){
  const w=32+seq(i)*46,x=i*48-29,b=364+j*35,y=113+seq(i+j*31)*110+j*69;
  rect(x,y,w,b-y,night?(j?'#1e4944':'#376260'):(j?'#99b5a5':'#b6cabe'));
  rect(x+8,y-11,13,11,night?'#3d5c54':'#adc4b6');
  for(let a=7;a<w-8;a+=13)for(let k=y+10;k<b;k+=19)rect(x+a,k,6,9,night&&seq(k*a)>.52?'#f9d393':'#1b56532b')
 }
 for(let i=0;i<18;i++)tree(i*56,354+9*seq(i),62+i%4*8,i);
 rect(0,378,900,302,night?'#214440':'#70bab1');
 for(let i=0;i<76;i++)rect(mod(seq(i+13)*960+t*(3+i%8),970)-70,390+seq(i)*87,17+i%10*3,2,'#fff2c965',1);
 const boat=mod(207+19*t,1210)-163;
 rect(boat,402,151,39,cream,5);rect(boat-6,398,163,8,'#1e805e',4);
 for(let i=0;i<8;i++)rect(boat+6+i*18,410,13,19,'#275251',2);
 fill([[boat-22,435],[boat+177,435],[boat+156,453],[boat-3,453]],'#1b4550');
 line([[boat-80,455],[boat+173,455]],'#f1edd1',2);
 rect(0,468,900,212,night?'#1a2e33':'#555c57');rect(0,467,900,57,night?'#59645e':'#ded3ae');
 for(let i=0;i<24;i++)rect(40*i,518,40,7,i%2?'#f6c867':'#35493f');
 for(let i=0;i<10;i++)rect(i*116,594,52,5,'#fbf0cf',1);
 for(let i=0;i<26;i++){rect(i*37,442,3,33,'#2d5149');rect(i*37-2,440,7,4,'#315a52',1)}
 for(let h of [443,456,465])rect(0,h,900,3,'#396253');
 lamp(g,A,161,478,133);lamp(g,A,724,478,133);
 for(let i=0;i<7;i++)person(mod(95*i+t*(i%2?24:-24),1020)-50,509,0,61+5*(i%3),coats[i%5],t*5+i);
 bus(g,A,mod(70*t+610,1530)-350,574);
 rickshaw(g,t,A,mod(59*t+175,1170)-101,646,1.12);
 tree(-17,416,116,3);tree(918,471,125,2);tree(902,343,94,1);
 tag('Dhaka, Bangladesh',162,62)
}};
scenes.buet={modes:[],draw(g,t,m,A){
 const {rect,line,fill,night,person,tree,tag,text}=A;sky(g,A);
 for(let x=-50;x<960;x+=53)tree(x,290+seq(x)*71,98,x);
 rect(0,408,900,272,night?'#335742':'#99bb64');
 fill([[340,449],[551,449],[794,680],[78,680]],night?'#67766e':'#ddd3b4');
 for(let k=1;k<8;k++)line([[331-29*k,450+31*k],[553+32*k,450+31*k]],'#545d4928',1.3);
 for(let k=-4;k<=4;k++)line([[450+22*k,450],[450+93*k,680]],'#545d4933',1.2);
 const brick=night?'#734138':'#b55d3c',trim=night?'#8b8971':'#edd3a3',door=night?'#e6b66b':'#285358';
 function block(x,y,w,h,n){
  rect(x+16,y+15,w,h,'#0d261f50');rect(x,y,w,h,brick);
  for(let a=1;a<h;a+=7){
   rect(x,y+a,w,1,'#61331d2a');
   for(let b=a%2?8:1;b<w-12;b+=17)rect(x+b,y+a,1,6,'#58231422')
  }
  fill([[x+w,y],[x+w+23,y-12],[x+w+23,y+h-9],[x+w,y+h]],night?'#432927':'#85462e');
  rect(x-8,y-8,w+16,12,trim);rect(x,y+4,w,9,'#4c1c2333');
  for(let j=0;j<3;j++){
   let yy=y+26+j*(h-32)/3;
   rect(x+10,yy,w-20,48,'#6b3326');
   for(let i=0;i<n;i++){
    const x0=x+13+i*(w-20)/n,cw=(w-20)/n-10;
    rect(x0,yy,cw,46,night&&(i+j)%5===0?'#263c3a':door);
    line([[x0+cw*.5,yy],[x0+cw*.5,yy+47]],'#a4ae914f',2);
    rect(x0,yy,cw,9,'#131f2029');
    fill([[x0,yy+45],[x0,yy+33],[x0+cw,yy+13],[x0+cw,yy+25]],'#d2f0e51c');
    rect(x0-4,yy,3,47,'#e9aa674a')
   }
   rect(x+5,yy+46,w-10,6,trim)
  }
 }
 block(50,183,810,275,22);block(264,135,372,332,8);
 rect(348,264,204,207,brick);
 rect(375,341,150,128,door);for(let i=0;i<5;i++)rect(374+i*36,339,7,130,trim);
 rect(337,303,226,31,trim);rect(326,296,248,11,'#fff0cc');rect(337,334,226,9,'#251a1429');
 text('BUET',450,320,23,'#50392c','center',700);
 for(let k=0;k<4;k++){rect(343-k*7,460+k*8,214+k*14,9,trim);rect(343-k*7,466+k*8,214+k*14,3,'#7c6654')}
 line([[450,132],[450,35]],navy,4);
 const flagY=x=>Math.sin(t*3+x*.068)*4;
 const flag=new Path2D();for(let i=0;i<=83;i++)flag.lineTo(450+i,45+flagY(i));for(let i=83;i>=0;i--)flag.lineTo(450+i,88+flagY(i));
 flag.closePath();g.fillStyle='#096444';g.fill(flag);A.oval(486,66+flagY(36),14,14,'#ec4836');
 birds(g,t,A);
 roadsideTrees(A,493,true);
 for(let k=0;k<2;k++){
  const x=k?618:86;
  for(let i=0;i<24;i++)A.oval(x+8*i,481+seq(i)*9,17,16,i%2?'#43753a':'#668e35');
  for(let i=0;i<50;i++)A.circle(x+188*seq(i+12),472+seq(i)*18,2.1,i%3===0?'#ed7344':'#ffd789');
 }
 lamp(g,A,291,524,116);lamp(g,A,610,524,116);bench(A,216,557);bench(A,689,557);
 for(let i=0;i<6;i++){const q=mod(t*.057+i*.173,1);person(448+(i%2?-1:1)*(31+q*(47+i*15)),494+q*219,PI/2,48+34*q,coats[i%5],t*5+i)}
 tree(49,592,113,3);tree(836,599,138,4);tree(789,566,71,0);
 tag('Campus illustration',156,60)
}};
scenes.crash={modes:['Police records','Forecast'],draw(g,t,m,A){
 const {rect,text,tag,line,tree,car,night,ink,sub,green,circle}=A;
 const obs=[345,322,287,211,324,314,327],all=obs.concat([331,329,329,330,329]),plot=i=>[86+i*69,450-(all[i]-175)*1.61];
 const shade=night?'#16362c':'#fff5dd',gold=night?'#ffc572':'#b05421';
 rect(0,0,900,680,shade);text('Annual crashes',54,53,32,ink,'left',700);
 circle(459,54,7,green);text('Police records',476,54,21,ink);
 if(m){circle(685,54,7,gold);text('Forecast',702,54,21,ink)}
 rect(533,113,335,334,night?'#77593129':'#f3c77538',14);
 for(let val=200;val<=375;val+=50){
  const y=450-(val-175)*1.61;
  line([[78,y],[867,y]],night?'#c7dbc333':'#1e52362e',1.4);text(val,63,y,20,sub,'right')
 }
 const f=m?6+5*A.ease(t*.39):6*A.ease(t*.39);
 for(let i=0;i<12;i++){
  const [x,y]=plot(i),col=i<7?green:gold;
  if(i<=f){
   line([[x,y],[x,449]],i<7?'#387b5425':'#bc7c382e',11);
   if(i<f&&i<11){const [u,v]=plot(i+1),s=Math.min(1,f-i);line([[x,y],[x+(u-x)*s,y+(v-y)*s]],i<6?green:gold,4,i<6?[]:[7,6])}
   circle(x,y,9,col);circle(x,y,4,shade);text(all[i],x,y+(i===3?28:-28),23,col,'center',700)
  }
  text(2009+i,x,472,19,sub,'center')
 }
 if(!m){text('Forecast period',704,280,24,sub,'center',700);text('2016 to 2020',704,321,23,sub,'center')}
 rect(0,509,900,171,night?'#152e25':'#83a557');rect(0,534,900,121,night?'#2a3538':'#455354');rect(0,540,900,3,cream);rect(0,645,900,3,cream);
 for(let j=0;j<2;j++)rect(0,589+j*6,900,2,'#f1c265');
 for(let j=0;j<4;j++){
  car(mod(t*96+j*257,1028)-63,620,0,80,coats[j]);
  car(mod(217-t*111+j*274,1096)-70,565,PI,j===1?130:80,coats[4-j],j===1)
 }
 for(let j=0;j<15;j++){tree(j*70,515,22+seq(j)*14,j);tree(j*70-12,675,26+seq(j+11)*19,j+1)}
}};
scenes.climas={modes:['Source reports','Topic links','Agenda'],draw(g,t,m,A){
 const {rect,fill,text,ink,sub,night,paper,green,tag,tree,line,circle}=A;
 const sheet=night?'#1f4138':'#fff7e3',soft=night?'#366452':'#d5dec2';
 rect(0,0,900,680,night?'#132f2a':'#eddbb8');
 for(let i=0;i<11;i++){line([[0,i*75],[900,i*75]],'#72442022',2);for(let k=0;k<7;k++)line([[0,i*75+9*k],[430,4+i*75+9*k],[900,i*75+9*k]],'#8e623012',1)}
 tag('CLIMAS',103,59);
 text('Illustrative workflow',848,61,21,sub,'right');
 function page(x,y,w,h,r,title){
  g.save();g.translate(x,y);g.rotate(r);rect(6,10,w,h,'#182a2733',9);
  rect(0,0,w,h,sheet,8);rect(24,25,36,5,orange,3);text(title,24,61,25,ink,'left',700);
  for(let j=0;j<3;j++){
   for(let k=0;k<3;k++)rect(24,89+72*j+16*k,w-(k===2?92:48),6,soft,3)
  }
  for(let j=0;j<5;j++){const h=[29,54,44,68,83][j];rect(26+(w-50)*j/5,360-h,24,h,j===4?orange:green,3)}
  g.restore()
 }
 page(88,141,253,401,-.115,'Report');page(127,137,259,392,.076,'Evidence');
 if(m===0){
  g.save();g.translate(127,137);g.rotate(.076);
  const y=90+72*Math.floor(t/1.65)%216;rect(19,y-7,217,18,'#ffbd4778',3);
  const cy=84+197*mod(t/4.95,1);line([[12,cy],[245,cy]],green,2);
  g.restore()
 }
 const nodes=[[572,216],[722,286],[569,418],[708,506],[468,318]];
 for(let i=0;i<5;i++){
  const [x,y]=nodes[i];
  line([[358,330],[x,y]],'#31574766',2,[5,7]);
  if(m===1){const p=mod(t*.35-i*.19,1);circle(358+(x-358)*p,330+(y-330)*p,6,orange)}
 }
 if(m===2){
  rect(473,160,324,372,'#0a272144',18);rect(466,148,324,372,forest,18);rect(482,171,292,326,'#fff3d6',7);
  text('Climate assembly',506,216,26,forest,'left',700);
  ['Evidence review','Discussion topics','Open questions'].forEach((s,i)=>{
   const y=283+70*i;rect(503,y-12,23,23,'#c8d7b5',5);
   if(t>i+.65)line([[507,y],[513,y+6],[526,y-11]],forest,4);
   text(s,542,y,21,forest)
  });rect(572,135,110,38,'#bd954b',9)
 }else{
  for(let [i,j] of [[0,1],[1,2],[0,4],[2,4],[1,3],[2,3]])line([nodes[i],nodes[j]],green,m?3.3:1.6);
  nodes.forEach(([x,y],i)=>{circle(x,y,30+Math.sin(t*2-i)*3,'#18473533');circle(x,y,18,i===m?orange:forest);circle(x,y,7,cream)});
  tag(m?'Related topics':'Text analysis',636,350)
 }
 rect(207,591,523,55,forest,28);text(['Natural language processing','Organizing related concepts','Preparing the agenda'][m],469,619,23,cream,'center',700);
 tree(894,664,121,3);tree(7,643,99,1)
}};
scenes.lecturer={modes:['Traffic counts','Water flow'],draw(g,t,m,A){
 const {rect,text,tag,line,car,tree,night,ink,sub,green,circle,fill}=A;
 rect(0,0,900,680,night?'#133e32':'#9fbd78');
 if(!m){
  rect(0,148,900,389,night?'#758879':'#d3d3bb');rect(0,182,900,325,night?'#273437':'#495155');
  for(let x=0;x<930;x+=68){rect(x,148,1,34,'#48594369');rect(x,507,1,30,'#48594369')}
  for(let x=0;x<930;x+=119)rect(x,342,68,5,'#f7efda');
  for(let y of [193,492])rect(0,y,900,4,cream);
  let total=0;
  for(let j=0;j<2;j++){
   let speed=155+j*43;
   for(let i=0;i<3;i++){
    let x=-112-405*i+speed*t-179*j;
    total+=Math.max(0,Math.floor((x-502)/1215)+1);
    x=mod(x+150,1215)-150;
    car(x,j?419:268,0,i===2&&!j?248:161,coats[i+j],i===2&&!j)
   }
  }
  line([[502,153],[502,526]],'#112d2b',9);line([[502,153],[502,526]],'#e2fc8e',4,[13,9]);
  for(let y of [166,515]){circle(502,y,13,forest);circle(502,y,6,mint)}
  for(let i=0;i<12;i++){tree(i*84,58,50+seq(i)*34,i);tree(864-i*84,631,47+seq(i+3)*36,i)}
  tag('Illustrative traffic count',194,81);tag('Vehicles counted   '+total,655,600,forest,26)
 }else{
  const river=[],length=130;
  const path=f=>[448+Math.sin(f*6+1)*128+Math.sin(f*14)*53,-32+f*760];
  for(let i=0;i<=length;i++)river.push(path(i/length));
  for(let z=0;z<8;z++)line(river,'#39603a42',585-z*55);
  line(river,night?'#406447':'#9ebf62',187);line(river,'#d4ca96',160);line(river,night?'#165466':'#288f9f',137);
  for(let i=0;i<44;i++){const f=mod(i/44+t*.085,1),q=path(f),r=path(f+.023),off=(seq(i)-.5)*97;line([[q[0]+off,q[1]],[r[0]+off,r[1]]],'#c3f5e6ad',3)}
  for(let i=0;i<35;i++){const y=seq(2+i)*700;tree((i%2===1?80:746)+seq(5+i)*167-60,y,28+seq(i+.52)*39,i)}
  for(let i=0;i<7;i++){
   const y=i*92+62,x=path((y+32)/760)[0],d=i%2?1:-1,p=mod(t*.45+.3*i,1);
   const x1=x+(111+130*p)*d;
   line([[x1+28*d,y-24],[x1,y],[x1+d*14,y-2]],cream,4)
  }
  tag('Runoff and stream flow',204,63)
 }
}};
scenes.move={modes:['ITS Lab','Intersection'],draw(g,t,m,A){
 cityView(g,t,A,m?[.32,.69,1.15,0,0,.5,.51]:[.49,.581,2.36,16.65,-16.7,.5,.66],!!m);
 A.tag(m?'Illustrative traffic movements':'ITS Lab · Campus illustration',m?214:205,61)
}};

scenes.kzoo={modes:['Track paths','1.2 s gap','3.8 s gap'],draw(g,t,m,A){
 const {rect,line,fill,text,circle,oval,tree,car,tag,night}=A;
 const gap=m===2?3.8:1.2,exit=3,arrive=exit+gap,period=arrive+3.4;
 const s=mod(t,period),X=448,Y=314;
 rect(0,0,900,680,night?'#51675d':'#dcd9c0');
 for(let i=0;i<12;i++)for(let j=0;j<11;j++){
  const x=i*83,y=j*73;
  if((i+j)%2)rect(x,y,83,73,'#fcfce522');
  line([[x,y],[x+83,y],[x+83,y+73]],'#192d2338',1)
 }
 rect(0,126,900,394,night?'#212c30':'#424b4f');rect(0,126,900,6,'#293633');rect(0,512,900,8,'#2c3733');
 for(let j=0;j<3;j++){
  const y=195+j*119;
  for(let i=0;i<2;i++)line([[175+565*i,y],[123+565*i,y],[139+565*i,y-16],[123+565*i,y],[139+565*i,y+16]],'#f9efd19c',5)
 }
 for(let y of [254,374]){
  for(let x=0;x<380;x+=105)rect(x,y,57,5,cream);
  for(let x=560;x<900;x+=105)rect(x,y,57,5,cream)
 }
 for(let j=0;j<12;j++)rect(X-69,148+30*j,138,16,night?'#c9ccbb':'#f7f1dc',1);
 for(let y of [106,520]){
  rect(X-65,y,130,20,'#efb54a',2);for(let i=0;i<16;i++)for(let j=0;j<2;j++)circle(X-60+8*i,y+6+8*j,1.95,'#9f5a2c')
 }
 rect(555,137,9,370,cream);
 for(let j=0;j<8;j++){tree(16+69*j-(j<4?0:-374),1,65+11*seq(j),j);tree(23+j*69+(j<4?0:394),662,80+14*seq(j+3),j)}
 const vl=152,vx=X+vl/2+(arrive-s)*175,py=Y+12+(s-exit)*74;
 // The vehicle front reaches X at arrive. The trailing edge of the
 // pedestrian's 24 px ground footprint clears Y at exit.
 const shown=Math.min(gap,Math.max(0,s-exit)),vcol='#ffcc6f',pcol='#b5f1c3';
 if(m>0){
  line([[X,88],[X,540]],'#18423e99',6);line([[X,88],[X,540]],pcol,3,[9,7]);
  line([[894,Y],[257,Y]],'#172b2b77',6);line([[894,Y],[257,Y]],vcol,3,[9,7]);
  circle(X,Y,32,'#fba33752');circle(X,Y,17,'#253635');circle(X,Y,9,cream)
 }
 if(py<585){
  line([[X,77],[X,py]],pcol,6);oval(X+12,py+8,24,12,'#0d221f77');
  for(let k of [-1,1])oval(X+8*k,py+Math.sin(s*9)*k*10,4,9,'#1d3438');
  oval(X,py,17,11,'#d8842d');circle(X,py,10,'#342e25');circle(X+2,py,6,'#44392e');
  if(!m){g.strokeStyle=pcol;g.lineWidth=3;g.strokeRect(X-23,py-22,46,45);tag('Pedestrian',X-105,py-9,forest,19)}
 }
 if(vx<979){
  line([[900,Y],[vx,Y]],vcol,5);car(vx,Y,PI,vl,'#cc5230');
  if(!m){g.strokeStyle=vcol;g.lineWidth=3;g.strokeRect(vx-82,Y-42,164,84);tag('Vehicle',Math.min(vx,825),Y-70,navy,19)}
 }
 if(m&&s>=exit){
  g.beginPath();g.arc(X,Y,32,-PI/2,-PI/2+tau*shown/gap);g.strokeStyle='#ffb845';g.lineWidth=5;g.stroke()
 }
 if(m)tag(s<exit?'Approaching':s<arrive?'Timing the gap':'Vehicle arrives',223,65,navy,21);
 else tag('Video tracking · Illustration',211,66,navy,21);
 rect(120,557,660,93,'#0b302bf7',19);
 if(!m){
  text('West Kalamazoo Avenue',450,588,26,cream,'center',700);
  text('Illustrative paths · Westbound traffic',450,621,21,'#cbdec6','center')
 }else{
  text(s<exit?'Waiting for the pedestrian to clear':s<arrive?'Pedestrian clear · Clock running':'Vehicle reached the shared point',150,586,22,cream,'left',700);
  text(s>=arrive?arrive.toFixed(2)+' s − '+exit.toFixed(2)+' s    ·    Illustrative PET':'Illustrative PET',150,620,20,'#c6d6b4');
  text(shown.toFixed(2)+' s',747,603,44,s>=arrive?mint:'#ffcc6f','right',700)
 }
}};
// The contact scene is one continuous animation. Its short cycle is illustrative.
let dotFaces;
function faceGrid(){
 const map=document.createElement('canvas');map.width=map.height=210;
 const p=map.getContext('2d',{willReadFrequently:true});
 p.lineJoin=p.lineCap='round';p.strokeStyle=p.fillStyle='#ffffff';
 const points=()=>{
  const data=p.getImageData(0,0,210,210).data,out=[];
  for(let y=0;y<35;y++)for(let x=0;x<35;x++)if(data[((y*6+3)*210+x*6+3)*4+3]>100)out.push([x,y]);
  p.clearRect(0,0,210,210);return out
 };
 function stroke(w,coords){
  p.beginPath();for(const [x,y] of coords)p.lineTo(x,y);p.lineWidth=w;p.stroke()
 }
 p.beginPath();p.arc(121,26,19,0,2*PI);p.fill();
 stroke(33,[[108,67],[100,109]]);
 stroke(18,[[46,105],[64,76],[105,57],[129,86],[161,103]]);
 stroke(21,[[42,194],[74,154],[96,110],[131,149],[148,193]]);
 const walk=points();
 for(const [x,h] of [[57,40],[85,15],[113,25],[141,41]])stroke(18,[[x,h],[x,120]]);
 p.beginPath();p.roundRect(48,96,102,83,21);p.fill();p.fillRect(64,160,72,35);
 stroke(22,[[21,101],[43,139],[74,161]]);
 const hand=points();
 return {walk,hand}
}
const segmentCodes=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
function countdownDigit(x,y,n,A,on){
 const segments=[[0,0,1,0],[11,0,0,1],[11,15,0,1],[0,30,1,0],[0,15,0,1],[0,0,0,1],[0,15,1,0]];
 for(let i=0;i<7;i++){
  const [a,b,u,v]=segments[i],active=on&&segmentCodes[n].includes('abcdefg'[i]);
  for(let k=1;k<(u?11:15);k++)for(let j=-1;j<=1;j++){
   if(j&&((k===1)||(k===(u?10:14))))continue;
   const X=x+(a+u*k+j*v)*5.5,Y=y+(b+v*k+j*u)*5.5;
   if(active)A.circle(X,Y,4.9,'#ff7a1654');
   A.circle(X,Y,2.33,active?'#ffaf4b':'#192624')
  }
 }
}
scenes.walk={modes:[],draw(g,t,m,A){
 const {rect,circle,oval,fill,text,line}=A;
 // Keep the road and its moving traffic visible behind a two-aspect LED head.
 cityView(g,t,A,[.38,.61,1.47,4,7,.47,.54]);
 const phase=t%16,walk=phase<7,flashing=phase>=7&&phase<12,lit=!flashing||phase%1<.58;
 const seconds=12-Math.floor(phase);
 rect(0,0,900,680,'#0b301f21');
 const pole=g.createLinearGradient(506,0,583,0);
 for(const [k,c] of [[0,'#182724'],[.07,'#566664'],[.23,'#9fa99a'],[.33,'#79857a'],[.77,'#3f4f4c'],[1,'#1b2b2b']])pole.addColorStop(k,c);
 rect(506,198,77,490,pole);rect(501,420,87,44,'#132727a6');
 for(const y of [427,577]){rect(496,y,97,17,'#213634',4);rect(496,y,94,4,'#6b7971',3);circle(542,y+8,4,'#91a494')}
 // Street name and two mounting collars.
 g.save();g.translate(542,506);g.rotate(-.021);
 rect(-194,-38,398,91,'#0e201f73',10);rect(-200,-44,400,89,'#09352d',9);rect(-197,-41,394,83,'#e6edd8',7);rect(-193,-37,386,75,'#18634d',5);
 text('W Kalamazoo Ave',0,0,35,'#f4f4db','center',700);
 for(let x of [-180,180]){circle(x,0,4.5,'#103e36');circle(x,0,2.6,'#c3d3bb')}g.restore();
 g.save();g.translate(530,248);g.rotate(-.019);
 g.shadowColor='#0919149b';g.shadowBlur=25;g.shadowOffsetY=13;
 rect(-274,-155,567,344,'#112725',27);g.shadowBlur=0;g.shadowOffsetY=0;
 rect(-271,-157,554,338,'#465956',27);
 rect(-270,-153,548,333,'#122728',26);
 rect(-252,-135,512,296,'#687467',20);
 rect(-248,-131,504,288,'#1e3231',18);
 rect(-236,-120,480,265,'#080f10',14);
 for(let x of [-259,268])for(let y of [-135,156]){circle(x,y,5,'#82908a');line([[x-2,y+2],[x+2,y-2]],'#2b3a33',2)}
 for(let y of [-89,80]){rect(-278,y,17,43,'#20302e',5);rect(-277,y+3,13,3,'#576966',1)}
 for(let j=0;j<35;j++)for(let i=0;i<35;i++)circle(-213+i*6,-90+j*6,2.12,'#172221');
 dotFaces??=faceGrid();
 if(lit){
  const dots=walk?dotFaces.walk:dotFaces.hand;
  for(let [i,j] of dots)circle(-213+i*6,-90+j*6,5.2,walk?'#fff8cf28':'#ff641337');
  for(let [i,j] of dots)circle(-213+i*6,-90+j*6,2.68,walk?'#fffce9':'#ff8b37')
 }
 countdownDigit(43,-70,1,A,seconds>=10);countdownDigit(141,-70,Math.max(0,seconds%10),A,seconds>0);
 fill([[-279,-142],[-255,-181],[293,-181],[323,-148],[282,-139]],'#45605a');
 rect(-284,-154,584,30,'#142523',10);rect(-277,-154,572,4,'#69817b',2);
 fill([[-272,-123],[275,-123],[239,-84],[-233,-84]],'#000c1148');
 g.restore()
}};
})();
