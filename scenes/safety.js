/* Safe System films. Distances and site layouts here are illustrations.
   The campus camera travels between the three examples in the WMU narration.
   Shared projection and vehicle geometry follow animations/traffic.js so a
   2025 camera move can meet both original shots without a cut. */
(()=> {
  'use strict';
  const segments=[
    [{label:'Braking distance',duration:9.4},{label:'Approach to the island',duration:2.6},{label:'Crossing in stages',duration:14}],
    [{label:'Lots 68 and 69',duration:11},{label:'To Hilltop',duration:2.5},{label:'Hilltop bridge',duration:9},{label:'To Valley Dining',duration:2.5},{label:'Raised crosswalk',duration:11}]
  ];
  const {PI,cos,sin,atan2,max,min,hypot,abs,sqrt}=Math,T=2*PI;
  const clamp=x=>max(0,min(1,x)),mod=(x,n)=>(x%n+n)%n,lerp=(a,b,k)=>a+(b-a)*k;
  function ease(x){x=clamp(x);return x*x*(3-2*x)}
  const ink='#103a2d',moss='#246845',cream='#fff2ce',paper='#f8eacd',lime='#ceef76',sky='#8ae4e3',amber='#ffbe54';
  const colors=['#236e9b','#e7e4d3','#d15a30','#569292','#d8a541','#496378','#b05c51','#c9cfbf'];
  let c,t,A,seed,dust,night;
  // Material colors for the projected campus, before annotation and labels.
  const evening={
   '#92ab5e':'#214532','#638141':'#182f25','#91ad50':'#204332','#8fad4d':'#224a32',
   '#cbb78f':'#8c7856','#cebc97':'#837051','#dddbce':'#56635b','#efe6c8':'#b19668',
   '#8dac56':'#204936','#a8c86547':'#94c78d12','#c7d57822':'#94ba690b','#bdd46125':'#95bd7b08',
   '#626e6e':'#25363a','#535e62':'#213034','#d3c5a6':'#635b4f','#d6ccad':'#766b54',
   '#f3dcb2':'#867153','#edddb8':'#8d795b','#e8d5ab':'#6b5f4d','#e8ce94':'#73664e',
   '#a97f64':'#775542','#dfd1ad':'#716149','#d6cfbc':'#615948','#c0bd9f':'#665e4e',
   '#dcceac':'#746854','#5c686c':'#28373c','#556265':'#253539',
   '#9f5439':'#452e28','#c37b53':'#654135','#8e4d38':'#402e29','#e9e8d4':'#929586',
   '#efd7a9':'#886940','#ac603e':'#663e33','#bf8b5a':'#72513e','#a16352':'#633933',
   '#c88e64':'#634637','#ba6537':'#6f3c22','#a75c37':'#4c3023','#f3ad65':'#b67445',
   '#345c61':'#d8944e','#618585':'#ffcd80','#2b4c4f':'#b8874a','#a2a89b':'#52605a'
  };
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const phase=(v,a,b)=>{let k=clamp((v-a)/(b-a));return k*k*k*(10+k*(6*k-15))};
  const ramp=(v,a,b)=>ease((v-a)/(b-a));
  function scene(g,s,a,fn){
    c=g;t=s;A=a;night=a.night;seed=1299;c.save();c.lineJoin=c.lineCap='round';
    try{c.beginPath();c.rect(0,0,900,680);c.clip();fn()}finally{c.restore()}
  }
  function alpha(k,fn){
    if(k<=0)return;
    c.save();c.globalAlpha*=k;fn();c.restore()
  }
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
    rect(x,y,w,h,c.createPattern(dust,'repeat'))
  }
  function strip(head,detail,number='',tone=lime){
    rect(0,575,900,105,ink);
    txt(head,30,609,29,cream,'left',true);
    txt(detail,30,648,22,'#dcead6');
    if(number)txt(number,867,628,38,tone,'right',true)
  }
  // Small pinhole camera. All road plans, wheel rims, and moving objects
  // are drawn in metres, then projected once into the requested view.
  let C,S,alt,up,D,F,px,py,cx,cy,eyeX,eyeY,items;
  function view(az,pitch,dist,f,x=0,y=0,X=450,Y=312){
    C=cos(az);S=sin(az);alt=sin(pitch);up=cos(pitch);D=dist;F=f;px=x;py=y;cx=X;cy=Y;
    eyeX=x-dist*S*up;eyeY=y-dist*C*up;items=[]
  }
  const depth=(x,y,z=0)=>D+((x-px)*S+(y-py)*C)*up-z*alt;
  const unit=(x,y,z=0)=>F/max(1,depth(x,y,z));
  function P(x,y,z=0){
    let u=unit(x,y,z);x-=px;y-=py;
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
    shape(list.map(p=>P(...p)),night&&evening[col]||col,stroke,w)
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
    items.push([(x-px)*S+(y-py)*C+bias,fn])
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
    rect(0,0,900,680,night?gradient(0,max(152,horizon),'#0b2027','#124446','#877350'):gradient(0,max(152,horizon),'#70b3cc','#daeacc','#fbefca'));
    const saved=seed;
    if(horizon> -130){
      for(let j=0;j<46;j++)dot(random()*900,random()*max(43,horizon),20+random()*38,night?'#ffcb680b':'#fffbef3b',5+random()*12);
      for(let j=0;j<60;j++)dot(j*16,horizon+29,16+random()*32,night?'#254536':j%3?'#577e63':'#659063')
    }
    seed=saved;
    rect(0,max(0,horizon+17),900,680,night?'#234837':'#8ba868')
  }
  function arrow(x,y,a,sz=1){
    const r=cos(a),s=sin(a);
    face([[-1,-.122],[.35,-.122],[.35,-.43],[1.12,0],[.35,.43],[.35,.122],[-1,.122]].map(([u,v])=>[x+sz*(u*r-v*s),y+sz*(u*s+v*r),.015]),'#fff9e3')
  }
  function lamp(x,y){
    place(x,y,()=>{
      const u=unit(x,y),a=P(x,y,3.5);
      if(night){
        const [X,Y]=P(x,y,.05);
        c.save();c.translate(X,Y);c.scale(1,max(.16,alt));glow(0,0,3.9*u,'#ffc76a60');c.restore();
        glow(...a,2.09*u,'#ffc672b0')
      }
      wire([[x,y,.05],[x,y,3.5]],'#284039',u*.114);wire([[x,y,.08],[x,y,.64]],'#1f3431',u*.209);
      dot(...a,u*.22,'#2b403a',u*.314);dot(...a,u*.166,'#fff0c5',u*.245);dot(a[0],a[1]-u*.3,u*.08,'#203832')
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
      dot(...p(.699,side*1.008,1.005),u*.11,color,u*.068)
    })
  }
  function building(x,y,w,h,i=0){
    const d=8,trim='#e8ddbc',shadow='#a99c84',windowColor='#315664';
    const wallColor=['#ac603e','#bf8b5a','#a16352','#c88e64'][i%4];
    ground(x+.3,y-.41,w+1,d+1,'#102e363d');
    place(x+w/2,y+d/2,()=>{
      block(x,y,w,d,h,'#b2b39e',wallColor,'#885142');
      const sideY=y>eyeY?y:y+d,sideX=x>eyeX?x:x+w,s=sideY===y?-1:1;
      const n=~~(w/2.45),dx=w/n;
      for(let j=0;j<n;j++){
        const X=x+dx*(j+.5),q=dx*.68;
        for(let z=4;z<h-1.87;z+=2.97){
          south(X-q*.53,sideY,q*1.06,2,z-.072,'#e2cfb3');
          south(X-q*.48,sideY,q*.96,1.79,z,night&&(j+Math.floor(z))%3?'#ffbf66':windowColor);
          south(X-q*.47,sideY,q*.88,.55,z+1.12,'#73929a');
          south(X-.044,sideY,.089,1.75,z,shadow);
          south(X-q*.64,sideY,q*1.28,.14,z-.143,trim)
        }
        south(X-dx*.47,sideY,dx*.94,3.24,.06,'#23463f');
        south(X-dx*.399,sideY,dx*.799,2.23,.33,j===1?'#37545a':'#638587');
        south(X-dx*.39,sideY,dx*.78,.48,1.85,'#96afab');
        south(X,sideY,.08,2.36,.14,'#243f3c');
        const a=X-dx*.48,b=dx*.96;
        face([[a,sideY,3.46],[a+b,sideY,3.46],[a+b,sideY+s*.71,2.75],[a,sideY+s*.71,2.75]],i%2?'#c76a42':'#35765a');
        south(a,sideY+s*.71,b,.25,2.51,i%2?'#b14f31':'#1b573e');
        south(a,sideY+s*.71,b,.052,2.47,trim)
      }
      for(let z=.66;z<h-1.6;z+=3.1)for(let j=0;j<3;j++){
        const v=y+.65+2.36*j;
        wall(sideX,v,1.55,1.96,z,'#d3b595');wall(sideX,v+.077,1.36,1.8,z+.068,night?'#e1ad61':windowColor);
        wall(sideX,v+.087,1.36,.45,z+1.16,'#64878e')
      }
      for(let z of [3.44,h-.64,h-.28]){
        south(x-.11,sideY+s*.11,w+.22,.188,z,trim);wall(sideX,y-.11,d+.22,.188,z,shadow)
      }
      ground(x+.24,y+.24,w-.48,d-.48,'#b1ad98',h+.064);
      for(let [a,b,W,Dd] of [[x,y,w,.19],[x,y+d-.19,w,.19],[x,y,.19,d],[x+w-.19,y,.19,d]])block(a,b,W,Dd,.25,trim,shadow,shadow,h);
      block(x+1.43,y+3.55,2.64,2.08,.68,'#ece8d5','#8e978e','#74847e',h+.13);
      for(let j=0;j<6;j++)ground(x+1.6,y+3.78+.27*j,2.26,.14,'#495e59',h+.872)
    })
  }

  function lower(y,head,detail){
    txt(head,30,y,29,cream,'left',true);txt(detail,30,y+39,22,'#dcead6')
  }
  function narration(a,b,k){
    rect(0,575,900,105,ink);
    clip(0,575,900,105);
    if(k<1)lower(609-k*105,...a);
    if(k>0)lower(714-k*105,...b);
    c.restore()
  }
  // Ride along the road, past the last braking marker and into the
  // neighbourhood crossing. The two road sections share one vanishing point.
  function approach(){
    const u=(t-9.4)/2.6,f=phase(u,.108,.957),L=56;
    const lift=sin(PI*f),turn=phase(u,.25,.991);
    const az=lerp(.07,.589,turn),pitch=lerp(.603,.437,turn)+lift*.29;
    const distance=lerp(32.45,23.44,f)+8*lift,focal=lerp(888,794,f);
    const x=(L-.22)*f,y=lerp(-.8,.06,turn);
    const camera=(off)=>view(az,pitch,distance,focal,x-off,y,427-7*turn,282+51*turn);
    camera(0);background();
    const joint=20,end=L-18;
    function pavement(a,b,c0,c1,col){
      face([[-60,a],[joint,a],[end,c0],[88,c0],[88,c1],[end,c1],[joint,b],[-60,b]],col)
    }
    pavement(-5.67,5.67,-8,8,'#d6cfbc');
    pavement(-4.84,4.84,-5.91,5.91,'#556265');
    for(let r of [-1,1]){
      pavement(4.48*r,4.48*r+.125,5.44*r,5.56*r,'#fff6d4');
      pavement(5.69*r,7.16*r,5.91*r,8*r,'#c0bd9f');
      for(let i=0;i<31;i++)ground(-28+1.57*i,5.68*r,.024,1.5*r,'#637764')
    }
    for(let i=0;i<9;i++)ground(-26+6.45*i,0,3,.127,'#f5f1dd');
    ground(-10,-4.5,.176,9,cream,.015);
    for(let x of [-3,7,17])ground(x,-4.5,.083,9,'#f9f6da64',.017);
    for(let r of [-1,1]){
      face([[joint,0],[joint,.091*r],[end,1.566*r],[end,1.48*r]],'#f8be55')
    }
    camera(L);
    const west=-18;
    ground(west,-8,72,16,'#dcceac');ground(west,-5.91,72,11.82,'#5c686c');
    for(let j of [-1,1]){
      ground(west,j*5.44,99,.12*j,'#fbf0da');ground(west,j*1.48,99,.086*j,'#f8be55');
      ground(west,j*5.83,99,.23*j,'#fff5d8');
      for(let i=12;i<48;i++)ground(-35+1.52*i,j*6.1,.029,j*1.92,'#425d5055');
      for(let i=0;i<7;i++)ground(-1.65,j*(1.588+.594*i),3.3,.324*j,'#fff4df');
      ground(-1.26,j*5.96,2.52,.6*j,'#ebae42');
      for(let k=0;k<14;k++)for(let n=0;n<3;n++)dot(...P(-1.185+k*.18,j*(6.08+.17*n)),1.36,'#a55d2b')
    }
    texture();
    camera(0);
    for(let i=0;i<17;i++){
      const a=2.64+random()*1.24,b=3.87+random()*.97;
      tree(-34+4.08*i,8.81,a,i*4);tree(-31+4.06*i,14.1,b,i+2);
      if(i%4===0)lamp(-24+2.94*i,5.42)
    }
    const labels=[];
    for(const [mph,row,col,accent] of [[20,2.25,'#298285',sky],[30,-2.25,'#d76936',amber]]){
      const d=(mph*.44704)**2/8,m=t-9.4,carX=-12.28+d+37*ease(.36)+20.46*m+6.1*m*m;
      ground(-10,row-.57,d,1.14,accent+'88',.01);
      ground(-10+d-.074,row-1.4,.148,2.8,accent,.02);
      if(m<.85)car(carX,row,0,col);
      labels.push([mph+' mph    '+d.toFixed(1)+' m',P(-9,row)[1]+(row<0?55:-71),row<0?'#90371e':'#155751'])
    }
    paintItems();
    const start=P(-10,0);
    camera(L);seed=1299;
    for(let j=0;j<4;j++)building(-23+12.54*j,12.78,12.39,10.88+j%2*1.96,j%3);
    for(let x of [-18,-13,-8,-3.35,4,9.68,15.2,21.3,27.43]){
      tree(x,9.58,3.09+random()*.79,~~x);lamp(x+1.17,7.89)
    }
    block(-2.21,-1.244,4.42,2.49,.105,'#ddd6be','#c7bf9d','#817c55');
    for(let j of [-1,1]){
      let x=j>0?1.58:-8.1;
      block(x,-1.284,6.52,2.568,.321,'#f0e5cf','#ad9e81','#918776');
      ground(x+.18,-1.087,6.22,2.17,'#84a153',.346);
      ground(-1.39,j*.68,2.78,j*.49,'#ebad46',.114);
      for(let n=0;n<12;n++){
        const a=x+.48+n*.509;
        place(a,.412*sin(n*5.1),()=>{
          const [b,d]=P(a,.31*sin(n*3),.64),u=unit(a,0);
          dot(b,d,u*.324,n%2?'#577d35':'#739b44');
          for(let k=0;k<5;k++)dot(b+u*.201*cos(k*5),d-u*.179*sin(k*5),u*.054,k%2?'#fabe54':'#fff2ca')
        })
      }
      for(let k of [0,1]){
        let p=j*(1.97+k*5.61);
        place(p,0,()=>{
          const u=unit(p,0);wire([[p,0,.21],[p,0,1.25]],'#334441',u*.13);
          wire([[p,0,.94],[p,0,1.23]],'#edb534',u*.14)
        })
      }
    }
    const localTime=t-11.55;
    car(38-7.31*localTime,3.37,PI,'#206796');
    car(59-7.31*localTime,3.37,PI,'#986e4d');
    person(0,-7.66,PI/2,'#e77939',0,1.8);
    paintItems();
    alpha(1-ramp(u,.006,.196),()=>{
      tag('Brake point',start[0],start[1]-110,ink,21);
      line([[start[0],start[1]-87],[start[0],start[1]-57]],cream,2);
      for(let [s,y,col] of labels)tag(s,659,y,col,21)
    });
    narration(['How starting speed changes braking','Both cars slow at 4 m/s² in this example. Distances begin when braking starts.'],
      ['A place to wait','The pedestrian checks the first lane before crossing to the island.'],phase(u,.31,.74))
  }
  function first(g,s,a){
    if(s<=9.4)window.options.ite[2].draw(g,s,a);
    else if(s>=12)window.options.ite[3].draw(g,min(14.94,s-11.55),a);
    else scene(g,s,a,approach)
  }


  // A second, closer vehicle model for the campus drive. The cabin,
  // fenders and roof share edges. Front and rear tires keep their width
  // even when seen along the road rather than from the kerb.
  function sedan(x,y,a,body,L,d,z=0,brake=false){
    if(depth(x,y)<4.18||depth(x,y)>115)return;
    const r=cos(a),s=sin(a),k=L/4.56;
    const side=(eyeY-y)*r-(eyeX-x)*s>0?1:-1,end=(eyeX-x)*r+(eyeY-y)*s>0?1:-1;
    const u=unit(x,y)*k;
    place(x,y,()=>{
      const p=(b,w,h)=>P(x+k*(b*r-w*s),y+k*(b*s+w*r),z+k*h);
      const q=(v,col,w)=>shape(v.map(pt=>p(...pt)),w?null:col,w?col:null,w);
      const flank=(v,col,g=.95)=>q(v.map(([X,H])=>[X,side*g,H]),col);
      const endFace=(X,Y,W,H,h,col)=>q([[X,Y,H],[X,Y+W,H],[X,Y+W,H+h],[X,Y,H+h]],col);
      const rim='#202c36',glass='#233f4b';
      for(const [offset,shade] of [[.21,'#182d3847'],[.062,'#12202c94']]){
        const X=2.22+offset,Y=.92+offset;
        q([[-X,-Y,.005],[X,-Y,.005],[X,Y,.005],[-X,Y,.005]],shade)
      }
      for(let j of [-1,1]){
        const W=.846*j;
        endFace(end*1.56,W-.128,.256,0,.52,'#111a21')
      }
      flank([[-2.23,.255],[2.21,.255],[2.21,.665],[1.98,.813],[1.29,.924],[.396,1.56],[-1.07,1.56],[-1.87,1.017],[-2.21,.932]],body,.924);
      flank([[-2.23,.245],[2.21,.245],[2.21,.675],[1.984,.82],[1.26,.96],[-2.21,.955]],'#0d203240',.932);
      flank([[-2.14,.219],[2.13,.219],[2.2,.312],[-2.19,.312]],rim);
      for(let j of [-1,1]){
        const X=1.434*j;
        for(let [R,col] of [[.387,rim],[.342,'#101922'],[.239,'#a9bdc1'],[.192,'#36454c'],[.083,'#dedabb']]){
          const pts=[];
          for(let i=0;i<22;i++)pts.push([X+R*cos(i*T/22),.359+R*sin(i*T/22)]);
          flank(pts,col,.945)
        }
        if(u>12)for(let i=0;i<7;i++){
          const h=i*T/7-d/.353;
          flank([[X,.359],[X+.208*cos(h-.172),.359+.208*sin(h-.172)],[X+.208*cos(h+.172),.359+.208*sin(h+.172)]],'#c5d2ce',.967)
        }
      }
      const glassSide=(X,H)=>[X,side*(.935-.175*(H-.94)/.62),H];
      q([glassSide(-1.87,.94),glassSide(-1.07,1.56),glassSide(.397,1.56),glassSide(1.28,.94)],body);
      for(let pts of [[[-1.677,.994],[-1.023,1.471],[-.434,1.493],[-.428,.995]],[[-.331,.998],[-.335,1.49],[.351,1.484],[1.096,1.008]]]){
        const win=pts.map(v=>glassSide(...v));
        q(win,glass);q(win.slice(0,3),'#83b9c150')
      }
      q([[-1.76,.941*side,.934],[1.54,.941*side,.934]],'#f3ffefad',max(.54,u*.024));
      q([[-.39,.948*side,.928],[-.383,.948*side,.314]],'#0c19266c',max(.42,u*.018));
      for(let b of [-1.08,-.24])q([[b,.944*side,.822],[b+.193,.944*side,.822]],'#f0e8d4aa',max(.6,u*.037));
      const top=(x0,z0,w0,x1,z1,w1,color)=>q([[x0,-w0,z0],[x0,w0,z0],[x1,w1,z1],[x1,-w1,z1]],color);
      const bonnet=()=>{
        top(.397,1.56,.76,1.28,.942,.936,body);
        top(.453,1.513,.717,1.224,.987,.881,glass);
        top(.503,1.486,.709,.755,1.32,.743,'#94b9c557');
        top(1.223,.984,.913,2.218,.74,.844,body);
        top(1.236,.988,.745,2.21,.743,.657,'#ffffdf44');
      };
      const trunk=()=>{
        top(-1.07,1.56,.76,-1.87,1.017,.937,body);
        top(-1.11,1.523,.714,-1.826,1.061,.858,glass);
        top(-1.139,1.51,.697,-1.328,1.389,.738,'#b1d4d749');
        top(-1.869,1.04,.926,-2.218,.929,.861,body);
      };
      const angleToEnd=abs((eyeX-x)*r+(eyeY-y)*s);
      if(angleToEnd<1.55*(D*alt-z-1.02)){
        if(end>0)trunk();else bonnet()
      }
      top(-1.07,1.56,.76,.397,1.56,.76,body);
      top(-1.015,1.571,.707,.364,1.571,.707,'#fff8d930');
      const fore=end>0,X=2.218*end,H=fore?.741:.929;
      q([[X,-.924,.651],[X,-.904,.272],[X,-.697,.192],[X,.697,.192],[X,.904,.272],[X,.924,.651],[X,.813,H],[X,-.813,H]],body);
      endFace(X,-.893,1.786,.251,.123,'#24353fbd');
      if(fore){
        bonnet();
        q([[X,-.546,.682],[X,-.423,.374],[X,.423,.374],[X,.546,.682]],'#132530');
        for(let j=0;j<3;j++)endFace(X,-.421,.842,.461+.065*j,.017,'#889295')
      }else{
        trunk();
        endFace(X,-.766,1.532,.65,.055,'#19293780')
      }
      endFace(X,-.196,.392,.314,.146,'#f6f5e3');endFace(X,-.138,.276,.355,.041,'#5f8891');
      endFace(X,-.087,.174,.576,.061,'#d0d9cd');
      for(let j of [-1,1]){
        const h=fore?.587:.675;
        q([[X,.481*j,h-.065],[X,.535*j,h+.069],[X,.864*j,h+.091],[X,.881*j,h-.066]],fore?'#fffbe6':brake?'#ff4133':'#c63219');
        endFace(X,.564*j,.275*j,h+.008,.039,fore?'#f8facf':'#ffc883');
        if(night&&fore)glow(...p(X,.68*j,h),u*.54,'#ffe998bf');
        if(night&&!brake&&!fore)glow(...p(X,.68*j,h),u*.24,'#ff674345');
        if(brake&&!fore)glow(...p(X,.68*j,h),u*.35,'#ff483570');
        dot(...p(.748,j*.983,1.02),u*.119,rim,u*.072);
        dot(...p(.75,j*.983,1.044),u*.106,body,u*.051)
      }
    })
  }


  // All positions use the same projected ground plane, including the
  // wheels, the bridge deck and each student's feet on the raised table.
  const jackets=['#a84430','#2b7590','#db9440','#2f6356','#8a4950','#efdbab','#22645c'];
  function student(x,y,angle,i,distance,z=0,h=1.77,opacity=1){
    const u=unit(x,y,z);
    const cx=P(x,y,z)[0];
    if(depth(x,y,z)<4||cx<-2*u||cx>900+2*u)return;
    place(x,y,()=>{
      c.save();c.globalAlpha*=opacity;
      const f=cos(angle),s=sin(angle),phase=distance*4.44+i*.5;
      const p=(a,b,k)=>P(x+f*a-s*b,y+s*a+f*b,z+k*(h/1.77));
      const skin=['#a7613b','#d89969','#b6764f','#eed29a','#73452a'][i%5],shirt=jackets[i%7],pants=i%3?'#263746':'#433d38';
      const limb=(points,col,w)=>line(points.map(a=>p(...a)),col,max(.6,w*u));
      const side=(eyeY-y)*f-(eyeX-x)*s>0?1:-1;
      const facing=(eyeX-x)*f+(eyeY-y)*s>0;
      const v=.017*cos(phase*2);
      dot(...p(.08,0,.009),u*.36,'#15242345',u*(.065+.19*alt));
      line([p(0,0,.008),P(x+.56,y+.64,z+.021)],'#28322536',u*.24);
      for(let j of [-side,side]){
        const d=j*.305*cos(phase),a=max(0,-j*sin(phase))*.15;
        limb([[0,j*.103,.854+v],[d*.56+.046,j*.115,.493+a*.67],[d,j*.117,.087+a]],pants,.147);
        limb([[d-.056,j*.12,.055+a],[d+.128,j*.12,.05+a]],'#ede4c8',.106)
      }
      const pack=()=>{
        limb([[-.174,0,1.24+v],[-.209,0,.906+v]],'#1e3338',.309);
        dot(...p(-.296,0,1.01+v),u*.136,'#384957',u*.104)
      };
      const arm=j=>{
        const d=-j*.24*cos(phase);
        limb([[.03,.208*j,1.356+v],[d*.35,.248*j,1.098+v],[d+.104,.233*j,.885+v]],skin,.096);
        limb([[.026,.202*j,1.325+v],[d*.32,.242*j,1.17+v]],shirt,.146)
      };
      if(facing)pack();arm(-side);
      limb([[0,0,.979+v],[.035,0,1.26+v]],shirt,.405);
      if(!facing)pack();
      dot(...p(.051,0,1.579+v),u*.149,skin,u*.184);
      dot(...p(.017,0,1.67+v),u*.154,'#362723',u*(facing?.097:.136));
      if(i%3===1)limb([[-.082,0,1.615+v],[-.174,0,1.384+v]],'#482e24',.174);
      if(i%4===0)dot(...p(.086,0,1.678+v),u*.207,amber,u*.062);
      arm(side);c.restore()
    })
  }
  function oak(x,y,r,i,z=0){
    const d=depth(x,y);
    if(d<3||d>123)return;
    const [X,Y]=P(x,y,z),w=unit(x,y,z)*r;
    if(X<-2*w||X>900+2*w||Y<0||Y>680+4*w)return;
    const wood=foliage()[abs(i)%5];
    c.save();c.globalAlpha=.57;
    c.drawImage(wood.shade,X-w*.58,Y-w*(.045+alt),w*2.9,w*(.27+2*alt));c.restore();
    place(x,y,()=>{
      const sway=.056*sin(t*1.71+i),H=r*1.26+.67;
      wire([[x,y,z],[x-.07,y,z+H*.91]],'#59402a',w*.112);
      wire([[x-.058*r,y,z],[x-.074*r,y,z+H*.73]],'#906442',w*.025);
      for(let j of [-1,1])wire([[x,y,z+H*.37],[x+j*.49*r,y+.21,z+H*.77]],'#5b412d',w*.053);
      for(let j=0;j<3;j++){
        const h=z+H*(j?1.03:1.34);
        const [a,b]=P(x+(j?(j===1?-.437:.465)*r:0)+sway*(1+.35*j),y,h);
        const v=unit(x,y,h)*r*(j?1.5:1.85);
        c.drawImage(foliage()[abs(i+j)%5].crown,a-v*.5,b-v*.5,v,v)
      }
    })
  }
  function graphic(x,y,z,w,h,str,tone,back,axis=false){
    const p=P(x,y,z),l=axis?P(x,y+w,z):P(x+w,y,z),k=P(x,y,z-h);
    c.save();c.transform((l[0]-p[0])/360,(l[1]-p[1])/360,(k[0]-p[0])/52,(k[1]-p[1])/52,...p);
    rect(0,0,360,52,back);
    txt(str,180,27,35,tone,'center',true);c.restore()
  }
  function college(x,y,w,levels,type){
    // Permanent features echo the 2026 footage. Exact dimensions and
    // relative positions are illustrative, including the campus shortcut.
    if(depth(x+w*.5,y)<3||depth(x+w*.5,y)>126)return;
    const z=4.2+levels*3.45,white='#e9e8d4',glass='#204146';
    ground(x+.22,y-.88,w+1.2,12,'#203a2e3a');
    place(x+w*.5,y+3,()=>{
      block(x,y,w,11,z,'#a2a89b',type?'#9f5439':'#c37b53','#8e4d38');
      block(x-.18,y-.23,w+.36,11.26,.3,'#dddbce',white,'#b8b29d',z);
      const count=Math.ceil(w/2.38);
      for(let i=0;i<count;i++){
        const U=x+i*w/count,D=w/count;
        for(let j=0;j<=levels;j++){
          const Z=j===0?.16:4.25+(j-1)*3.45,H=j===0?3.64:2.35;
          south(U+.055,y,D-.11,H,Z,glass);
          const light=night&&((i*19+j*31)%11<5||j===0);
          south(U+.135,y,D-.31,H*.47,Z+H*.49,light?'#ffdb8b':night?'#254141':'#618888');
          south(U+.125,y,D-.295,H*.38,Z+.125,light?'#d58f48':night?'#122e31':'#345a62');
          south(U+D*.5,y,.083,H,Z,white);
          south(U,y,D,.144,Z-.12,'#efd7a9');
          if(!type)south(U-.088,y,.284,H+.45,Z-.1,white)
        }
        if(i%2===0)block(U,y-.44,.333,.44,3.98,'#d7ddc7','#efe6c8','#b5a17c')
      }
      block(x-.05,y-1.26,w+.1,1.32,.26,white,'#eadaba','#b0a17d',3.8);
      for(let k=0;k<4;k++){
        const d=y+.72+k*2.55;
        wall(x+w,d,2.03,z-.41,.055,'#24454b');
        for(let i=0;i<levels;i++)wall(x+w,d+1.08,1,1.13,4.25+3.45*i,night?'#ffc57a':'#688980')
      }
      if(!type){
        const mid=x+w*.638;
        block(mid-3,y-1.62,6,2,z+1.64,white,glass,'#2f5257');
        for(let i=0;i<5;i++){
          const u=mid-2.91+i*1.18;
          south(u,y-1.624,1.1,z+1.53,.06,'#346160');
          south(u+.06,y-1.624,.096,z+1.53,.06,'#aed1c5')
        }
        for(let j=0;j<levels+2;j++)south(mid-3,y-1.624,6,.097,2.85*j+.04,white);
        graphic(mid-3,y-1.63,5.04,6,1.01,'Sangren Hall',cream,'#3e3728');
        block(mid-3.26,y-3.12,6.52,1.58,.2,white,'#e2dfc8','#908368',3.71)
      }
    })
  }

  function flowerBed(x,y,k,r,id){
    if(k<.05)return;
    place(x,y,()=>{
      const [X,Y]=P(x,y,.097*k),u=unit(x,y)*k*r;
      dot(X+u*.16,Y,u*1.43,'#1b2c2643',u*(.08+.92*alt));
      for(let j=0;j<5;j++){
        const d=1.47*PI*j+id,w=sin(d)*.68*u,h=(.764+.27*cos(d))*u;
        const size=(.48+.17*sin(d*.46))*u;
        dot(X+w,Y-.68*h,size,j%2?'#2c5c38':'#3a7135',.58*h);
        dot(X+w-.13*size,Y-.84*h,size*.84,j%2?'#5e923e':'#78a448',.39*h);
        for(let n=0;n<4;n++){
          const a=n*4.913+id+j;
          dot(X+w+.65*size*cos(a),Y-h*(.95+.16*sin(a)),u*.083,n%3?'#ffd05c':'#fff4cd')
        }
      }
    })
  }

  function furniture(x,y,id,f){
    if(f<=.01)return;
    // The fabric lifts from its centre as the umbrella opens.
    place(x,y,()=>{
      const iron='#223735',cap='#eebb5a';
      const z=.85*f,shade=1.88*f;
      face(arc(x+.92*f,y+.61*f,shade),'#3b341e3e');
      wire([[x,y,.04],[x,y,2.91*f]],'#563b27',max(.7,unit(x,y)*.066));
      face(arc(x,y,.74*f,z),iron);
      for(let j=0;j<3;j++){
        const a=id+.5+j*T/3,X=x+1.03*f*cos(a),Y=y+1.03*f*sin(a);
        for(let s of [-1,1]){
          const B=X-s*.251*f*sin(a),D=Y+s*.251*f*cos(a);
          wire([[B-.16*cos(a)*f,D-.16*sin(a)*f,0],[B,D,.46*f],[B+.185*cos(a)*f,D+.185*sin(a)*f,.932*f]],iron,1.6)
        }
        face(arc(X,Y,.294*f,.46*f),'#354640');
        const H=a+.56;
        wire([[X+.45*f*cos(a-.57),Y+.45*f*sin(a-.57),.85*f],[X+.45*f*cos(H),Y+.45*f*sin(H),.85*f]],iron,2.75)
      }
      const rx=1.91*f*f,ed=a=>[x+rx*cos(a),y+rx*sin(a),f*(1.47+.92*f+.06*sin(4*a))];
      for(let j=0;j<12;j++){
        const a=j*T/12,b=a+T/12;
        face([[x,y,3.04*f],ed(a),ed(b)],['#e0a137','#f7c454','#f6b53d','#ffd579'][j%4],cap,.55);
        face([ed(a),ed(b),[...ed(b).slice(0,2),ed(b)[2]-.114*f],[...ed(a).slice(0,2),ed(a)[2]-.114*f]],'#c98527')
      }
      dot(...P(x,y,3.06*f),max(1,unit(x,y)*.059*f),'#624018')
    })
  }
  function courtyard(){
    const g=phase(t,4.63,6.21);
    ground(-59,-11.4,52,25.4,'#d6ccad');
    ground(-59,-9.82,52,19.64,'#626e6e');
    for(let s of [-1,1]){
      for(let j=0;j<14;j++)ground(-54.565+3.59*j+(s>0?0:1.79),4.04*s,.098,5.4*s,'#f9f0d2');
      ground(-54,s*9.4,44.76,s*.104,cream)
    }
    if(t<5.25)for(let side of [-1,1])for(let j=0;j<5;j++){
      const x=-42+7.18*j+(side>0?0:1.79);
      const time=max(0,t-.52-.095*(side>0?j:4-j));
      const speed=14.8;
      const progress=time<1.7?speed*time*time/3.4:speed*(time-.85);
      const r=4.58,k=min(PI/2,progress/r),travel=max(0,progress-r*PI/2);
      const X=x-side*(r*(1-cos(k))+travel),Y=(6.49-r*sin(k))*side;
      if(X<-58||X>2)continue;
      sedan(X,Y,side>0?-PI/2-k:PI/2-k,colors[(2*j+(side>0?0:3))%8],4.49,progress)
    }
    if(g>0){
      // New lawn and paving settle into the former parking footprint.
      alpha(g,()=>{
        ground(-59,-9.85,52,19.7,'#8dac56');
        for(let j=0;j<16;j++)ground(-58.9+j*3.27,-9.85,1.615,19.7,'#a8c86547');
        ground(-59,-1.84,52,3.68,'#f3dcb2');
        ground(-26,-11.4,3.8,25.4,'#edddb8');
        for(let i=0;i<31;i++)ground(-58+i*1.68,-1.84,.037,3.68,'#957c5461');
        for(let i=0;i<18;i++)ground(-26,-10+i*1.34,3.8,.047,'#87613d4c');
        for(let i=0;i<780;i++){
          const x=-47+random()*37,y=19*random()-9.5;
          if(abs(y)>1.86&&(x<-26||x>-22.2))ground(x,y,.076,.032,i%3?'#f8d167aa':'#41644399')
        }
      });
      for(let s of [-1,1])for(let i=0;i<3;i++){
        const x=-24+s*(6.29+i*7.27);
        const f=phase(t,5.22+i*.134,6.46+i*.134);
        const y=i%2?-4.05:4;
        if(f>.005){
          face(arc(x,y,3.06*f,.035),'#c19569');
          face(arc(x,y,2.87*f,.05),'#e9bf8c');
          for(let j=0;j<19;j++){
            const a=j*T/19;
            wire([[x,y,.061],[x+2.96*f*cos(a),y+2.96*f*sin(a),.061]],'#a6784546',.77)
          }
          furniture(x,y,i+2*s,f)
        }
        const size=phase(t,5.67+i*.13,7.38+i*.12);
        if(size>.07){
          oak(x+s*(i===0?4.25:.9),-1.25*y,size*(2.18+.42*sin(i)),i+3*s);
          oak(x+s*1.9,9.18,size*2.24,i+22*s)
        }
        if(f>.1){
          for(let j=0;j<7;j++)block(x-2.18+j*.625,y>0?6.27:-6.73,.62,.43,.44*f,'#dad3ab',j%2?'#ad9e7c':'#a89b79','#918163');
          for(let j=0;j<4;j++){
            const X=x-2.12+j*.93;
            face(arc(X,y>0?7.37:-7.37,.64*f,.2),'#417034')
          }
        }
      }
    }
    for(let j of [-1,1])for(let i=0;i<6;i++){
      const x=-24+j*(4.3+.87*i),y=-7.48+.3*cos(i);
      flowerBed(x,y,phase(t,5.9+i*.051,7.8),.45+.063*sin(i*3),j*i);
      flowerBed(x,y+14.78,phase(t,6+i*.047,7.65),.42+.082*sin(i*3),j*i)
    }
    college(-49,17.2,39,3,0);
    for(let j=0;j<9;j++){
      const x=-45+j*4.51;
      if(abs(x+24.1)<6.4)continue;
      if(j%2)lamp(x,12.09);else oak(x,13.32,2.17,j+5)
    }
    // People on the perimeter stay outside the parking aisles.
    for(let i=0;i<8;i++){
      const s=i%2?1:-1,d=t*(1.22+.075*(i%3));
      student(-47+mod(i*6.725+s*d,38),11.49+s*.45,i%2?0:PI,i,d)
    }
    if(t>5.5)for(let i=0;i<8;i++){
      const step=t-5.5,d=step*(1.31+.077*(i%3)),s=i%2?-1:1;
      if(i<6){
        const x=s>0?-43+i*2.09+d:-9-i*1.37-d;
        student(x,s*.77,s===1?0:PI,i+1,d,0,1.77,ramp(t,5.5,6.4))
      }else{
        const y=s*(d-11)+(i%4-1.5)*1.13;
        student(-24.1+s*.75,y,s*PI/2,i,d,0,1.77,ramp(t,5.5,6.4))
      }
    }
  }


  function hilltop(){
    if(eyeY>45)return;
    const H=5.72,Y=47,D=1.79,R=12.6;
    const steel='#624633',dark='#3c352e',brass='#ffc847';
    // The elevated ends join two landscaped banks. Pillars stand outside
    // the carriageway and both footpaths.
    for(let side of [-1,1]){
      const base=side*8.5,upper=side*12.47,edge=side*58;
      place(side*10.2,45.49,()=>{
        face([[base,62],[upper,54,H],[edge,54,H],[edge,62]],'#92ab5e');
        face([[base,33],[upper,41,H],[upper,54,H],[base,62]],'#638141');
        face([[upper,41,H],[upper,54,H],[edge,54,H],[edge,41,H]],'#91ad50');
        face([[base,33],[upper,41,H],[edge,41,H],[edge,33]],'#8fad4d');
        for(let j=0;j<47;j++){
          const k=j/47,z=H*k,d=lerp(33,41,k);
          wire([[lerp(base,upper,k),d,z],[edge,d,z]],j%3?'#5d7c321c':'#bfcb5e45',1.7)
        }
        // Retaining walls turn toward the road under the abutments.
        for(let j=0;j<10;j++){
          const h=.508*j,x=side*(10.46+.08*j),y=38+.54*j;
          face([[x,y,h],[x,55,h],[x,55,h+.507],[x,y,h+.507]],j%2?'#938364':'#a28b6c');
          for(let k=0;k<11;k++){
            const Y=y+k*1.3;
            wire([[x,Y,h],[x,Y,h+.5]],'#5549326e',.84)
          }
          south(x,y,side*3.3,.512,h,j%2?'#cbb78f':'#cebc97');
          wire([[x,y,h],[side*13.76,y,h]],'#75633d47',1)
        }
        block(side*10.33,43,side*3.6,9.6,.287,'#dfcfad','#af976f','#776a54',5.085);
        ground(upper,45.21,42*side,3.58,'#e8ce94',H+.01)
      });
      for(let i=0;i<4;i++)oak(side*(15.72+7.1*i),50.9,2.62,i+4,H);
      for(let i=0;i<4;i++){
        const x=side*(12.44+i*2);
        oak(x,37+1.22*sin(i),1.33+.52*sin(i*3.3),i+13,2.56+.89*sin(i))
      }
      for(let i=0;i<16;i++){
        const y=36.6+.768*i;
        flowerBed(side*(8.81+.23*sin(i*4)),y,1,.636+.15*sin(i),side*i)
      }
      lamp(side*8.24,38.1);
    }
    const rear=Y+D,front=Y-D;
    const beam=(y,near)=>{
      const rise=x=>H+1.74+.94*(1-x*x/(R*R));
      const pt=(x,z)=>[x,y,z];
      const top=[];
      for(let j=0;j<=14;j++){
        const x=-R+j*(R*2/14);
        const z=rise(x);top.push(pt(x,z));
        wire([pt(x,H-.15),pt(x,z)],near?steel:dark,unit(x,y)*.116);
        if(j<14){
          const xx=x+R*2/14;
          wire([pt(x,j%2?H:z),pt(xx,j%2?rise(xx):H)],near?steel:dark,unit(x,y)*.101)
        }
      }
      wire(top,near?steel:dark,unit(0,y)*.162);
      wire(top.map(([x,y,z])=>[x,y,z+.076]),'#d78843',unit(0,y)*.029)
    };
    const rails=(y,near)=>{
      const u=unit(0,y);
      for(let j=0;j<140;j++){
        const x=-14+j*.2;
        wire([[x,y,H],[x,y,H+1.17]],near?brass:'#db9830',u*.053)
      }
      for(let z of [.08,1.14,1.245])wire([[-14,y,H+z],[14,y,H+z]],near?'#ffc841':'#cd882d',u*.069)
    };
    if(depth(0,Y,H)<3)return;
    face([[-12.6,Y-1,-.02],[-11.2,Y+.25,-.02],[11.7,Y+.25,-.02],[11.7,Y-2.74,-.02],[-12.6,Y-2.74,-.02]],'#13323834');
    ground(-12.9,Y-.44,25.8,4.23,'#12222c56');
    place(0,Y,()=>{
      beam(rear,false);rails(rear,false);
      // Braces and girders are visible from below on the way to Valley.
      block(-14,front,28,2*D,.46,'#cdac72','#563b2b','#4e3426',H-.46);
      face([[-14,front,H-.46],[14,front,H-.46],[14,rear,H-.46],[-14,rear,H-.46]],'#382c25');
      for(let i=0;i<14;i++){
        const x=i*2-13;
        south(x,front,.094,.46,H-.46,'#a37040');
        wire([[x,front,H-.505],[x,rear,H-.505]],'#6d5034',unit(x,Y)*.12)
      }
      wire([[-14,front,H-.11],[14,front,H-.11]],'#b17d4d',unit(0,Y)*.093)
    },1.03);
    for(let i=0;i<12;i++){
      const d=i%2?1:-1,travel=t*(1.31+.072*(i%3));
      student(mod(i*7.345+d*travel,50)-25,Y+.67*d,d>0?0:PI,i,travel,H+.025)
    }
    place(0,front,()=>{
      rails(front,true);beam(front,true);
      for(let z of [H,H-.419])wire([[-14,front,z],[14,front,z]],steel,unit(0,Y)*.12)
    },-.25)
  }
  function residence(){
    for(let j=0;j<3;j++)college(-47,63+17*j,31,3+j%2,j+1);
    for(let j=0;j<3;j++)college(14,58+19*j,30,3+j%2,j+1)
  }
  function dining(){
    const x=-10.55,y=77,L=29,H=6.78;
    if(depth(x,y+10)<3)return;
    place(x-4,y+14,()=>{
      block(x-19,y,19,L,H,'#c0b9a7','#bb6841','#20454b');
      for(let j=0;j<32;j++){
        const a=y+j*L/32;
        if(a<88||a>95){
          wall(x+.013,a,.837,H-.26,.13,j%4?'#ba6537':'#a75c37');
          for(let k=0;k<5;k++)wall(x+.027,a+k*.157,.029,H-.48,.22,'#f3ad65')
        }else{
          wall(x+.027,a,.807,4.89,.01,'#345c61');
          wall(x+.038,a+.08,.175,4.78,.06,'#618585');
          wall(x+.041,a,.048,5,.02,cream)
        }
      }
      wall(x+.052,y,L,.19,.095,'#806751');
      block(x-19.82,y-.84,21.82,L+1.68,.54,'#ced2cb','#615448','#633f2a',H);
      for(let j=0;j<13;j++)south(x-19+j*1.42,y,1.08,H-.91,.51,'#2b4c4f');
      block(x,87,2.84,10,.267,'#b4b5a8','#7a4927','#603a29',4.57);
      graphic(x+.051,87.12,6.23,10.68,1.405,'Valley Dining Center','#fff0cb','#3b3830',true)
    })
  }


  function crossSign(x,y,side){
    place(x,y,()=>{
      const [X,Y]=P(x,y,2.42),u=unit(x,y,2.42),R=1.12*u;
      wire([[x,y,.044],[x,y,3.75]],'#475051',u*.102);
      wire([[x+.022,y-.035,.08],[x+.022,y-.035,3.65]],'#e6d7b4',u*.028);
      local(X,Y,PI*.25,()=>{
        rect(-R*.51,-R*.51,1.02*R,1.02*R,side>0?'#ffbd2c':'#b0a78a',.089*R);
        if(side>0){
          rect(-R*.48,-R*.48,.96*R,.96*R,'#352b21',.079*R);
          rect(-R*.451,-R*.451,.902*R,.902*R,'#ffd337',.067*R)
        }
      });
      if(side>0){
        txt('SPEED',X,Y-R*.108,R*.183,'#322d24','center',true);
        txt('HUMP',X,Y+R*.118,R*.183,'#322d24','center',true);
        rect(X-u*.328,Y+u*.847,u*.656,u*.54,'#fed035',.06*u);
        local(X,Y+u*1.12,-.697,()=>{
          line([[-u*.246,0],[u*.229,0]],'#262d29',u*.09);
          shape([[-.25*u,0],[-u*.033,-u*.156],[-u*.033,.155*u]],'#262d29')
        })
      }
      const a=sin(t*6.283);
      const [B,D]=P(x,y,3.52);
      rect(B-.308*u,D-u*.361,.616*u,.722*u,'#e39328',.082*u);
      dot(B,D,u*.266,'#44392e');
      if(side>0&&a>.02)glow(B,D,u*.913,'#ffa92794');
      dot(B,D,u*.214,side>0?(a>.02?'#fff46a':'#a36a22'):'#635647')
    })
  }
  function crossingSite(){
    const level=.166;
    ground(-10.6,90,34,4,'#dfd1ad',.01);
    for(let j of [-1,1]){
      const y=92+j*2;
      face([[-4.16,y,level],[4.16,y,level],[4.16,y+1.28*j,0],[-4.16,y+1.28*j,0]],j<0?'#827365':'#d4b489');
      for(let i of [-3.1,-1.09,1.09,3.1]){
        face([[i-.42,y,level],[i+.42,y,level],[i,y+j*.76,.066]],'#f2e7c9')
      }
      ground(4.184*j,90.51,.57*j,2.98,'#e4a332',level);
      for(let i=0;i<18;i++)for(let n=0;n<3;n++)dot(...P(j*(4.27+.169*n),90.6+.158*i,.18),max(.41,unit(0,y)*.03),'#913f19');
      ground(.34*j,92-j*4.28,3.54*j,.29*j,'#fff4df',.012)
    }
    ground(-4.16,90,8.32,4,'#a97f64',level);
    for(let i=0;i<8;i++)ground(-3.94+i*.824,90.24,.461,3.52,'#fff8e1',level+.004);
    crossSign(7.78,88.28,1);crossSign(-4.84,97.08,-1);
    place(0,88.39,()=>{
      const [X,Y]=P(0,88.39,1.58),k=unit(0,88.39);
      block(-.295,88.23,.59,.32,.11,'#edb42d','#9b7122','#bd9529');
      rect(X-k*.23,Y,k*.46,k*1.45,'#d9ee59',.03*k);
      const triangle=(s,col)=>shape([[X-s,Y+k*.166],[X+s,Y+k*.166],[X,Y+k*.166+s*1.861]],col);
      triangle(k*.214,'#c03c2d');triangle(k*.149,'#fff8e8');
      dot(X,Y+k*.718,k*.064,ink);
      line([[X,Y+k*.798],[X,Y+k*1.035]],ink,k*.079);
      line([[X-k*.132,Y+k*.974],[X,Y+k*.839],[X+k*.122,Y+k*.96]],ink,k*.054);
      line([[X-k*.13,Y+k*1.26],[X,Y+k*1.012],[X+k*.13,Y+k*1.267]],ink,k*.063)
    });
    for(let i=0;i<4;i++){
      const dir=i%2===0?1:-1,travel=1.65*(t-25.66-i*.37);
      const x=dir*(travel-7.5);
      if(x< -9.97||x>19.4)continue;
      const y=92+dir*.68+(i>1?.53:-.25);
      student(x,y,dir>0?0:PI,6+i,travel,level)
    }
    if(eyeY>49){
      for(let j=0;j<6;j++){
        const y=79+mod(t*1.28+5.64*j,33);
        if(y<87||y>96)student(-7.35,y,PI/2,j,1.28*t)
      }
    }
  }
  function road(){
    const pavement='#535e62',buff='#e8d5ab';
    ground(-4.49,-40,8.98,213,'#d3c5a6');
    ground(-4.16,-40,8.32,213,pavement);
    for(let d of [-1,1]){
      ground(5.61*d,-40,1.98*d,209,buff);
      ground(3.89*d,-41,.092*d,211,'#fdf6df');
      ground(.086*d,-41,.103*d,129,'#fed05b');
      ground(.086*d,96,.103*d,72,'#fed05b');
      for(let j=0;j<84;j++)ground(5.61*d,-38+2.38*j,d*1.98,.033,'#8d7a59a1');
      for(let x of [1.24,2.83])ground(x*d,-40,.196*d,207,'#283c441c')
    }
    for(let j=0;j<19;j++)ground(-4.16,j*8.6,8.32,.033,'#27303750');
    for(let j=0;j<2;j++){
      const s=j===0?1:-1,x=2.057*s;
      // At the raised table the first pair of drivers wait until the
      // last student has reached the opposite sidewalk.
      const stop=92-s*6.97,a=27.03+.16*j,b=34.11+.13*j;
      const dt=max(0,a-t),v=8.1;
      const back=dt<2.75?v*dt*dt/5.5:v*(dt-1.375);
      const forward=max(0,t-b)**2*1.73;
      for(let i=0;i<3;i++){
        const d=stop+s*(-back+forward-8.84*i);
        if(d<6)continue;
        let z=.166*(1-ramp(abs(d-92),2,3.28));
        const body=i===0?['#167c86','#d56432'][j]:colors[(i*3+2*j)%8];
        sedan(x,d,s*PI/2,body,4.57,d*s,z,t>a-.84&&t<b)
      }
      for(let i=0;i<10;i++){
        const d=stop+s*(v*(t-25.655)+17+16.19*i+j*5.8);
        if(d<2||d>149)continue;
        sedan(x,d,s*PI/2,colors[(i*3+2*j+5)%8],4.43,d*s,.166*(1-ramp(abs(d-92),2,3.28)))
      }
    }
  }
  function surroundings(){
    const horizon=cy-F*alt/up;
    rect(0,0,900,680,night?gradient(0,max(175,horizon),'#071e25','#153f42','#966744'):gradient(0,max(175,horizon),'#679dbb','#aacfd7','#ffedc5'));
    for(let i=0;i<28;i++)dot(23+i*37+sin(i*15)*46,49+61*cos(i*5),41+28*cos(3*i),night?'#bfedce09':'#fff5db37',6+3*cos(i*17));
    if(night){
      for(let i=0;i<103;i++)dot(9*i,85+83*cos(i*23),i%3?.74:1.12,'#fff5d2aa');
      glow(706,69,99,'#fce29755');dot(706,69,19,'#fff2ca')
    }else glow(706,69,182,'#fff4b58c');
    for(let i=0;i<67;i++)dot(14*i,horizon+4,21+9*cos(65*i),night?'#1a392e':i%2?'#678257':'#648d6d');
    rect(0,max(0,horizon+9),900,680,night?'#214932':'#8cad54');
    for(let j=-10;j<32;j++)ground(-73,j*4.55,146,2.29,j%2?'#c7d57822':'#bdd46125');
    for(let i=0;i<24;i++){
      const s=i%2===0?1:-1,y=8+i*5;
      if(y>37&&y<55||y>77&&y<98)continue;
      oak(s*(9.67+.88*sin(i*4)),y,2.44+.86*cos(i*7),i+4);
      if(i%3===1)lamp(s*5.12,y-1.98)
    }
    for(let i=0;i<12;i++){
      if(abs(-32+6*i)>8)oak(-32+6*i,124+2*sin(i*3.5),3.87+.71*cos(5*i),i);
      oak(16.38+(i%2)*3,78+3*i,2.3+.46*sin(i*5),i)
    }
  }
  function campus(){
    const a=phase(t,0,10.84),b=phase(t,11,13.5),d=phase(t,13.5,22.5);
    const flight=phase(t,22.5,25),turn=phase(t,23.67,25),e=phase(t,25,36);
    const cx=lerp(-25.7+1.15*a,0,phase(t,11,13.04));
    const cy=47*phase(t,11.15,13.5)+45*flight;
    const f=lerp(lerp(826,751,a),725,b);
    const az=lerp(.149-.174*a,.048-.073*d,b)-turn*(.596+.146*e);
    const tilt=lerp(.578-.326*a,.133-.03*d,b)+.197*sin(PI*b)+turn*(.226+.093*e);
    const distance=lerp(36.8-11.3*a,29.5-4*d,b)-turn*(4.15+.92*e);
    view(az,tilt,distance,f,cx,cy,450,lerp(376,403,b)-turn*77);
    surroundings();road();residence();
    if(eyeY<12) courtyard();
    if(t>10.85)hilltop();
    if(t>11.81){dining();crossingSite()}
    texture(0,0,900,575);
    paintItems();
    const words=[
      ['Lots 68 and 69 in 2024','Students walked through a parking area near Sangren Hall.'],
      ['Green space in 2025','Paths, seating and trees replaced the two parking lots.'],
      ['Hilltop pedestrian bridge','Students cross above Loop Road while traffic moves below.'],
      ['Valley Dining Center','Drivers yield at the raised crossing. An amber beacon alerts them.']
    ];
    const row=t<10?0:t<21?1:2;
    narration(words[row],words[row+1],row===0?phase(t,4.54,5.88):row===1?phase(t,11.6,12.88):phase(t,23.1,24.47))
  }
  function second(g,s,a){scene(g,s,a,campus)}
  (window.storyArt ||= {}).safety={first,second,segments}
})();
