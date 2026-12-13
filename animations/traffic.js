/* Journey animation studies. All moving trajectories, camera placements
   and signal sequences are illustrations. Reported values use the local
   SPR-1774 report, intersection audit and ITE poster cited in Sources.md. */
(() => {
  'use strict';
  const options=window.options||(window.options=Object.create(null));
  const {PI,cos,sin,atan2,max,min,hypot,abs,sqrt}=Math,T=2*PI;
  const clamp=x=>max(0,min(1,x)),mod=(x,n)=>(x%n+n)%n,lerp=(a,b,k)=>a+(b-a)*k;
  function ease(x){x=clamp(x);return x*x*(3-2*x)}
  const ink='#103a2d',moss='#246845',cream='#fff2ce',paper='#f8eacd',lime='#ceef76',sky='#8ae4e3',amber='#ffbe54';
  const colors=['#236e9b','#e7e4d3','#d15a30','#569292','#d8a541','#496378','#b05c51','#c9cfbf'];
  let c,t,A,seed,dust,night;
  const shade=(day,dusk)=>night?dusk:day;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function wrap(name,note,duration,preview,paint){
    return {name,note,duration,preview,draw(g,s,a){
      c=g;t=mod(s,duration);A=a;night=a.night;seed=1299;c.save();c.lineJoin=c.lineCap='round';
      try{
        c.beginPath();c.rect(0,0,900,680);c.clip();
        paint()
      }finally{c.restore()}
    }}
  }
  const chapter=(key,i)=>()=>window.scenes[key].draw(c,t,i,A);
  function shape(pts,fill,line,w=1){
    c.beginPath();for(let i=0;i<pts.length;i++)c[i?'lineTo':'moveTo'](...pts[i]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
  }
  const line=(ps,color,w=1)=>shape(ps,null,color,w);
  function rect(x,y,w,h,color,r=0){
    c.fillStyle=color;
    if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)
  }
  function dot(x,y,r,color,ry=r){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,0,0,T);c.fill()
  }
  function ring(x,y,r,col,w=2){
    c.beginPath();c.arc(x,y,r,0,T);c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function glow(x,y,r,color){
    let a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00');dot(x,y,r,a)
  }
  function gradient(y,z,...colors){
    const a=c.createLinearGradient(0,y,0,z);colors.forEach((k,i)=>a.addColorStop(i/(colors.length-1),k));return a
  }
  function txt(str,x,y,size,col=ink,align='left',bold=false){
    c.font=(bold?'bold ':'')+size+'px Cambria,serif';c.textBaseline='middle';c.textAlign=align;c.fillStyle=col;c.fillText(str,x,y)
  }
  function tag(str,x,y,col=ink,size=22,fg=cream){
    c.font='bold '+size+'px Cambria,serif';const w=Math.ceil(c.measureText(str).width)+30;
    rect(x-w/2+1,y-17,w,40,'#0a211f40',7);rect(x-w/2,y-20,w,40,col,7);
    txt(str,x,y+1,size,fg,'center',true)
  }
  function local(x,y,a,fn){c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
  function clip(x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip()}
  function texture(x=0,y=0,w=900,h=680){
    if(!dust){
      dust=document.createElement('canvas');dust.width=dust.height=168;
      const q=dust.getContext('2d'),prev=seed;seed=8891;
      for(let i=0;i<7100;i++){
        q.fillStyle=i%2?'#17302e1e':'#fff7d926';q.fillRect(random()*168,random()*168,.5+random(),.5+.7*random())
      }
      seed=prev
    }
    c.save();if(night)c.globalAlpha*=.42;
    rect(x,y,w,h,c.createPattern(dust,'repeat'));c.restore()
  }
  function strip(head,detail,number='',tone=lime){
    rect(0,575,900,105,night?'#10372f':ink);
    txt(head,30,609,29,cream,'left',true);
    txt(detail,30,648,22,'#dcead6');
    if(number)txt(number,867,628,38,tone,'right',true)
  }
  // Small pinhole camera. All road plans, wheel rims, and moving objects
  // are drawn in metres, then projected once into the requested view.
  let C,S,alt,up,D,F,px,py,cx,cy,eyeX,eyeY,items,lensX,lensY,lensZ;
  function view(az,pitch,dist,f,x=0,y=0,X=450,Y=312,sx=1,sy=1,h=0){
    C=cos(az);S=sin(az);alt=sin(pitch);up=cos(pitch);D=dist;F=f;px=x;py=y;cx=X;cy=Y;
    lensX=sx;lensY=sy;lensZ=h;
    eyeX=x-dist*S*up/sx;eyeY=y-dist*C*up/sy;items=[]
  }
  const depth=(x,y,z=0)=>D+((x-px)*lensX*S+(y-py)*lensY*C)*up-(z-lensZ)*alt;
  const unit=(x,y,z=0)=>F/max(1,depth(x,y,z));
  function P(x,y,z=0){
    let u=unit(x,y,z);x=(x-px)*lensX;y=(y-py)*lensY;z-=lensZ;
    return [cx+u*(C*x-S*y),cy-u*((S*x+C*y)*alt+z*up)]
  }
  function face(pts,col,stroke,w){
    let list=pts;
    if(col&&pts.some(p=>depth(...p)<1.1)){
      list=[];let a=pts[pts.length-1],d=depth(...a);
      for(let b of pts){
        const e=depth(...b);
        if((d<1.1)!==(e<1.1)){
          const k=(1.1-d)/(e-d);
          list.push([lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2]||0,b[2]||0,k)])
        }
        if(e>=1.1)list.push(b);
        a=b;d=e
      }
      if(!list.length)return
    }
    shape(list.map(p=>P(...p)),col,stroke,w)
  }
  const wire=(pts,col,w=1)=>face(pts,null,col,w);
  const ground=(x,y,w,d,col,z=0)=>face([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],col);
  const south=(x,y,w,h,z,col)=>face([[x,y,z],[x+w,y,z],[x+w,y,z+h],[x,y,z+h]],col);
  const wall=(x,y,d,h,z,col)=>face([[x,y,z],[x,y+d,z],[x,y+d,z+h],[x,y,z+h]],col);
  function block(x,y,w,d,h,col,a,b,z=0){
    if(x>eyeX||x+w<eyeX)wall(x>eyeX?x:x+w,y,d,h,z,b||a);
    if(y>eyeY||y+d<eyeY)south(x,y>eyeY?y:y+d,w,h,z,a);
    ground(x,y,w,d,col,z+h)
  }
  const arc=(x,y,r,z=0,lo=0,hi=T,n=44)=>Array.from({length:n+1},(_,i)=>[x+r*cos(lerp(lo,hi,i/n)),y+r*sin(lerp(lo,hi,i/n)),z]);
  function place(x,y,fn,bias=0){
    if(depth(x,y)<3)return;
    let p=P(x,y),h=unit(x,y);
    if(p[0]<-8*h||p[0]>900+8*h||p[1]<-9*h||p[1]>680+19*h)return;
    items.push([(x-px)*lensX*S+(y-py)*lensY*C+bias,fn])
  }
  function paintItems(){
    items.sort((a,b)=>b[0]-a[0]);for(let [,fn] of items)fn();items.length=0
  }
  function foliage(){
    const bank=journeyArt.crowns||(journeyArt.crowns={});
    return bank[night]||(bank[night]=makeFoliage(night))
  }
  function tree(x,y,r,i){
    const q=depth(x,y),u=unit(x,y);
    if(q<max(6,r*1.85))return;
    const [X,Y]=P(x,y);if(X<-r*u*2||X>900+r*u*2||Y>680+u*r*3.4)return;
    const part=foliage()[abs(i)%5];
    c.save();c.globalAlpha=.56;c.translate(X+r*u*.45,Y+r*u*.2);c.rotate(-.08);
    c.drawImage(part.shade,-r*u*1.41,-r*u*(.16+alt),r*u*2.82,r*u*(.32+alt*2));c.restore();
    place(x,y,()=>{
      const h=1.5*r+.65;
      wire([[x,y,.05],[x-.06,y,h*.85]],'#544436',max(.7,u*r*.085));
      for(let j of [-1,1])wire([[x,y,h*.35],[x+j*.42*r,y+.13,h*.74]],'#4d473b',max(.5,u*r*.046));
      const [a,b]=P(x,y,h),w=unit(x,y,h)*r*2.22;
      c.drawImage(part.crown,a-w*.5,b-w*.49,w,w)
    })
  }
  function background(){
    const horizon=cy-F*alt/max(.001,up);
    const sky=night?gradient(0,max(142,horizon),'#0b2136','#344f60','#b57857'):
      gradient(0,max(152,horizon),'#70b3cc','#daeacc','#fbefca');
    rect(0,0,900,680,sky);
    const saved=seed;
    if(horizon> -130){
      if(night)for(let j=0;j<70;j++)dot(random()*900,random()*max(43,horizon),.44+random()*.89,'#fffadac9');
      else for(let j=0;j<46;j++)dot(random()*900,random()*max(43,horizon),20+random()*38,'#fffbef3b',5+random()*12);
      for(let j=0;j<60;j++)dot(j*16,horizon+29,16+random()*32,j%3?shade('#577e63','#183c33'):shade('#659063','#28503e'))
    }
    seed=saved;
    rect(0,max(0,horizon+17),900,680,shade('#8ba868','#224636'))
  }
  function arrow(x,y,a,sz=1){
    const r=cos(a),s=sin(a);
    face([[-1,-.122],[.35,-.122],[.35,-.43],[1.12,0],[.35,.43],[.35,.122],[-1,.122]].map(([u,v])=>[x+sz*(u*r-v*s),y+sz*(u*s+v*r),.015]),shade('#fff9e3','#c1d4cc'))
  }
  function lightPool(x,y,r,col){
    const [X,Y]=P(x,y),u=unit(x,y);
    if(X< -r*u||X>900+r*u||Y< -r*u||Y>680+r*u)return;
    c.save();c.translate(X,Y);c.scale(1,max(.28,alt));
    glow(0,0,r*u,col);c.restore()
  }
  function lamp(x,y){
    if(night)lightPool(x,y,6.5,'#ffbb4e88');
    place(x,y,()=>{
      const u=unit(x,y),a=P(x,y,3.5);
      wire([[x,y,.05],[x,y,3.5]],'#284039',u*.114);wire([[x,y,.08],[x,y,.64]],'#1f3431',u*.209);
      dot(...a,u*.22,'#2b403a',u*.314);dot(...a,u*.166,'#fff0c5',u*.245);dot(a[0],a[1]-u*.3,u*.08,'#203832');
      if(night){
        glow(...a,u*1.8,'#ffb834ad');glow(...a,u*.55,'#ffda75eb');
        dot(...a,u*.17,'#fff5b6',u*.205)
      }
    })
  }
  function person(x,y,angle,col,phase,h=1.73){
    place(x,y,()=>{
      const pt=P(x,y,.09),u=unit(x,y),k=max(.43,up);
      dot(pt[0]+u*.19,pt[1]+u*.11,u*.41,'#18312545',u*.154);
      if(alt>.939){
        for(let j of [-1,1])dot(pt[0]+u*(.113*j+.17*sin(phase)*cos(angle)*j),pt[1]-u*.17*sin(phase)*sin(angle)*j,u*.088,'#193638');
        dot(...pt,u*.265,col,u*.207);dot(pt[0],pt[1]-u*.05,u*.164,'#492d26')
      }else A.person(...pt,-angle,u*h*k,col,phase)
    })
  }
  function car(x,y,angle,color,len=4.56){
    const r=cos(angle),s=sin(angle),k=len/4.56;
    if(depth(x,y)<4.15)return;
    place(x,y,()=>{
      const p=(a,b,h=0)=>P(x+k*(a*r-b*s),y+k*(a*s+b*r),h*k);
      const side=(eyeY-y)*r-(eyeX-x)*s>0?1:-1,front=(eyeX-x)*r+(eyeY-y)*s>0?1:-1;
      const q=(pts,col,stroke,w)=>shape(pts.map(a=>p(...a)),col,stroke,w);
      const cross=(a,b,d,h,col)=>q([[a,-d,b],[a,d,b],[a,d,h],[a,-d,h]],col);
      const roof=(a,b,z,h,d,l,col)=>q([[a,-d,z],[a,d,z],[b,l,h],[b,-l,h]],col);
      const door=(pts,col,b=.947)=>q(pts.map(([a,h])=>[a,b*side,h]),col);
      const u=unit(x,y)*k;
      if(night&&depth(x+7*r*k,y+7*s*k)>2){
        for(let side of [-1,1]){
          const near=p(2.14,side*.65,.05),far=p(7.2,side*.96,.05);
          const cone=c.createLinearGradient(...near,...far);
          cone.addColorStop(0,'#fff4bf87');cone.addColorStop(1,'#fff0a300');
          shape([p(2.1,side*.65-.19,.05),p(7.2,side*.96-1.51,.05),
            p(7.2,side*.96+1.51,.05),p(2.1,side*.65+.19,.05)],cone)
        }
      }
      roof(-2.43,2.4,.01,.01,1.08,1.08,'#0d1c244b');roof(-2.33,2.3,.02,.02,.991,.991,'#0d18249c');
      const body=[[-2.26,.24],[2.245,.24],[2.235,.72],[1.92,.855],[1.16,.958],[.42,1.52],[-1.05,1.56],[-1.91,.996],[-2.26,.86]];
      door(body,color);door(body,'#09283237');
      for(let j of [-1,1]){
        for(let [d,col] of [[.375,'#102127'],[.255,'#050f1a'],[.187,'#b4c6cc'],[.105,'#384c50'],[.042,'#f9ebd5']]){
          let pts=[];for(let i=0;i<14;i++)pts.push([1.413*j+d*cos(T*i/14),.366+d*sin(T*i/14)]);
          door(pts,col,.964)
        }
      }
      for(let ps of [[[-1.72,.963],[-1.03,1.461],[-.42,1.453],[-.42,.949]],[[-.325,.949],[-.324,1.447],[.38,1.454],[1.052,.959]]]){
        q(ps.map(([a,z])=>[a,side*(.94-.3*(z-.94)),z]),'#244657');
        q(ps.slice(0,3).map(([a,z])=>[a,side*(.94-.3*(z-.94)),z]),'#b4d9dd47')
      }
      line([p(-1.74,side*.95,.927),p(1.73,side*.95,.907)],'#fff7da83',max(.52,u*.024));
      line([p(-.37,side*.951,.931),p(-.36,side*.956,.33)],'#18313b7a',max(.4,u*.021));
      const b=2.257*front;
      cross(b,.227,.922,.767,color);cross(b,.229,.88,.377,'#18344370');
      if(front>0)cross(b,.41,.49,.691,'#152c37');
      cross(b,.246,.226,.418,'#ffeccb');
      for(let j of [-1,1]){
        const v=j*.608;
        q([[b,v,.556],[b,j*.897,.583],[b,j*.89,.741],[b,v,.699]],front>0?'#fffee5':'#fb583e')
      }
      roof(1.13,2.25,.966,.76,.927,.896,color);
      roof(1.13,2.25,.976,.77,.88,.819,'#f5f8dd54');
      roof(-2.261,-1.91,.762,.99,.93,.91,color);
      if(front>0||alt>.56){
        roof(.431,1.161,1.53,.959,.761,.91,color);roof(.47,1.118,1.496,1,.713,.852,'#23414e');
        roof(.52,.704,1.47,1.321,.704,.72,'#8ac4db80')
      }
      if(front<0||alt>.56){
        roof(-1.934,-1.04,.981,1.553,.92,.757,color);
        roof(-1.829,-1.096,1.041,1.494,.84,.709,'#244456')
      }
      roof(-1.063,.437,1.559,1.536,.78,.763,color);roof(-1.013,.41,1.576,1.545,.72,.723,'#ffffe144');
      dot(...p(.699,side*1.008,1.005),u*.11,color,u*.068);
      if(night)for(let j of [-1,1]){
        const frontLight=p(2.245,j*.722,.769),tail=p(-2.245,j*.718,.782);
        if(front>0||alt>.54){
          glow(...frontLight,.64*u,'#ffdf87cc');dot(...frontLight,.113*u,'#fff7ca')
        }
        if(front<0||alt>.54){
          glow(...tail,.44*u,'#ff4428a8');dot(...tail,.088*u,'#ff6544')
        }
      }
    })
  }
  function barrel(x,y){
    place(x,y,()=>{
      const u=unit(x,y);
      ground(x-.27,y-.27,.55,.55,'#233335',.05);
      for(let i=0;i<4;i++)wire([[x,y,.08+i*.214],[x,y,.29+i*.214]],i%2?'#fff0df':'#ee6d2b',u*(.45-i*.028));
      dot(...P(x,y,.98),u*.206,'#f27f28',u*(.057+.14*alt))
    })
  }
  function freeway(work=false){
    background();const pale=shade('#f9f3dc','#c8d8d4');
    for(let X of [0,14.9]){
      ground(X-5.7,-22,11.3,252,shade('#757f7b','#3e4c50'));ground(X-4.04,-22,8.08,252,shade('#636f70','#273944'));
      for(let x of [-3.677,3.578])ground(X+x,-22,.121,252,x*(!X?1:-1)>0?'#f6ce64':pale);
      for(let j=-3;j<24;j++)ground(X-.071,j*8.62,.142,3.27,pale);
      for(let x of [-2.61,-1.05,1.05,2.61])ground(X+x-.12,-22,.24,252,'#1d302910');
      for(let j=-2;j<12;j++)ground(X-5.5,9.2*j,11,.034,'#1e292b55')
    }
    for(let j=0;j<10;j++){
      const x=-6.81-j*.14;
      ground(x,-20,.17,210,j%2?shade('#768c48','#33573d'):shade('#75994f','#2a4736'))
    }
    texture(0,max(0,cy-F*alt/max(.01,up)+17),900,620);
    for(let k=0;k<2;k++)for(let j=0;j<28;j++){
      const yy=127-5.16*j,x=k?23+random()*2:-10-2.7*random();
      const r=2.3+random()*2.03;
      if(work&&!k&&yy<26){if(yy>10.6)tree(x-4.9,yy,r*.73,j+k);else if(yy>3.1)tree(x-7.6,yy,r*.6,j+k)}
      else tree(x,yy,r,j+k)
    }
    for(let i=-2;i<15;i++){
      const Y=7.84*i;
      place(7.1,Y,()=>wire([[7.1,Y,.05],[7.1,Y,.82]],'#5e685e',max(.4,unit(7.1,Y)*.094)))
    }
    for(let z of [.49,.72])wire([[7.1,-15,z],[7.1,148,z]],'#354a45aa',1.34);
    for(let i=0;i<15;i++){
      let y=mod(t*6.33+i*13.45,201.75)-18;
      car(13.2,y,PI/2,colors[i%8]);
      car(16.72,y+4,PI/2,colors[(i*3+5)%8])
    }
  }
  function rectify(){
    const tilt=ease((t-3.2)/3.4)-ease((t-10.55)/3.35);
    view(.242*(1-tilt),lerp(.258,PI/2,tilt),lerp(21.1,31.74,tilt),754,0,0,425,311);
    freeway();
    for(let i=0;i<15;i++){
      const y=mod(15.3-5.9*t+10.6*i+16,159)-16;
      car(-1.85,y,-PI/2,colors[mod(7-i,8)]);
      car(1.8,y+5.42,-PI/2,colors[(i*3+1)%8])
    }
    for(let j=-14;j<37;j+=4.6)barrel(-4.62,j);
    const p=[[-3.62,-8.45],[3.62,-8.45],[3.62,8.45],[-3.62,8.45]];
    face(p,'#1dc5912c','#8affdf',2.8);
    for(let j=1;j<6;j++)wire([[-3.62,-8.45+j*16.9/6],[3.62,-8.45+j*16.9/6]],'#c6fff7ba',2);
    paintItems();
    for(let [i,pos] of p.entries()){
      const [x,y]=P(...pos);
      const w=1-mod(t-.205*i,2.4)/2.4;
      c.save();c.globalAlpha=w;ring(x,y,18+14*(1-w),amber,3);c.restore();
      dot(x,y,15,ink);ring(x,y,15,amber,2.7);txt(i+1,x,y+1,20,cream,'center',true)
    }
    strip(tilt>.84?'A view from above':'Four points on the road',tilt>.84?'The same road intervals now appear evenly spaced.':'Known positions connect the camera picture to distances on the road.')
  }
  function excavator(x,y){
    const u=unit(x,y);
    for(let d of [-.95,.95]){
      block(x+d-.29,y-1.72,.57,3.48,.53,'#303b38','#1e2d2d','#1d2627');
      for(let j=0;j<10;j++)ground(x+d-.28,y-1.66+j*.345,.54,.063,'#4a5855',.54)
    }
    block(x-1.16,y-1.31,2.32,2.93,.89,'#ffb32c','#c57919','#d1821c',.59);
    block(x-.94,y-.96,1.22,1.6,1.68,'#ffcf69','#d6791a','#eaa630',1.51);
    wall(x-.95,y-.86,1.32,.96,2.06,'#26444d');south(x-.82,y-.98,1,.99,2.04,'#36545b');
    wall(x-.965,y-.26,.084,1.01,2.05,'#c78214');
    const p=ease(.5+.5*sin(t*.99)),a=[x+.65,y-.32,1.41],b=[x+.91,y-1.49,4.3+p*.5],d=[x+.76,y-3.52,3.3+p],e=[x+.5,y-4.32+p,1.24*p+.48];
    for(let [color,w] of [['#7a531b',.412],['#f1a217',.32],['#ffcb48',.077]])wire([a,b,d,e],color,u*w);
    const foot=[x+.38,y-1.12,1.39],mid=[x+.68,y-1.93,3.94+p*.54];
    wire([foot,mid],'#3c4540',u*.127);wire([foot,mid],'#d9dccf',u*.047);
    for(let pt of [a,b,d,e])dot(...P(...pt),u*.091,'#28382e');
    const [xx,yy,z]=e;
    block(xx-.48,yy-.38,1.07,.74,.48,'#45362e','#342d2a','#64452d',z-.38);
    dot(...P(x-.21,y+.16,3.34),u*.119,cos(7*t)>.15?'#ffc74a':'#db6320')
  }
  function merge(){
    view(.918,.536,34,735,.49,1.1,468,304);
    freeway(true);
    ground(-4.37,-25,4.2,28.1,shade('#ba9361','#69523c'));
    for(let k=0;k<1400;k++){
      let x=-4.35+random()*4.09,y=-18+21*random();
      ground(x,y,.08+random()*.09,.08+random()*.24,random()<.55?shade('#e9c47884','#e7b35d50'):'#61452e55')
    }
    for(let i=0;i<24;i++){
      let y=22-1.86*i;
      barrel(y<3?-.118:-.118-3.94*ease((y-3)/18),y)
    }
    for(let j=0;j<15;j++){
      let y=mod(28.12-6.04*t+8.77*j,131.55)-22;
      const shift=v=>j%2?1.8:-1.8+3.62*(1-ease((v-5.7)/18));
      car(shift(y),y,atan2(-1,shift(y-.5)-shift(y+.5)),colors[(j+1)%8])
    }
    if(night){
      lightPool(-2.2,-4.42,7.68,'#ffc96fb5');
      lightPool(-1.8,.46,6.7,'#ffb44c8a');
      place(-4.95,-2.13,()=>{
        const x=-4.95,y=-2.13,u=unit(x,y);
        wire([[x,y,0],[x,y,4.48]],'#283938',u*.116);
        for(let j of [-1,1]){
          const [X,Y]=P(x+j*.36,y,4.58);
          rect(X-u*.32,Y-u*.23,u*.64,u*.46,'#203130',.04*u);
          glow(X,Y,2.4*u,'#ffe09581');rect(X-u*.25,Y-u*.17,u*.5,u*.34,'#fff9ce')
        }
      })
    }
    place(-2.15,.86,()=>excavator(-2.15,.86));
    for(let [i,x,y] of [[0,-2.83,-5.71],[1,-1.65,-6.38]]){
      person(x,y,.53,'#ff9d30',sin(t*1.41+i)*.36);
      place(x,y,()=>dot(...P(x,y,1.76),unit(x,y)*.144,'#ffd955'),-.01)
    }
    place(-5.6,12,()=>{
      const x=-5.6,y=12;
      for(let a of [x-.85,x+.85])wire([[a,y,.047],[a,y,2.07]],'#40534b',3.7);
      south(x-1.46,y,2.92,1.51,1.28,'#172723');
      for(let i=0;i<8;i++){
        const on=i<mod(t*8,11);
        dot(...P(x-1.04+.3*i,y,2.05),3.64,on?'#ffd25d':'#936728')
      }
      for(let s of [-1,1])for(let i=1;i<4;i++)dot(...P(x+1.04-.17*i,y,2.05+s*.15*i),3.65,'#ffc141')
    });
    paintItems();
    strip('Merging before a lane closure','Drivers move into the open lane before they reach the construction crew.')
  }
  // Lakeville. Kenwood runs north and south. The two proposed slips are
  // southbound to westbound and eastbound to southbound, as on the poster.
  function frame(i,x,y,z=0){
    return [[x,y,z],[-y,x,z],[-x,-y,z],[y,-x,z]][i]
  }
  const plans=new Map();
  function align(i,lane){
    let name=i*10+lane;if(plans.has(name))return plans.get(name);
    const side=lane===2,y=2.92+3.3*lane,pts=[];
    function curve(a,b,d){
      const v=pts[pts.length-1];
      for(let k=1;k<=34;k++){
        let f=k/34,s=1-f;
        pts.push([0,1].map(j=>v[j]*s*s*s+3*a[j]*s*s*f+3*b[j]*f*f*s+d[j]*f*f*f))
      }
    }
    if(side){
      pts.push([70,9.58],[37,9.58]);
      curve([21,9.58],[9.58,21],[9.58,37]);pts.push([9.58,70])
    }else{
      const rho=a=>12.34+lane*3.77+(i%2?-1:1)*.73*sin(a*2);
      let p=a=>[rho(a)*cos(a),rho(a)*sin(a)];
      pts.push([70,y],[23.2,y]);let [X,Y]=p(.57);
      curve([16.75,y],[X+2.4,Y-3.74],[X,Y]);
      for(let k=1;k<=56;k++)pts.push(p(.57+k*(PI-1.14)/56));
      [X,Y]=pts[pts.length-1];curve([X-2.4,Y-3.74],[-16.75,y],[-23.2,y]);pts.push([-70,y])
    }
    const world=pts.map(a=>frame(i,...a)),length=[0];
    for(let k=1;k<pts.length;k++)length.push(length[k-1]+hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]));
    const total=length[length.length-1];
    function pose(v){
      let j=1;while(j<length.length-1&&v>length[j])j++;
      let k=clamp((v-length[j-1])/(length[j]-length[j-1])),a=world[j-1],b=world[j];
      return [lerp(a[0],b[0],k),lerp(a[1],b[1],k),atan2(b[1]-a[1],b[0]-a[0])]
    }
    let data={pose,total,points:world};plans.set(name,data);return data
  }
  function pavement(points,width,color,z=.011){
    let a=[],b=[];
    points.forEach(([x,y],i)=>{
      let p=points[max(0,i-1)],q=points[min(i+1,points.length-1)],h=atan2(q[1]-p[1],q[0]-p[0]),u=width*.5*sin(h),v=width*.5*cos(h);
      a.push([x-u,y+v,z]);b.unshift([x+u,y-v,z])
    });
    face(a.concat(b),color)
  }
  function spiral(r,lo=0,hi=T,z=0,n=100){
    return Array.from({length:n+1},(_,i)=>{
      const a=lerp(lo,hi,i/n),q=r+.73*sin(a*2);
      return [q*cos(a),q*sin(a),z]
    })
  }
  function lightHead(x,y,phase){
    place(x,y,()=>{
      let u=unit(x,y),[a,b]=P(x,y,3.74),h=max(u,11);
      wire([[x,y,.1],[x,y,3.88]],'#233a37',u*.151);
      rect(a-.565*h,b-1.25*h,1.13*h,2.45*h,'#e5a53a',.16*h);
      rect(a-.466*h,b-1.16*h,.932*h,2.24*h,'#1a292d',.093*h);
      for(let j=0;j<3;j++){
        let col=['#ff5647','#ffcc59','#68f499'][j],v=b+(j-1)*.71*h;
        dot(a,v,.272*h,phase===j?col:'#3d4d4a');
        if(phase===j)glow(a,v,(night?1.36:.737)*h,col+(night?'b9':'83'))
      }
    })
  }
  function lakeville(close){
    // The second camera approaches the southwest bypass and tracks a car.
    const h=mod(t,14),station=17+4.77*h;
    const [hx,hy,ha]=align(2,2).pose(station);
    if(close){
      const k=ease((h-1.5)/10.6);
      view(.69-.37*k,.58+.108*k,33.48,748,lerp(-29,-13,k),lerp(-12,-30,k),422,309)
    }else view(.397,.746,68.2,784,-1,-1,431,320);
    background();
    const asphalt=shade('#5e6a6c','#293a44'),white=shade('#fff7df','#c9d4ce'),edge=shade('#e1ddcf','#667575'),lawn=shade('#9eba72','#386048');
    for(let [extra,col] of [[2.65,shade('#c5c7b2','#48595b')],[.49,white],[0,asphalt]]){
      for(let i=0;i<4;i++){
        let a=8.04+extra;
        face([frame(i,0,-a),frame(i,95,-a),frame(i,95,a),frame(i,0,a)],col);
        if(i===1||i===2)pavement(align(i,2).points,3.46+2*extra,col)
      }
      face(arc(0,0,18.67+extra,0,0,T,86),col)
    }
    for(let i=0;i<4;i++){
      const slab=(x,y,w,d,col)=>face([[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(p=>frame(i,...p)),col);
      const flared=i===1||i===2;
      for(let j of [-1,1]){
        for(let n=0;n<9;n++)slab(22.8+n*6.1,j*4.55,3,.13,white);
        for(let k=0;k<7;k++)slab(27.67,j*(1.56+k*.91),2.1,.532*j,white);
        for(let n=0;n<2;n++)arrow(...frame(i,39,2.96*j).slice(0,2),PI*.5*i+(j===1?PI:0),1.28);
        slab(29.7,j*7.64,.76,.71*j,'#e1af54')
      }
      if(flared)for(let k=0;k<4;k++)slab(27.68,8.74+.85*k,1.86,.44,white);
      slab(30.67,1.42,.37,flared?10.78:6.43,white);
      face([[19,0],[19.42,-1.28],[87,-1.28],[87,1.28],[19.42,1.28]].map(p=>frame(i,...p)),white);
      slab(19.58,-1.107,62,2.21,lawn);slab(27.64,-1.25,2.12,2.5,edge);
      for(let s of [-1,1])slab(20,s*1.25,48,s*.127,'#f4ca5f');
      const div=align(i,.5).points;
      for(let q=1;q<=30;q+=9)pavement(div.slice(q,q+5),.17,white);
      for(let j=0;j<4;j++){
        const x=23.67+9.16*j;
        tree(...frame(i,x,((i===2||i===3)&&j<2)?-22.72:-14.91).slice(0,2),close&&(i===2||i===3)&&j<2?1.36:2.86+.7*random(),i*3+j);
        if(!flared||j>1)tree(...frame(i,x,15.61).slice(0,2),3.33+.67*random(),7*j+i);
        tree(...frame(i,29.21+j*7.7,27+2.31*j).slice(0,2),close&&(i===1||i===2)?2.1:3.61+j*.134,j+3*i)
      }
      lamp(...frame(i,26,i===2||i===3?-17.42:-8.88).slice(0,2));
      const p=mod(t+(close?-3.7:4.07)+(i%2?8:0),16);
      lightHead(...frame(i,30.2,0).slice(0,2),p<3.77?2:p<4.85?1:0);
      if(close&&i===2)lightHead(...frame(i,30.58,7.98).slice(0,2),h<7.47?2:h<8.55?1:0);
      for(let lane=0;lane<(close||!flared?2:3);lane++){
        const q=align(i,lane);
        for(let j=0;j<2;j++){
          let v=mod(p-.95*j-.245*lane,16),stop=36.87-6.2*j;
          const d=v<10?stop+16.1*(v<.82?v*v/1.64:v-.41):stop*(1-(1-clamp((v-10)/4.9))**1.68);
          if(d<.01||d>q.total-.01)continue;
          car(...q.pose(d),colors[(j*2+lane*5+3*i)%8],4.04)
        }
      }
    }
    face(spiral(10.49),white);face(spiral(10.26),shade('#d7ad72','#92704b'));
    for(let j=0;j<60;j++){
      let a=j*T/60;wire([spiral(8.89,a,a,0,1)[0],spiral(10.23,a,a,0,1)[0]],'#7c593a69',.95)
    }
    face(spiral(8.88),white);face(spiral(8.52),shade('#91ad58','#315b3b'));
    for(let start of [.46,2.23,PI+.46,PI+2.23]){
      const end=start+((start%PI)<1?.65:.27);
      const band=spiral(14.19,start,end,.06,23);
      pavement(band,.684,'#374343');pavement(band,.46,shade('#fff4d2','#d4ded4'),.138);pavement(band.slice(-4),.42,'#e8b045',.15)
    }
    texture(0,0,900,590);
    if(night)for(let i=0;i<4;i++){
      const angle=PI*.5*i+.785;
      const x=8.17*cos(angle),y=8.17*sin(angle);
      lightPool(x,y,8.62,'#ffd57054');dot(...P(x,y),unit(x,y)*.167,'#f7c654')
    }
    for(let i=0;i<9;i++)tree(4.3*cos(i*T/9),4.3*sin(i*T/9),1.89+.51*random(),i);
    tree(0,0,3.3,3);
    if(close){
      const q=align(2,2);
      let path=Array.from({length:78},(_,i)=>q.pose(lerp(6,min(station,q.total),i/77)).slice(0,2));
      pavement(path,1.57,'#f4c95491');pavement(path,.315,'#fff2a3');
      car(hx,hy,ha,'#ffc232',4.16)
    }
    paintItems();
    if(close){
      strip('The right turn stays outside','The gold car turns from 185th Street West onto southbound Kenwood Trail.')
    }else{
      strip('The proposed roundabout','Signals control entry. Curved dividers guide drivers through the circle.')
    }
  }
  function overhead(){
    const k=mod(t,16);window.scenes.turbo.draw(c,k,2,A)
  }
  function building(x,y,w,h,i=0){
    const d=8,trim=shade('#e8ddbc','#a49070'),shadow=shade('#a99c84','#73685e'),windowColor=shade('#315664','#213749');
    const wallColor=(night?['#573b38','#6c5340','#694138','#59423b']:['#ac603e','#bf8b5a','#a16352','#c88e64'])[i%4];
    ground(x+.3,y-.41,w+1,d+1,'#102e363d');
    place(x+w/2,y+d/2,()=>{
      block(x,y,w,d,h,shade('#b2b39e','#495c59'),wallColor,shade('#885142','#472e31'));
      const sideY=y>eyeY?y:y+d,sideX=x>eyeX?x:x+w,s=sideY===y?-1:1;
      const n=~~(w/2.45),dx=w/n;
      for(let j=0;j<n;j++){
        const X=x+dx*(j+.5),q=dx*.68;
        for(let z=4;z<h-1.87;z+=2.97){
          south(X-q*.53,sideY,q*1.06,2,z-.072,shade('#e2cfb3','#92765d'));
          const lit=night&&(i*3+j+Math.round(z/3))%4<2;
          south(X-q*.48,sideY,q*.96,1.79,z,lit?'#ffc573':windowColor);
          south(X-q*.47,sideY,q*.88,.55,z+1.12,lit?'#ffdf92':shade('#73929a','#355260'));
          south(X-.044,sideY,.089,1.75,z,shadow);
          south(X-q*.64,sideY,q*1.28,.14,z-.143,trim)
        }
        south(X-dx*.47,sideY,dx*.94,3.24,.06,'#23463f');
        south(X-dx*.399,sideY,dx*.799,2.23,.33,night?(j%3?'#f2a557':'#966745'):j===1?'#37545a':'#638587');
        south(X-dx*.39,sideY,dx*.78,.48,1.85,shade('#96afab','#f5dc8b'));
        south(X,sideY,.08,2.36,.14,'#243f3c');
        const a=X-dx*.48,b=dx*.96;
        face([[a,sideY,3.46],[a+b,sideY,3.46],[a+b,sideY+s*.71,2.75],[a,sideY+s*.71,2.75]],i%2?'#c76a42':'#35765a');
        south(a,sideY+s*.71,b,.25,2.51,i%2?'#b14f31':'#1b573e');
        south(a,sideY+s*.71,b,.052,2.47,trim)
      }
      for(let z=.66;z<h-1.6;z+=3.1)for(let j=0;j<3;j++){
        const v=y+.65+2.36*j;
        wall(sideX,v,1.55,1.96,z,shade('#d3b595','#775a4b'));wall(sideX,v+.077,1.36,1.8,z+.068,night&&(i+j+~~z)%3===1?'#fdc978':windowColor);
        wall(sideX,v+.087,1.36,.45,z+1.16,shade('#64878e','#3f5760'))
      }
      for(let z of [3.44,h-.64,h-.28]){
        south(x-.11,sideY+s*.11,w+.22,.188,z,trim);wall(sideX,y-.11,d+.22,.188,z,shadow)
      }
      ground(x+.24,y+.24,w-.48,d-.48,shade('#b1ad98','#455259'),h+.064);
      for(let [a,b,W,Dd] of [[x,y,w,.19],[x,y+d-.19,w,.19],[x,y,.19,d],[x+w-.19,y,.19,d]])block(a,b,W,Dd,.25,trim,shadow,shadow,h);
      block(x+1.43,y+3.55,2.64,2.08,.68,shade('#ece8d5','#829291'),shade('#8e978e','#596c72'),shade('#74847e','#3d5250'),h+.13);
      for(let j=0;j<6;j++)ground(x+1.6,y+3.78+.27*j,2.26,.14,'#495e59',h+.872)
    })
  }
  const crossings=[[[4.6,-5.24],[7.04,-5.24],[7.04,5.24],[4.6,5.24]],
    [[-3.53,6.24],[3.53,6.24],[3.53,8.74],[-3.53,8.74]],
    [[-7.04,-5.24],[-4.6,-5.24],[-4.6,5.24],[-7.04,5.24]],
    [[-3.53,-8.74],[3.53,-8.74],[3.53,-6.24],[-3.53,-6.24]]];
  // Match all fourteen stripe edges during the scan. The survey extends
  // its control area slightly beyond the paint at each end once overhead.
  const cameraStripe={start:-5.06,step:.743,length:.434};
  const cameraSpan=13*cameraStripe.step+cameraStripe.length;
  function downtown(){
    background();
    const paver=shade('#d4cfb9','#506466'),paint=shade('#fff8e4','#c3d2cb'),street=shade('#637071','#273844');
    ground(-75,-5.32,150,10.64,street);ground(-3.55,-52,7.1,123,street);
    for(let s of [-1,1]){
      for(let x=10.2;x<55;x+=7.44)for(let k of [-1,1])ground(s*x,k*1.71,3.03*s,.126,paint);
      for(let k of [-1,1])ground(k*.094,s*9.51,.089,s*49,'#ffc758');
      for(let y of [-3.42,0,3.42])arrow(14.68*s,y,PI,.77);
      for(let k of [-1,1]){
        ground(s*3.55,k*5.32,s*45,k*58,shade('#91aa64','#213f32'));
        ground(s*3.55,k*5.32,s*45,k*4.83,paver);
        ground(s*3.55,k*5.32,s*4.83,k*45,paver);
        for(let j=0;j<29;j++){
          ground(s*(3.55+j*1.623),k*5.32,.027,4.81*k,'#49534855');
          ground(s*3.55,k*(5.32+j*1.623),s*4.81,.028,'#49534855')
        }
        ground(s*3.55,k*5.32,s*43,k*.18,paint);ground(s*3.55,k*5.32,s*.18,k*43,paint);
        for(let j of [1,2]){
          ground(s*(j===1?4.85:3.61),k*(j===1?5.42:6.58),s*(j===1?1.87:.52),k*(j===1?.52:1.87),'#eab54f')
        }
      }
      if(s>0&&registration){
        const [[left,south],[right],[,north]]=crossings[0],k=registration.rise;
        const scale=(north-south)/cameraSpan;
        const start=lerp(south,-5.07,k),step=lerp(scale*cameraStripe.step,.739,k);
        const width=lerp(scale*cameraStripe.length,.451,k);
        for(let i=0;i<14;i++)ground(left,start+i*step,right-left,width,paint)
      }else for(let i=0;i<14;i++)ground(s*4.6,-5.07+i*.739,s*2.44,.451,paint);
      for(let i=0;i<10;i++)ground(-3.46+i*.715,6.24*s,.431,2.5*s,paint)
    }
    ground(8.4,-5.06,.29,10.12,paint);
    ground(.24,-9.71,3.01,.29,paint);ground(-3.22,9.47,3.01,.29,paint);
    texture(0,max(0,cy-F*alt/max(.01,up)+28),900,680);
    for(let s of [-1,1]){
      building(s>0?6.55:-18.55,10.86,12,10.67,s+1);
      building(s>0?18.65:-29.8,10.87,11.14,13.4,s+2);
      building(s>0?6.55:-18.55,19.77,12,15.7,s+2);
      for(let v of [-1,1]){
        lamp(8.35*s,5.93*v);
        for(let j=0;j<6;j++){
          tree((10.5+4.64*j)*s,6.91*v,v>0?2.83+j*.21:1.8+j*.29,5*j+s+v);
          tree(s*4.91,v*(11.81+4.76*j),v>0?2.31:1.6,3*j-v)
        }
      }
    }
  }
  function steadyFlow(){
    for(let i=0;i<6;i++){
      car(30-mod(t*5.31+i*10.4,62.4),-3.46,PI,colors[i]);
      car(32-mod(t*6.12+i*14.5,87),.04,PI,colors[(i+2)%8]);
      car(34-mod(t*4.87+i*13.46,80.76),3.45,PI,colors[(i+4)%8])
    }
  }
  // Register the east crosswalk to the oblique camera in trials/crossing.js.
  // Its fourteen stripes span x = ±1.64 and y = -5.06 to 5.033 m. Use that
  // lens until the scan passes, then pull back to the live survey pose.
  let registration=null;
  function surveyView(f,k){
    if(k===1){view(.49*(1-f),.662+.898*f,36.58,748,0,0,446,308);return}
    const [[left,south],[right],[,north]]=crossings[0],mx=(left+right)/2;
    const n=hypot(.54,.842),angle=Math.atan2(.54,.842);
    const y0=cameraStripe.start,Y=cameraSpan/(north-south);
    const sy=lerp(Y,1,k),sx=lerp(3.28/(right-left),1,k);
    view(lerp(angle,.49*(1-f),k),(.662+.898*f)*k,lerp(14.8/n,36.58,k),
      lerp(790,748,k),mx*(1-k),(south-y0/Y)*(1-k),
      lerp(438,446,k),lerp(104,308,k),sx,sy,5.3*(1-k)/n)
  }
  function survey(forTracking=false){
    const f=forTracking?ease((t-.24)/1.5):ease((t-4.5)/4)-ease((t-15.3)/4);
    const k=registration?.rise??1,show=ease((k-.32)/.49);
    surveyView(f,k);
    if(registration)registration.points=crossings[0].map(p=>P(...p));
    downtown();
    // The four surveyed areas are a single calibration layer. The east
    // crossing stays registered to the oblique scan as the others come in.
    const mark=items.length,traffic=show*(forTracking?1-ease((t-1.04)/.68):1);
    if(traffic>0)steadyFlow();
    if(traffic<1)for(let i=mark;i<items.length;i++){
      const draw=items[i][1];
      items[i][1]=()=>{c.save();c.globalAlpha*=traffic;draw();c.restore()}
    }
    c.save();c.globalAlpha*=show;
    for(const q of crossings)face(q,'#35e5c058');
    c.restore();
    paintItems();
    c.save();c.globalAlpha*=show;
    const size=10.55-2.4*f;
    for(const q of crossings){
      const points=q.map(p=>P(...p)),edge=[...points,points[0]];
      line(edge,'#103729e0',5);line(edge,'#8cffe4',2.45);
      for(const p of points){
        dot(...p,size,ink);dot(...p,size*.59,amber)
      }
    }
    c.restore();
    strip('Four corners per crosswalk','Known map locations help convert video tracks to road positions.','16 points')
  }
  function cameraPole(x,y,d){
    const u=unit(x,y);
    place(x,y,()=>{
      wire([[x,y,.12],[x,y,7.53]],'#2d423d',.156*u);
      wire([[x-.036,y,.16],[x-.036,y,7.51]],'#939e94',.046*u);
      block(x-.19,y-.19,.38,.38,.72,'#b9c8c3','#607871','#47655c');
      wire([[x-.79,y,7],[x+.79,y,7]],'#475b55',.12*u);
      for(let a of [-1,1]){
        const point=P(x+a*.64,y,7);
        local(...point,a*d*.25,()=>{
          rect(-u*.55,-u*.26,1.16*u,.59*u,'#253e3b',.135*u);
          rect(-u*.54,-u*.33,1.17*u,.5*u,'#fbf8e9',.11*u);
          rect(a*u*.52-u*.142,-u*.254,u*.295,u*.424,'#162b38',.08*u);
          dot(a*u*.52,-u*.061,.088*u,'#88d8e6')
        })
      }
      dot(...P(x,y,7.53),.114*u,'#e8be60')
    })
  }
  function overlap(){
    const p=mod(t,12.4);
    view(-.353,.641,34.7,736,0,0,435,338);
    downtown();
    const a=[7.54,-6.43,7],b=[-7.54,6.43,7];
    cameraPole(...a.slice(0,2),1);cameraPole(...b.slice(0,2),-1);
    const index=Math.floor(p/3.1)%4,focus=crossings[index];
    const pt=focus.map(v=>P(...v));
    const x=(focus[0][0]+focus[2][0])/2,y=(focus[0][1]+focus[2][1])/2;
    const w=mod(p,3.1)/3.1;
    face(focus,'#ffd24a83',cream,2.4);
    // Two opposite sight lines meet on the same crossing. No claim is made
    // that the illustrated camera positions were installed in Kalamazoo.
    for(let [i,q,col] of [[0,a,'#71fce3'],[1,b,'#ffc25e']]){
      let r=P(q[0]+((index+i)%2?.64:-.64),q[1],7);
      const sorted=pt.map(p=>[p,atan2(p[1]-r[1],p[0]-r[0])]);
      const mid=P(x,y),a0=atan2(mid[1]-r[1],mid[0]-r[0]);
      sorted.sort((a,b)=>mod(a[1]-a0+PI,T)-mod(b[1]-a0+PI,T));
      shape([r,sorted[0][0],sorted[3][0]],col+'49',ink+'5c',1.1);
      line([r,mid],'#16493785',4.4);line([r,mid],col,2.6);
      dot(lerp(r[0],mid[0],w),lerp(r[1],mid[1],w),5.6,col)
    }
    person(x+(index%2?w*5.7-2.85:0),y+(index%2?0:w*8.5-4.25),index%2?0:PI/2,'#cd512e',w*T*5.5);
    if(index%2){for(let j=0;j<3;j++)car(19.2+8.7*j-w*46,.08,PI,colors[j+1])}
    paintItems();
    tag('Proposed layout',130,46);
    strip('Two views of each crosswalk','Two cameras on each of two opposite poles would help when a view is blocked.')
  }
  function bicycle(x,y,travel){
    place(x,y,()=>{
      const u=unit(x,y);
      const pipe=(ps,col,k)=>wire(ps.map(([a,z])=>[x+a,y,z]),col,u*k);
      for(let a of [-.596,.596]){
        const wheel=[];
        for(let j=0;j<=24;j++)wheel.push([a+.352*cos(j*T/24),.36+.352*sin(j*T/24)]);
        pipe(wheel,'#172528',.062);
        for(let j=0;j<8;j++){
          const a1=j*T/8-travel/.352;
          pipe([[a,.36],[a+.33*cos(a1),.36+.33*sin(a1)]],'#374d5390',.012)
        }
      }
      pipe([[-.596,.36],[-.21,.945],[.32,.94],[.596,.36],[.32,.94],[0,.365],[-.596,.36],[-.21,.945],[0,.365]],'#be472b',.081);
      pipe([[.32,.95],[.28,1.19],[.43,1.18]],'#243735',.064);
      for(let j of [-1,1]){
        const a=travel*3.14+j*PI*.5,f=.163*cos(a),z=.396+.163*sin(a);
        pipe([[-.23,1.021],[.135+.04*cos(a),.769+.086*sin(a)],[f,z]],j===1?'#305062':'#263840',.13);
        pipe([[f-.04,z],[f+.162,z]],'#fcf0cd',.061)
      }
      pipe([[-.223,1.05],[.018,1.488]],'#158269',.293);
      pipe([[.01,1.47],[.137,1.284],[.385,1.19]],'#efad70',.077);
      dot(...P(x+.121,y,1.678),.15*u,'#aa704a',.173*u);
      dot(...P(x+.11,y,1.769),.171*u,'#f9bb39',.106*u)
    })
  }
  function crossingCounts(){
    view(.35,.219,18.25,746,.3,7.72,453,373);
    downtown();
    const x=-9+1.31*t;
    for(let j=0;j<3;j++){
      let xx=x-j*1.22;
      if(xx>-10.5&&xx<11.79)person(xx,6.67+.21*j,0,['#e17037','#225992','#8c4d4b'][j],8.7*t-j*3,1.78-j*.082)
    }
    const bike=mod(t*2.41+3.5,19.28)-9.64;
    ground(-.13,6.21,.119,2.59,sky,.01);
    bicycle(bike,8.28,t*2.41);paintItems();
    strip('North Burdick Street','The audit recorded 1,854 pedestrian crossings and 208 bicycle crossings.')
  }
  let replay;
  function review(){
    // Live replay of the synthetic PET view on a study monitor.
    if(!replay){
      const e=document.createElement('canvas');e.width=900;e.height=680;
      const g=e.getContext('2d');replay={e,g,a:journeyArt(g)}
    }
    const z=mod(t*.5+2.1,20.4);
    window.trialScenes.crossing(replay.g,z,replay.a);
    rect(0,0,900,680,gradient(0,535,'#a3c9b6','#e0e1c8'));
    rect(0,0,900,404,'#e8f0d9');
    for(let j=0;j<15;j++)A.tree(random()*940,random()*397,69+random()*72,j);
    for(let x of [59,287,506,773]){rect(x,0,21,416,'#b6bab0');rect(x,0,14,416,'#f5f0da')}
    rect(0,385,900,105,'#74867a');rect(0,391,900,17,'#fdf4de');
    rect(0,490,900,190,gradient(490,655,'#b97848','#e7b177'));
    for(let j=0;j<420;j++)rect(random()*900,491+random()*181,5+random()*217,.23+random()*.8,'#70432230');
    ovalMonitor();
    const f=Math.floor(z*25);
    c.drawImage(replay.e,0,0,900,574,137,60,626,399);
    rect(137,457,626,66,'#112f2a');
    const progress=mod(z,20.4)/20.4;
    line([[162,475],[739,475]],'#547b72',4);line([[162,475],[162+577*progress,475]],lime,4);
    dot(162+577*progress,475,6,lime);
    txt('Frame '+(f+1),161,503,21,cream,'left',true);
    txt('25 frames per second',737,503,21,cream,'right',true);
    rect(282,598,357,68,'#213a3a55',9);rect(278,592,357,68,'#c9cebf',9);
    for(let j=0;j<4;j++)for(let k=0;k<17;k++){
      if(j===3&&k>=5&&k<11)continue;
      rect(287+k*19.9,598+j*14.8,17.1,j===3?14:12,'#384946',2)
    }
    rect(287+5*19.9,642,116,14,'#384946',2);
    dot(92,598,62,'#4e371e4a',18);
    ring(128,554,24,'#f3eed8',10);rect(38,511,84,78,'#e2e7d8',5);
    dot(80,587,42,'#dde1ce',10);dot(80,511,42,'#fffae7',13);dot(80,512,33,'#4f342a',8.5);
    local(778,596,-.08,()=>{
      rect(-86,-38,173,109,'#4350496e',5);rect(-90,-42,173,109,'#fff0b9',5);
      txt('Burdick   44.3 h',-76,-12,20,ink,'left',true);
      txt('Church   50.0 h',-76,19,20,ink,'left',true);
      for(let j=0;j<9;j++)dot(-75+17*j,-36,3.3,'#b8a371')
    })
  }
  function ovalMonitor(){
    dot(472,567,352,'#6641314a',28);rect(409,512,81,67,'#83918f');
    rect(356,559,189,22,'#bac4c0',7);
    rect(119,45,668,501,'#374745',18);rect(118,37,664,504,'#13262a',18);
    dot(450,49,3.68,'#527a7a');dot(741,532,2.8,sky)
  }
  // Two examples for the chapter's Safe System explainer. The speeds and
  // common braking rate are explicitly hypothetical, not audit results.
  function stopping(){
    view(.07,.603,32.45,888,0,-.8,427,282);background();
    ground(-60,-5.67,113,11.34,shade('#d6cfbc','#526466'));
    ground(-60,-4.84,113,9.68,shade('#556265','#253944'));
    for(let r of [-1,1]){
      ground(-55,4.48*r,100,.125,shade('#fff6d4','#c6d6cf'));ground(-55,5.69*r,100,1.47*r,shade('#c0bd9f','#485e5a'));
      for(let i=0;i<31;i++)ground(-28+1.57*i,5.68*r,.024,1.5*r,shade('#637764','#344d4a'))
    }
    for(let i=0;i<10;i++)ground(-26+6.45*i,0,3,.127,shade('#f5f1dd','#b4cec6'));
    ground(-10,-4.5,.176,9,cream,.015);
    for(let x of [-3,7,17])ground(x,-4.5,.083,9,'#f9f6da64',.017);
    texture();
    for(let i=0;i<17;i++){
      tree(-34+4.08*i,8.81,2.64+random()*1.24,i*4);
      tree(-31+4.06*i,14.1,3.87+random()*.97,i+2);
      if(i%4===0)lamp(-24+2.94*i,5.42)
    }
    const vtime=t-2.25;
    const labels=[];
    for(let [i,mph,y,col] of [[0,20,2.25,'#298285'],[1,30,-2.25,'#d76936']]){
      const v=mph*.44704,dt=min(v/4,vtime),progress=v*dt-2*max(0,dt)**2;
      const exit=ease((t-8.5)/2.5)*37,x=-10+progress+exit;
      const accent=i?amber:sky;
      if(progress>0){
        ground(-10,y-.57,progress,1.14,accent+'88',.01);
        ground(-10+progress-.074,y-1.4,.148,2.8,accent,.02)
      }
      car(x-2.28,y,0,col);
      const measured=progress>0?progress.toFixed(1)+' m':'Approaching';
      const yy=P(-9,y)[1]+(i?55:-71);
      labels.push([mph+' mph',measured,yy,col])
    }
    paintItems();
    const start=P(-10,0);
    tag('Brake point',start[0],start[1]-110,ink,21);
    line([[start[0],start[1]-87],[start[0],start[1]-57]],cream,2);
    for(let [name,meas,y,col] of labels)tag(name+'    '+meas,659,y,col==='#298285'?'#155751':'#90371e',21);
    strip('How starting speed changes braking','Both cars slow at 4 m/s² in this example. Distances begin when braking starts.')
  }
  function refuge(){
    view(.589,.437,23.44,794,-.22,.06,420,333);background();
    ground(-73,-8,146,16,shade('#dcceac','#526866'));ground(-54,-5.91,108,11.82,shade('#5c686c','#2a3846'));
    for(let j of [-1,1]){
      ground(-49,j*5.44,99,.12*j,shade('#fbf0da','#c5d2ca'));ground(-49,j*1.48,99,.086*j,'#f8be55');
      ground(-49,j*5.83,99,.23*j,shade('#fff5d8','#acbdb4'));
      for(let i=0;i<48;i++)ground(-35+1.52*i,j*6.1,.029,j*1.92,'#425d5055');
      for(let i=0;i<7;i++)ground(-1.65,j*(1.588+.594*i),3.3,.324*j,shade('#fff4df','#d4ddd3'));
      ground(-1.26,j*5.96,2.52,.6*j,'#ebae42');
      for(let k=0;k<14;k++)for(let n=0;n<3;n++)dot(...P(-1.185+k*.18,j*(6.08+.17*n)),1.36,'#a55d2b')
    }
    texture();
    for(let j=0;j<4;j++)building(-23+12.54*j,12.78,12.39,10.88+j%2*1.96,j%3);
    for(let x of [-18,-13,-8,-3.35,4,9.68,15.2,21.3,27.43]){
      tree(x,9.58,3.09+random()*.79,~~x);lamp(x+1.17,7.89)
    }
    block(-2.21,-1.244,4.42,2.49,.105,shade('#ddd6be','#8b9987'),shade('#c7bf9d','#6c7a66'),'#817c55');
    for(let j of [-1,1]){
      let x=j>0?1.58:-8.1;
      block(x,-1.284,6.52,2.568,.321,shade('#f0e5cf','#718785'),shade('#ad9e81','#515d57'),shade('#918776','#40433b'));
      ground(x+.18,-1.087,6.22,2.17,shade('#84a153','#295846'),.346);
      ground(-1.39,j*.68,2.78,j*.49,'#ebad46',.114);
      for(let n=0;n<12;n++){
        const a=x+.48+n*.509;
        place(a,.412*sin(n*5.1),()=>{
          const [b,d]=P(a,.31*sin(n*3),.64),u=unit(a,0);
          dot(b,d,u*.324,n%2?shade('#577d35','#194133'):shade('#739b44','#376945'));
          for(let k=0;k<5;k++)dot(b+u*.201*cos(k*5),d-u*.179*sin(k*5),u*.054,k%2?'#fabe54':'#fff2ca')
        })
      }
      for(let k of [0,1]){
        let p=j*(1.97+k*5.61);
        place(p,0,()=>{
          const u=unit(p,0);wire([[p,0,.21],[p,0,1.25]],'#334441',u*.13);
          wire([[p,0,.94],[p,0,1.23]],'#edb534',u*.14);
          if(night)glow(...P(p,0,1.18),u*.59,'#ffb636b4')
        })
      }
    }
    const k=clamp((t-.82)/4.27),q=clamp((t-8.89)/4.38),y=-7.66+7.66*(k+q);
    car(38-7.31*t,3.37,PI,'#206796');
    car(59-7.31*t,3.37,PI,'#986e4d');
    car(-48+6.57*t,-3.39,0,'#d56339');
    car(-64+6.57*t,-3.39,0,'#296356');
    if(night)lightPool(0,-4,4.4,'#fbd0775e');
    person(0,y,PI/2,'#e77939',44*(k+q),1.8);
    paintItems();
    strip('A place to wait',k<1?'The pedestrian checks the first lane before crossing to the island.':q===0?'The pedestrian can wait on the island for a gap in the second lane.':'Once the far lane is clear, the pedestrian finishes crossing.')
  }
  function layers(){
    const i=min(4,Math.floor(t/10.8));
    window.scenes.safe.draw(c,t%10.8,i,A)
  }
  function mug(x,y,size){
    const b=size;
    local(x,y,-.4,()=>{
      dot(.13*b,.22*b,b*1.04,'#291b1556');ring(b,0,.33*b,'#955e3f',b*.18);
      ring(b,-3,.33*b,'#faf3d8',b*.137);
      dot(0,0,b,'#e9d5aa');dot(-2,-3,b*.944,'#fffbec');
      dot(-2,-2,b*.813,'#703f23');dot(-2,-2,b*.755,'#3d251b');
      for(let i=0;i<35;i++)dot(-2+b*.741*cos(i*.121),b*.747*sin(i*.121),.6+random()*1.34,'#c99352')
    })
  }
  function pencil(x,y,a,color){
    local(x,y,a,()=>{
      rect(12,0,267,17,'#341d184f',7);
      shape([[0,0],[34,-8.25],[34,8.25]],'#ffdf9e');
      shape([[0,0],[10,-2.5],[10,2.5]],'#253432');
      rect(33,-8,217,16,color);rect(33,-2,217,6,'#fff4be8c');
      rect(33,5,217,3,'#3929154c');
      rect(250,-8,12,16,'#a3a592');rect(262,-8,12,16,'#d2735c',3)
    })
  }
  function chapterDesk(){
    rect(0,0,900,680,gradient(0,680,'#cb9458','#e3af75','#a97542'));
    for(let j=0;j<1370;j++){
      const x=random()*870-120,y=random()*680;
      rect(x,y,35+310*random(),.28+random()*1.9,j%2?'#7345251f':'#f4cb871f',1)
    }
    for(let j=0;j<6;j++)rect(0,44+132*j,900,1.8,'#57362055');
    let tip;
    const putDown=ease((t-5.47)/1.15),pickUp=ease((t-15.03)/1.29);
    local(404,288,-.162,()=>{
      rect(-350,-244,712,513,'#2f2d2760',3);
      rect(-358,-253,712,513,'#f9f6e7',3);
      clip(-341,-237,678,475);
      rect(-341,-237,678,475,'#f0efdd');
      for(let j=-24;j<24;j++){
        rect(j*19,-240,.9,480,'#6e998326');rect(-350,19*j,700,.92,'#6e998326')
      }
      local(-28,-2,.088,()=>{
        for(let i=0;i<4;i++)local(0,0,PI*i/2,()=>{
          rect(76,77,256,177,'#d8e4c9',12);
          rect(93,96,92,73,'#9cbdaa',6);
          rect(195,96,117,72,'#becdb8',6);
          rect(205,106,97,52,'#92b19b',5);
          for(let j=0;j<6;j++){
            const a=91+j*41;
            ring(a,187,14,'#6e936d',1.7);line([[a-6,187],[a+6,187]],'#6e936d',1.6)
          }
        });
        for(let [w,col] of [[133,'#648477'],[129,'#f3f1df'],[117,'#91a698'],[113,'#dbe0d7']]){
          rect(-420,-w*.5,840,w,col);rect(-w*.5,-310,w,620,col)
        }
        for(let i=0;i<4;i++)local(0,0,PI*i/2,()=>{
          line([[98,0],[398,0]],'#628074',2);
          for(let j=0;j<10;j++)rect(64,-51+j*10.6,25,5.1,'#678877');
          for(let j=0;j<7;j++)rect(104+j*38,-27,22,1.7,'#7c9689');
          shape([[111,-11],[119,-16],[119,-13],[139,-13],[139,-10],[119,-10],[119,-7]],'#4a6a58');
          dot(55,55,6,'#385541');dot(55,55,3,'#ece2b0')
        });
        for(let j=0;j<4;j++){
          let x=431-mod(t*108+j*222,888);
          A.car(x,-39.6,PI,38,colors[j+2]);A.car(-x,37,0,37,colors[(j*3)%8])
        }
        const k=clamp(t/3.21),h=clamp((t-3.21)/2.26);
        line([[-174,-99],[-174,107]],'#7c9876',1.3);
        line([[-180,-56],[-167,-56]],'#7c9876',1.3);
        line([[-180,56],[-167,56]],'#7c9876',1.3);
        const a0=-1.3+T*1.1*k,u=29*cos(a0),v=79*sin(a0);
        const x=77+u*cos(-.066)-v*sin(-.066),y=1+u*sin(-.066)+v*cos(-.066);
        c.save();c.globalAlpha=1-pickUp;
        c.beginPath();c.ellipse(77,1,29,79,-.066,-1.3,a0);c.lineWidth=3.44;c.strokeStyle='#bc472a';c.stroke();
        if(h>0)line([[x,y],[x+h*74,y-h*46]],'#bc472a',3);
        txt('Crosswalk',216,-110,22,'#934029','center',true);c.restore();
        const p=lerp(x+h*74,79.73,pickUp),q=lerp(y-h*46,-75.47,pickUp);
        tip=[404-28*cos(.162)-2*sin(.162)+p*cos(.074)+q*sin(.074),
             288+28*sin(.162)-2*cos(.162)-p*sin(.074)+q*cos(.074)]
      });
      c.restore();
      rect(-341,-237,678,475,'#00000000');
      c.lineWidth=1.6;c.strokeStyle='#577c63';c.strokeRect(-341,-237,678,475)
    });
    // A chapter lanyard and an illustrative design sketch, not a formal credential.
    local(180,329,-.08,()=>{
      for(let k of [-1,1]){
        const q=[[k*72,-428],[k*83,-306],[k*38,-201],[0,-127]];
        line(q,'#39271b48',34);line(q,'#153f34',29);line(q,'#43775d',21);line(q,'#184d3b',16)
      }
      rect(-149,-128,316,317,'#24191559',19);rect(-155,-136,315,315,'#d0c3a4',18);
      rect(-154,-141,311,313,'#faf3d9',16);
      rect(-141,-127,285,83,ink,12);
      txt('WMU',0,-83,43,amber,'center',true);
      rect(-41,-146,82,9,'#735a47',5);ring(0,-154,19,'#d8dcca',5);rect(-11,-169,22,37,'#acae9d',7);
      txt('ITE Student Chapter',1,-9,28,ink,'center',true);
      rect(-108,24,216,1.8,'#709377');
      txt('Vice Secretary',0,64,34,moss,'center',true);
      txt('Since September 2025',0,111,22,ink,'center');
      for(let i=0;i<14;i++)rect(-114+i*17,140,9,11,'#658971')
    });
    local(844,284,.15,()=>{
      rect(-26,-218,74,445,'#3c291e56',6);
      rect(-31,-222,66,445,'#f4dd9c',4);
      for(let j=0;j<54;j++)rect(-31,-211+8*j,j%5===0?24:13,1.29,'#705535')
    });
    pencil(401,598,-.13,'#d75029');pencil(412,620,-.086,'#2f7455');
    mug(759,73,69);
    const lower=putDown-pickUp;
    pencil(lerp(tip[0],492,lower),lerp(tip[1],548,lower),lerp(-.384,-.206,lower),'#eead31');
    for(let i=0;i<4;i++)A.tree(-51+51*i,700-i*4,75+12*i,i)
  }
  function audience(x,y,r,k,back){
    const skins=['#a96f4a','#edba83','#d59059','#a75b3d'],skin=skins[k%4],hair=['#32292b','#593b29','#312c29'][k%3];
    const jacket=['#284452','#487075','#a45d46','#394c37','#3d637a'][k%5],bounce=1.44*sin(t*2.06+k);
    local(x,y+bounce,0,()=>{
      dot(0,r*1.31,r*1.43,jacket,.881*r);rect(-1.41*r,1.22*r,2.82*r,r*1.78,jacket,r*.32);
      rect(-.32*r,.2*r,.64*r,.81*r,skin,r*.17);
      dot(0,-.13*r,r*.805,hair,r*.911);
      if(!back){
        dot(.019*r,.071*r,.698*r,skin,r*.873);dot(-.104*r,-.586*r,.676*r,hair,r*.368);
        for(let i of [-1,1])dot(i*.27*r,.11*r,r*.056,'#342829');
        line([[-r*.125,.47*r],[0,.504*r],[r*.144,.47*r]],'#803a29',1.54);
        shape([[-.37*r,.883*r],[0,1.617*r],[.41*r,.883*r]],'#f5eacc')
      }else dot(0,.016*r,.793*r,hair,.944*r)
    })
  }
  function bowl(){
    const q=mod(t,16),idx=Math.floor(q/8),p=q%8,answer=p>4.41;
    const face=night?cream:ink,sub=night?'#a1e8c1':moss;
    rect(0,0,900,680,night?gradient(0,480,'#030e1d','#0d2733','#213e44'):gradient(0,480,'#102d30','#163a38','#2e6156'));
    for(let j=0;j<26;j++)rect(35*j,0,17,545,j%2?'#5d907023':'#0f231d29');
    for(let s of [-1,1]){
      const x=450+s*350;
      shape([[x-22,0],[x+22,0],[450+s*95,540],[450+s*454,540]],'#ffe9a229');
      glow(x,12,91,'#fffad285');
      if(night)glow(x,12,237,'#ffc65d3b')
    }
    if(night)rect(115,42,669,268,'#618d79',11);
    rect(112,52,676,269,'#0b2927',12);rect(118,45,663,262,shade('#f2e7c7','#112e32'),9);
    txt('Traffic Bowl',450,90,42,face,'center',true);
    txt('ITE Great Lakes District',450,132,24,sub,'center');
    rect(163,160,574,1.8,'#6b835a71');
    txt(idx?'What gives walkers a place to pause?':'What does PET measure?',450,197,29,face,'center',true);
    if(answer)txt(idx?'A pedestrian refuge island':'The time gap at a shared point',450,251,28,sub,'center',true);
    else{
      line([[276,251],[624,251]],shade('#c5c9ab','#496b63'),9);
      line([[276,251],[276+348*clamp(p/4.41),251]],shade('#cb823b','#f6c56f'),9);
      dot(276+348*clamp(p/4.41),251,8,shade('#9b5423','#f2a054'))
    }
    rect(0,490,900,190,night?gradient(490,680,'#482f28','#130f19'):gradient(490,680,'#956649','#4d3f33'));
    for(let i=0;i<3;i++){
      const x=212+238*i,active=answer&&i===(idx?0:1);
      if(night)glow(x,389,115,active?'#ffd88768':'#ffc47937');
      audience(x,363,34,i+1,false);
      for(let j of [-1,1]){
        const h=(j===1&&active)?12*sin(p*3):0;
        line([[x+j*29,404],[x+j*47,430],[x+j*24,441+h]],['#487075','#a45d46','#394c37'][i],17);
        dot(x+j*24,441+h,9,['#ecba83','#d59059','#a75b3d'][i])
      }
      rect(x-102,455,204,111,'#142f2b',11);rect(x-107,447,214,14,shade('#a5784e','#765438'),4);
      rect(x-93,465,186,84,active?'#307451':shade('#215442','#133c36'),6);
      rect(x-80,474,160,4,active?lime:shade('#7fa487','#459375'));
      txt('ITE',x,512,28,cream,'center',true);
      dot(x,444,16,'#282123',8);dot(x,441,12,active?lime:'#da6545',7);
      if(active)glow(x,440,47,'#eeff92bc');
      line([[x+71,447],[x+71,410],[x+50,393]],'#101d22',4);dot(x+49,393,5,'#202f36')
    }
    for(let j=0;j<10;j++)audience(37+94*j,602+sin(j)*10,34+4*(j%3),j+2,true);
    rect(0,611,900,69,'#082922f4');
    txt('2026 finalist',34,644,28,lime,'left',true);txt('Illustrative practice questions',865,644,23,cream,'right')
  }
  options['work-zones']=[
    wrap('Roadside camera','Follow the outlines of cars and trucks as they cross the counting line on southbound US 131. Vehicle speeds and counts in this illustration are simulated.',24,3.55,chapter('workzone',0)),
    wrap('Correcting camera perspective','Four known road points help convert a vehicle’s position in the video into a position on the pavement. Watch the equal intervals change shape as the view moves overhead.',15,1.5,rectify),
    wrap('One lane closes','Watch the cars move into one lane before reaching the construction crew. This is an illustrated traffic pattern.',21.78,3.4,merge),
    wrap('Matching travel times','A car passes three monitoring stations. Matching a Bluetooth device at two stations gives the travel time between them.',14.14,3.6,chapter('workzone',1)),
    wrap('Observed speed changes','The moving cars illustrate a merge. The chart compares free-flow speeds with and without roadwork from Table 6-4 of the MDOT report.',16,4,chapter('workzone',3))
  ];
  options.design=[
    wrap('Proposed roundabout','Watch the proposed signal phases alternate at Kenwood Trail and 185th Street West. The raised dividers guide vehicles around the central island.',16,1,lakeview),
    wrap('Why paths cross','The blue car exits from the inner lane while the red car enters. Their paths illustrate a failure to yield at the existing two-lane roundabout.',7.9,1.95,chapter('turbo',1)),
    wrap('Right-turn bypass','Follow the gold car as it turns right without entering the circle. Our proposal included two bypass lanes on the west side.',14,6.82,()=>lakeville(true)),
    wrap('Lane guidance','The overhead view identifies the proposed lane dividers, bypasses, signals and pedestrian refuges. The moving vehicles illustrate the intended routes.',16,.27,overhead),
    wrap('Projected safety changes','The site averaged 141 crashes per year in 2023 to 2025. The poster estimated 79 per year under the proposed design.',16,2.1,chapter('turbo',3))
  ];
  function lakeview(){lakeville(false)}
  options.kalamazoo=[
    wrap('Timing the gap','The timer starts when the pedestrian clears the shared point and stops when the car reaches it. Both encounters are illustrations.',20.4,4.52,()=>window.trialScenes.crossing(c,t,A)),
    wrap('Mapping the crosswalks','The audit used 16 known crosswalk corners to convert video positions into ground locations. Watch the four corners of each crossing light up.',20,1.9,survey),
    wrap('Counting crossings','A pedestrian or cyclist crossing from curb to curb counts as one event. The totals are from the 44.3 hours recorded at North Burdick Street.',16,4.95,crossingCounts),
    wrap('Checking each frame','The audit sampled video every 0.04 seconds. The monitor plays the illustrated encounter at half speed so you can follow each path.',40.8,3.65,review),
    wrap('Overlapping camera views','The proposed four-camera layout places two cameras on each of two diagonal corners. The highlighted lines illustrate two views of a crossing.',12.4,1.4,overlap)
  ];
  // The handoff draws the actual incoming frame, so corner positions use
  // the active survey clock even when a custom duration is selected.
  options.kalamazoo[1].forTracking=wrap('','',20,0,()=>survey(true)).draw;
  options.kalamazoo[1].register=(rise,render)=>{
    registration={rise};
    try{render();return registration.points}
    finally{registration=null}
  };
  options.ite=[
    wrap('Chapter sketchbook','An illustrated crossing plan and chapter badge introduce my role as Vice Secretary of the ITE Student Chapter at Western Michigan University.',16.44,3.55,chapterDesk),
    wrap('Five safety layers','This example cycles through road users, vehicles, speeds, road design and post-crash care. A second layer can help when someone makes a mistake.',54,14.45,layers),
    wrap('Room to stop','Two cars begin braking at the same line. The example assumes the same braking rate for both cars and excludes driver reaction time.',11,6.7,stopping),
    wrap('Crossing in stages','A pedestrian crosses one lane, waits on a refuge island and checks for a gap in the second lane.',15,6.3,refuge),
    wrap('Traffic Bowl','I was a finalist in the 2026 Traffic Bowl at the ITE Great Lakes District Student Leadership Summit. These are sample questions.',16,5.55,bowl)
  ];
})();
