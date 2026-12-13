/* Kamrangirchar and the Dhaka waterbus. The perspective painting adapts
   trials/corridor.js, with a full, independent timeline for each condition.
   The charts adapt scenes/dhaka.js and the geographic notes in V4.
   No other drawing script needs to be altered to run these scenes. */
(()=>{
'use strict';
const registry=window.storyArt||(window.storyArt=Object.create(null));
const api=registry.water={};
/* A perspective study, not a survey. The brief places the old Buriganga arm beside
   Beribadh, with wholesale fruit markets nearby. All siting and architecture below
   illustrate the capstone's dredging, bank protection, crossings and freight ideas. */
(()=>{
'use strict';
const {cos,sin,PI,pow,abs,max,min}=Math;
const clamp=v=>min(1,max(0,v)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
const circle=2*PI,wrap=(x,n)=>x-n*Math.floor(x/n);
function rand(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const bank=d=>-6+13.5*sin((d-33)/32)+4.5*sin(d/59)+.04*d;
const zoom=d=>723/(60+d),screen=(x,d,h=0)=>[450+x*zoom(d),109+(60-h)*zoom(d)];
const P=(u,d,h=0)=>screen(bank(d)+u,d,h);
function frame(x,d,slope=0){
 const a=1/Math.sqrt(1+slope*slope);
 return (u,v,h=0)=>screen(x+a*(u+slope*v),d+a*(v-slope*u),h)
}
function align(x,d){return frame(bank(d)+x,d,(bank(d+.2)-bank(d-.2))*2.5)}
function lerp(a,b,m){return [a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m]}
const cache=new Map();
function brush(c,night){
 const shade=(a,b)=>night?b:a;
 const cream=shade('#fff4d6','#deb377'),iron=shade('#263e42','#192c31'),leaf=shade('#57714a','#274938');
 const choose=(xs,i)=>xs[i%xs.length];
 function poly(a,col,width=0){
  c.beginPath();for(const [x,y] of a)c.lineTo(x,y);
  if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}else{c.closePath();c.fillStyle=col;c.fill()}
 }
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function dot(x,y,r,col,sy=1){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,r*sy,0,0,circle);c.fill()
 }
 function glow(x,y,r,col){const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,a)}
 function gradient(y1,y2,...cols){
  const gr=c.createLinearGradient(0,y1,0,y2);
  cols.forEach((s,i)=>gr.addColorStop(i/(cols.length-1),s));return gr
 }
 function span(p,x,y,w,d,h,color){
  poly([p(x,y,h),p(x+w,y,h),p(x+w,y+d,h),p(x,y+d,h)],color)
 }
 function prism(p,x,y,w,d,z,h,roof,face,side){
  const a=p(x,y,z),b=p(x+w,y,z),e=p(x,y,z+h),f=p(x+w,y,z+h);
  const l=p(x,y+d,z),r=p(x+w,y+d,z),k=p(x,y+d,z+h),j=p(x+w,y+d,z+h);
  if(l[0]<a[0])poly([l,k,e,a],side);
  if(r[0]>b[0])poly([b,f,j,r],side);
  poly([a,b,f,e],face);poly([e,f,j,k],roof)
 }
 function strip(a,b,h,color,d1=0,d2=415){
  const L=[],R=[];
  for(let d=d1;d<=d2;d+=2.5){
   L.push(P(typeof a==='function'?a(d):a,d,h));R.push(P(typeof b==='function'?b(d):b,d,h))
  }
  poly([...L,...R.reverse()],color)
 }
 function town(x,d,w,depth,h,i,rng){
  const p=frame(x,d,rng()*.3-.15),a=p(-w/2,0,h);
  if(a[0]>936||a[0]<-210||a[1]>698)return;
  const wall=night?choose(['#315158','#504539','#385454','#72554a'],i):choose(['#e1ac81','#aabdba','#b98068','#e3cc98','#d7ab91','#86a4a8','#d8c8b4'],i);
  const roof=shade(choose(['#d9bea2','#afb6a6','#d2c5ac','#dfa977'],i),'#4f6460');
  const aw=shade('#ffdfb8','#b58854'),pane=shade('#465858','#152d33');
  prism(p,-w*.5,0,w,depth,0,h,roof,wall,shade('#806b5f','#263538'));
  const floors=Math.floor(h/3);
  for(let j=0;j<floors;j++){
   const z=.44+j*3;
   const cols=d>210?2:Math.floor(w/2.45);
   for(let k=0;k<cols;k++){
    const xx=-w/2+w*(k+.5)/cols,light=night&&sin(i*31+j*2+k*5.54+d)>.31;
    poly([p(xx-.68,0,z),p(xx+.68,0,z),p(xx+.68,0,z+1.58),p(xx-.68,0,z+1.58)],light?'#ffd483':pane);
    if(d<110)poly([p(xx-.76,0,z+1.67),p(xx+.76,0,z+1.67)],aw,1.2)
   }
   poly([p(-w*.5,0,z+1.98),p(w*.5,0,z+1.98)],'#2b353d49',.33*zoom(d))
  }
  const x0=-w*.5;
  poly([p(x0,0,h),p(x0+w,0,h),p(x0+w,depth,h)],aw,max(.42,.168*zoom(d)));
  if(i%4!==0)prism(p,x0+.58,depth*.4,w*.3,depth*.47,h,1.64,aw,wall,pane);
  if(i%3===1){
   const [xx,yy]=p(w*.25,depth*.56,h),k=zoom(d);
   box(xx-.85*k,yy-1.7*k,1.7*k,1.8*k,iron);dot(xx,yy-1.68*k,.9*k,'#738182',.5)
  }
 }
 function shed(p,w,depth,h,color){
  const left=-w*.5,right=w*.5,z=h+1.26;
  prism(p,left,0,w,depth,0,h,color,shade('#a37956','#49372e'),iron);
  poly([p(left,0,h),p(0,0,z),p(right,0,h)],cream);
  poly([p(left-.26,-.34,h),p(0,-.34,z),p(0,depth,z),p(left-.26,depth,h)],color);
  poly([p(right+.26,-.34,h),p(0,-.34,z),p(0,depth,z),p(right+.26,depth,h)],color);
  poly([p(left-.26,-.34,h),p(0,-.34,z),p(0,depth,z),p(left-.26,depth,h)],'#10272a39');
  for(let j=0;j<w;j++)poly([p(left+j,0,z-2.52*abs(j-w/2)/w),p(left+j,depth,z-2.52*abs(j-w/2)/w)],'#fff4d558',.94);
  poly([p(0,-.34,z),p(0,depth,z)],cream,1.15);
  for(let j=1;j<9;j++){
   const u=left+j*w/9;poly([p(u,-.05,.15),p(u,-.05,h-.1)],'#47332d55',.63)
  }
  poly([p(-1.1,-.05,0),p(1.15,-.05,0),p(1.15,-.05,h*.71),p(-1.1,-.05,h*.71)],iron);
  poly([p(-1.4,-.18,h*.73),p(1.44,-.18,h*.73)],cream,1.5);
  for(let j=0;j<4;j++)poly([p(-.96,-.08,h*(j+1)*.12),p(.96,-.08,h*(j+1)*.12)],'#ffeedc43',.58);
  poly([p(-.61,-.1,h+.38),p(.61,-.1,h+.38)],iron,1.41)
 }
 const low=(d,s)=>s*(6.1+2.19*sin(d/7+s)+1.38*sin(d/2.64)+.76*cos(2.6*d+s));
 function base(plan){
  const rng=rand(81211),shacks=[];
  box(0,0,900,680,night?gradient(0,268,'#061e21','#154440','#997151'):gradient(0,242,'#f6e3bd','#f9d9a7','#d3c7a6'));
  if(night){
   const star=rand(1751);
   for(let i=0;i<91;i++)dot(star()*900,star()*144,star()+.4,'#fff5d7aa')
  }
  glow(676,135,157,shade('#fff4c5','#ef9e5347'));dot(676,135,38,shade('#fffbe3','#ffeab2'));
  for(let i=0;i<74;i++){
   const x=rng()*900,y=90+rng()*106;dot(x,y,15+rng()*60,night?'#e0b38808':'#fffded26',.069)
  }
  for(let j=0;j<2;j++)for(let i=-2;i<98;i++){
   const x=i*10+rng()*11,h=13+rng()*44+(rng()>.85?21:0),y=214+j*18-h,w=6+rng()*23;
   const col=night?['#284442','#1c3835'][j]:['#c6b49d','#a29c87'][j];
   box(x,y,w,h,col);box(x+3,y-rng()*8,w*.41,9,col);
   if(i%4===1)box(x+5,y-16,1,20,col);
   for(let k=0;k<4;k++)box(x+2,y+6*k+3,w*.52,1.8,night&&sin(i*42+k*2+j)>.14?'#fdd083':'#38414424')
  }
  box(0,208,900,472,shade('#728066','#273d35'));
  // A receding layer of much smaller buildings continues to both canvas edges.
  const distant=rand(2693);
  for(let j=0;j<5;j++)for(let i=-1;i<69;i++){
   const x=i*14+distant()*18,y=221+j*14,h=9+distant()*28,w=15+distant()*17;
   const color=choose(night?['#2f4744','#3f4f4c','#475451']:['#baab90','#d4b696','#a39f8b'],i+1+j);
   box(x,y-h,w,h,color);box(x+2,y-h-2,w,3,shade('#efcf9e','#535b50'));
   box(x+w*.79,y-h,w*.26,h,'#0d1e2540');
   for(let q=0;q<4;q++)for(let a=0;a<3;a++)box(x+2+q*w*.18,y-h+3+a*h*.27,2,2,night&&sin(i*32+q+a*4+j)>.8?'#e9ac6e':'#2e3f4063')
  }
  for(let side of [-1,1])for(let d=455;d>-12;d-=15){
   for(let j=5;j>=0;j--){
    const index=(j+Math.floor((d+18)/15))%16;
    const offset=(side===1?48:39)+j*15.9+1.8*rng();
    const near=side===-1&&d<75;
    town(bank(d)+side*offset,d,9+rng()*4.7,11+rng()*3,(near?4.3:7)+rng()*(near?3:16),index,rng)
   }
  }
  strip(-31,40,0,shade('#9da16d','#283e34'));
  // Beribadh, on the city bank. Traffic remains on its existing alignment.
  strip(27.35,39.3,0,shade('#dad3b9','#707267'));strip(28.3,38.4,.055,shade('#525b59','#293539'));
  strip(28.79,28.92,.12,cream);strip(37.82,37.95,.12,cream);
  for(let d=1;d<405;d+=6.2)strip(33.20,33.38,.13,shade('#ffe5a9','#deb96d'),d,d+2.51);
  for(let j=0;j<14;j++)shed(align(-30,82+j*18),9.1,12,5+rng()*5,shade('#ad7155','#69473d'));
  if(plan){
   strip(-26.6,26.6,.065,shade('#779760','#375448'));
   for(let s of [-1,1]){
    strip(s*19.4,s*24.05,.114,shade('#e0d0ad','#94816b'));
    strip(s*19.7,s*19.95,.12,shade('#ffe7b6','#e0b97b'));
    strip(s*17.48,s*19.52,-.055,shade('#7f8171','#56605b'));
    for(let d=6;d<270;d+=.89){
     const u=s*(17.74+rng()*1.41),k=zoom(d);
     dot(...P(u,d,.107),(.27+rng()*.4)*k,shade(rng()<.5?'#a9a088':'#beb799','#657573'),.65)
    }
   }
  }else{
   strip(-20,20,.03,shade('#897251','#554c3b'));
   strip(d=>low(d,-1)-6,d=>low(d,1)+6,.049,shade('#75674d','#453d32'));
   for(let i=0;i<1280;i++){
    const d=9+pow(rng(),2)*218,s=i%2?1:-1;
    dot(...P(low(d,s)+s*(rng()*11),d,.11),zoom(d)*(.15+rng()*.74),choose(night?['#76634d','#554334','#34453c']:['#a38c6a','#837259','#766249','#716745'],i),.65)
   }
   for(let i=0;i<16;i++){
    const s=i%2?1:-1,d=180-i*10;
    const u=s*(13.3+rng()*4.5);
    if(s===1&&d<20)continue;
    // Debris lies on the ground behind the buildings, never on their roofs.
    shacks.push([align(u+s*1.16,d),6+rng()*5,7+rng()*4,2.9+rng()*3.4,choose(night?['#566761','#784c3c']:['#8b9b98','#b86a47','#b2a889'],i)])
   }
  }
  const river=plan?night?gradient(217,680,'#378280','#125b68','#08434e'):gradient(217,680,'#acdbca','#489fa0','#167884'):night?gradient(217,680,'#676c52','#3b4e47','#253834'):gradient(217,680,'#aaa67a','#7a7550','#564e37');
  if(plan)strip(-17.76,17.76,-.04,river);
  else strip(d=>low(d,-1),d=>low(d,1),-.04,river);
  if(plan)strip(-17.76,-15.4,.01,'#062e3c26');
  for(let i=0;i<2200;i++){
   const d=9+pow(rng(),2.25)*290,u=plan?(rng()-.5)*35:low(d,i%2?1:-1)*(rng()*.93);
   const [x,y]=P(u,d,.03),k=zoom(d);
   box(x,y,k*(.2+rng()*1.52),.37+rng()*.97,i%3===1?'#fff7bd41':'#16383823')
  }
  if(!plan){
   for(let i=0;i<720;i++){
    const s=i%2?1:-1,d=11+pow(rng(),2.45)*184,u=low(d,s)+s*(rng()*3-.72);
    const [x,y]=P(u,d,.05),k=zoom(d)*(.32+.55*rng());
    if(i%4)dot(x,y,k,choose(['#6d7543','#666335','#a7975f','#4d5e36','#645843'],i),.65);
    else {c.save();c.translate(x,y);c.rotate(rng()*3);box(-k*.6,-k*.34,k*1.16,k*.68,choose(['#dab475','#c78861','#c9ccb3','#889ca0','#d9cdc0'],i));c.restore()}
   }
   for(let j=0;j<266;j++){
    const d=10+rng()*92,s=j%2?1:-1,[x,y]=P(low(d,s)+s*(rng()*5+.6),d);
    const h=zoom(d)*(.3+rng());poly([[x,y],[x-.52*h,y-h],[x,y-h*.38],[x+.4*h,y-h*.89],[x+.18*h,y]],shade('#586037','#425336'))
   }
  }
  for(const args of shacks)shed(...args);
  for(let i=0;i<30000;i++){const x=rng()*900,y=rng()*680;box(x,y,rng()*1.32+.35,.94,i%2?'#13262114':'#fcf0d91b')}
  const mist=night?'#414942':'#d8c499';
  box(0,178,900,81,gradient(178,259,mist+'00',mist+'b6',mist+'00'));
  box(0,116,900,181,night?gradient(116,297,'#efae5800','#cf965428','#815a3000'):gradient(116,297,'#ffedcb00','#fae8c589','#f8eacd00'));
 }
 return {poly,box,dot,glow,shade,iron,cream,leaf,choose,gradient,span,prism,strip,shed,base}
}
function paint(c,t,art,plan,spans=true){
 const n=art.night,b=brush(c,n),{poly,box,dot,glow,shade,iron,cream,leaf,choose,gradient,span,prism,shed}=b;
 const id=2*Number(plan)+Number(n);
 if(!cache.has(id)){
  const cn=document.createElement('canvas');cn.width=1350;cn.height=1020;
  const g=cn.getContext('2d');g.scale(1.5,1.5);g.lineJoin=g.lineCap='round';
  brush(g,n).base(plan);cache.set(id,cn)
 }
 c.drawImage(cache.get(id),0,0,900,680);
 const rng=rand(3621),items=[],push=(d,f)=>items.push([d,f]),colors=['#cc5541','#f9ebcf','#5f93a5','#e8bc45','#e9edca','#538578'];
 for(let i=0;i<91;i++){
  const d=22+wrap(i*38.461-2.1*t,210),u=(rng()-.5)*(plan?32:5),[x,y]=P(u,d,.06);
  const strength=(plan?.24:.095)*(1+.81*sin(t*2.2+i*19.26));
  c.save();c.globalAlpha=strength;box(x,y,zoom(d)*1.19,1.3,cream);c.restore()
 }
 function car(d,s,i){
  const bus=i%7===2,p=align(33.37+s*2.27,d),w=bus?2.6:2.25,l=bus?8.86:4.9,k=zoom(d),col=bus?shade('#e28c39','#cb7c35'):colors[i%6];
  if(n&&s<0)poly([p(-1.16,0,.12),p(1.16,0,.12),p(2.14,-4.8,.12),p(-2.14,-4.8,.12)],'#ffdc7449');
  span(p,-w*.38,-.42,w,l+.5,.1,'#0a222764');
  prism(p,-w*.5,0,w,l,.22,.96,col,col,'#3e5353');
  const z=bus?1.9:.81,from=bus?.13:.83;
  prism(p,-w*.45,from,w*.9,l-2*from,1.18,z,bus?'#f1dcad':col,n&&bus?'#ffc988':'#28444b','#1b3942');
  for(let side of [-1,1]){
   dot(...p(w*.349*side,0,.73),.18*k,s<0?'#ffecb6':'#ee6042');
   poly([p(side*w*.45,from,1.2),p(side*w*.45,l-from,1.2)],'#bdd2be',k*.09)
  }
  poly([p(-w*.29,from,1.27),p(-w*.39,from,1.27+z*.78),p(0,from,1.27+z*.78)],'#e0f3eb55');
  if(bus)for(let i=0;i<2;i++)span(p,-.66,2.12+i*3.45,1.32,1.37,3.09,'#9ca799')
 }
 for(let s of [-1,1])for(let i=0;i<21;i++){
  const d=wrap(i*14.8+s*(t*7.4+4.7)+sin(i)*1.8,310.8);
  if(d>1)push(d,()=>{c.save();c.globalAlpha*=smooth((307-d)/53);car(d,s,i+(s>0?2:0));c.restore()})
 }
 function lamp(u,d){
  const k=zoom(d),tip=P(u,d,4.35);
  poly([P(u,d),tip],iron,max(1,k*.124));dot(...tip,k*.38,shade('#f8df9f','#ffe292'));
  if(n){glow(...tip,k*2.8,'#ffbe54a9');glow(...P(u,d,.24),k*2,'#ffb44b52')}
 }
 for(let i=0;i<19;i++){
  const d=17+i*14;push(d,()=>lamp(39.3,d))
 }
 function fruit(p,x,y,w,h=0){
  prism(p,x,y,w,w*.81,h,.46,'#f3b34e','#a85929','#713e22');
  for(let j=0;j<8;j++)dot(...p(x+(.13+(j%4)*.241)*w,y+(j>3?.56:.22)*w,h+.54),.133*w*zoom(51),choose(['#fdb946','#a0b43e','#f99039','#ebc554','#87ac46'],j))
 }
 function market(){
  const p=frame(bank(59)-35.7,47,.155);
  for(let i=0;i<2;i++){
   const shedFrame=frame(bank(59)-35.7+i*11.2,47-i*1.83,.155);
   shed(shedFrame,10.7,21,6.85,shade('#cc6841','#96452c'));
   for(let q=0;q<3;q++){
    const x=-4.88+q*3.35;
    poly([shedFrame(x,-.04,.24),shedFrame(x+2.83,-.04,.24),shedFrame(x+2.83,-.04,4),shedFrame(x,-.04,4)],n?'#deb362':'#573f2e')
   }
  }
  for(let j=0;j<18;j++){
   const u=-5.17+j*1.19;
   span(p,u,-2.43,1.19,2.33,4.26,j%2?cream:'#c0412e');
   poly([p(u,-2.43,4.25),p(u+1.19,-2.43,4.25)],j%2?cream:'#c0412e',3)
  }
  for(let i=0;i<10;i++)fruit(p,-4.7+i*2.02,-1.9,1.66);
  for(let j=0;j<3;j++){
   const x=10+j*1.29;fruit(p,x,-4.74,1.16);if(j<2)fruit(p,x,-4.74,1.16,.51)
  }
  const pos=p(5.51,-.1,5.92);c.save();c.translate(...pos);c.rotate(.085);
  box(-62,-13,124,26,'#153f32');art.text('Fruit market',0,0,20,'#fff6db','center',700);c.restore();
  for(let i=0;i<4;i++){const a=p(-3+i*4+sin(t*.7+i*4)*.63,-3.92,.1);art.person(...a,.1,16,colors[i],.24*sin(1.54*t+i))}
 }
 push(44,market);
 // The market and the road remain active in both views.
 for(let j=0;j<3;j++){
  const d=27+j*5.23+sin(.45*t+j*1.26)*1.15;
  push(d,()=>art.person(...P(-27.35+j*.68,d,.15),j%2?.8:3.4,zoom(d)*1.89,colors[j],t*3.4+j))
 }
 function bridge(d,w,main){
  const p=(x,z,y=0)=>P(x,d+y,z),k=zoom(d),h=x=>5.16-4.75*pow(abs(x)/22,1.72);
  const length=main?15:11,edge=x=>h(x)+length*max(0,1-x*x/343);
  const beam=shade('#266455','#155649'),rail=shade('#ebba65','#ffce87');
  function curve(f,u,left=-22,right=22){let a=[];for(let x=left;x<=right;x++)a.push(p(x,f(x),u));return a}
  poly([...curve(x=>.05,-1),...curve(x=>.05,-8).reverse()],'#1233284a');
  for(let s of [-1,1]){
   const f=s*18;
   poly([p(f,0),p(f,2.75)],iron,1.26*k);
   poly([p(f-.88,0),p(f+.88,0)],cream,k*.43)
  }
  function arch(y,front){
   for(let x=-18;x<=18;x+=3){
    poly([p(x,h(x),y),p(x,edge(x),y)],front?rail:iron,.165*k)
   }
   poly(curve(edge,y,-18,18),front?beam:iron,k*.81);
   poly(curve(x=>edge(x)+.335,y,-18,18),front?rail:cream,k*.164)
  }
  arch(w*.51,false);
  poly([...curve(h,-w*.5),...curve(h,w*.5).reverse()],shade('#e2c79f','#997354'));
  poly(curve(x=>h(x)-.19,-w*.5),iron,k*.89);
  poly(curve(x=>h(x)+.1,-w*.5),cream,k*.239);
  for(let j=0;j<9;j++){
   const x=wrap(j*5.2+t*(j%2?.91:-1.12),44)-22;
   art.person(...p(x,h(x)+.06,j%2?.7:-.36),j%2?0:PI,k*2.13,colors[j%6],t*5+j)
  }
  for(let x=-21;x<=21;x+=1.5)poly([p(x,h(x),-w/2),p(x,h(x)+1.3,-w/2)],beam,.13*k);
  poly(curve(x=>h(x)+1.32,-w/2),rail,.21*k);
  arch(-w*.51,true);
  for(let x=-16;x<=16;x+=8){
   poly([p(x,edge(x),-w*.51),p(x,edge(x),w*.51)],beam,k*.33);
   if(n)glow(...p(x,h(x)+1.41,-w*.51),k*2.64,'#ffd07cbe')
  }
 }
 function trail(d,s){
  for(let v of [-1,1]){
   const wake=[];
   for(let j=0;j<22;j++)wake.push(P(6.15*s+v*(2+sin(j*.7-t*5)*.32+j*.207),d+s*(4.8+j*1.04)));
   poly(wake,'#b5ebdf97',1.6);poly(wake.map(([x,y])=>[x+v*4,y+2.3]),'#b3eee074',.96)
  }
  for(let i=0;i<36;i++){
   const a=wrap(t*5+i*1.61,12);
   dot(...P(6.15*s+sin(11*i)*a*.24,d+s*(7.6+a)),.24+.7*abs(cos(2*i)),'#e4f6ee98')
  }
 }
 function barge(d,s,accent){
  const p=align(6.15*s,d),k=zoom(d),w=2.63,l=15.8;
  const f=(u,a,z=0)=>p(u,a*s,z);
  const hull=[[0,-l*.5],[w*.85,-l*.3],[w,l*.24],[w*.72,l*.47],[-w*.72,l*.47],[-w,l*.24],[-w*.85,-l*.3]];
  poly(hull.map(([u,v])=>f(u+.16,v-.45)),'#14333396');
  poly(hull.map(([u,v])=>f(u,v,.8)),'#633e2a');
  poly([...hull,hull[0]].map(([u,v])=>f(u,v,1.05)),cream,.194*k);
  for(let j=0;j<4;j++)for(let q=0;q<3;q++){
   const pos=s===1?-4.48+j*1.47:-1.29+j*1.47;
   fruit(p,-1.92+q*1.32,pos,1.21,.94)
  }
  const sy=s===1?1.35:-5.95;
  prism(p,-1.92,sy,3.84,4.66,.97,1.91,'#ffefd6','#315561','#284248');
  prism(p,-2.06,sy-.22,4.12,5.07,2.86,.28,accent,cream,cream);
  for(let j of [-1,1])poly([p(j*1.45,sy,3.19),p(j*1.45,sy+4.8,3.19)],'#fff9d9a1',.105*k);
  art.person(...p(-.53,sy-.37,1.08),PI/2,k*1.94,'#fff3de',1)
 }
 if(plan){
  // During the crossing study the two decks and arches are assembled
  // separately, on top of this same restored waterway.
  if(spans){
   push(78,()=>bridge(78,4.9,true));push(171,()=>bridge(171,4.1,false))
  }
  // Stagger the two directions so the landing remains visible between boats.
  for(let i=0;i<6;i++){
   const s=i%2===0?1:-1,d=wrap((s>0?89:17)+Math.floor(i/2)*268/3-s*t*4.48,268)-28;
   if(d>0&&d<238){
    const alpha=smooth((238-d)/32)*smooth(d/15);
    c.save();c.globalAlpha*=alpha;trail(d,s);c.restore();
    push(d+18,()=>{c.save();c.globalAlpha*=alpha;barge(d,s,i%2?'#ce6340':'#359287');c.restore()})
   }
  }
  for(let j=0;j<41;j++){
   const x=(j%2===0?1:-1)*(21.03+(j%3)*.76),d=wrap(16+j*11.31+t*(j%3===0?-1.37:1.02),204);
   push(d,()=>art.person(...P(x,d,.178),j%3?1.42:-1.12,2.15*zoom(d),colors[j%6],j+t*5))
  }
  for(let side of [-1,1])for(let i=0;i<30;i++){
   const d=11+i*9.5;push(d,()=>lamp(side*19.82,d))
  }
  push(38,()=>{
   const p=frame(bank(38)-17,38,.28);
   prism(p,-4,0,10.5,5.3,.2,.42,'#c69558','#704323','#68381f');
   for(let x=-3.8;x<6.4;x+=.48)poly([p(x,0,.65),p(x,5.26,.65)],'#72524080',.84);
   for(let i=0;i<5;i++)fruit(p,-2.77+i*1.32,1.98,1.22,.64);
   art.person(...p(4.68,2.5,.66),PI,17,'#da5935',0);
   for(let x of [-2.4,6.15])for(let v of [.42,4.81])poly([p(x,v),p(x,v,1.31)],iron,zoom(38)*.376)
  })
 }
 for(let j=0;j<240;j++){
  let s=j%2?1:-1,d=rng()*231+6;
  const x=s*(s===1?40.9+rng()*4:32.2+rng()*5);
  if(s<0&&d>35&&d<72)continue;
  const r=zoom(d)*(1.61+rng()*1.32);push(d,()=>art.tree(...P(x,d,2.33),r,j))
 }
 for(let j=0;j<84;j++){
  const d=6+j*1.8,s=j%2?1:-1;
  if(d<85&&s<0&&d>27)continue;
  const [x,y]=P(s*(43.24+rng()*2),d,3.7);
  push(d,()=>art.tree(x,y,3.45*zoom(d),j+4))
 }
 for(let j=0;j<63;j++){
  const s=j%2===0?1:-1,d=8+j*4.49,x=s*(25.69+rng()*1.66);
  if(s===-1&&d>24&&d<67)continue;
  if(!plan&&j%3!==0)continue;
  const r=zoom(d)*(2.83+rng()*1.29);push(d,()=>art.tree(...P(x,d,3.65),r,j+4))
 }
 items.sort((a,b)=>b[0]-a[0]);
 for(const [d,f] of items){
  if(d<172)f();else{c.save();c.globalAlpha*=.92-.71*smooth((d-172)/115);f();c.restore()}
 }
 box(0,195,900,83,n?gradient(195,278,'#33545400','#43645a36','#40685c00'):gradient(195,278,'#f2dfa700','#ffedc258','#feedcc00'))
}

function corridor(g,t,art,restored,titleOpacity,footer,spans=true){
 g.save();g.lineJoin=g.lineCap='round';
 // No mask here. The chapter controller supplies the transition.
 paint(g,t+(restored?5.8:0),art,restored,spans);
 const {box,gradient}=brush(g,art.night);
 g.save();g.globalAlpha*=titleOpacity;
 art.text(restored?'Proposed restoration':'Current channel',32,45,37,art.night?'#ffedc2':'#133e32','left',700);
 art.text(restored?'Dredging, bridges and riverside paths':'Waste obstructs the flow',33,83,24,art.night?'#fff2d1':'#133e32');
 g.restore();
 box(0,553,900,127,gradient(553,680,'#09272100','#0927216e','#06251ede'));
 g.globalAlpha*=footer;
 art.text('Kamrangirchar, Dhaka',32,639,28,'#fff5da','left',700);
 art.text('Illustrative view',868,639,23,'#fff5da','right');
 g.restore()
}
api.current=(g,t,a,m,from,k,caption=1,footer=1,spans)=>corridor(g,t,a,false,caption,footer,spans);
api.proposal=(g,t,a,m,from,k,caption=1,footer=1,spans)=>corridor(g,t,a,true,caption,footer,spans);
})();

// The four historical stations (indices 0, 2, 6 and 12) come from thesis
// Table 4.3. All other knots and spur lines are indicative as in V4.
// Geometry is shared by all three views. Their camera changes, not the river.
const LOOP = [[23.70715, 90.41005], [23.7098, 90.4025], [23.711333333333, 90.39425], [23.7128, 90.385], [23.712, 90.376], [23.7128, 90.367],
      [23.7139, 90.358833333333], [23.7215, 90.3505], [23.732, 90.3462], [23.744, 90.344], [23.756, 90.34], [23.7675, 90.3378],
      [23.77785, 90.337983333333], [23.7985, 90.3362], [23.815, 90.333], [23.8345, 90.3292], [23.8545, 90.3302], [23.8705, 90.3408],
      [23.879, 90.3585], [23.8848, 90.38], [23.8882, 90.404], [23.8838, 90.4245], [23.8782, 90.444], [23.87, 90.4625],
      [23.848, 90.4755], [23.822, 90.479], [23.7955, 90.4805], [23.77, 90.479], [23.7462, 90.4858], [23.7228, 90.4985],
      [23.699, 90.515], [23.6745, 90.5182], [23.65, 90.5118], [23.62, 90.505], [23.593, 90.512], [23.566, 90.506],
      [23.572, 90.49], [23.588, 90.482], [23.612, 90.476], [23.638, 90.468], [23.664, 90.451], [23.6875, 90.431]];
const STUBS = [[[23.8882, 90.404], [23.915, 90.395], [23.945, 90.383]],
      [[23.7228, 90.4985], [23.75, 90.515], [23.79, 90.53], [23.83, 90.545], [23.89, 90.56], [23.94, 90.62]],
      [[23.612, 90.476], [23.6, 90.44], [23.59, 90.4], [23.585, 90.36], [23.58, 90.29], [23.53, 90.17]],
      [[23.566, 90.506], [23.555, 90.53], [23.545, 90.56], [23.47, 90.64]]];

const {sin,cos,PI,hypot,atan2}=Math, TAU=2*PI;
const clamp=x=>Math.min(1,Math.max(0,x)),wrap=x=>x-Math.floor(x),mix=(a,b,f)=>a+(b-a)*f;
function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
// Sample a continuous Catmull-Rom line by distance, so each hull keeps its
// heading through bends. The knots remain on the supplied station positions.
function linework(nodes,closed=false){
 const n=nodes.length,pts=[],knots=[];let length=0;
 const at=i=>nodes[closed?(i+n)%n:Math.min(n-1,Math.max(0,i))];
 for(let i=0;i<(closed?n:n-1);i++){
  const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),count=Math.max(12,Math.ceil(hypot(b[0]-c[0],b[1]-c[1])/3));
  for(let j=0;j<count;j++){
   const f=j/count;
   const p=b.map((v,k)=>v+.5*f*(c[k]-a[k]+f*(2*a[k]-5*v+4*c[k]-d[k]+f*(3*(v-c[k])+d[k]-a[k]))));
   if(pts.length)length+=hypot(p[0]-pts.at(-1)[0],p[1]-pts.at(-1)[1]);
   pts.push([...p,length]);if(!j)knots.push(length)
  }
 }
 const last=at(closed?n:n-1);length+=hypot(last[0]-pts.at(-1)[0],last[1]-pts.at(-1)[1]);pts.push([...last,length]);knots.push(length);
 function get(s,shift=0){
  s=closed?wrap(s/length)*length:Math.min(length,Math.max(0,s));
  let i=0,j=pts.length-1;
  while(j-i>1){let h=(i+j)>>1;if(pts[h][2]>s)j=h;else i=h}
  const [x,y,l]=pts[i],[u,v,r]=pts[j],f=(s-l)/(r-l||1),a=atan2(v-y,u-x);
  return [mix(x,u,f)-shift*sin(a),mix(y,v,f)+shift*cos(a),a]
 }
 const paths=new Map();
 function path(shift=0){
  if(!paths.has(shift)){
   const p=new Path2D();for(const [,,s] of pts){const [x,y]=get(s,shift);p.lineTo(x,y)}
   if(closed)p.closePath();paths.set(shift,p)
  }
  return paths.get(shift)
 }
 return {pts,get,path,length,knots}
}
function project(x,y,lat,lon,width){return ([a,b])=>[x+width*(b-lon),y+width*111.2/101.9*(lat-a)]}

