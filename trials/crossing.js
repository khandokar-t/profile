/* Downtown Kalamazoo. A constructed crossing, not a recorded encounter.
   The two example PETs follow version5/Sources.md. All positions and
   trajectories use the same ground plane, in metres, before projection. */
(() => {
  'use strict';
  const registry = window.trialScenes || (window.trialScenes = {});
  const {cos,sin,PI,min,max,abs,hypot}=Math, TAU=2*PI,pi=PI;
  const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
  const mix=(a,b,p)=>a+(b-a)*p;
  let c,night,seed,parts,cache;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const choose=(a,b)=>night?b:a;
  // Looking northeast from an elevated corner. Positive x is east, positive
  // y is north. At the crossing, traffic travels toward decreasing x.
  function scale(x,y){return 790/max(.4,14.8+.54*x+.842*y)}
  function P(x,y,z=0){
    const u=scale(x,y);
    return [438+u*(.842*x-.54*y),104+u*(5.3-z)]
  }
  function shape(points,paint,edge,width=1){
    c.beginPath();for(let i=0;i<points.length;i++)c[i?'lineTo':'moveTo'](...points[i]);
    if(paint){c.closePath();c.fillStyle=paint;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
  }
  const L=(points,col,width=1)=>shape(points,null,col,width);
  const face=(points,col,edge,w)=>shape(points.map(p=>P(...p)),col,edge,w);
  const line=(points,col,width)=>face(points,null,col,width);
  const ground=(x,y,w,d,col,z=0)=>face([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],col);
  const south=(x,y,z,w,h,col)=>face([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],col);
  const west=(x,y,z,w,h,col)=>face([[x,y,z],[x,y+w,z],[x,y+w,z+h],[x,y,z+h]],col);
  function cuboid(x,y,z,w,d,h,lid,front,side){
    west(x,y,z,d,h,side||front);south(x,y,z,w,h,front);ground(x,y,w,d,lid,z+h)
  }
  function oval(x,y,w,h,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
  }
  const disk=(x,y,r,col)=>oval(x,y,r,r,col);
  function rectangle(x,y,w,h,col,r=0){
    c.fillStyle=col;if(!r){c.fillRect(x,y,w,h);return}
    c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  function gradient(y1,y2,...colors){
    let v=c.createLinearGradient(0,y1,0,y2);
    colors.forEach((color,j)=>v.addColorStop(j/(colors.length-1),color));return v
  }
  function glow(x,y,r,col){
    const v=c.createRadialGradient(x,y,0,x,y,r);
    v.addColorStop(0,col);v.addColorStop(1,col.slice(0,7)+'00');disk(x,y,r,v)
  }
  function text(str,x,y,size,color,align='left',bold=false){
    c.font=(bold?'bold ':'')+size+'px Cambria,serif';c.fillStyle=color;
    c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
  }
  function sidewalk(x,y,w,d){
    const paving=choose('#d8d3be','#526365'),wall=choose('#94998f','#3b4e52');
    cuboid(x,y,0,w,d,.135,paving,wall,wall);
    for(let X=x;X<x+w-.25;X+=1.5)ground(X,y,.025,d,'#242b394a',.14);
    for(let Y=y+1.57;Y<y+d;Y+=1.57)ground(x,Y,w,.028,'#3e373042',.14);
    for(let i=0;i<w*d*.7;i++){
      let a=x+(rnd()*(w/1.5)|0)*1.5,b=y+(rnd()*(d/1.57)|0)*1.57;
      ground(a,b,min(1.5,w+x-a),min(1.57,d+y-b),rnd()>.63?'#675c4612':'#ffefc512',.142)
    }
  }
  function street(){
    const stripe=choose('#f7f4dd','#b3c8bd'),curb=choose('#f2e5cc','#718081');
    rectangle(0,0,900,680,night?gradient(0,190,'#142d44','#56657a','#efaa64'):gradient(0,200,'#6caed1','#bfd9d3','#ffefc6'));
    if(!night)for(let j=0;j<73;j++)oval(900*rnd(),120*rnd(),32*rnd()+15,4+rnd()*7,'#fffaec52');
    rectangle(0,103,900,577,night?gradient(104,566,'#455361','#283a42','#1d2f39'):gradient(103,565,'#8a9694','#6d7676','#545c5f'));
    for(let i=0;i<46;i++){
      const x=-6+rnd()*46,y=-5.2+10.4*rnd();
      ground(x,y,1+6*rnd(),.15*rnd(),i%2?'#1926350b':'#f7f1cd0b')
    }
    for(let y of [-3.55,0,3.55]){
      for(let j of [-.72,.72])for(let i=0;i<6;i++)ground(-10,y+j-.08-.042*i,49,.16+.08*i,'#10263406')
    }
    for(let y of [-1.73,1.73]){
      for(let x=4.75;x<46;x+=7.8)ground(x,y,3,.124,stripe);
      ground(-15,y,3.4,.124,stripe)
    }
    ground(-10,-5.32,65,.39,'#13182165');
    ground(-2.31,5.01,57,.34,'#19333050');
    sidewalk(-2.8,5.25,39,36);
    sidewalk(-8,-14.25,35,9);
    ground(-8,-5.58,35,.33,curb,.145);
    ground(-2.8,5.25,36,.29,curb,.145);
    ground(-2.8,5.25,.33,22,curb,.145);
    // The curb ramps and warning surfaces straddle the footpath center.
    for(let s of [-1,1]){
      const y=s*5.29;
      face([[-1.74,y,0],[1.74,y,0],[2.1,y+s*1.67,.146],[-2.1,y+s*1.67,.146]],choose('#dfdac7','#728284'));
      ground(-1.41,y,2.82,.68*s,night?'#b99449':'#efb548',.04);
      for(let j=0;j<19;j++)for(let i=0;i<5;i++)oval(...P(-1.33+j*.149,y+s*(.09+i*.12),.047),1.12,.77,'#7a531eab')
    }
    for(let i=0;i<14;i++)ground(-1.64,-5.06+i*.743,3.28,.434,stripe);
    for(let i=0;i<10;i++)ground(-9.98+i*.747,5.34,.438,2.52,stripe);
    ground(3.48,-5.02,.318,10.02,stripe);
    for(let y of [-4.87,4.87]){
      for(let n of [4.11,10.9,19.5,25.7]){
        ground(n,y-.177,.89,.354,'#263238');
        for(let j=0;j<9;j++)ground(n+.04+.092*j,y-.161,.04,.329,'#74807b')
      }
    }
    // Subtle surface wear, patch joints and a utility cover.
    for(let j=0;j<20;j++){
      const x=-8+32*rnd(),y=-4.6+9*rnd(),a=TAU*rnd(),p=[];
      for(let k=0;k<7;k++)p.push([x+k*.16*cos(a)+.08*rnd(),y+k*.16*sin(a)+.08*rnd()]);
      line(p,'#172b3a38',.89)
    }
    for(let [r,col] of [[.49,'#233134'],[.445,'#737871'],[.394,'#3c4746']]){
      let pts=[];for(let k=0;k<28;k++)pts.push([-3.96+r*cos(k*TAU/28),-2.38+r*sin(k*TAU/28)]);
      face(pts,col)
    }
    for(let i=-3;i<=3;i++){
      const h=.354*Math.sqrt(1-i*i/12);
      line([[-3.96-h,-2.38+i*.087],[-3.96+h,-2.38+i*.087]],'#87948b',1.8)
    }
    for(let k=0;k<41000;k++){
      let y=162+rnd()*434;
      rectangle(rnd()*900,y,.27+1.55*rnd(),.28+rnd()*.95,rnd()<.45?'#121f2420':'#fff4d91e')
    }
  }
  // Brick, limestone and cast-iron shopfronts, drawn on two projected walls.
  function shop(x,y,w,h,k){
    const d=11,stories=Math.ceil((h-4.8)/3.46);
    const trim=choose('#e7dcc4','#847f76'),shade=choose('#958b78','#394556');
    const wall=(night?['#574142','#766756','#34434d']:['#b86345','#d1a173','#836058'])[k];
    const side=choose(k===1?'#977355':'#803f32',k===1?'#5d5141':'#3b3438');
    const frame=choose('#224a42','#163137'),iron=choose('#244149','#182731');
    const canopy=choose(['#1c6954','#ac4430','#27667a'][k],['#194338','#75311d','#354b54'][k]);
    west(x,y,0,d,h,side);south(x,y,0,w,h,wall);
    // Alternating brick courses are visible above the storefronts.
    for(let z=4.03,i=0;z<h;z+=.19,i++){
      south(x,y,z,w,.017,'#ffe9ca38');
      if(k!==1)for(let a=x+(i%2)*.225;a<x+w-.05;a+=.45){
        if(rnd()<.44)south(a,y,z,min(.431,x+w-a),.168,rnd()<.48?'#5c251c25':'#eed7ab29');
        if(rnd()<.33)south(a,y,z,.019,.17,'#ffddad35')
      }
    }
    for(let z of [3.69,4.04,h-.55,h-.3,h]){
      const o=z<4?.12:.2;
      south(x,y,z-.16,w,.25,'#161a2b40');
      cuboid(x-o,y-o,z,w+o*2,d,.13,trim,trim,shade)
    }
    for(let j=0;j<w;j+=.61)cuboid(x+j,y-.18,h-.53,.3,.2,.19,trim,trim,shade);
    let n=Math.floor(w/2.35),unit=w/n;
    for(let j=0;j<stories;j++){
      let z=4.54+j*3.45;
      if(z+2.38>=h-.61)break;
      for(let i=0;i<n;i++){
        const X=x+unit*(i+.5),a=unit*.61;
        let glass=night&&rnd()<.53?gradient(...[P(X,y,z+2)[1],P(X,y,z)[1]],'#fcd481','#b57446'):choose('#2d5360','#1c3343');
        south(X-a/2-.08,y,z-.08,a+.16,2.4,shade);
        south(X-a/2,y,z,a,2.2,iron);south(X-a/2+.095,y,z+.1,a-.19,1.98,glass);
        south(X-a/2+.12,y,z+1.27,a-.24,.73,'#c4dfdf35');
        south(X-.03,y,z,.065,2.1,trim);south(X-a/2,y,z+1.23,a,.07,trim);
        for(let zz of [z-.11,z+2.14])cuboid(X-a/2-.18,y-.21,zz,a+.36,.3,.142,trim,trim,shade)
      }
      for(let a=1;a<9;a+=2.15){
        west(x,y+a,z,1.03,2.17,iron);west(x,y+a+.08,z+.1,.88,1.92,choose('#3b5864','#dca968'));
        west(x,y+a,z+1,1.05,.078,shade);west(x,y+a,z-.13,1.21,.14,trim)
      }
    }
    west(x,y,.11,d,3.64,frame);
    for(let j=0;j<4;j++)west(x,y+.47+2.51*j,.53,1.8,2.22,choose('#455960','#dba960'));
    south(x,y,.12,w,3.53,frame);
    for(let i=0;i<n;i++){
      let X=x+i*unit+.14,b=unit-.25;
      let z=i===1?.25:.5;
      const glass=night?gradient(P(X,y,2.96)[1],P(X,y,.25)[1],'#704630','#f9b85d','#a37446'):gradient(P(X,y,2.96)[1],P(X,y,.25)[1],'#213d49','#5b8687','#294a4b');
      south(X,y,z,b,3-z,glass);
      south(X,y,z,b,.076,trim);
      south(X,y,2.35,b,.075,frame);
      south(X+b*.48,y,z,.066,2.88-z,frame);
      face([[X+.06,y,2.04],[X+b*.65,y,.95],[X+b-.06,y,1.15],[X+b*.38,y,2.23]],'#d3ece32d');
      south(X-.16,y-.04,.16,.15,3.13,trim);
      if(i===1){
        south(X+.16,y,.94,.067,.47,'#e2b575');ground(X-.1,y-.7,b+.2,.68,'#324043',.18)
      }
      let px=P(X+b*.73,y,2.02);disk(...px,4,night?'#fff5b8':'#f7cc82');
      if(night)glow(...px,24,'#ffd77579')
    }
    for(let i=0;i<n;i++){
      let X=x+i*unit+.045,b=unit-.09;
      face([[X,y,3.52],[X+b,y,3.52],[X+b,y-1.02,2.71],[X,y-1.02,2.71]],canopy);
      face([[X,y,3.52],[X+b,y,3.52],[X+b,y-1.02,2.71],[X,y-1.02,2.71]],'#fcfbbc26');
      south(X,y-1.02,2.42,b,.292,canopy);
      south(X,y-1.02,2.41,b,.044,trim);
      for(let f of [.11,.16])face([[X+f,y,3.52],[X+f+.027,y,3.52],[X+f+.027,y-1.02,2.71],[X+f,y-1.02,2.71]],'#fbf0d2')
    }
    if(night)for(let a=x+2;a<=x+w;a+=3)glow(...P(a,y-1.3,.1),70,'#ffb24d4c')
  }
  function crown(x,y,h,r,k){
    const u=scale(x,y),[X,Y]=P(x,y,h),w=u*r*2.29;
    c.drawImage(parts[k%5].crown,X-w*.5,Y-w*.53,w,w*1.06)
  }
  function shadow(x,y,r,k,opacity=.37){
    const [X,Y]=P(x,y),u=scale(x,y)*r;
    c.save();c.globalAlpha=opacity;c.translate(X,Y);c.rotate(-.19);
    c.drawImage(parts[k%5].shade,-1.42*u,-.58*u,2.84*u,1.16*u);
    c.restore()
  }
  function tree(x,y,r,k){
    const u=scale(x,y),h=r*1.57+.6;
    const trunk=choose('#554539','#292c2c');
    const b=P(x,y,.1);oval(...b,u*.45,u*.18,'#20302493');
    for(let j=0;j<5;j++){
      let dx=-.8+j*.4;
      const v=[[x,y,.12],[x+.02,y,h*.32],[x+.29*dx,y,h*.57],[x+dx*r*.82,y+.22*sin(j*42),h*.81]];
      line(v,trunk,u*(j===2?.23:.105));
      if(j===2)line(v.map(([p,q,z])=>[p-.09,q,z]),'#e4bb873e',u*.065)
    }
    for(let [a,b,d,i] of [[-.47,-.14,.65,3],[.48,.06,.67,2],[.02,.4,.72,1],[.19,-.24,.67,0]])crown(x+r*a,y,h+r*b,r*d,k+i)
  }
  function lamp(x,y){
    const u=scale(x,y),dark=choose('#243c36','#1b272b'),pt=P(x,y,3.57);
    line([[x,y,.12],[x,y,3.37]],dark,u*.103);
    line([[x,y,.18],[x,y,.58]],dark,u*.218);
    for(let z of [.22,.66,2.94,3.17])oval(...P(x,y,z),u*.145,u*.061,dark);
    line([[x-.03,y,.72],[x-.03,y,3.1]],'#c8cdc053',1.4);
    oval(...pt,u*.215,u*.309,dark);oval(...pt,u*.162,u*.26,night?'#fff7b9':'#faf1ce');
    oval(pt[0],pt[1]-.298*u,u*.202,u*.057,dark);
    disk(pt[0],pt[1]-.38*u,u*.051,dark);
    if(night){glow(...pt,65,'#ffe48caa');glow(...P(x,y,.17),83,'#ffce6d6b')}
  }
  function planters(x,y){
    const u=scale(x,y);
    cuboid(x,y,.15,1.86,.67,.48,'#834631',choose('#ab6648','#6d4235'),'#7d3e2e');
    cuboid(x-.06,y-.065,.57,1.98,.8,.11,'#bcb9a3','#ded9c3','#ac9b82');
    for(let j=0;j<47;j++){
      let a=x+1.83*rnd(),b=y+.51*rnd(),z=.69+.3*rnd(),p=P(a,b,z);
      disk(...p,u*(.066+.17*rnd()),night?'#2b5347':j%2?'#4a753a':'#6a9042');
      if(j%3===0)disk(p[0]-2,p[1]-3,u*.069,['#f79342','#fff3c9','#d95631'][j%7%3])
    }
  }
  function bike(x,y){
    const ink=choose('#243335','#1a292c'),red=choose('#c74129','#eb9a5a');
    for(let X of [x-.56,x+.56]){
      const r=[];
      for(let j=0;j<=30;j++)r.push([X+.356*cos(j*TAU/30),y,.48+.356*sin(j*TAU/30)]);
      line(r,ink,2.5);
      for(let j=0;j<30;j+=4)line([[X,y,.48],r[j]],'#142b2c98',.63)
    }
    line([[x-.56,y,.48],[x-.16,y,.91],[x+.32,y,.91],[x+.56,y,.48],[x+.32,y,.91],[x,y,.46],[x-.56,y,.48]],red,2.8);
    line([[x,y,.46],[x-.19,y,1.02]],ink,2.5);
    line([[x-.3,y,1.04],[x-.11,y,1.05]],ink,4);
    line([[x+.16,y,1.04],[x+.3,y,1.07],[x+.46,y,.61]],ink,2.7)
  }
  function crossingPole(){
    const x=-2.32,y=6.26,u=scale(x,y),metal=choose('#384747','#253132');
    line([[x,y,.15],[x,y,5.27]],metal,u*.188);
    line([[x-.066,y,.19],[x-.066,y,5.24]],'#aababb',1.35);
    cuboid(x-.19,y-.2,.14,.38,.4,.74,'#757e7d',metal,'#253534');
    // A street-name blade, a pedestrian pushbutton and the back of a signal.
    const [xx,yy]=P(x,y,4.33);
    rectangle(xx-147,yy-15,184,34,'#1b302a6b',3);
    rectangle(xx-151,yy-18,184,34,'#f7efd6',3);
    rectangle(xx-149,yy-16,180,30,'#176445',2);
    text('W Kalamazoo Ave',xx-59,yy,20,'#fffae6','center',true);
    cuboid(x-.17,y-.3,2.02,.4,.3,.58,'#39483f','#273434','#49514b');
    south(x-.15,y-.315,2.05,.32,.5,'#111c1e');
    cuboid(x-.15,y-.2,1.1,.21,.15,.32,'#f8bd43','#ecac2b','#8b602f');
    disk(...P(x-.04,y-.21,1.26),2.4,'#3c4941')
  }
  function backdrop(){
    seed=47801;
    street();
    for(let i=0;i<8;i++){
      let x=-12+i*5,z=6+rnd()*9;
      south(x,30,0,5,z,night?'#394655':'#967c69');
      for(let b=1;b<z-1.6;b+=2.7)for(let j=0;j<3;j++)south(x+.49+j*1.54,30,b,.88,1.55,night?'#dba258':'#588090')
    }
    for(let i=0;i<6;i++)tree(-6+3*i,23,2.9+rnd()*1.5,4*i);
    for(let a of [[24,10,15,10,0],[12,10,12,13,1],[-1.1,10,13.1,11.8,0]])shop(...a);
    for(let [i,[x,y,r]] of [[-4,7.4,5.3],[3.6,6.14,4.6],[12.3,5.73,4.94],[21,6.1,4.9],[8,1.65,4.6],[-6,-3,4.9],[-2,-6,3.6],[8,-4.1,3.24]].entries())shadow(x,y,r,i,night?.31:.42);
    planters(14.61,6.27);planters(2.11,6.54);
    bike(8.24,6.3);bike(9.35,6.06);
    for(let x of [17.3,7.4,1.76])lamp(x,5.88);
    tree(26,6.4,3.52,2);tree(12.51,6.6,3.16,4);tree(4.88,6.54,2.94,3);
    cuboid(-7.2,12.7,.01,3.12,13,.145,choose('#bdbfb1','#546566'),'#777f75','#485755');
    ground(-7.01,12.89,2.74,12.69,choose('#73984e','#244338'),.16);
    tree(-5.12,15.17,3.12,0);

    // The near corner frames the view from above the sidewalk.

    crown(-5.98,-.3,6.42,1.56,2);
    crown(-6.36,-.48,5.31,1.71,0);
    crown(10,-2.51,5.8,2.2,4);
    crossingPole();
    if(night)rectangle(0,0,900,590,'#06254012')
  }
  function scenery(){
    const dpr=min(2,max(1,Math.ceil(c.getTransform().a)));
    if(!cache||cache.night!==night||cache.dpr!==dpr){
      const el=document.createElement('canvas');el.width=900*dpr;el.height=596*dpr;
      const previous=c;c=el.getContext('2d');c.scale(dpr,dpr);c.lineCap=c.lineJoin='round';
      const bank=journeyArt.crowns||(journeyArt.crowns={});
      parts=bank[night]||(bank[night]=makeFoliage(night));
      try{backdrop()}finally{c=previous}
      cache={night,dpr,el}
    }
    c.drawImage(cache.el,0,0,900,596)
  }
  // Compact crossover. Position x is the leading edge of the front bumper.
  function vehicle(x){
    if(x< -14||x>19.5)return;
    const u=scale(x+1.82,0),p=(a,b,z)=>P(x+a,b,z);
    const layer=(pts,col,edge,w)=>shape(pts.map(v=>p(...v)),col,edge,w);
    const detail=(pts,color,w)=>L(pts.map(v=>p(...v)),color,w*u);
    const door=(pts,col,Y=-.917)=>layer(pts.map(([a,z])=>[a,Y,z]),col);
    const fascia=(pts,col,X=.02)=>layer(pts.map(([b,z])=>[X,b,z]),col);
    const bridge=(a,b,z,Z,r,R,col)=>layer([[a,-r,z],[a,r,z],[b,R,Z],[b,-R,Z]],col);
    const body=choose('#256aa3','#285887'),dark=choose('#184f78','#193556'),bright=choose('#5299c7','#4d79a0');
    const glass=choose('#203946','#112833'),alloy=choose('#e6eeec','#b7cfcd');
    for(let [h,k] of [[.31,.096],[.16,.14],[.06,.25]]){
      layer([[-h,.84+h,0],[4.76+h,.87+h,0],[4.8+h,-.98-h,0],[-h,-.98-h,0]],'rgba(8,22,26,'+k+')')
    }
    if(night)for(let side of [-1,1]){
      const beam=c.createLinearGradient(...p(0,0,0),...p(-5.5,0,0));
      beam.addColorStop(0,'#fff5c964');beam.addColorStop(1,'#ffecbd00');
      layer([[0,.72*side+.16,0],[0,.72*side-.16,0],[-5.5,.72*side-1,0],[-5.5,.72*side+1,0]],beam)
    }
    for(let b of [-.78,.78])for(let ax of [.88,3.78]){
      const tire=[];for(let j=0;j<24;j++)tire.push([ax+.362*cos(TAU*j/24),b,.365+.366*sin(TAU*j/24)]);
      layer(tire,'#0b171b')
    }
    const bodySide=[[.05,.29],[.005,.64],[.16,.808],[1.12,.99],[1.88,1.573],[2.2,1.66],[3.59,1.655],[4.24,1.42],[4.53,.98],[4.61,.5],[4.46,.28]];
    door(bodySide,dark);
    door([[.07,.32],[.22,.72],[4.53,.86],[4.56,.43],[4.39,.22],[.25,.22]],body);
    door([[.2,.35],[4.45,.39],[4.4,.2],[.21,.21]],'#112633');
    detail([[.39,-.929,.343],[4.12,-.929,.381]],alloy,.024);
    // Upper glass and pillars taper inwards toward the roof.
    bridge(3.66,4.37,1.637,1.29,.755,.84,bright);
    bridge(1.93,3.69,1.644,1.642,.744,.76,bright);
    bridge(2.13,3.32,1.659,1.66,.614,.614,glass);
    bridge(2.16,3.26,1.676,1.677,.572,.57,night?'#1f4052':'#477688');
    for(let b of [-.705,.705])detail([[2.03,b,1.65],[2.21,b,1.704],[3.59,b,1.701],[3.74,b,1.61]],'#233840',.043);
    bridge(1.08,1.94,.972,1.644,.872,.746,bright);
    const windshield=gradient(p(1.85,0,1.61)[1],p(1.12,0,1)[1],night?'#304e64':'#86acca',glass,'#14242b');
    bridge(1.108,1.915,.998,1.63,.847,.727,glass);
    bridge(1.159,1.863,1.034,1.594,.817,.7,windshield);
    layer([[1.19,.23,1.055],[1.78,.69,1.54],[1.86,.49,1.6],[1.56,-.08,1.345]],'#b8e8f943');
    layer([[1.26,-.795,1.101],[1.87,-.59,1.601],[1.86,-.45,1.596],[1.21,-.706,1.065]],'#c2daed31');
    for(let a of [-.72,.03])detail([[1.153,a,1.034],[1.204,a+.63,1.062]],'#101f27',.025);
    const aft=[[1.21,.96],[1.966,1.586],[3.59,1.583],[4.113,1.329],[4.26,1.03]];
    const doorGlass=(points,paint)=>layer(points.map(([a,z])=>[a,-.916+.19*(z-.95),z]),paint);
    doorGlass(aft,'#12232a');
    for(let segment of [[[1.374,1.027],[1.996,1.524],[2.63,1.523],[2.58,1.013]],[[2.71,1.015],[2.77,1.525],[3.466,1.514],[3.561,1.034]],[[3.676,1.034],[3.573,1.526],[4.06,1.288],[4.18,1.084]]]){
      doorGlass(segment,gradient(p(2,-.8,1.56)[1],p(2,-.9,1)[1],choose('#76a1b3','#2a485a'),glass));
      doorGlass([segment[0],segment[1],segment[2]],'#deedf221')
    }
    detail([[1.23,-.928,.959],[4.26,-.901,1.026]],alloy,.038);
    for(let a of [1.47,2.65,3.72]){
      detail([[a,-.935,.974],[a-.084,-.945,.537],[a-.01,-.942,.37]],'#16314499',.025);
      if(a>1.8)detail([[a-.38,-.937,.859],[a-.173,-.937,.868]],alloy,.046)
    }
    detail([[.8,-.934,.743],[2.61,-.937,.73],[4.173,-.936,.829]],'#93d7ff75',.028);
    door([[4.55,.763],[4.16,.819],[4.07,.936],[4.504,.942]],'#dc573f');
    bridge(.116,1.124,.784,.991,.874,.91,bright);
    bridge(.14,.969,.793,.955,.712,.62,'#f6ffee1f');
    for(let b of [-1,1])detail([[.14,.56*b,.81],[.946,.707*b,.957],[1.12,.78*b,.993]],'#e2f2ff80',.019);
    fascia([[-.917,.337],[-.84,.78],[.855,.78],[.906,.33],[.7,.216],[-.73,.216]],body);
    fascia([[-.8,.24],[-.7,.43],[.7,.43],[.8,.24]],'#0b1d27');
    fascia([[-.553,.73],[.553,.73],[.41,.461],[-.406,.461]],'#132630');
    for(let i=0;i<4;i++){
      let r=.367+.04*i;detail([[.02,-r,.49+.061*i],[.02,r,.49+.061*i]],'#8b9698',.015)
    }
    fascia([[-.199,.318],[.199,.318],[.199,.453],[-.199,.453]],'#f5eccc');
    for(let side of [-1,1]){
      let a=side*.445,b=side*.828;
      fascia([[a,.742],[b,.743],[b,.622],[a,.59]],choose('#ecfbf9','#fff4bf'));
      fascia([[b,.745],[.902*side,.71],[.893*side,.615],[b,.623]],'#f5a746');
      fascia([[.594*side,.331],[.741*side,.322],[.721*side,.395],[.574*side,.393]],'#c6d4ce');
      if(night)glow(...p(.01,side*.74,.674),u*.77,'#fff4c5ad')
    }
    detail([[1.526,-.872,.957],[1.533,-1.058,1.013]],'#191e2e',.07);
    oval(...p(1.511,-1.052,1.039),u*.126,u*.083,bright);
    for(let ax of [.88,3.78]){
      const tire=(r,color,top=.374)=>{
        let points=[];
        for(let i=0;i<30;i++)points.push([ax+r*cos(TAU*i/30),-.959,top+r*sin(TAU*i/30)]);
        layer(points,color)
      };
      const arch=[];for(let i=0;i<=16;i++)arch.push([ax+.389*cos(pi*i/16),-.955,.382+.389*sin(pi*i/16)]);
      detail(arch,'#0b1b26',.079);
      tire(.364,'#1a2225');tire(.29,'#0a131b');tire(.235,alloy);tire(.194,'#425562');
      for(let i=0;i<5;i++){
        const theta=i*TAU/5+x/.364;
        detail([[ax,-.961,.37],[ax+.191*cos(theta),-.963,.37+.191*sin(theta)]],alloy,.044)
      }
      tire(.069,'#192e3b');tire(.041,alloy)
    }
  }
  // Heel-to-toe motion, with a brief planted phase in each step.
  function walker(y){
    let u=scale(0,y),base=.129*ease((abs(y)-5.13)/.67);
    let phase=(y+9.11)/1.47;
    let rise=.036*(1-cos(phase*2*TAU)),sway=.025*sin(phase*TAU);
    const Q=(a,b,z)=>P(a,y+b,z+base);
    const chest=choose('#d7612f','#bd4f30'),coat=choose('#ee783c','#f37c45');
    const denim=choose('#273f51','#1c3041'),shoe='#f2e8d3',skin=choose('#af6a48','#905339');
    const trace=(pts,col,w)=>L(pts.map(p=>Q(...p)),col,u*w);
    const bead=(a,b,z,r,col,k=1)=>oval(...Q(a,b,z),r*u,r*u*k,col);
    const H=1+rise;
    // Cast shadow extends across the painted crossing.
    trace([[0,0,.02],[.41,-.15,.02],[.81,-.24,.02]],'#111d2e50',.27);
    bead(.94,-.31,.016,.157,'#0f24324a',.49);
    for(let s of [1,-1]){
      let f=(phase+(s<0?.5:0))%1,k=clamp((f-.5)*2);
      let back=.368-1.473*f+1.473*ease(k),z=.126*sin(k*pi);
      let x=s*.102;
      let shoeZ=z+.053;
      bead(x,back+.02,.015,.121,'#1625288c',.45);
      trace([[x,back-.06,shoeZ],[x,back+.141,shoeZ]],'#1f2e33',.11);
      trace([[x,back-.065,shoeZ-.025],[x,back+.143,shoeZ-.025]],shoe,.049);
      let knee=back*.41+.075+.175*sin(k*pi);
      trace([[x+sway,.02,H-.17],[x,knee,.449+z*.51],[x,back,.11+z]],s<0?denim:'#182f3b',.131);
      trace([[x-.046,knee,.446+z*.53],[x-.046,back,.153+z]],'#66788b',.036)
    }
    const arm=s=>{
      let xd=s*.23+sway,sw=-s*.304*cos(phase*TAU);
      trace([[xd*.76,.058,H+.373],[xd,sw*.46-.032,H+.142],[xd,sw+.105,H+.018+.54*sw*sw]],s>0?chest:coat,.12);
      bead(xd,sw+.119,H+.012+.54*sw*sw,.064,skin,1.16)
    };
    arm(1);
    trace([[sway,-.02,H-.115],[sway,.071,H+.286]],chest,.354);
    trace([[sway-.052,-.05,H-.138],[sway-.049,.065,H+.32]],coat,.301);
    bead(sway,.086,H+.384,.22,chest,.61);
    bead(sway,.129,H+.551,.137,skin,1.23);
    bead(sway,.112,H+.633,.15,'#392c26',.97);
    bead(sway-.034,.063,H+.625,.127,'#493028',.86);
    bead(sway-.12,.161,H+.555,.031,skin,1.28);
    trace([[sway-.178,.018,H+.374],[sway-.117,-.197,H+.289]],'#192d35',.048);
    trace([[sway+.14,.044,H+.372],[sway+.088,-.178,H+.217]],'#18353c',.045);
    const patch=(a,b,z,w,h,col)=>{
      const p=Q(a,b,z);rectangle(p[0]-u*w/2,p[1]-u*h/2,u*w,u*h,col,.062*u)
    };
    patch(sway,-.147,H+.077,.335,.454,'#1a3840');
    patch(sway+.02,-.194,H+.1,.279,.368,'#236451');
    patch(sway,-.225,H+.044,.283,.171,'#16443e');
    trace([[sway-.108,-.219,H+.106],[sway+.108,-.219,H+.106]],'#eab757',.027);
    arm(-1)
  }
  const clamp=x=>max(0,min(1,x));
  function groundMark(r,color,w){
    const points=[];for(let i=0;i<=48;i++)points.push(P(r*cos(i*TAU/48),r*sin(i*TAU/48)));
    L(points,color,w)
  }
  function groundTrace(points,color){
    L(points,'#102a2ecd',8.4);L(points,color,4.6);
    for(let i=1;i<points.length;i+=3){
      disk(...points[i],3.9,'#153b39');disk(...points[i],2.34,color)
    }
  }
  const clear=3.4,first=8.9,cycle=20.4;
  function actors(u,gap){
    // The shared point is (0,0). A walking point and the leading edge
    // of the vehicle pass it at clear and clear+gap, respectively.
    const elapsed=Math.round((u-clear)*1e7)/1e7,timeLeft=gap-elapsed;
    const personY=elapsed*1.653;
    const x=3.5*timeLeft/(1+.058*max(0,timeLeft)+.005*max(0,timeLeft)**2);
    if(u<0){vehicle(x);walker(personY);return}
    const aqua='#71fbea',gold='#ffbf54';
    const walking=[];
    let end=min(5.83,personY);
    for(let i=0;i<=18;i++)walking.push(P(0,mix(-5.1,end,i/18),.04));
    if(end> -5.1)groundTrace(walking,aqua);
    const points=[];
    for(let i=0;i<=28;i++)points.push(P(mix(20,x,i/28),0,.024));
    groundTrace(points,gold);
    const color=elapsed<0?'#fff4cd':timeLeft>0?aqua:gold;
    groundMark(.61,'#143633',9);
    groundMark(.61,color,4.7);
    const wave=(u*.89)%1;
    c.save();c.globalAlpha=(1-wave)*.8;groundMark(.63+.38*wave,color,3.3);c.restore();
    disk(...P(0,0),7.6,'#16332b');disk(...P(0,0),4,color);
    if(personY>=0&&personY<8.48){c.save();c.globalAlpha=1-ease((personY-7.2)/1.28);walker(personY);c.restore()}
    vehicle(x);
    if(personY<0)walker(personY)
  }
  function meter(u,gap){
    const started=u+1e-8>=clear,elapsed=Math.round(1e7*max(0,min(gap,u-clear)))/1e7,finished=elapsed>=gap,live=started&&!finished;
    const lime='#a5f5db',gold='#ffc060',paper='#fff3d8';
    rectangle(0,574,900,106,night?'#0a2823':'#0e382c');
    const label=finished?'Vehicle reaches the point':live?'Pedestrian clears the point':'Approaching the point';
    const tone=finished?gold:live?lime:paper;
    text('Post-encroachment time',32,607,23,'#c1deca');
    text(label,32,644,29,paper,'left',true);
    const x=457,w=193,y=630;
    L([[x,y],[x+w,y]],'#416759',5);
    L([[x,y],[x+w*elapsed/gap,y]],tone,5);
    disk(x,y,9,started?lime:'#728d7e');disk(x+w,y,9,finished?gold:'#728d7e');
    text('Start',x,y-25,20,started?lime:'#c1d4c8','center',true);
    text('Stop',x+w,y-25,20,finished?gold:'#c1d4c8','center',true);
    text(elapsed.toFixed(1)+' s',861,627,57,tone,'right',true);
    rectangle(25,23,176,43,'#0e382cf0',8);disk(48,45,5.6,'#eebe62');
    text('Illustration',66,45,23,paper,'left',true)
  }
  registry.crossing=function(g,t,art){
    c=g;night=!!art.night;c.save();c.lineJoin=c.lineCap='round';
    c.beginPath();c.rect(0,0,900,680);c.clip();
    const time=t%cycle,early=time<first,gap=early?1.2:3.8;
    const u=early?time:time-first,duration=early?first:cycle-first;
    scenery();c.save();
    c.globalAlpha=1-ease((u-duration+1.18)/1.01);
    actors(u,gap);c.restore();
    // The next example walks into frame before the clock resets.
    if(u>duration-1.04){
      c.save();c.globalAlpha=ease((u-duration+1.04)/.83);
      actors(u-duration,early?3.8:1.2);c.restore()
    }
    meter(u,gap);c.restore()
  }
})();
