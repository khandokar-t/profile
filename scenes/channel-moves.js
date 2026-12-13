/* Kamrangirchar. The river, bridge elevations, market and boat coordinates
   use the same illustrative perspective as scenes/water.js. */
(() => {
'use strict';
const {sin,cos,PI,min,max,abs}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>max(0,min(1,t));
function ease(t,a,b){
 const k=clamp((t-a)/(b-a));
 return k*k*k*(10+k*(6*k-15))
}
const blend=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];
const bank=d=>-6+13.5*Math.sin((d-33)/32)+4.5*Math.sin(d/59)+.04*d;
const zoom=d=>723/(60+d),screen=(x,d,h=0)=>[450+x*zoom(d),109+(60-h)*zoom(d)];
const P=(u,d,h=0)=>screen(bank(d)+u,d,h);
function frame(x,d,slope=0){
 const a=1/Math.sqrt(1+slope*slope);
 return (u,v,h=0)=>screen(x+a*(u+slope*v),d+a*(v-slope*u),h)
}
function align(x,d){return frame(bank(d)+x,d,(bank(d+.2)-bank(d-.2))*2.5)}

function line(g,pts,c,w=0){
 g.beginPath();for(const p of pts)g.lineTo(...p);
 if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 else{g.closePath();g.fillStyle=c;g.fill()}
}
function dot(g,x,y,R,color,h=R){
 g.beginPath();g.ellipse(x,y,R,h,0,0,2*PI);g.fillStyle=color;g.fill()
}
function light(g,x,y,R,rgb,v){
 if(v<=0)return;
 const a=g.createRadialGradient(x,y,0,x,y,R);
 a.addColorStop(0,rgb);a.addColorStop(1,rgb+'00');
 g.save();g.globalAlpha*=v;dot(g,x,y,R,a);g.restore()
}
function canvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 return c.getContext('2d')
}
let next;
// Rendering the proposal on its own surface keeps the water reflections,
// shadows and moving people in register at every intermediate opacity.
function project(g,v,u,mask=null,spans=true){
 if(u<=0){v.before(g);return}
 if(u>=1){v.after(g,undefined,spans);return}
 v.before(g);overlay(g,v,u,mask,spans)
}
function overlay(g,v,u,mask=null,spans=true){
 const w=max(450,min(1620,Math.ceil(g.canvas.width/90)*90));
 if(!next||next.canvas.width!==w)next=canvas(w,w*68/90);
 const G=next;
 G.save();
 try{
  G.setTransform(w/900,0,0,w/900,0,0);G.lineCap=G.lineJoin='round';
  G.clearRect(0,0,900,680);G.beginPath();v.after(G,undefined,spans);
  if(mask){
   G.globalCompositeOperation='destination-in';
   G.drawImage(mask,0,0,900,680)
  }
 }finally{G.restore()}
 g.save();
 if(!mask)g.globalAlpha*=u;
 g.drawImage(G.canvas,0,0,900,680);g.restore()
}
function focus(g,x,y,k,X=x,Y=y){
 g.translate(X,Y);g.scale(k,k);g.translate(-x,-y)
}
function transition(label,duration,paint){
 return {label,duration,draw(g,u,v){
  g.save();
  try{
   g.lineJoin=g.lineCap='round';
   if(u<=0)v.before(g);
   else if(u>=1)v.after(g);
   else paint(g,u,v,u*duration)
  }finally{g.restore()}
 }}
}