const base=project(154,68,23.8882,90.3292,1465),ring=LOOP.map(base),river=linework(ring,true),branches=STUBS.map(s=>linework(s.map(base)));
const westScale=6160/1465,westOrigin=[203-westScale*ring[12][0],94-westScale*ring[12][1]];
const west=LOOP.map(project(203,94,LOOP[12][0],LOOP[12][1],6160)),voyage=linework(west.slice(0,13));
const fleetStops=[0,12,20,25,30,33,39],oldStops=[0,2,6,12];
const names={0:'Sadarghat',2:'Showarighat',6:'Kholamura',12:'Gabtoli',17:'Ashulia',20:'Tongi',25:'Talna',29:'Demra',30:'Kachpur',33:'Narayanganj',39:'Fatullah'};
// Selected station preferences reported in the thesis text, pp. 49–50.
// Other survey responses existed. These percentages do not sum to 100.
const survey=[[0,28.96],[30,16.71],[12,12.16],[29,11.59],[20,5.53]];
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
const frames=[
 {x:westOrigin[0],y:westOrigin[1],z:westScale,w:66},
 {x:0,y:2,z:1,w:24},
 {x:-9,y:-5,z:1.035,w:32}
];

// Unlabelled blocks, paths and green areas provide visual context. The
// basemap stays at the same geographic coordinates during all camera moves.
const streets=[
 [[188,180],[191,231],[199,278],[205,315],[219,323],[255,325],[284,334],[323,368],[372,443],[392,491]],
 [[124,187],[143,230],[142,272],[147,307],[158,343],[182,368],[212,381],[256,385],[297,433],[333,479]],
 [[258,174],[247,206],[257,244],[248,266],[239,291],[249,307],[272,324]],
 [[202,305],[211,305],[238,294],[281,288],[302,295],[331,294],[349,254]],
 [[191,231],[190,234],[213,237],[218,261],[255,268],[286,260],[317,241],[339,235]],
 [[249,307],[264,312],[291,316],[321,321],[338,345],[372,348],[393,381],[389,440]],
 [[115,246],[135,266],[117,299],[105,343],[139,374],[180,380],[211,408],[247,439]],
 [[205,315],[226,312],[233,300],[235,284],[222,272],[198,271]],
 [[349,254],[339,235],[343,211],[353,177],[339,128],[308,103],[269,100],[223,106],[194,130],[190,168]],
 [[45,190],[79,274],[62,342],[73,401],[123,448],[173,480],[249,527],[324,586]],
 [[121,140],[104,188],[92,231],[102,265],[64,309]],
 [[471,372],[484,414],[466,492],[475,556],[513,580]],
 [[219,323],[224,313],[217,290],[205,275],[217,245],[206,229],[208,203]],
 [[287,190],[290,214],[286,250],[286,284],[291,316]],
 [[305,245],[308,274],[298,304],[291,337]],
 [[251,386],[237,396],[211,408],[182,427],[145,443]]
].map(x=>linework(x));
const paperMaps=[];
function land(night){
 const key=Number(night);
 if(paperMaps[key])return paperMaps[key];
 const cn=document.createElement('canvas'),factor=3;
 cn.width=1000*factor;cn.height=760*factor;
 const g=cn.getContext('2d',{alpha:false});g.scale(factor,factor);g.translate(50,40);
 const a=journeyArt(g),{rect:r,oval:o,line:l,fill:f}=a,rng=random(70411);
 const colors=night?['#4a5651','#47574d','#654f3f','#53423b','#696043','#57594a','#3e5854','#485059']:['#f2d194','#c69573','#d49b6b','#bd7152','#e3c3a4','#d6b082','#b1b9ab','#c7bdb1'];
 r(-60,-60,1030,820,night?'#173d34':'#f5e4bd');g.lineCap=g.lineJoin='round';
 for(let j=-2;j<18;j++)for(let i=-2;i<23;i++){
  const x=i*46,y=j*44,h=.27*sin(x/67+y/48)+.08*cos(i*j),urban=(x>141&&x<349&&y>92&&y<384)||(x>315&&x<464&&y>318&&y<548);
  g.save();g.translate(x+23,y+22);g.beginPath();g.rect(-23.1,-22.2,46.2,44.4);g.clip();
  g.rotate(h);
  r(-36,-36,72,72,night?(urban?'#17382d':'#1d4737'):urban?'#f5e8c9':'#eee6bf');
  for(let u=-36;u<34;u+=13)for(let v=-36;v<34;v+=17){
   const grass=rng()<(urban?.095:.42);
   if(grass){
    r(u,v,11.25,15.5,(night?['#1f5038','#2f5b42','#284435','#355742','#2f553f']:['#adc184','#c8ca91','#a1b777','#d1ce9c','#cbcf9e'])[Math.floor(rng()*5)]);
    for(let j=0;j<4;j++)r(u+j*2.7,v,1.15,15,'#6776441e');
    if(rng()>.83)o(u+5.6,v+7.5,3.6,6,'#629b7c6e');
   }else{
    r(u,v,11.3,15.4,night?'#263f3c':'#d3c3a4');
    let nx=rng()<.23?2:3,ny=rng()>.3?3:4;
    for(let p=0;p<nx;p++)for(let s=0;s<ny;s++){
     if(rng()<.11)continue;
     const w=10.8/nx,H=14.8/ny,xx=u+.2+p*w,yy=v+.2+s*H,material=colors[Math.floor(rng()*colors.length)];
     r(xx+.7,yy+.91,w-.55,H-.51,'#3d412c74');r(xx,yy,w-.6,H-.57,material);
     r(xx,yy,w-.6,.42,night?'#a3915d':'#f9ecc6');r(xx,yy+H-.93,w-.45,.5,'#59463499');
     if(rng()>.58)r(xx+.33,yy+.74,w*.44,H*.33,night?'#fabe67b0':'#f5e9c87c')
    }
   }
  }
  g.restore()
 }
 for(let j=0;j<2800;j++)a.tree(rng()*970-34,rng()*735-25,rng()*3.45+1.41,j);
 for(let j=0;j<93;j++){
  let x=rng()*790,y=rng()*710;
  for(let k=0;k<17;k++)a.tree(x+sin(k*3.2)*rng()*20,y+cos(k*3.2)*rng()*20,2+rng()*5,j+k)
 }
 for(let road of streets){
  const track=road.path();
  for(const [col,w] of night?[['#21291e',7.2],['#9c7842',6.5],['#473b2a',4.5],['#705b39',3.8]]:[['#88725373',7.2],['#ffefd0',6.5],['#bca782',4.5],['#e2c4a1',3.8]]){
   g.lineWidth=w;g.strokeStyle=col;g.stroke(track)
  }
  for(let p=1;p<road.length;p+=3+rng()*8){
   let [x,y]=road.get(p,rng()>.5?-4.74:4.74);a.tree(x,y,1.32+rng()*1.42,p)
  }
 }
 for(let j=0;j<37800;j++)r(rng()*970-35,rng()*730-25,rng()*.85,.31,j%2?'#fff9ca6d':'#623c2930');
 return paperMaps[key]=cn
}

