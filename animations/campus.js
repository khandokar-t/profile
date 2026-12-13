/* Desktop presentation illustrations. All classroom examples are schematic.
   The graduate teaching scenes depict support activities, not classes taken. */
(()=>{
'use strict';
const tau=2*Math.PI,rad=Math.PI/180,{sin,cos,abs,floor}=Math;
const seed=n=>{const s=sin(n*72.13+0.87)*24560.4;return s-floor(s)};
const mod=(v,n)=>(v%n+n)%n,lerp=(a,b,p)=>a+(b-a)*p;
const color=['#b5452b','#efb546','#2e806d','#e9dfbf','#4f7b93','#606252'];
const cream='#fff3d6',pine='#123f33',ink='#102e2b',lime='#daed8f',orange='#f3ac42';
let g,A,t,R,L,F,O,C,T,tree,car,ease;
const config=(name,note,duration,preview,fn)=>({name,note,duration,preview,draw(ctx,seconds,art){
 g=ctx;A=art;t=seconds;
 ({rect:R,line:L,fill:F,oval:O,circle:C,text:T,tree,car,ease}=art);
 fn()
}});
const shade=(x,y,X,Y,...cols)=>{const v=g.createLinearGradient(x,y,X,Y);cols.forEach((s,i)=>v.addColorStop(i/(cols.length-1),s));return v};
const vert=(y,h,...cols)=>shade(0,y,0,y+h,...cols);
function local(x,y,s,angle,fn){g.save();g.translate(x,y);g.scale(s,s);g.rotate(angle*rad);fn();g.restore()}
function clip(x,y,w,h,fn,r=0){g.save();g.beginPath();g.roundRect(x,y,w,h,r);g.clip();fn();g.restore()}
function halo(x,y,r,col){const glow=g.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,col);glow.addColorStop(1,col.slice(0,7)+'00');C(x,y,r,glow)}
function arc(x,y,r,start,end,c,w){g.beginPath();g.arc(x,y,r,start,end);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
const words=(s,x,y,fs=24,col=ink,align='left')=>T(s,x,y,fs,col,align,700);
const vec=(x,y,angle,w=12,c=cream)=>local(x,y,w,angle,()=>F([[.7,0],[-.56,-.54],[-.24,0],[-.56,.54]],c));
function sky(y=360,dark=false){
 R(0,0,900,680,vert(0,y,dark?'#0a262d':'#8cc8cd',dark?'#275054':'#f9e5bd',dark?'#ba7952':'#fed295'));
 const sun=dark?'#fff1cd':'#fffad1';halo(648,124,175,sun+'cf');C(648,124,41,sun);
 for(let i=0;i<12;i++){
  let X=mod(1220*seed(i)+t*(i%2?2:3),1220)-160,Y=32+seed(i+29)*136;
  for(let j=0;j<5;j++)O(X+j*24,Y+seed(j+i)*10,42,9*(1+seed(i-j)),dark?'#9cbbcb0d':'#fffce732')
 }
}
function skyline(base,dark=false){
 for(let layer=0;layer<3;layer++)for(let i=0;i<23;i++){
  const n=91*layer+i,x=i*46-41-layer*13,h=(103-layer*20)*(2*seed(n)+.63),w=38+seed(-n)*40;
  const y=base-h;
  let b=dark?['#34444a','#253941','#172c32']:['#d4c7af','#b9b2a0','#968f78'];
  R(x,y,w,h,b[layer]);R(x+w*.76,y,w*.26,h,'#203b4128');R(x+4,y-6,w*.5,6,b[layer]);
  if(i%4===0)R(x+13,y-31,2,30,b[layer]);
  for(let yy=y+9;yy<base;yy+=13)for(let j=0;j<3;j++)R(x+6+j*w*.23,yy,w*.136,7,dark?(seed(yy+j)>.6?'#ffce828c':'#0a262c6b'):'#ffecbb53')
 }
}
function house(x,y,w,h,theme=1,night=false){
 const brick=night?'#254245':['#d4ba88','#b36243','#9b523d','#d4a775'][theme%4];
 R(x,y-h,w,h,brick);R(x,y-h,w,13,'#122f3044');
 for(let i=0;i<h/7;i++)for(let j=0;j<3;j++)R(x+seed(i+j*31)*(w-15),y-h+7*i,11,3,i%2?'#ffedbd17':'#38241e14');
 R(x-4,y-h-6,w+8,7,night?'#43605c':'#fbdb9c');R(x+6,y-h-10,w-12,5,night?'#183033':'#774332');
 const cols=Math.max(2,floor(w/53)),cw=w/cols;
 for(let yy=y-126;yy>y-h+32;yy-=60)for(let j=0;j<cols;j++){
  const xx=x+j*cw+.18*cw,ww=.63*cw;
  R(xx-3,yy-22,ww+6,45,'#42312966');R(xx,yy-20,ww,40,night?'#102528':'#2d4643');
  R(xx+2,yy-18,ww-4,18,night&&seed(yy+j)>.52?'#fcd484':vert(yy-18,18,'#629992','#345253'));
  R(xx+ww*.48,yy-20,1.7,40,'#e7cfae');R(xx-4,yy+20,ww+8,4,night?'#7f836d':'#edd2ab')
 }
 R(x+8,y-87,w-16,87,'#293c39');R(x+13,y-80,w-26,69,vert(y-83,77,night?'#fadc95':'#222f2d',night?'#a26436':'#5a857e'));
 for(let j=1;j<cols;j++)R(x+j*cw,y-84,4,84,'#34403d');
 for(let i=0;i<12;i++)R(x+i*w/12-1,y-93,w/12+1,19,i%2?(night?'#686a54':'#f5dfa5'):'#306659',3);
 R(x,y-95,w,5,night?'#2e3f38':'#23604e')
}
function elm(x,y,s,night=false){
 local(x,y,s,0,()=>{
  O(27,1,63,9,'#13291e40');L([[0,0],[-5,-97],[6,-143]],'#503f2d',12);
  L([[-3,-55],[-37,-122]],'#503f2d',6);L([[-3,-81],[32,-130]],'#5a4430',7);
  for(let i=0;i<7;i++){const u=38*cos(i*2.39)+sin(t*1.2+i),v=-122+32*sin(i*2.39);tree(u,v,37+seed(i)*18,i+3)}
  if(night)O(0,-119,88,84,'#0e302d73')
 })
}
function bike(x,y,s,col){
 local(x,y,s,0,()=>{
  O(0,0,49,4,'#10312a44');
  for(const j of [-26,26]){C(j,-16,17,'#162522');C(j,-16,14,'#9aaf9959');for(let k=0;k<6;k++)L([[j,-16],[j+14*cos(k*1.047),-16+14*sin(k*1.047)]],'#ece4c592',1)}
  L([[-26,-16],[-10,-36],[2,-15],[-26,-16]],col,3);L([[-10,-36],[17,-36],[2,-15]],col,3);L([[26,-16],[14,-48],[24,-48]],'#242c27',3);
  L([[-16,-40],[-4,-40]],'#262925',4)
 })
}
function plant(x,y,s){
 local(x,y,s,0,()=>{
  O(9,4,58,10,'#15352745');
  for(let i=0;i<13;i++){
   const u=(i%2?-1:1)*(12+seed(i+5)*47),v=-74-seed(i+7)*64;
   L([[0,-26],[u*.45,v+40],[u,v]],'#335033',3);
   local(u,v,1,(u>0?1:-1)*(20+seed(i)*40)+sin(t+i)*3,()=>{
    O(0,0,11+seed(i+8)*6,32,['#2c5438','#62833e','#427840'][i%3]);
    L([[0,26],[0,-27]],'#aec5657a',1.6)
   })
  }
  F([[-40,-49],[40,-49],[29,0],[-29,0]],shade(-34,0,43,0,'#b25834','#ec9361','#984225'));
  R(-43,-57,86,12,'#d47648',4);R(-38,-45,76,5,'#6d36195e')
 })
}
function timber(y=0){
 R(0,y,900,680,vert(y,680-y,'#a16b41','#dba76c','#b97947'));
 for(let i=0;i<100;i++){
  let yy=y+seed(i)*(680-y),x=seed(-i)*1030-140;
  L([[x,yy],[x+84,yy+1.7],[x+210,yy-2]],i%2?'#fff3be31':'#76360d22',1.4)
 }
}
function pen(x,y,s,angle){
 local(x,y,s,angle,()=>{
  R(-4,2,14,159,'#492d1650',4);
  R(-7,0,14,140,shade(-6,0,7,0,'#a4461c','#ffcf57','#da7c24'),2);
  F([[-7,139],[7,139],[0,162]],'#fbda9f');F([[-2,155],[2,155],[0,162]],'#32382f');
  R(-7,0,14,10,'#bc6751',2);R(-7,10,14,10,'#a69773')
 })
}
function book(x,y,w,h,c,label){
 R(x+5,y+7,w,h,'#1f292435',8);R(x,y,w,h,c,7);R(x+7,y-2,w-6,h-4,'#e4d4ba',5);R(x+1,y-7,w,h-4,c,6);R(x+10,y-6,4,h-5,'#17362f30');
 words(label,x+w/2,y+40,23,cream,'center');R(x+24,y+67,w-47,1,'#ead9b674')
}
function frame(x,y,w,h,render){
 R(x+w*.42,y+h,w*.16,45,shade(x,0,x+w,0,'#c2ba9f','#625e51','#d9cbae'));
 R(x+w*.27,y+h+42,w*.46,11,'#575f57',4);
 R(x-8,y-7,w+20,h+28,'#402e221f',13);R(x-10,y-11,w+20,h+29,'#1c2627',13);
 clip(x,y,w,h,render,5);C(x+w/2,y+h+9,3,'#b2c8ae');
 F([[x,y],[x+w*.47,y],[x+w*.17,y+h],[x,y+h]],'#fff9e808')
}
function screenScene(fn,x,y,w,h){
 clip(x,y,w,h,()=>{const s=Math.max(w/900,h/680);local(x+(w-900*s)/2,y+(h-680*s)/2,s,0,fn)})
}
function streetscape(y,night=false){
 sky(y,night);skyline(y,night);
 for(const [i,x] of [-57,145,320,535,735].entries())house(x,y,[192,163,201,198,189][i],[276,224,307,251,295][i],i,night);
 R(0,y,900,56,night?'#4b5853':'#d2c39e');R(0,y+52,900,10,'#706e5f');
 for(let i=0;i<14;i++)L([[i*78,y],[i*82-26,y+50]],'#372f2836',1.5);
 for(const [x,j] of [[25,.96],[284,1.18],[674,1],[884,1.21]])elm(x,y+27,j,night);
 bike(749,y+36,.86,'#bd562a');bike(798,y+38,.9,cream)
}

function survey(){
 scenes.lecturer.draw(g,t+.32,0,A);
 // A clipboard held outside the lanes, with groups of five marks.
 const count=[0,1].reduce((sum,j)=>sum+Array.from({length:3},(_,i)=>Math.max(0,floor((-112-405*i+(155+j*43)*(t+.32)-179*j-502)/1215)+1)).reduce((x,y)=>x+y),0);
 local(51,529,1,-4,()=>{
  R(4,6,330,163,'#271b1655',14);R(0,0,330,168,'#884c2e',14);R(10,9,310,149,'#fff4d5',5);
  R(110,-8,110,24,'#65766c',6);R(116,-6,98,7,'#b8b497',3);
  words('Field notes',26,46,25);T('Tally',285,46,19,pine,'right');
  L([[24,65],[298,65]],'#b39972',2);
  for(let i=0;i<20;i++){
   let j=i%5,X=30+floor(i/5)*65+j*10,Y=89;
   if(j<4)L([[X,Y+35],[X+4,Y]],i<count?pine:'#e5d6b7',4);
   else if(i<count)L([[X-47,Y+26],[X,Y+6]],'#c05435',4)
  }
  pen(296,64,.65,8)
 })
}
function programming(){
 timber(0);
 local(40,34,.9,-11,()=>book(-54,8,188,207,'#23483d','Programming'));
 local(786,110,1,12,()=>book(0,0,155,196,'#a95131','Notes'));
 const values=[24,38,16,47,31,22],s=mod(t,16),n=Math.min(6,floor(s/2)),sum=values.slice(0,n).reduce((a,b)=>a+b,0);
 R(87,48,744,497,'#382c2466',26);R(77,39,746,506,'#273332',23);R(85,45,730,485,'#131e22',19);
 C(450,57,4,'#586158');
 R(102,71,696,429,'#0e3432',7);R(102,71,696,59,'#1c5043',7);
 for(let i=0;i<3;i++)C(133+18*i,100,5,[orange,cream,lime][i]);
 words('A running total',247,101,26,cream);T('Sample counts',769,101,20,'#cedeca','right');
 for(let j=0;j<=4;j++){let y=330-40*j;L([[150,y],[766,y]],'#b5eeca24');T(String(j*12),136,y,16,'#b1ccc0','right')}
 values.forEach((v,i)=>{
  let x=180+i*98,q=n===i?ease((s%2)/1.5):n>i?1:0;
  R(x,330-v*3.31,62,v*3.31,'#436764',5);
  if(q>0)R(x,330-q*v*3.31,62,q*v*3.31,i===n?orange:'#95c77b',5);
  words(v,x+31,313-v*3.31,21,i===n?orange:cream,'center');
  T('Bin '+(i+1),x+31,350,18,'#dde4ce','center')
 });
 R(124,383,652,98,'#092726',10);
 T('for count in observations',151,412,22,'#a6d2bf');
 words('total = total + count',175,451,25,'#ffd083');
 T(n===6?'Final total':'Running total',732,412,21,'#b5cab9','right');words(sum,732,452,37,cream,'right');
 F([[79,537],[820,537],[909,705],[-12,705]],vert(537,153,'#95978a','#d6ceaf'));R(198,538,503,8,'#202828');
 for(let j=0;j<4;j++)for(let i=0;i<14;i++){
  let x=103+i*(50+j*.96)-j*7,y=559+j*34;
  R(x,y,44+j,28,'#2c3939',4);R(x+2,y+2,40+j,23,'#374340',4);
  T(['1234567890+-=.','QWERTYUIOP   ','ASDFGHJKL    ','ZXCVBNM      '][j][i]||'',x+22,y+14,14,'#ddd6bc','center')
 }
 plant(31,585,.84);pen(849,375,.97,-9)
}
function clarity(){
 // Optical illustration, with continuously changing suspended particles.
 R(0,0,900,680,vert(0,680,'#103c35','#22554b','#517f69'));
 for(let x=0;x<910;x+=82)for(let y=0;y<440;y+=82){R(x+1,y+1,80,80,'#f5ebac08',4);R(x+2,y,78,2,'#b7e9c319')}
 R(0,445,900,235,vert(445,235,'#153d37','#375c4d','#16342f'));
 R(0,429,900,17,'#274c45');R(0,428,900,3,'#cbe5c258');plant(856,461,1.32);
 for(let j=0;j<3;j++){
  const x=206+245*j,y=213;
  O(x+8,530,124,20,'#081f1f7a');
  R(x-110,506,220,27,'#102622',11);R(x-101,509,202,6,'#ffc873',4);
  halo(x,482,177,['#e3d07375','#acffda66','#b5ffe95e'][j]);
  const liquid=['#a67640','#6b9780','#289d9a'][j];
  R(x-84,y-43,168,335,'#aabea82e',22);
  R(x-80,y+21,160,261,vert(y,293,liquid+'b0',liquid,'#ffec9c'),16);
  O(x,y+29,80,13,liquid);O(x,y+26,80,10,'#ffebb347');
  for(let k=0;k<[148,65,12][j];k++){
   let a=x+132*(seed(k*2+6)-.5)+3*sin(t*1.9+k),b=y+47+mod(226*seed(k+78)+t*14.125,226);
   C(a,b,1+seed(k)*2.5,k%3?'#17372875':'#fdf5c592')
  }
  O(x,y+278,78,10,'#fde3907d');O(x,y-40,86,16,'#b2e6d4');O(x,y-40,81,12,'#305950');
  R(x-84,y-40,168,317,shade(x-85,0,x+85,0,'#edffe072','#feffef08','#e3eadd12','#23423626','#fffcd870'),14);
  R(x-71,y-19,8,259,'#edffff72',4);R(x-59,y-9,3,121,'#edffff9d',2);
  for(let i=0;i<12;i++)R(x+(i%3?59:45),y+i*22,i%3?14:28,2.2,'#ecfae49c');
  words(['More particles','Fewer particles','Clearer water'][j],x,585,25,cream,'center')
 }
 R(0,355,116,22,'#192523',5);R(74,338,45,55,'#122523',8);R(108,343,9,44,'#e69930',4);
 const x=122+mod(t*132,660);halo(x,364,49,'#fff8c6af');
 for(let i=0;i<3;i++){const X=126+245*i;R(X,362,160,6,'#fffbc9');R(X+160,363,85,3,'#f9ca75a8')}
 for(let i=0;i<50;i++)C(131+i*14,365+4*sin(i+t),1.8,'#fffdec');
 words('Light through water',54,66,39,cream);T('Illustrative comparison',56,111,23,'#bfd8bd')
}
function rainfall(){
 streetscape(309);
 R(0,0,900,359,'#163b4557');R(0,371,900,117,vert(371,117,'#465455','#69797a','#495659'));
 R(0,488,900,192,vert(488,192,'#986b4a','#664b38','#392d29'));
 for(let j=0;j<350;j++)O(seed(j)*900,491+seed(-j)*189,seed(21+j)*10,1+seed(j)*3,j%2?'#f5d2902f':'#43292446');
 for(let i=0;i<10;i++)R(i*116,422,64,4,'#fff9deab');
 for(let k=0;k<8;k++){
  const x=mod(seed(k)*1000+t*9,1000)-50;
  O(x,442+25*seed(k),67,4,'#b6e3e351')
 }
 const water=40+15*sin(t*.7);
 R(0,485,900,13,'#3d4240');
 R(0,501,900,8,'#ad9e7e');
 R(0,562,900,82,'#999485');R(0,573,900,60,'#333e3d');R(681,486,68,121,'#959587');R(694,491,42,122,'#243837');
 R(0,633-water,900,water,vert(579,50,'#68c8bd','#1c7989'));
 for(let k=0;k<35;k++){const x=mod(k*81+t*115,960)-42;R(x,635-water+seed(k)*(water-6),17+seed(k+34)*41,2,'#e5fff382',1)}
 for(let i=0;i<4;i++)vec(68+i*238,614,0,17);
 for(let i=0;i<6;i++){L([[697+i*7,480],[701+i*6,520+sin(t*4+i)*9],[703+i*5,594]],i%2?'#8ecfc8':'#4e9ab0',4)}
 R(668,472,97,14,'#19352e',4);for(let j=0;j<8;j++)R(672+j*12,472,5,13,'#a7a894');
 for(let i=0;i<85;i++){
  const p=mod(t*.51+seed(i),1),x=lerp(i%4===0?940:-50,711,p),y=438+seed(i*.7)*39;
  L([[x,y],[lerp(x,711,.055),y+.7]],'#b1f6fe9c',2)
 }
 for(let j=0;j<250;j++){
  let x=mod(seed(j)*1020-t*76,1020),y=mod(seed(j+33)*530+t*650,530);
  if(y<477)L([[x,y],[x-3,y+19]],'#dff5f687',1.2)
 }
 for(let j=0;j<22;j++){
  let q=mod(t*1.38+seed(j),1);g.globalAlpha=1-q;
  O(seed(j+39)*900,371+seed(j)*106,18*q,4*q,'#bee4e35a');g.globalAlpha=1
 }
 A.tag('Street runoff',142,59,pine,24);A.tag('Inlet',716,419,pine,20);
 L([[716,437],[716,464]],cream,2);C(716,464,4,cream);
 words('Flow through a storm drain',42,534,25,cream)
}
function fields(){
 R(0,0,900,680,'#839e50');
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  let x=i*176-25,y=j*137-26;R(x,y,167,126,['#c6ae54','#a4b952','#cfb860','#80a052','#859744'][floor(seed(i+7*j)*5)],6);
  for(let k=0;k<18;k++)R(x+4+k*9,y+3,4,118,'#e2dc884e',3)
 }
 const path=f=>[216+69*sin(f*6)+38*sin(f*11),f*770-50];
 const river=Array.from({length:130},(_,i)=>path(i/129));
 L(river,'#52743e',196);L(river,'#dbbd80',146);L(river,'#206b68',131);L(river,'#459e98',123);
 for(let i=0;i<76;i++){
  let f=mod(i/76+t*.0625,1),[x,y]=path(f),[X,Y]=path(f+.024);
  let d=86*(seed(i)-.5);L([[x+d,y],[X+d,Y]],'#b7e7ca94',2.3)
 }
 L([[421,0],[421,680]],'#c7ac70',44);L([[421,0],[421,680]],'#525943',30);L([[421,0],[421,680]],'#f4edbe',2,[14,13]);

 for(let j=0;j<4;j++){
  const Y=101+j*137,[X]=path((Y+50)/770);
  L([[X+55,Y],[915,Y]],'#6e713a',28);L([[X+55,Y],[915,Y]],'#339395',20);
  for(let i=0;i<12;i++){const x=lerp(X+56,887,mod(i/12+t/8,1));L([[x,Y-2],[x+14,Y-2]],'#a6e7d6',3)}
  for(let x of [500,676,852]){
   R(x,Y-9,12,99,'#318b8a');for(let f=0;f<3;f++){let y=Y+mod(t*43+f*30,84);R(x+4,y,3,9,'#9ed9ce')}
  }
  R(399,Y-21,44,42,'#777a65');R(398,Y-23,5,46,cream);R(439,Y-23,5,46,cream);
  R(X+49,Y-20,26,40,'#ccc5a6',2);R(X+55,Y-17,14,34,'#304f48');
  vec(X+114,Y,0,15)
 }
 car(414,mod(t*51.25,820)-70,Math.PI/2,55,'#ae5d39');
 for(let i=0;i<28;i++){
  let [x,y]=path(seed(i));tree(x-90,y,16+seed(i+8)*15,i);
  if(i%2===1)tree(390,seed(i)*680,15,i+2)
 }
 for(let i=0;i<20;i++)tree(600+i*17,653+sin(i)*18,27,i);
 A.tag('River',179,65);A.tag('Irrigation channels',688,60);A.tag('Illustrative field layout',723,622)
}
options.teaching=[
 config('Traffic counts','A running tally follows vehicles across a reference line. This illustrates a traffic count exercise for transportation engineering students.',20,11,survey),
 config('Programming lab','A loop reads sample traffic counts one at a time. The highlighted bar shows the next value to add to the total.',16,7,programming),
 config('Water clarity','A beam crosses three samples with different amounts of suspended material. This illustration introduces an environmental engineering lab concept.',15,4,clarity),
 config('Urban drainage','Follow rain from the street surface to the inlet and through a storm drain. This cutaway illustrates an environmental engineering topic.',16,4,rainfall),
 config('Irrigation channels','From above, the river branches into canals that distribute water across fields. This scene illustrates hydrology and irrigation engineering.',16,7,fields)
];

function fly(){
 // Zoom within the campus model while keeping the roof lettering sharp.
 const q=.5-.5*cos(t*tau/21),k=1+.23*q;
 local(450,320,k,0,()=>{g.translate(-450,-320);scenes.move.draw(g,t,0,{...A,tag(){}})});
 // The site is representational, not actual campus geometry.
 A.tag('ITS Lab · Campus illustration',205,61)
}
function cameraLab(){
 R(0,0,900,680,vert(0,450,'#d5c89d','#edd5a9'));
 clip(0,0,900,307,()=>{sky(299);skyline(306);elm(45,338,1.37);elm(786,346,1.7)});
 R(0,0,900,309,'#f3ffca24');
 for(let i=0;i<6;i++){let x=38+i*195;R(x,0,13,315,'#bfa983');R(x,0,6,315,'#fce9ba')}
 R(0,85,900,11,'#f1d8af');R(0,296,900,22,'#ecd5a9');R(0,318,900,5,'#50382450');
 for(let i=0;i<6;i++)R(0,10*i,900,9,'#5b674fe3');
 timber(460);
 plant(44,481,1.24);plant(859,493,1.03);
 const monitor=(x,title,fn)=>{
  frame(x,174,349,269,()=>{
   R(x,174,349,269,ink);C(x+15,190,5,lime);words(title,x+28,190,16,cream);
   clip(x,208,349,235,()=>{local(x+19,208,.345,0,fn)})
  })
 };
 monitor(77,'Work zone traffic',()=>scenes.workzone.draw(g,t+3,0,A));
 monitor(475,'Pedestrian safety',()=>trialScenes.crossing(g,t,A));
 R(214,532,423,98,'#3027195a',10);R(212,529,423,94,'#474e45',10);
 for(let i=0;i<15;i++)for(let j=0;j<4;j++)if(j<3||i<4||i>9)R(222+i*27,536+j*21,23,18,'#263531',4);
 R(330,599,160,18,'#243530',3);
 O(698,582,35,52,'#6e46307d');O(693,577,32,49,'#3b4440');O(693,553,3,11,'#c7bda2');
 local(24,549,1,-8,()=>book(0,0,153,197,'#943d2d','ITS Lab'));
 pen(180,511,.86,5);
 local(809,552,1,4,()=>{
  O(4,32,57,16,'#3c2a1d5c');arc(42,2,20,-1.58,1.63,'#d9deb2',10);
  R(-44,-20,88,62,'#e1deb0',20);O(0,-17,44,26,'#fff3cd');O(0,-17,36,20,'#67462a');O(0,-14,32,16,'#433024');
  for(let j=0;j<3;j++)for(let k=0;k<20;k++){let z=mod(t*.35+k*.01+j*.33,1);C(-10+j*11+sin(z*9+t+j)*9,-17-79*z,2.6+z*4,'#fff4dd14')}
 })
}
function track(){
 scenes.move.draw(g,t,1,A);
}
function drafting(){
 timber();local(56,46,1,-2,()=>{
  R(4,8,792,596,'#5537207a',7);R(0,0,792,596,'#174758',3);
  for(let j=0;j<40;j++){R(j*21,0,1,596,'#abe0ce21');R(0,j*21,792,1,'#abe0ce21')}
  R(13,13,766,570,'#f6edc929',2);R(15,15,762,566,'#113d4f');
  for(let j=1;j<26;j++){R(34+j*28,15,1,566,'#aee2e516');if(j<=20)R(15,15+j*27,762,1,'#aee2e516')}
  // The sketch uses an illustrative two-way junction.
  const x=388,y=291;
  for(let i=0;i<4;i++)local(x,y,1,i*90,()=>{
   g.beginPath();g.moveTo(87,-213);g.lineTo(87,-136);g.arcTo(87,-87,136,-87,49);g.lineTo(238,-87);g.strokeStyle='#f8efd2';g.lineWidth=3;g.stroke();
   g.beginPath();g.moveTo(105,-213);g.lineTo(105,-139);g.arcTo(105,-105,139,-105,34);g.lineTo(238,-105);g.strokeStyle='#94babc';g.lineWidth=1.4;g.stroke();
   L([[0,-224],[0,-96]],'#eab953',2,[10,6]);L([[42,-224],[42,-96]],'#f3e8c9',1.6,[11,7]);
   for(let j=0;j<13;j++)R(-79+j*12,-105,6,20,'#97bdbf');
   R(-82,-117,78,4,cream)
  });
  const step=mod(t,8),u=step/8,route=[];
  for(let i=0;i<=180;i++){
   const p=i/180;
   if(p<.31)route.push([x+22,y+231-144*p/.31]);
   else if(p<.69){const a=(p-.31)/.38*Math.PI/2;route.push([x-87+109*cos(a),y+87-109*sin(a)])}
   else route.push([x-87-180*(p-.69)/.31,y-22])
  }
  const k=floor(179*u),[xx,yy]=route[k],q=route[k+1],angle=Math.atan2(q[1]-yy,q[0]-xx);
  L(route,'#ffc86a55',32);L(route,orange,2.5,[6,8]);L(route.slice(0,k+1),lime,4);car(xx,yy,angle,58,'#f0b945');
  F([[58,138],[72,108],[86,138],[72,132]],cream);words('N',72,88,18,cream,'center');
  words('Traffic Design',530,56,31,cream);T('Turning path',533,93,22,lime);
  R(527,482,220,75,'#7eafaf4d',6);words('CCE 4300',549,509,22,cream);T('Illustrative sketch',549,536,19,cream)
 });
 local(97,586,1.04,-13,()=>{
  R(2,6,412,52,'#4025114d',4);R(0,0,412,52,'#e8bf74e3',4);
  for(let i=0;i<52;i++)R(9+i*7.7,0,1.4,i%5?9:18,'#563b29');
  for(let i=0;i<11;i++)T(i,9+i*38.5,33,14,'#422b20','center')
 });
 pen(798,262,1.39,13);plant(30,180,1.3)
}
function demand(){
 R(0,0,900,680,'#d1d3a2');
 const blocks=[[68,113],[228,113],[389,113],[550,113],[711,113],[68,289],[228,289],[389,289],[550,289],[711,289],[68,465],[228,465],[389,465],[550,465],[711,465]];
 for(let i=0;i<blocks.length;i++){
  const [x,y]=blocks[i];R(x-18,y-25,136,137,'#a8b87e',18);
  for(let j=0;j<4;j++){
   let a=x+(j%2)*54,b=y+floor(j/2)*55;
   R(a+6,b+7,42,34,'#58725466',2);R(a,b,42,34,cream,2);
   R(a+3,b+2,36,30,i===8?'#35645d':['#b87151','#c3834d','#dbb56e'][j%3]);
   R(a+3,b+15,36,17,'#61403838');R(a+4,b+6,8,8,'#f6edd1',1);R(a+29,b+7,5,5,'#724d32')
  }
  for(let j=0;j<5;j++)tree(x+seed(j+i)*113-6,j%2?y-12:y+97,10+seed(j*3)*6,i+j)
 }
 for(const [col,w] of [['#e8dbb6',38],['#515d56',26]]){
  for(let x=36;x<=840;x+=161)L([[x,-30],[x,740]],col,w);
  for(let y=66;y<640;y+=176)L([[-15,y],[920,y]],col,w)
 }
 const routes=[[[36,66],[519,66],[519,242]],[[197,594],[197,242],[519,242]],[[841,418],[519,418],[519,242]]];
 routes.forEach((path,i)=>{
  const cols=['#fdb562','#f8ec95','#61d8b9'];L(path,cols[i],6);
  const p=mod(t*.16+i*.12,1)*2,j=floor(p),f=p-j,[x,y]=path[j],[X,Y]=path[j+1],ang=Math.atan2(Y-y,X-x);
  car(lerp(x,X,f),lerp(y,Y,f),ang,i===1?49:33,cols[i],i===1);
  C(...path[0],15,pine);C(...path[0],9,cols[i])
 });
 for(let i=0;i<3;i++){
  let p=mod(i*.33+t*.42,1);g.globalAlpha=1-p;arc(519,242,18+p*55,0,tau,pine,4);g.globalAlpha=1
 }
 C(519,242,21,pine);C(519,242,12,cream);A.tag('Campus',596,181);
 L([[570,197],[530,231]],pine,2);A.tag('Illustrative trips to campus',199,40,pine,23)
}
options.wmu=[
 config('ITS Lab','The camera moves in on the ITS Lab in the illustrated city. I joined the lab as a graduate assistant in August 2025.',21,8,fly),
 config('Research desk','Two illustrated screens bring together the work zone and downtown crossing projects. One follows vehicle speeds, the other measures the gap between road users.',20.4,4.55,cameraLab),
 config('Vehicle tracking','An elevated intersection view follows vehicles and pedestrians. The moving paths illustrate the kinds of trajectories I use in traffic analysis.',24,6,track),
 config('Traffic design','A turning path appears on a drafting table. This example represents my teaching support for CCE 4300, including lab activities and feedback on student work.',16,4,drafting),
 config('Travel demand','Three routes converge on one campus. The map illustrates a travel demand concept from my graduate coursework using a fictional street grid.',18.75,4,demand)
];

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
 p.beginPath();p.arc(121,26,19,0,tau);p.fill();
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

let leds;
function sign(x,y,k,angle=0){
 const walk=t<7,flash=t>=7&&t<12,lit=!flash||t%1<.58,secs=12-floor(t);
 local(x,y,k,angle,()=>{
  R(-275,-161,566,352,'#0e1d1d8a',27);R(-281,-164,554,333,shade(-262,-164,242,205,'#708079','#273331','#43514c'),26);
  R(-275,-157,542,319,'#111f20',23);R(-256,-142,504,296,'#384444',18);R(-250,-137,492,286,'#051313',13);
  R(-4,-133,6,278,'#253230',3);
  for(let i=0;i<35;i++)for(let j=0;j<35;j++)C(-223+i*6,-97+j*6,2.06,'#182325');
  leds??=faceGrid();
  if(lit){
   const p=walk?leds.walk:leds.hand;
   for(let [i,j] of p)C(-223+i*6,-97+j*6,5.3,walk?'#fff2aa24':'#ff541633');
   for(let [i,j] of p)C(-223+i*6,-97+j*6,2.64,walk?'#fffddd':'#ff8b34')
  }
  countdownDigit(43,-76,1,A,secs>=10);countdownDigit(139,-76,Math.max(0,secs%10),A,secs>0);
  for(let i of [-265,257])for(let j of [-137,140]){
   C(i,j,6,'#313d37');C(i-1,j-2,5,'#869186');L([[i-3,j-4],[i+1,j+1]],'#283933',2)
  }
  F([[-294,-143],[-254,-192],[260,-192],[288,-138]],'#526159');R(-295,-155,584,28,'#182525',7);R(-287,-154,565,3,'#738078',2);
  F([[-284,-128],[280,-128],[220,-92],[-253,-92]],'#00080736')
 })
}
function post(x,y,h,k){
 R(x-17*k,y,34*k,h,shade(x-17*k,0,x+17*k,0,'#253431','#71847c','#97a79b','#364740','#23332b'));
 R(x-20*k,y+h-54*k,40*k,54*k,'#30433e',7);R(x-28*k,y+h-10*k,56*k,13*k,'#21302e',4)
}
function curb(){
 // A pedestrian's view of the far curb. Traffic enters only after clearance.
 streetscape(300);
 R(0,362,900,319,vert(360,320,'#6b7269','#485354'));
 for(let i=0;i<1030;i++)R(seed(i)*900,365+seed(880+i)*303,2+seed(i+33)*3,1.2,i%2?'#e2dab22d':'#15202237');
 for(let i=0;i<8;i++){let p=(i/8)**1.28,r=((i+.55)/8)**1.28;F([[269-p*190,362+p*321],[553+p*88,362+p*321],[553+r*88,362+r*321],[269-r*190,362+r*321]],'#ebe7cd')}
 for(let i=0;i<7;i++){let x=i*154;if(x<140||x>580)R(x,502,84,6,'#ddd7b6')}
 for(let i=0;i<3;i++){
  let p=(t-i*1.35+.3)/8.5;
  if(i!==1&&p>1.14)continue;
  const turn=i===1&&p>1.08;
  p=Math.max(-.05,p);const q=(i===1?Math.max(-.08,1-p):p),X=277+i*93+(q-.5)*49-(turn?(p-1.08)*588:0),Y=361+335*q;
  A.person(X,Y,turn?Math.PI:i===1?.45:Math.PI+.38,105+q*150,color[i],t*7+i)
 }
 A.person(mod(52*t,1030)-55,329,0,68,'#cb813f',t*7);
 post(682,77,292,.92);sign(663,165,.58,-1.8);
 if(t>=12){
  let x=lerp(-530,1150,(t-12)/4);
  local(x,484,1,0,()=>{
   O(168,0,226,15,'#1b252680');R(-8,-187,425,176,'#c05a33',20);R(-8,-185,425,27,'#f6d8a4',14);
   R(-8,-158,425,93,'#243b40');for(let i=0;i<8;i++)R(i*53,-147,43,68,'#51726b',4);
   R(-5,-53,420,9,'#ffc979');for(let j of [43,330]){C(j,-20,31,'#1d2929');C(j,-20,18,'#b8b69f');C(j,-20,11,'#4d5758')}
  })
 }
 F([[685,680],[900,680],[900,609]],'#948e76')
}
function overhead(){
 R(0,0,900,680,'#b1c58a');R(0,104,900,490,'#d7cfb3');
 for(let j=0;j<10;j++)R(j*96,104,2,490,'#b2ad95');
 R(0,160,900,368,'#535b5c');for(const y of [163,521])R(0,y,900,5,cream);
 for(let i=0;i<12;i++)R(339,176+i*29,154,16,'#ede7ce');
 for(let j=0;j<10;j++)if(j<3||j>5)R(92*j,343,49,4,cream);
 for(const y of [136,528]){
  R(340,y,154,24,'#ecae42');
  for(let i=0;i<24;i++)for(let j=0;j<3;j++)C(347+i*6,y+6+j*6,1.8,'#996923')
 }
 R(304,360,8,151,cream);R(521,180,8,152,cream);
 const move=t>=12?ease((t-12)/4):0;
 for(let i=0;i<3;i++){
  let x=221-i*175+900*move;
  car(x,428,0,124,color[i]);car(832-x,249,Math.PI,120,color[i+2])
 }
 for(let i=0;i<5;i++){
  let u=A.clamp((t-.82*i)/7.48),x=354+i*31,y=lerp(114,574,i%2?1-u:u);
  const h=t*9+i;O(x+8,y+9,16,9,'#1d2c284b');
  for(let j of [-1,1])L([[x+j*5,y],[x+j*5,y+10*j*sin(h)]],'#27302e',7);
  O(x,y,15,9,color[i]);C(x,y,7,'#452f24')
 }
 for(let i=0;i<17;i++){
  if(i<6||i>9)tree(i*60,47,52+seed(i)*12,i);
  if(i<6||i>9)tree(i*60,647,50+seed(-i)*19,i+4)
 }
 post(742,438,162,1.4);sign(745,503,.48);
 if(t<12)A.tag(t<7?'Walk':'Flashing hand',176,83);else A.tag('Steady hand',176,83)
}
function rainSign(){
 sky(380,true);skyline(520,true);R(0,0,900,680,'#09192477');
 R(0,494,900,186,vert(494,186,'#213c42','#0f2e33'));
 for(let i=0;i<29;i++){
  let x=seed(i+11)*900,y=180+seed(i+22)*336;
  const col=['#ffc469','#8efcca','#f48144','#fff2bb'][i%4];
  g.globalAlpha=.35+.2*sin(2*t+i);
  halo(x,y,18+seed(i)*64,col+'d9');C(x,y,6+seed(i)*16,col+'af');
  if(y>399)for(let j=0;j<12;j++)R(x-12+sin(t*3+j)*11,502+14*j,28,3,col+'91');
  g.globalAlpha=1
 }
 for(let i=0;i<4;i++){
  let p=mod(i*.25+t/8,1),x=1100-1430*p;
  R(x,470,130,38,'#0b1822',12);R(x+24,451,85,28,'#16272c',13);
  R(x-2,482,16,10,'#fff4c6',4);halo(x+4,488,47,'#fff6b9db');halo(x+120,489,38,'#ff7d399d');
  for(let j=0;j<17;j++)R(x+sin(t*4+j)*8,510+j*10,24,3,'#ffdea77c')
 }
 post(444,17,719,2.5);sign(450,301,1.21,-2);
 for(let i=0;i<340;i++){
  let x=mod(seed(i)*1000-106*t,1000),y=mod(seed(i+321)*766+t*(613+seed(-i)*400),766)-28;
  L([[x,y],[x-4,y+24]],i%4?'#c8e5f828':'#ebffff60',1.15)
 }
}
function mail(){
 sky(451);skyline(508);R(0,505,900,200,vert(505,175,'#5c9688','#14575c'));
 for(let i=0;i<135;i++)R(mod(seed(i)*955+t*12,955)-55,512+seed(-i)*163,21+seed(i)*70,2,i%2?'#fdeaac70':'#153e4643');
 for(let i=0;i<33;i++){let x=seed(i)*960-30;tree(x,506,13+seed(i+33)*29,i)}
 // Riverside rail and post box.
 R(0,611,900,17,'#1d3931',6);R(0,609,900,4,'#787762');for(let i=0;i<8;i++)R(10+143*i,628,13,52,'#1b302f');
 post(700,203,520,1.4);sign(699,180,.53);
 const p=ease((t-1)/11);
 function path(u){return [lerp(85,696,u),392-172*sin(tau*u)+15*cos(u*10)+61*u*u*u]}
 const pts=Array.from({length:Math.ceil(p*140)+1},(_,i)=>path(i*p/Math.max(1,Math.ceil(p*140))));
 L(pts,'#123d3791',3,[6,10]);
 local(596,373,1,0,()=>{
  R(9,17,219,193,'#362b2755',20);R(0,0,218,205,'#8c3925',24);R(0,21,192,187,'#ba4f30',14);
  R(-5,0,227,36,'#df663d',12);R(20,52,147,25,'#562d26',4);R(24,57,140,17,'#271b19',4);
  R(59,109,69,47,cream,4);L([[60,112],[94,137],[126,112]],'#ba4f30',4)
 });
 const [x,y]=path(p);
 if(p<1)local(x,y,(.81+.14*sin(4*t))*(1-ease((p-.93)/.07)),sin(t)*7-14,()=>{
  R(-67,-40,140,95,'#4426134a',6);R(-72,-46,140,95,cream,6);
  L([[-72,44],[-10,-8],[63,46]],'#caa270',2);
  F([[-72,-46],[68,-46],[0,16]],'#ead3ab');F([[-72,-46],[68,-46],[0,10]],'#fffae4');
  C(0,8,11,'#a03a23')
 });
 if(t>11.3){const u=ease((t-11.3)/.58)*(1-ease((t-15)/.8));g.globalAlpha=u;A.tag('Let’s connect',337,175,pine,32);g.globalAlpha=1}
 elm(22,696,1.54);for(let i=0;i<6;i++)tree(32+i*45,689,39,i)
}
options.contact=[
 config('City signal','The pedestrian signal counts down above the moving intersection. Walk gives way to a flashing hand, followed by a steady hand.',16,1,()=>scenes.walk.draw(g,t,0,A)),
 config('At the curb','From the sidewalk, watch pedestrians cross in front of a row of shops. A bus moves through after the crossing clears.',16,3.7,curb),
 config('Overhead crossing','From above, the countdown runs beside the crosswalk. Follow five people from curb to curb as vehicles wait behind the stop lines.',16,5.8,overhead),
 config('After dark','Passing headlights and rain reflect on the street as the signal changes. The bright hand flashes before holding steady.',16,8.25,rainSign),
 config('Riverside mail','An envelope travels over the river to a post box beside the crossing signal. The email link stays available throughout.',16,5.7,mail)
];
})();