// Water reaches the distant bend first. The same surface then expands
// across the shallow bed, up to the two proposed walkways.
const cols=315,rows=238;
let wash,arrival;
function channel(){
 const normal=new Float32Array(cols*rows);
 for(let j=0;j<rows;j++){
  const y=(j+.5)*680/rows,d=min(415,43380/max(90,y-109)-60);
  const center=P(0,d)[0],k=zoom(d),distance=clamp((y-194)/489);
  const downstream=.132+.48*Math.pow(distance,.825);
  for(let i=0;i<cols;i++){
   const x=(i+.5)*900/cols,q=(x-center)/k;
   const eddy=.014*sin(1.2*q+sin(.07*y)*2)+.018*sin(.35*q+.043*y)+.008*sin(.15*y+q*.88);
   const reach=.064*ease(abs(q),.3,22)+.055*ease(abs(q),15,26);
   const off=ease(abs(q),25,37);
   // Both bridge silhouettes arrive in one piece as the water reaches them.
   const arch=(X,Y,rx,ry)=>1-ease(Math.hypot((x-X)/rx,(y-Y)/ry),.93,1.31);
   const a=arch(417,275,74,37),b=arch(528,376,124,72);
   const local=mix(mix(downstream+reach+eddy,.532,max(off,1-ease(y,173,207))),.249+.22*eddy,a);
   normal[j*cols+i]=mix(local,.395+.24*eddy,b)
  }
 }
 return normal
}
function waterMask(u){
 if(!wash){wash=canvas(cols,rows);arrival=channel()}
 const image=wash.createImageData(cols,rows);
 for(let i=0;i<arrival.length;i++){
  const k=clamp((u-arrival[i]+.076)/.152);
  image.data[4*i+3]=Math.round(255*k*k*(3-2*k))
 }
 wash.putImageData(image,0,0);
 return wash.canvas
}
function returns(g,u,v,seconds){
 const approach=ease(u,.091,.463),away=ease(u,.516,.908);
 const scale=1+.425*approach*(1-away);
 const y=mix(299,494,ease(u,.16,.792));
 focus(g,466,y,scale);
 if(u<.05)v.before(g);
 else if(u>.88)v.after(g);
 else project(g,v,u,waterMask(u));
 // Short crests stay on the moving surface. They are strongest just
 // behind the first clear water and disappear as the channel settles.
 const f=ease(u,.104,.237)*(1-ease(u,.525,.726));
 if(!f)return;
 for(let i=0;i<170;i++){
  const s=sin(i*17.1)*.52+.48*sin(i*38.32);
  const offset=.071*sin(i*13.313)+.038*cos(i*4)+.033*s*s;
  const flow=clamp((u-.17+offset)/.48),y=194+489*Math.pow(flow,1/.825);
  if(y<214||y>663)continue;
  const d=43380/(y-109)-60,k=zoom(d);
  const x=P(s*(3.8+4.7*cos(i*3.1)),d)[0];
  const index=min(rows-1,Math.floor(y*rows/680))*cols+Math.floor(x*cols/900);
  const ref=ease(u-arrival[index],-.044,.062)*ease(abs(y-292),4,14)*ease(abs(y-410),2,26);
  const a=(.56+.43*sin(seconds*19+i*.29))*ref;
  g.save();g.globalAlpha*=f*a;
  dot(g,x,y,k*(.21+.55*abs(sin(i))),i%3?'#fff6bd':'#d3fff5',.28+k*.09);
  g.restore()
 }
}

// Both abutments stay fixed. Bring the halves of the walkway together,
// then the two arch ribs and suspenders. At full extension all joints
// coincide with those in the live proposal.
function buildSpan(g,d,w,height,u){
 const draw=(p,color,s)=>line(g,p,color,s);
 const k=zoom(d),edge='#276453',shadow='#233e40',gold='#efb960',cream='#fff4d6';
 const ground=ease(u,.018,.245),deck=ease(u,.127,.547);
 const rib=ease(u,.25,.788),join=ease(u,.54,.797);
 const h=x=>5.16-4.75*Math.pow(abs(x)/22,1.72);
 const top=x=>h(x)+height*max(0,1-x*x/343);
 const p=(x,z,y=0)=>P(x,d+y,z);
 function curve(left,right,y,ele){
  const a=[p(left,ele(left),y)];
  for(let x=Math.floor(left+1);x<right;x++)a.push(p(x,ele(x),y));
  a.push(p(right,ele(right),y));return a
 }
 for(const side of [-1,1]){
  const x=18*side;
  if(ground>0){
   draw([p(x,0),p(x,2.75*ground)],shadow,1.26*k*ground);
   draw([p(x-.88*ground,0),p(x+.88*ground,0)],cream,k*.43)
  }
 }
 if(!deck)return;
 function arch(y,front){
  if(!rib)return;
  for(const side of [-1,1]){
   const a=18*side,b=a*(1-rib);
   const left=min(a,b),right=max(a,b);
   for(let n=0;n<=18;n+=3){
    const x=side*(18-n);
    if(n===18&&side<0)continue;
    const t=n===18?ease(u,.785,.849):ease(rib*18-n,0,1.5);
    if(!t||n>rib*18)continue;
    draw([p(x,top(x),y),p(x,mix(top(x),h(x),t),y)],front?gold:shadow,.165*k)
   }
   draw(curve(left,right,y,top),front?edge:shadow,.81*k);
   draw(curve(left,right,y,x=>top(x)+.335),front?gold:cream,.164*k);
   const tip=p(b,top(b),y);
   const flash=sin(PI*rib);
   if(front&&flash>.01){
    light(g,...tip,4.7*k,'#ffde84',flash*.69);
    dot(g,...tip,.47*k*flash,cream)
   }
  }
 }
 arch(w*.51,false);
 for(const side of [-1,1]){
  const a=side*22,b=a*(1-deck),L=min(a,b),R=max(a,b);
  const near=curve(L,R,-w/2,h),far=curve(L,R,w/2,h);
  const deckShadow=[...curve(L,R,-1,()=>.05),...curve(L,R,-8,()=>.05).reverse()];
  draw(deckShadow,'#12332844');
  draw([...near,...far.reverse()],'#e2c79f');
  draw(curve(L,R,-w/2,x=>h(x)-.19),shadow,k*.89);
  draw(curve(L,R,-w/2,x=>h(x)+.1),cream,k*.239);
  const rail=ease(deck,.22,1);
  if(rail){
   for(let x=-21;x<=21;x+=1.5){
    if(x<L||x>R)continue;
    draw([p(x,h(x),-w/2),p(x,h(x)+1.3*rail,-w/2)],edge,.13*k)
   }
   draw(curve(L,R,-w/2,x=>h(x)+1.32*rail),gold,.21*k)
  }
 }
 arch(-w*.51,true);
 if(join)for(let x=-16;x<=16;x+=8){
  draw([p(x,top(x),-w*.51),p(x,top(x),w*(join-.5)*1.02)],edge,k*.33)
 }
}
function crossing(g,u,v){
 const camera=ease(u,.105,.465)*(1-ease(u,.58,.894));
 focus(g,453,378,1+camera*.836,453-camera*9,378-camera*18);
 if(u>=.844){v.after(g);return}
 // Clear the old obstructions before the abutments rise. The moving
 // channel remains live behind both halves of each span.
 project(g,v,ease(u,.105,.303),null,false);
 if(u<=.133)return;
 buildSpan(g,171,4.1,11,(u-.129)*1.639);
 buildSpan(g,78,4.9,15,(u-.168)*1.461);
 // Hand over to the built-in bridges and the people crossing them.
 if(u>.727)overlay(g,v,ease(u,.727,.844))
}