// A shared distance clock lets the two boats slow down for landings and
// reverse using semicircular turns. The proposed fleet uses both sides of
// the water, also easing near its own seven terminals.
function serviceClock(route,stops,radius,margin){
 const ticks=[0],N=1800;
 for(let i=1;i<=N;i++){
  const [x,y]=route.get(route.length*i/N);
  let d=Infinity;
  for(const [u,v] of stops)d=Math.min(d,hypot(x-u,y-v));
  ticks.push(ticks[i-1]+2.55*(1-clamp((d-radius)/margin))**2+1)
 }
 return q=>{
  const now=wrap(q)*ticks[N];
  let i=0,h=N;
  while(h-i>1){const b=(i+h)>>1;if(ticks[b]>now)h=b;else i=b}
  const step=ticks[h]-ticks[i];return [(i+(now-ticks[i])/step)*route.length/N,1/step]
 }
}
function shuttlePath(){
 const points=[];
 for(const d of [1,-1]){
  for(let j=0;j<120;j++)points.push(voyage.get((d>0?j/120:1-j/120)*voyage.length,d*14.4).slice(0,2));
  const [x,y,a]=voyage.get(d>0?voyage.length:0);
  for(let j=0;j<22;j++){
   const angle=a+PI/2-j*PI/22;
   points.push([x+d*14.4*cos(angle),y+d*14.4*sin(angle)])
  }
 }
 return linework(points,true)
}
const transit=shuttlePath(),localTime=serviceClock(transit,oldStops.map(i=>west[i]),14,34);
const loopTime=serviceClock(river,fleetStops.map(i=>ring[i]),2.2,12);

const lastTime=[0,0,0],atlases=[];
let wavesAtStart=0,activePhase=-1;
api.waterbus=function(g,time,art,phase=0,from=phase,amount=1){
 g.save();g.lineJoin=g.lineCap='round';
 const f=phase===from?1:clamp(amount),prior=frames[from],next=frames[phase];
 // During a medley or manual jump the old vessels keep moving until the
 // camera has left, instead of snapping to their departure points.
 if(activePhase!==phase){
  wavesAtStart=activePhase===from?wavesAtStart+lastTime[from]:0;
  activePhase=phase
 }
 const clocks=wavesAtStart+time;
 lastTime[phase]=time;
 const layerTime=mode=>mode===phase?time:lastTime[mode]+time;
 const oldAlpha=phase===from?0:1-ease(f/.55),newAlpha=ease((f-.43)/.57);
 const weight=m=>(m===phase?newAlpha:0)+(m===from?oldAlpha:0);
 let x=mix(prior.x,next.x,f),y=mix(prior.y,next.y,f),z=mix(prior.z,next.z,f),width=mix(prior.w,next.w,f);
 if(from!==0&&phase!==0&&from!==phase){
  const s=1-.055*sin(f*PI);x=320+(x-320)*s;y=320+(y-320)*s;z*=s
 }
 const place=([u,v])=>[x+z*u,y+z*v],pt=id=>place(ring[id]);
 const full=clamp((z-1)/(westScale-1));
 const night=art.night,pick=(day,dark)=>night?dark:day;
 const paper=pick('#f8eacd','#102d27'),ink=pick('#103a2d','#fff1d0'),jade=pick('#14644e','#a4e0b3'),ice='#fff4d9',gold='#f0b44e';
 function opacity(s,fn){if(s<=0)return;g.save();g.globalAlpha*=clamp(s);fn();g.restore()}
 function box(x,y,w,h,c,r=0){g.fillStyle=c;if(!r)g.fillRect(x,y,w,h);else{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}}
 function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
 function path(q,c,w=0,dash=[]){
  const p=q instanceof Path2D?q:new Path2D();
  if(q!==p)for(const [x,y] of q)p.lineTo(x,y);
  if(w){g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.stroke(p);if(dash.length)g.setLineDash([])}
  else{g.fillStyle=c;g.fill(p)}
 }
 function put(x,y,a,s,f){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);f();g.restore()}
 function txt(str,x,y,size=22,color=ink,align='center',style='bold',halo=paper){
  g.save();g.font=style+' '+size+'px Cambria,Georgia,serif';g.textBaseline='middle';g.textAlign=align;
  if(halo){g.strokeStyle=halo;g.lineWidth=size*.255;g.strokeText(str,x,y)}
  g.fillStyle=color;g.fillText(str,x,y);g.restore()
 }
 function grad(x,y,w,h,cols){const s=g.createLinearGradient(x,y,x+w,y+h);cols.forEach((c,i)=>s.addColorStop(i/(cols.length-1),c));return s}
 function compass(x,y){
  dot(x,y,24,paper);path([[x,y-17],[x-9,y+9],[x,y+3],[x+9,y+9]],ink);
  path([[x,y-17],[x,y+3],[x+9,y+9]],gold);txt('N',x,y+29,19)
 }
 function key(x,y,text){
  g.font='bold 19px Cambria,Georgia,serif';const w=g.measureText(text).width;
  box(x-13,y-19,w+31,38,paper,5);box(x-13,y-19,5,38,gold,2);txt(text,x+3,y+1,19,ink,'left','bold',null)
 }
 function line(curve,width,col,shift=0,dashes=[]){path(curve.path(shift),col,width,dashes)}
 function ferry(route,s,side,dir,size,accent,speed=1,barge=false){
  const [x,y,a]=route.get(s,side);
  if(speed>.08)for(let j of [-1,1]){
   const foam=[];
   for(let i=0;i<10;i++){
    const v=(17+i*4.55)*size;
    foam.push(route.get(s-dir*v,side+j*(4+i*.88+sin(i*.88-clocks*4)*.55)*size))
   }
   g.save();g.globalAlpha*=speed;path(foam,'#c7f4e680',2.06*size);path(foam,'#fafde6bf',size,[6,11]);g.restore()
  }
  put(x,y,a+(dir<0?PI:0),size,()=>{
   const hull=new Path2D('M-20 -7 Q14 -10 23 0 Q14 10 -20 7 Q-23 0 -20 -7Z');
   g.save();g.translate(1,3);path(hull,'#0d323e68');g.restore();
   path(hull,barge?'#7f4731':'#133345');path(hull,ice,1.22);
   box(-17,-5.5,25,11,accent,1.5);
   if(barge){
    for(let k=0;k<4;k++)for(let j=0;j<2;j++)box(k*5.4-16,j*5-4.5,4.7,4.15,k%2?gold:'#95b24e',.45);
    box(7,-4,5,8,ice,1)
   }else{
    box(-13,-4.4,22,8.8,night?'#ffce7f':'#fbf5df',1);
    for(let k=-9;k<=0;k+=5)box(k,-2.8,3.5,5.6,'#95b0ac',.6);
    path([[10,-4],[13,0],[10,4]],'#adc9cb',1.6);dot(15,0,1.35,gold);
   }
   if(night){dot(11,-4,1.4,'#ff8464');dot(11,4,1.4,'#99ffd9')}
  })
 }
 function marker(x,y){dot(x,y,8.4,'#153e37');dot(x,y,6.7,ice);dot(x,y,4.4,'#d58131')}
 function boatProfile(x,y,scale,hybrid,t){
  // Side elevation, separate from the route to keep the navigation scale clear.
  put(x,y,0,scale,()=>{
   for(let i=0;i<36;i++){
    const a=wrap(i*.3479-t*.12),w=11+16*sin(i*.34)**2;
    box(-151+a*273,3+(i%9)*3.4,w,1.8,i%4?pick('#327d7a77','#79c1bba2'):gold)
   }
   put(0,1.1*sin(t*1.9),.012*sin(t*1.9+.4),1,()=>{
    const body=hybrid?'#167664':'#214863',trim=hybrid?'#dfac56':'#df593c';
    box(-97,-55,105,21,body,4);
    box(-66,-65,29,13,trim,2);box(-70,-69,37,6,body,2);
    path([[61,-52],[61,-85]],body,2);
    const wave=sin(t*3.8)*1.5;
    path([[61,-84],[46,-84.5],[32,-82+wave],[32,-67+wave],[46,-69.5],[61,-69]],'#116a50');
    dot(48,-77+wave*.25,4.9,'#f05244');dot(61,-85,2,gold);
    path([[8,-53],[18,-73],[26,-53]],body,1.6);path([[10,-65],[26,-65]],body,1.6);
    dot(18,-73,1.7,night?'#ffde8d':trim);
    path([[-118,-20],[-118,-53],[80,-53],[103,-21]],'#fff5d5');
    box(-116,-49,184,23,body,2);
    for(let j=0;j<9;j++)box(-111+20.1*j,-46,15,17,night?'#ffcd80':'#8ec9ca',1.8);
    for(let j=0;j<9;j++){
     const u=-111+20.1*j;
     path([[u+1,-45],[u+10,-45],[u+1,-34]],'#fff5dd44');
     if(j%3!==1){dot(u+9,-37-j%2,2.5,body);box(u+5,-34-j%2,8,6,body,2)}
    }
    for(let j=0;j<=5;j++)path([[-117+j*7,-57],[-117+j*7,-64]],body,1.4);
    path([[-117,-64],[-82,-64]],body,1.5);
    path([[73,-49],[80,-49],[95,-28],[73,-28]],night?'#ffce79':'#26495b');
    path([[-120,-52],[82,-52]],trim,5);
    path([[-130,-23],[78,-23],[136,-33],[117,-7],[103,0],[-119,0]],body);
    path([[-124,-11],[119,-11],[114,-3],[-121,-3]],trim);
    path([[-132,-24],[64,-24],[135,-34]],ice,4);
    path([[-121,-7],[117,-7],[113,-2],[-119,-2]],'#0c312f45');
    for(let j=0;j<12;j++)dot(-108+18*j,-16.5,1.43,night?'#ffdd90':'#c4c6bb');
    for(let j=0;j<7;j++)path([[-116+j*27,-25],[-116+j*27,-32]],ice,1.42);
    path([[-117,-32],[45,-32]],ice,1.32);
    for(const p of [-85,-16,54]){
     dot(p,-21,7,trim);dot(p,-21,4,'#fff3d9');dot(p,-21,2,body)
    }
    for(let j=0;j<3;j++)box(96+j*12,-41,1.6,13,body);
    path([[94,-40],[126,-40]],body,2);
    if(hybrid)for(let j=0;j<5;j++)box(-118+20*j,-60,18,5,'#315e76',1)
   });
   for(let j=0;j<5;j++)for(let i=-3;i<=3;i++)box(i*32+sin(t*2+i+j)*7-13,2+j*3.6,20+5*sin(i-t),2.2,j%2?'#42878945':'#f9b54942');
   for(let i=0;i<10;i++)dot(-124-wrap(t*.64+i*.38)*28,2+sin(t*1.76+i)*3,1.86,ice)
  })
 }

 function geographic(fn){g.save();g.translate(x,y);g.scale(z,z);fn();g.restore()}
 function trace(route,w,col){line(route,w/z,col)}
 function eddies(route,w,n,clock){
  const rng=random(951),dark=new Path2D(),light=new Path2D();
  for(let j=0;j<n;j++){
   let d=wrap(rng()+clock*(1.45+rng()*.7)/route.length)*route.length;
   const [u,v,bearing]=route.get(d,(rng()-.5)*(w-3)/z);
   const [xx,yy]=place([u,v]),amplitude=(rng()*.85+.38)*Math.min(13,w*.39);
   if(xx>-25&&xx<930&&yy>-25&&yy<705){
    const k=.86+.24*sin(clock*2+j),p=j%3===1?dark:light;
    p.moveTo(xx,yy);p.lineTo(xx+cos(bearing)*amplitude*k,yy+sin(bearing)*amplitude*k)
   }
  }
  path(dark,'#17606c42',.94+full*.42);path(light,'#d7ffff66',.94+full*.42)
 }

 function paintGround(){
  // The land texture and the old-route closeup share the same projection.
  box(0,0,900,680,paper);
  geographic(()=>{
   g.drawImage(land(night),-50,-40,1000,760);
   if(full>.15)opacity(full,()=>{
    for(const [k,road] of streets.entries()){
     if(k>7&&k<12)continue;
     for(let d of [-1,1])for(let j=0;j<Math.floor(road.length/21);j++){
      const distance=wrap(j/Math.floor(road.length/21)+.033*d*k+layerTime(0)*d*6.8/road.length)*road.length;
      const [xx,yy,a]=road.get(distance,-d*.93);
      if(xx<109||xx>353||yy<215||yy>400)continue;
      opacity(Math.min(distance,road.length-distance)/6,()=>art.car(xx,yy,a+(d>0?0:PI),j%6===4?5.1:3,['#d47237','#437771','#eee6c4','#537887','#7b4b33'][j%5],j%6===4))
     }
    }
   })
  });
  box(0,0,900,680,night?'#05282225':'rgba(251,239,208,'+(.39+.04*(1-full))+')');
  // Shoreline crowns are placed outside the animated centerline. They are
  // drawn before the banks so they never hide a landing or a moving vessel.
  {
   const rng=random(412);
   for(let j=0;j<450;j++){
    let d=rng()*river.length,bank=(j%2?-1:1)*(width*.52+5+20*rng());
    const [u,v]=place(river.get(d,bank/z)),size=(2.6+3.7*rng())*(1+full*.52);
    if(u>-18&&u<918&&v>-18&&v<698)art.tree(u,v,size,j)
   }
  }
  // Paint all branches in passes, so there are no false dams at junctions.
  geographic(()=>{
   const branchesAt=fn=>{
    for(const c of branches)fn(c,width*.38);
    fn(river,width)
   };
   for(const [delta,col] of night?[[15,'#091c1b58'],[9,'#273e29'],[7,'#6e845a'],[3,'#ddb971'],[0,'#12383e']]:[[15,'#3e562e32'],[9,'#a0a26a'],[7,'#dacc9d'],[3,'#ffefce'],[0,'#3a8f96']]){
    branchesAt((route,baseWidth)=>trace(route,baseWidth+delta*(route===river?1:.52),col))
   }
   branchesAt((route,w)=>trace(route,w*.88,pick('#6cb4b1','#256669')));
   branchesAt((route,w)=>trace(route,w*.71,pick('#55a6a8','#185460')));
   trace(river,width*.36,'#238c9a2b')
  });
 }
 // The two overview maps are static between zooms. Keep their dry land and
 // banks on one layer so that only lights, water and vessels are redrawn.
 if(phase!==0&&f===1){
  const slot=phase+(night?3:0);
  if(!atlases[slot]){
   const cn=document.createElement('canvas'),screen=g,pen=art;
   cn.width=1350;cn.height=1020;
   try{
    g=cn.getContext('2d',{alpha:false});g.lineJoin=g.lineCap='round';g.scale(1.5,1.5);
    art=journeyArt(g);paintGround();atlases[slot]=cn
   }finally{g=screen;art=pen}
  }
  g.drawImage(atlases[slot],0,0,900,680)
 }else paintGround();
 for(const route of branches)eddies(route,width*.38,43,clocks);
 eddies(river,width,1050,clocks);
 function pier(id,s,view){
  const [xx,yy]=pt(id),angle=river.get(river.knots[id])[2];
  put(xx,yy,angle,s,()=>{
   const r=width*.5/s;
   box(-15,r-7,32,25,'#143c2b48',1.7);box(-6,r-6,12,17,'#825334');
   for(let j=0;j<6;j++)box(-5.5,r-6+j*2.6,11,2.2,'#d9a76f');
   box(-13,r-7,26,6.8,'#efc897');box(-16,r+7,32,12,'#713f2a');
   box(-16,r+6,32,6,'#ce6233');box(-16,r+11,32,1.3,'#e6aa59');
   for(const dx of [-12,12])dot(dx,r-5,1.6,pick('#254b48','#ffed9a'));
   if(view===0){
    for(let j=0;j<4;j++){
     const xx=8+wrap(j*.24+layerTime(0)*.06)*19;
     dot(xx,r+21+3*sin(j*3.3),1.9,j%2?'#a44925':'#253b35')
    }
   }
  })
 }
 // Keep station dots on their true map positions. Pier shapes and vessel
 // sizes are exaggerated for visibility, as in the original four-stop view.
 opacity(weight(0),()=>{
  geographic(()=>line(river,1.6/z,'#e9ffca26'));
  put(x+z*ring[12][0]-203*z/westScale,y+z*ring[12][1]-94*z/westScale,0,z/westScale,()=>{
   line(voyage,3.1,'#ffedaa',0,[6,7]);
   for(let j=0;j<2;j++){
    const [s,v]=localTime(layerTime(0)/24+.084+j*.5);
    const [u,w]=transit.get(s);
    for(const id of oldStops){
     const [a,b]=west[id],near=1-ease((hypot(a-u,b-w)-14)/44);
     if(near>0)opacity(near,()=>{dot(a,b,16,'#fff3be70');dot(a,b,12,'#ffbc43aa')})
    }
    ferry(transit,s,0,1,.98,j?'#ef7148':'#ffbd4b',v)
   }
  });
  for(const id of oldStops)pier(id,z/westScale,0)
 });
 opacity(weight(2),()=>{
  for(const id of fleetStops)pier(id,.47,2);
  geographic(()=>{
   line(river,2.12/z,'#fff3b9',0,[5.4/z,6.1/z]);
   for(let i=0;i<20;i++){
    const dir=i<10?1:-1;
    const [s,v]=loopTime(layerTime(2)*dir/59+(i%10)/10+(dir>0?.027:.068));
    ferry(river,s,dir*width*.251/z,dir,.49/z,dir>0?'#e8a441':'#37bd99',.43+.48*v)
   }
  })
 });

 // A soft paper edge reserves space for the charts and ship elevations
 // without covering the shoreline or any station marks.
 const halo=(x,y,r0,r1)=>{
  const gr=g.createRadialGradient(x,y,r0,x,y,r1);
  gr.addColorStop(0,paper);gr.addColorStop(.52,pick('#f9ebced9','#102d27d9'));gr.addColorStop(1,paper+'00');box(0,0,900,680,gr)
 };
 // A single key area stays in place during the two wider river views.
 opacity(1-ease((z-1.10)/.6),()=>{
  box(436,0,464,680,grad(436,0,464,0,[paper+'00',pick('#faecd09c','#102d279c'),paper,paper,paper,paper]))
 });
 function waterNames(){
  // River names use the same sequence and orientation as the V4 chart.
  const inkBlue=pick('#1e6973','#94e3e0');
  for(const [u,v,angle,name] of [[112,171,-1.59,'Turag'],[265,119,.03,'Tongi Khal'],[336,179,-1.56,'Balu'],[479,228,-1.25,'Shitalakshya'],[215,438,.44,'Buriganga'],[205,524,-.12,'Dhaleshwari']]){
   put(...place([u,v]),angle,1,()=>txt(name,0,0,21,inkBlue,'center','italic bold'))
  }
 }
 opacity(1-ease((z-1.08)/.36),waterNames);
 // Float the profile on a strip of water with a subtle reflected hull.
 function profile(x,y,s,proposed,sec){
  put(x,y,0,s,()=>{
   const shade=g.createRadialGradient(0,0,20,0,0,162);
   shade.addColorStop(0,'#48959377');shade.addColorStop(1,'#48959300');
   box(-181,0,362,22,shade);
   for(let j=0;j<3;j++){
    let dx=sin(sec*.66+j)*12,dy=sin(sec*3+j)*2.4;
    path([[-129+dx+j*21,-80+j*7-dy],[-123+dx+j*21,-78+j*7],[-117+dx+j*21,-80+j*7-dy]],'#5f6444',1.34)
   }
  });
  boatProfile(x,y,s,proposed,sec)
 }
 function original(){
  const now=layerTime(0);
  halo(639,61,169,348);
  profile(637,157,1.25,false,now);
  txt('Two 35-seat waterbuses',637,222,28);
  txt('About 90 minutes each way',637,259,23,jade,'center','normal');
  txt('DHAKA',518,356,38);
  put(151,287,-1.352,1,()=>txt('Turag',0,0,24,jade,'center','italic bold'));
  txt('Buriganga',443,619,24,jade,'center','italic bold');
  // Labels follow each river bend even on the outgoing camera.
  const positions={0:[53,14,'left'],2:[-27,-70,'center'],6:[-35,45,'right'],12:[59,-1,'left']};
  for(const i of oldStops){
   const [u,v]=pt(i),[dx,dy,align]=positions[i];
   marker(u,v);txt(names[i],u+dx,v+dy,25,ink,align)
  }
  key(43,639,'2010 service, 16 km')
 }
 function preferences(){
  const sec=layerTime(1),beat=sec/3.4,which=Math.floor(beat)%5,pulse=sin(PI*wrap(beat))**2;
  txt('DHAKA',271,233,26);
  txt('Preferred stops',582,75,33,ink,'left');
  txt('310 people surveyed in 2023',582,117,22,jade,'left','italic');
  // Callouts and chart refer to the same station. Bubble area encodes
  // preference, while the pulse links this row to its place on the river.
  const labels={0:[-25,28,'right'],12:[-28,-4,'right'],20:[4,-35,'center'],29:[26,-5,'left'],30:[26,5,'left']};
  for(let j=0;j<survey.length;j++){
   const [id,v]=survey[j],[u,w]=pt(id),[dx,dy,align]=labels[id];
   const active=j===which,accent=active?pick('#a64c21','#ffcb79'):ink,R=3.48*Math.sqrt(v),Y=184+j*71;
   if(active){
    opacity(.74*pulse,()=>{dot(u,w,R+7+15*wrap(beat),'#f6b043aa');dot(u,w,R+7,'#ffeeb3')});
    box(567,Y-23,307,57,'#ebc27738',10)
   }
   dot(u,w,R+2.7,ink);dot(u,w,R+1,active?'#ffaa36':'#efbb62');dot(u,w,4.3,ink);dot(u,w,2.7,ice);
   opacity((1-ease((z-1.04)/.13))*ease((w+dy-17)/13),()=>txt(names[id],u+dx,w+dy,23,accent,align));
   txt(names[id],582,Y,24,accent,'left','bold',null);
   txt(v.toFixed(2)+'%',855,Y,24,accent,'right',active?'bold':'normal',null);
   const len=270*v/30;
   box(582,Y+18,270,8,pick('#d9cbaa','#3b5a4d'),5);
   box(582,Y+18,len,8,active?'#cc762c':jade,5);
   if(active)dot(582+len,Y+22,5+pulse*2,'#b2591d')
  }
  txt('Selected responses',582,548,21,jade,'left','italic');
  key(43,639,'Approximate station locations')
 }
 function proposal(){
  const sec=layerTime(2);
  const [dx,dy]=place([272,233]);txt('DHAKA',dx,dy,26);
  const labels={0:[-16,29,'right'],12:[-29,-2,'right'],20:[6,-31,'center'],25:[30,-1,'left'],30:[27,6,'left'],33:[23,9,'left'],39:[-26,10,'right']};
  for(const id of fleetStops){
   const [u,v]=pt(id),[ox,oy,align]=labels[id];
   dot(u,v,5.2,ice);dot(u,v,3.2,'#d57b2a');
   opacity((1-ease((z-1.035)/.115))*ease((v+oy-17)/13),()=>txt(names[id],u+ox,v+oy,22,ink,align))
  }
  txt('Proposed loop',727,61,32);
  profile(729,191,.93,true,sec);
  txt('50-seat hybrid taxi',727,252,26);
  txt('20 boats',726,311,32);
  txt('10 in each direction',727,346,23,jade,'center','italic');
  txt('Departures',596,421,25,ink,'left');
  txt('Peak hours',596,469,22,ink,'left','normal');txt('20 min',855,469,24,jade,'right');
  path([[596,496],[855,496]],'#aeaa80',1.25);
  txt('Off-peak',596,524,22,ink,'left','normal');txt('40 min',855,524,24,jade,'right');
  key(43,639,'Approximate route, 110 km')
 }
 // The river and the terrain use one moving camera. Place names dissolve
 // independently to prevent conflicting labels at intermediate scales.
 for(const [m,draw] of [original,preferences,proposal].entries()){
  const alpha=(m===phase?ease((f-.61)/.39):0)+(m===from?1-ease(f/.39):0);
  // Keep station labels clear of the chart while the projection changes.
  opacity(alpha*(m===0?1:1-ease((z-1.10)/.28)),draw)
 }
 compass(57,55);
 g.restore()
};
})();