// The foreground crate begins at the market awning. Its last four corners
// match a particular crate aboard the loaded barge in water.proposal.
function marketBox(){
 const ground=frame(bank(59)-35.7,47,.155);
 return (x,y,z)=>ground(-4.7+7*2.02+x*1.66,-1.9+y*1.66*.81,z*.46)
}
function cargoBox(seconds){
 const d=89-4.48*(seconds+5.8)-28,p=align(6.15,d);
 return (x,y,z)=>p(-.6+x*1.21,-1.54+y*.81*1.21,.94+z*.46)
}
const fresh=[
 ['#ffec80','#fbb141','#cc6525','#995125'],
 ['#ffdb66','#e7962c','#cd5121','#8b321e'],
 ['#dce477','#a4b947','#68933a','#376738'],
 ['#ffdd79','#e79935','#b64f28','#782823']
];
function fruit(g,x,y,r,tone,j,u){
 const pal=fresh[tone];
 g.save();g.translate(x,y);
 g.rotate(.53*sin(j*7.9)+.08*sin(j+u*6));
 g.scale(r,r);
 const skin=g.createRadialGradient(-.45,-.5,.05,0,0,1.08);
 pal.forEach((c,i)=>skin.addColorStop([0,.42,.83,1][i],c));
 const mango=new Path2D('M-.15 -1.06C.55 -1.22 1 -.55 .91 .03Q.75 .97 -.18 1.05C-1.25 1.14 -1.1 -.89 -.15 -1.06Z');
 g.fillStyle=skin;g.fill(mango);
 dot(g,-.36,-.67,.21,'#fff2c349',.075);
 for(let i=0;i<27;i++){
  const a=i*2.4+j,r=.81*Math.sqrt(i/27);
  dot(g,r*sin(a),r*cos(a),.014+.006*sin(i),i%2?'#ffe3968c':'#74311841')
 }
 line(g,[[.1,-.9],[.06,-1.13],[.22,-1.25]],'#5c4922',.09);
 if(j%3!==1){
  g.save();g.translate(.06,-1.1);g.rotate(.11*sin(u*7+j));if(j%2)g.scale(-1,1);
  g.fillStyle='#386538';g.fill(new Path2D('M0 0Q.58 -.54 1.24 -.06Q.64 .47 0 0'));
  g.fillStyle='#739037';g.fill(new Path2D('M0 0Q.58 -.54 1.24 -.06Q.71 -.16 0 0'));
  line(g,[[0,0],[.64,-.1],[1.08,-.075]],'#bbc05e',.032);g.restore()
 }
 g.restore()
}
function crate(g,Q,u,near){
 const point=(x,y,z)=>Q(x,y,z);
 const rail=(x1,y1,x2,y2,z,h,c)=>line(g,[point(x1,y1,z),point(x2,y2,z),point(x2,y2,h),point(x1,y1,h)],c);
 const flat=(x1,y1,x2,y2,z,c)=>line(g,[point(x1,y1,z),point(x2,y1,z),point(x2,y2,z),point(x1,y2,z)],c);
 const a=Q(0,0,1),b=Q(1,0,1),width=Math.hypot(b[0]-a[0],b[1]-a[1]);
 const warm='#dea15e',edge='#f6c67c',brown='#7c371b';
 // Open timber tray, shaded wells and two rows of fruit.
 flat(0,0,1,1,.06,'#552c1a');
 rail(0,1,1,1,.05,1,'#8a4624');
 rail(0,0,0,1,.05,1,'#80411f');
 flat(0,.94,1,1,1,edge);flat(0,0,.046,.95,1,warm);
 const colors=[0,2,1,0,2,0,3,1];
 for(let i=7;i>=0;i--){
  const x=(i%4)*.235+.145,y=i>3?.7:.27;
  const [px,py]=Q(x,y,.93+near*(.024*sin(i*8)-.045));
  const r=width*(.119+.008*sin(i*11));
  dot(g,px+3*near,py+.5*r,r,'#3817079d',r*.59);
  fruit(g,px,py,r,colors[i],i,u)
 }
 rail(0,0,1,0,0,1,brown);rail(1,0,1,1,0,1,'#612f19');
 for(let i=0;i<3;i++){
  const lo=.026+i*.335,hi=lo+.29;
  rail(0,0,1,0,lo,hi,['#b76534','#cc783c','#cf8548'][i]);
  rail(1,0,1,1,lo,hi,['#854022','#97522a','#a85b2b'][i]);
  rail(0,0,1,0,hi-.025,hi,'#eeb369');
  for(let j=0;j<4;j++){
   const z=lo+.044+.045*j,y=.18+.38*(1+sin(17*i+j));
   line(g,[Q(1,y-.13,z),Q(1,y,z+.009),Q(1,y+.06,z)],'#5527196a',width*.0026)
  }
  if(near>.015)for(let j=0;j<7;j++){
   const x=.05+.84*(sin(j*7.35+i*5)*.5+.5),z=lo+.085+.052*(j%3);
   line(g,[Q(x,0,z),Q(x+.056,0,z+.015),Q(x+.12,0,z)],'#7d361c66',width*.0028)
  }
 }
 for(let x of [.033,.891]){
  rail(x,-.014,x+.077,-.014,.01,.99,'#955224');
  rail(x,-.02,x+.067,-.02,.01,.99,'#dea059');
  for(let z of [.16,.5,.86]){
   const p=Q(x+.034,-.024,z);
   dot(g,...p,width*.009,'#683d26');dot(g,...p,width*.006,'#c1b49b')
  }
 }
 flat(0,-.01,1,.04,1,edge);flat(.957,0,1,1,1,warm)
}
let defocused,soft;
function freight(g,u,v,seconds){
 const into=ease(u,.102,.435),out=ease(u,.534,.90);
 const near=into*(1-out),shift=ease(u,.295,.719);
 const start=marketBox(),end=cargoBox(seconds);
 const track=(x,y,z)=>blend(start(x,y,z),end(x,y,z),shift);
 const [X,Y]=track(.5,.5,1);
 const camera=ease(u,.121,.451)*(1-ease(u,.553,.875));
 const k=1+camera*.67;
 focus(g,X,Y,k,X+camera*(435-X),Y-camera*39);
 // A shallow focus on the fruit suppresses the background change
 // without replacing the working market or the moving boats.
 const blur=ease(u,.167,.347)*(1-ease(u,.645,.824));
 if(blur<1){
  if(u<.5)v.before(g);else v.after(g)
 }
 if(blur>0){
  if(!defocused){defocused=canvas(450,340);soft=canvas(450,340)}
  const G=defocused;
  G.save();G.setTransform(.5,0,0,.5,0,0);G.lineCap=G.lineJoin='round';
  project(G,v,ease(u,.377,.641));G.restore();
  g.save();g.globalAlpha*=blur;
  soft.save();soft.clearRect(0,0,450,340);
  soft.filter='blur(2.35px)';soft.drawImage(G.canvas,0,0);soft.restore();
  g.drawImage(soft.canvas,6,6,438,328,0,0,900,680);
  g.fillStyle='#13291e51';g.fillRect(0,0,900,680);
  g.restore()
 }
 if(near<=0)return;
 const twist=sin(PI*shift);
 const Q=(x,y,z)=>{
  const face=[X-30*twist+190*(x-.5)+mix(48,64,shift)*(y-.5),
   Y-99+mix(28,52,shift)*(x-.5)-71*(y-.5)-50*(z-.5)];
  return blend(track(x,y,z),face,near)
 };
 const [cx,cy]=track(.5,.5,0);
 g.save();g.globalAlpha*=ease(near,0,.057);
 g.save();g.translate(cx-12*twist,cy);g.scale(1,.33);
 light(g,0,0,9+near*137,'#10211e',.56);g.restore();
 crate(g,Q,u,near);
 g.restore()
}

window.channelMoves=[
 transition('Water returns',2.85,returns),
 transition('Spanning the channel',2.96,crossing),
 transition('Market to boat',3.03,freight)
];
})();
