/* Michigan freeway work zones. Drawings after SPR-1774, chapter 6.
   The camera and field animations are explanatory, not measured trajectories. */
(() => {
  'use strict';
  const TAU=Math.PI*2, paint=['#3f80ab','#f6f3e7','#a63f36','#f2ba54','#718894','#d0d5d0','#195756','#6178a4'];
  const mod=(v,n)=>((v%n)+n)%n, mix=(v,w,p)=>v+(w-v)*p, ease=v=>(v=Math.max(0,Math.min(1,v)),v*v*(3-2*v));
  const seed=n=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
  let c,N,bg,ink,dim,jade,gold;
  function shape(pts,fill,stroke,w=1){
    c.beginPath();
    for(let i=0;i<pts.length;i++)c[i?'lineTo':'moveTo'](...pts[i]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  const line=(p,color,w=1)=>shape(p,null,color,w);
  function rect(x,y,w,h,color,r=0){
    c.fillStyle=color;
    if(!r){c.fillRect(x,y,w,h);return}
    c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  function dot(x,y,r,color,h=r){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);c.fill()
  }
  function txt(str,x,y,size,col,align='left',bold=false){
    c.fillStyle=col;c.font=(bold?'bold ':'')+size+'px Cambria,serif';
    c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)
  }
  function fade(y1,y2,...colors){
    const grad=c.createLinearGradient(0,y1,0,y2);
    colors.forEach((color,i)=>grad.addColorStop(i/(colors.length-1),color));return grad
  }
  const cached={};
  function staticLayer(name,build){
    const dpr=Math.max(1,Math.min(2,Math.ceil(c.getTransform().a)));
    let bound=cached[name];
    if(!bound||bound.N!==N||bound.dpr!==dpr){
      const canvas=document.createElement('canvas');canvas.width=dpr*900;canvas.height=dpr*680;
      const g=c;c=canvas.getContext('2d');c.scale(dpr,dpr);
      try{build()}finally{c=g}
      bound=cached[name]={canvas,N,dpr}
    }
    c.drawImage(bound.canvas,0,0,900,680)
  }
  /* Shoulder camera looking upstream. Metres across road, along road, above pavement. */
  const P=(x,s,z=0)=>{const d=Math.max(1.1,.886*s+.463*x);return [69+824*x/d,169+730*(3.85-z)/d]};
  const strip=(a,b,s,e,col)=>shape([P(a,s),P(a,e),P(b,e),P(b,s)],col);
  function grove(x,y,r,rng,layer){
    const colors=N?[['#233d49','#29464b','#324f4e'],['#133131','#25433d','#345543'],['#101f22','#163731','#284b38']]
      :[['#538074','#749781','#99b58a'],['#245943','#48804b','#73a354'],['#193f2c','#386230','#63863c']];
    const [lo,mid,hi]=colors[layer];
    if(layer<2)rect(x-r*.055,y-r*.35,r*.12,r*.74,N?'#152220':'#564737');
    for(let i=0;i<18;i++){
      const a=rng()*TAU,v=rng()**.5*r*.7,s=r*(.23+rng()*.18),u=x+v*Math.cos(a),b=y-r+.94*v*Math.sin(a);
      dot(u,b,s,lo,1.16*s);
      dot(u+s*.17,b-s*.33,s*.84,mid);
      for(let j=0;j<17;j++){
        const k=s*rng()**.56,t=rng()*TAU;
        dot(u+k*Math.cos(t),b+k*Math.sin(t)-s*.36,s*(.05+.16*rng()),rng()<.37?hi:mid,s*(.08+rng()*.18))
      }
    }
  }
  function shoulder(){
    const r=seed(1774);
    rect(0,0,900,600,N?fade(0,230,'#102536','#2e525b','#dd8c5c'):fade(0,220,'#75b3d0','#d9ebdd','#fde7b4'));
    if(N){
      for(let j=0;j<74;j++)dot(900*r(),150*r(),.4+r(),'#fff8dc7d');
      dot(538,67,23,'#fff2ce');dot(546,60,21,'#1e3d4a')
    }else{
      for(let j=0;j<14;j++){
        const x=900*r(),y=r()*114;
        for(let i=0;i<20;i++)dot(x+r()*140-70,y+r()*22,13+r()*49,'#fff9e732',6+r()*10)
      }
    }
    rect(0,170,900,450,N?'#162f2c':'#80a34c');
    for(let j=0;j<2;j++)for(let x=40;x<1040;x+=10+28*r()){
      const z=x/900;
      grove(x,173+78*z+2*j,(11+z*(j?51:73))*(.77+r()*.52),r,j)
    }
    strip(16.8,27,-6,700,N?'#334446':'#979893');
    strip(17.6,17.72,-6,700,'#ffd364');strip(25.1,25.24,-6,700,'#fff5df');
    strip(1.25,12.3,-4,700,N?fade(178,608,'#415052','#2f4146','#233337'):fade(175,580,'#9ea59e','#898b8b','#a9a49c'));
    strip(1.25,3,-4,700,N?'#c0bbb416':'#ebd4b554');
    strip(10.45,12.3,-4,700,'#00000012');
    for(let i=0;i<39000;i++){
      const x=r()*900,y=172+r()*426;
      const grass=(y>169+(x-69)*2.73);
      if(grass){rect(x,y,.7+1.7*r(),1+5*r(),r()>.49?'#11190935':'#e3e7764a')}
      else rect(x,y,r()*2+.3,r()*1.4+.2,r()>.53?'#030c0f1b':'#ffffed26')
    }
    for(let x of [3.9,5.7,7.6,9.5,18.6,20.6,22.5,24.4]){
      for(let k=0;k<4;k++)strip(x-k*.062,x+.18+k*.07,-1,370,'#1b283509')
    }
    for(let i=0;i<50;i++){
      const s=4.6*i+2,ps=[];
      for(let k=0;k<=27;k++)ps.push(P(1.3+k*.405,s+.04*r()));
      line(ps,'#1c242443',Math.max(.55,10/(s+1)))
    }
    strip(3,3.14,-1,650,'#fffbe9');strip(10.4,10.54,-1,650,'#fadc6c');
    for(let i=0;i<45;i++){
      strip(6.72,6.87,12*i+4,12*i+7,'#fffbea');strip(21.28,21.42,12*i-1,12*i+2,'#fffbea')
    }
    for(let i=0;i<125;i++)strip(2.57,2.87,.31*i,.31*i+.10,'#28272048');
    for(let i=0;i<1300;i++){
      const a=12.31+4.45*r(),s=5+r()*60;
      line([P(a,s),P(a+.1,s,.05+r()*.22)],r()>.5?'#32502f88':'#bcca7144',1.3)
    }
    // Wire-rope median barrier, as visible in the field camera view.
    for(let i=0;i<56;i++)line([P(13,5+4.8*i),P(13,5+4.8*i,.88)],N?'#82918b':'#c9c5ac',Math.max(.7,6/(1+.48*i)));
    for(let z of [.43,.65,.8])line([P(13,6,z),P(13,300,z)],'#4b524aaa',1.1);
    for(let s=14;s<115;s+=32){
      line([P(11.84,s),P(11.84,s,1.14)],'#ded6be',2.3);
      line([P(11.84,s,.84),P(11.84,s,1.13)],'#ff9b44',4)
    }
    // Shade from the near tree line.
    for(let i=0;i<180;i++){
      const x=r()*165,y=200+x*2+r()*178;
      dot(x,y,20+r()*58,'#0a281412',25+r()*58)
    }
    for(let i=0;i<6;i++)grove(r()*41-38,201+i*74,70+i*6,r,2);
    for(let i=0;i<5;i++)grove(r()*88-26,35+r()*74,48,r,2);
    if(N)rect(0,170,900,429,'#06142833')
  }
  function motor(x,s,color,truck,away){
    const w=truck?1.16:.93,L=truck?4.05:2.22,h=truck?3.16:1.51;
    const p=(u,v,z)=>P(x+u,s+v,z);
    const surface=(points,col,edge)=>shape(points.map(q=>p(...q)),col,edge,.65);
    const side=(points,col,u=-w)=>surface(points.map(([v,z])=>[u,v,z]),col);
    const cross=(v,u1,u2,z1,z2,col)=>surface([[u1,v,z1],[u1,v,z2],[u2,v,z2],[u2,v,z1]],col);
    const roof=(a,b,z1,z2,w1,w2,col)=>surface([[-w1,a,z1],[-w2,b,z2],[w2,b,z2],[w1,a,z1]],col);
    const wheel=(a,d)=>{
      for(const [size,col] of [[1.05,'#121c20'],[.76,'#03090b'],[.63,'#a0a8aa'],[.47,'#37464d'],[.19,'#dee4e1']]){
        const pts=[];
        for(let i=0;i<24;i++)pts.push(p(-w-.025,a+size*d*Math.cos(TAU*i/24),d+size*d*Math.sin(TAU*i/24)));
        shape(pts,col)
      }
    };
    const glass=N?'#253c49':'#314a59',light=N?'#fff3b5':'#fefbf0';
    const near=away?'#ff6441':light;
    const boxA=p(-w,L,h),boxB=p(w,-L,0),boxC=p(-w,-L,0);
    if(boxA[0]>920||boxB[0]<50||boxA[1]>616||s>190)return;
    for(let d of [.28,.12,0])surface([[-w-d,L+d,0],[-w-d,-L-d,0],[w+d,-L-d,0],[w+d,L+d,0]],'#0b1f2656');
    if(N&&!away){
      for(let k of [-1,1]){
        const z=k*w*.7,head=P(x+z,s-L),end=P(x+z,s-L-4.6);
        const beam=c.createLinearGradient(...head,...end);
        beam.addColorStop(0,'#fff1a455');beam.addColorStop(1,'#fff1a400');
        surface([[z-.2,-L,0],[z-.95,-L-4.6,0],[z+.95,-L-4.6,0],[z+.2,-L,0]],beam)
      }
    }
    if(truck){
      side([[L,.68],[-L,.68],[-L,.38],[L,.38]],'#263538');
      side([[L,.82],[-1.42,.82],[-1.42,h],[L,h]],N?'#687b81':'#d8dace');
      roof(L,-1.42,h,h,w,w,N?'#97a4ac':'#fff8e2');
      cross(-1.42,-w,w,.82,h,N?'#a2b6b4':'#f4f2e9');
      side([[L,1.15],[-1.42,1.15],[-1.42,1.39],[L,1.39]],color);
      for(let v=-1.2;v<L;v+=.33)line([p(-w,v,1.4),p(-w,v,h-.03)],'#1737441f',1.1);
      side([[-1.56,.55],[-1.56,2.52],[-3.22,2.52],[-L,1.18],[-L,.55]],color);
      roof(-1.55,-3.22,2.52,2.52,w,w,color);roof(-1.55,-3.22,2.52,2.52,w,w,'#ffffef40');
      roof(-3.22,-L,2.52,1.18,w,w,color);roof(-3.32,-3.9,2.35,1.37,w*.95,w*.95,glass);
      side([[-1.84,1.37],[-1.84,2.34],[-3.13,2.34],[-3.69,1.37]],glass);
      cross(-L,-w,w,.36,1.18,color);cross(-L,-.67,.67,.47,1.06,'#223239');
      for(let a of [-3.01,2.48,3.43])wheel(a,.41)
    }else{
      const outline=[[L,.3],[L,.78],[1.86,.94],[1.12,1.4],[.8,h],[-.42,h],[-1.38,.93],[-2.03,.81],[-L,.67],[-L,.3]];
      side(outline,color);side(outline,N?'#071a254f':'#1b2c3436');
      roof(1.9,1.04,.93,h,w,.81,color);
      roof(1.04,-.43,h,h,.81,.8,color);roof(1.04,-.43,h,h,.81,.8,'#fffddd54');
      roof(-.43,-1.41,h,.91,.8,w,color);roof(-.47,-1.34,1.472,.965,.75,.85,glass);
      roof(-.52,-.73,1.444,1.314,.73,.76,'#c7e7ec50');
      roof(-1.41,-L,.915,.73,w,w,color);roof(-1.41,-L,.915,.73,w,w,'#fffce943');
      cross(-L,-w,w,.255,.734,color);cross(-L,-w,w,.26,.42,'#071c2e54');
      cross(-L,-.49,.49,.37,.632,away?color:'#162428');
      for(let pp of [[[1.67,.944],[.933,1.406],[.42,1.406],[.42,.94]],[[.3,.94],[.3,1.41],[-.392,1.41],[-1.22,.94]]]){
        side(pp,glass,-w+.035);side(pp.map(([a,b])=>[a,b*.36+.9]),'#d0efef38',-w+.026)
      }
      line([p(-w,2,.86),p(-w,-1.43,.86)],'#ffffff75',1.1);
      for(let a of [.27,1.38])line([p(-w,a,.803),p(-w,a-.2,.803)],'#0f263865',2);
      line([p(-w,.362,.9),p(-w,.362,.34)],'#0f263853',.95);
      dot(...p(-w-.036,-1.04,.966),Math.max(1,(boxB[0]-boxA[0])*.037),color,Math.max(1,130/(s+15)));
      if(!away){
        for(let z of [.414,.483,.552])cross(-L,-.44,.44,z,z+.015,'#b3c1c1');
        dot(...p(0,-L,.599),Math.max(1,22/(s+2)),'#d1d9da')
      }
      cross(-L,-.16,.16,.295,.405,'#e1daca');
      wheel(-1.39,.344);wheel(1.37,.344)
    }
    for(let a of [-1,1]){
      const b=truck?.91:.625;
      cross(-L,a*w*.55,a*w*.969,b-.086,b+.061,near);
      if(N){c.save();c.shadowBlur=12;c.shadowColor=near;dot(...p(a*w*.77,-L,b),Math.max(1,32/(s+3)),near);c.restore()}
    }
    return [boxA[0],Math.min(boxA[1],p(w,L,h)[1]),boxB[0],boxC[1]]
  }
  function camera(t){
    staticLayer('eye',shoulder);
    let count=0,speed=0,last=Infinity;
    const tracks=[],bar=8.3,markers=[];
    c.save();c.beginPath();c.rect(0,0,900,591);c.clip();
    for(let lane=0;lane<2;lane++)for(let i=5;i>=0;i--){
      const d=mod(30*i+15*lane+t*6,180);
      motor(lane?19.5:23.3,d,paint[(i*3+lane)%8],false,true)
    }
    for(let [lane,x,spacing,mph,origin] of [[1,8.59,20.5,58,18],[0,4.91,21.7,52,9.5]]){
      const v=mph*.44704/4,dist=t*v;
      const crossed=Math.floor((dist+bar-origin)/spacing);
      const delta=(dist+bar-origin-crossed*spacing)/v;
      if(delta<last){last=delta;speed=mph}
      count+=crossed+1;
      for(let i=crossed+10;i>=crossed-1;i--){
        const s=origin+i*spacing-dist;
        if(s< -5)continue;
        const id=2*i+lane+1,truck=mod(id,9)===4;
        tracks.push({x,s,id,truck,lane,color:truck?(lane?'#bb5030':'#346193'):paint[mod(id*3-3,8)]})
      }
    }
    line([P(3,bar),P(10.52,bar)],'#103a2d99',7);
    line([P(3,bar),P(10.52,bar)],last<.26?'#ffd168':'#80ffe3',3);
    for(let tr of tracks){
      const {x,s,id,truck,color}=tr;
      const box=motor(x,s,color,truck,false);
      if(box&&s<63&&s>4.7)markers.push({...tr,box})
    }
    // Faint centroid tails and one box per unique detection.
    const places=[];
    for(let {x,s,id,truck,box,lane} of markers.reverse()){
      const [l,u,r,b]=box;
      const crossed=s<bar,cl=crossed?'#ffdc7b':'#76ffe3';
      if(l>870||u>550||r>1090||b>657)continue;
      c.save();c.globalAlpha=ease((63-s)/18)*ease((657-b)/96)*ease((1090-r)/185);
      line([P(x,s+7,.32),P(x,s+2,.32),P(x,s,.32)],cl+'99',2);
      dot(...P(x,s,.32),3,cl);
      c.strokeStyle=cl;c.lineWidth=1.65;
      c.strokeRect(l-3,u-3,r-l+6,b-u+6);
      if(s<36){
        const label=(truck?'Truck ':'Car ')+String(id).padStart(2,'0');
        c.font='bold 19px Cambria,serif';
        const W=Math.ceil(c.measureText(label).width)+22;
        const a=Math.max(25,Math.min(875-W,lane?r+3-W:l-2-W)),y=lane?u-33:u+4;
        if(!places.some(([x,y0,w])=>Math.abs(y0-y)<31&&a<x+w+4&&a+W>x-4)){
          places.push([a,y,W,cl,label,c.globalAlpha*ease((36-s)/4)])
        }
      }
      c.restore()
    }
    for(let [a,y,W,cl,label,alpha] of places){
      c.globalAlpha=alpha;rect(a,y,W,29,'#0d3029',4);
      txt(label,a+W/2,y+15,19,cl,'center',true)
    }
    c.restore();
    rect(26,24,306,45,'#092e28ed',8);dot(48,47,5,'#f3b45d');
    txt('US-131 south  ·  Kent County',65,48,20,'#fff6dc','left',true);
    rect(631,24,243,45,'#092e28ed',8);txt('Illustration  ·  ¼ speed',752,48,20,'#fff6dc','center',true);
    rect(0,591,900,89,N?'#102e28':'#103a2d');
    for(let [x,label,value] of [[32,'Unique crossings',String(count)],[272,'Last crossing',count?speed+' mph':'Waiting'],[512,'Volume check','Manual counts']]){
      txt(label,x,617,19,'#c4dcc5');txt(value,x,652,29,x===512?'#f8edd1':'#ffd481','left',true)
    }
    for(let x of [240,475])rect(x,611,1,49,'#f8eacd55');
    const ticks=count?mod(count-1,5)+1:0;
    for(let j=0;j<4;j++)line([[779+j*17,652],[781+j*17,625]],j<ticks?'#eeb457':'#54816a',4);
    line([[772,648],[843,628]],ticks===5?'#eeb457':'#54816a',4);
    if(last<.26)rect(0,591,900,2,'#ffde8c')
  }
  function worker(art,x,y,t,k){
    art.person(x,y,k?Math.PI:0,32,k?'#ffb332':'#ed702d',t*3);
    line([[x-4,y-17],[x+4,y-17]],'#fff7bf',2);
    dot(x,y-30,5.1,'#ffbb41');rect(x-6,y-30,12,2,'#ffe390',1)
  }
  function barrel(x,y){
    dot(x+2,y+2,7,'#202c295e',5);rect(x-5,y-5,10,10,'#453625',2);
    dot(x,y,4.9,'#fb6a21');dot(x,y,3.1,'#fff6d9');dot(x,y,1.65,'#fc792b')
  }
  function lane(y,w=2){
    const H=w*50;
    rect(0,y-16,900,H+32,N?'#303d42':'#747e77');rect(0,y,900,H,N?'#34444a':'#697175');
    rect(0,y,900,3,'#ffda7c');rect(0,y+H-3,900,3,'#fff5db');
    for(let i=1;i<w;i++)for(let x=0;x<900;x+=58)rect(x,y+i*50-1.4,28,2.8,'#f9f4dc')
  }
  function field(t,art){
    const rnd=seed(131);
    rect(0,0,900,565,N?'#2d4935':'#a8b966');
    for(let i=0;i<3700;i++)dot(900*rnd(),550*rnd(),.7+1.4*rnd(),i%2?'#fbdf752c':'#20533126',1.2);
    lane(100);lane(322);
    rect(206,322,660,100,N?'#34444a':'#697175');
    for(let i=0;i<21;i++){
      art.tree(54*i-33,14+16*rnd(),34+29*rnd(),i);
      art.tree(54*i-23,539+32*rnd(),36+15*rnd(),i+5)
    }
    // Simplified linear monitoring layout from Fig 6-7, not to scale.
    for(let x=398;x<726;x+=11){
      rect(x,345,10,45,N?'#4c4a3e':'#af9267');
      for(let j=0;j<5;j++)dot(x+9*rnd(),345+43*rnd(),1.54,'#654b3988')
    }
    const shift=x=>ease((x-175)/219)-ease((x-682)/183);
    const center=x=>372-87*shift(x);
    const path=dy=>Array.from({length:181},(_,i)=>[5*i,center(5*i)+dy]);
    line(path(0),N?'#303d42':'#747e77',120);line(path(0),N?'#34444a':'#697175',101);
    line(path(-49),'#ffda7c',3);line(path(49),'#fff5db',3);
    c.setLineDash([28,30]);line(path(0),'#fff9df',2.8);c.setLineDash([]);
    for(let x=228;x<860;x+=22)barrel(x,center(x)+58);
    for(let x=289;x<810;x+=19){
      const y=center(x)-57;
      rect(x-8,y-3,18,7,'#414738',1);rect(x-8,y-6,18,6,'#e5e3d9',1)
    }
    // First two stations include cameras. All three detect Bluetooth devices.
    const stations=[102,333,804],sy=472;
    for(let [i,x] of stations.entries()){
      if(i<2)shape([[x,sy],[x-81,center(x-81)-43],[x+43,center(x+43)-43]],'#ffc35332','#f7c97288');
      c.setLineDash([4,6]);line([[x,sy],[x,center(x)-46]],'#fff8d892',2);c.setLineDash([])
    }
    const focal=mod(t*70+166,990)-45;
    for(let i=0;i<10;i++){
      for(let j=0;j<2;j++){
        art.car(945-mod(t*(70+9*j)+100*i+51*j,990),125+j*50,Math.PI,50,paint[(i*3+j)%8]);
        const x=mod(t*70+166+i*99+j*49,990)-45;
        const y=center(x)+(j?25:-25),a=Math.atan2(center(x+4)-center(x-4),8);
        if(!i&&!j){dot(x,y,37,'#ffda7140');dot(x,y,28,'#ffe47a66')}
        art.car(x,y,a,48,!i&&!j?'#ffb432':paint[(i+2*j)%8])
      }
    }
    art.car(537,392,0,63,'#ea8c35',true);
    rect(531,382,5,20,'#9f5916',2);
    for(let a of [385,399])dot(534,a,3,Math.sin(t*8)>0?'#ffe97a':'#e46c1b');
    worker(art,605+10*Math.sin(t),407,t,1);worker(art,648,396,t,0);
    for(let [i,x] of stations.entries()){
      const pulse=mod(t*.8+i*.13,1),active=Math.abs(focal-x)<36;
      c.save();c.globalAlpha=1-pulse;c.strokeStyle=active?'#ffc338':'#f8f6bb';c.lineWidth=3;
      c.beginPath();c.arc(x,sy,20+42*pulse,0,TAU);c.stroke();c.restore();
      dot(x,sy,21,'#07281d42');dot(x,sy-3,20,active?'#f4ad42':'#114638');
      txt(i+1,x,sy-2,23,active?'#103a2d':'#fff1ce','center',true);
      if(i<2){
        rect(x-18,sy-37,7,20,'#465445',2);rect(x-28,sy-42,27,14,'#e3e0d4',3);
        rect(x-30,sy-39,6,8,'#183537',1)
      }
      const lx=[126,365,755][i];
      art.tag(['Advance warning','Closure begins','End of work'][i],lx,527,'#103a2d',20)
    }
    art.tag('US-131 southbound   →',155,43,'#103a2d',21);
    rect(0,567,900,113,bg);
    txt('Bluetooth at all three stations',30,604,26,ink,'left',true);
    txt('Cameras at 1 and 2',867,604,24,jade,'right',true);
    txt('Matching a device at two sensors gives the travel time between them.',30,644,21,dim)
  }

  /* Lower Peninsula shoreline and corridors from the Version 4 tour.
     Approximate project positions follow Fig 6-1 and Table 6-1.
     Nearby markers use leader lines. Sites 5 and 6 share one field deployment. */
  const LOWER = [[41.76, -86.82], [41.95, -86.6], [42.12, -86.47], [42.4, -86.28], [42.66, -86.21], [42.8, -86.21], [43.05, -86.24], [43.25, -86.34],
      [43.45, -86.47], [43.66, -86.54], [43.95, -86.45], [44.25, -86.33], [44.5, -86.25], [44.7, -86.25], [44.88, -86.06], [45.02, -85.8],
      [45.2, -85.62], [44.98, -85.62], [44.78, -85.6], [44.86, -85.45], [44.98, -85.38], [45.18, -85.32], [45.32, -85.26], [45.37, -85.0],
      [45.45, -85.08], [45.6, -84.98], [45.75, -84.82], [45.78, -84.72], [45.72, -84.45], [45.65, -84.3], [45.55, -84.1], [45.43, -83.85],
      [45.35, -83.48], [45.2, -83.39], [45.06, -83.43], [44.85, -83.3], [44.6, -83.3], [44.4, -83.32], [44.25, -83.45], [44.1, -83.6],
      [43.98, -83.75], [43.85, -83.85], [43.68, -83.9], [43.62, -83.87], [43.7, -83.68], [43.86, -83.45], [43.98, -83.2], [44.04, -82.98],
      [43.95, -82.75], [43.8, -82.62], [43.55, -82.55], [43.3, -82.5], [42.98, -82.42], [42.8, -82.47], [42.62, -82.52], [42.6, -82.7],
      [42.65, -82.78], [42.55, -82.88], [42.42, -82.9], [42.35, -82.98], [42.32, -83.06], [42.2, -83.12], [42.05, -83.18], [41.9, -83.37],
      [41.73, -83.45], [41.71, -84.81], [41.76, -84.81]];

  const SOUTH = [[41.76, -88], [41.76, -86.82], [41.76, -84.81], [41.71, -84.81], [41.73, -83.45], [41.68, -83.3], [41.6, -83.05], [41.45, -82.7], [41, -82], [41, -88]];
  const ONTARIO = [[41.98, -83.12], [42.2, -83.1], [42.33, -82.97], [42.31, -82.62], [42.38, -82.45], [42.62, -82.45], [42.98, -82.38], [43.3, -82], [43.3, -81], [41.98, -81]];
  const ROADS = [
      ["I-94", [[42.1, -86.48], [42.18, -86.2], [42.25, -85.85], [42.25, -85.55], [42.3, -85.2], [42.27, -84.75], [42.26, -84.4], [42.25, -84.0], [42.24, -83.7], [42.24, -83.4], [42.32, -83.15], [42.36, -83.05], [42.5, -82.92], [42.75, -82.6], [42.97, -82.45]], [42.1, -85.45]],
      ["I-96", [[43.22, -86.2], [43.05, -85.95], [42.97, -85.67], [42.9, -85.3], [42.85, -84.9], [42.72, -84.62], [42.6, -84.2], [42.53, -83.78], [42.47, -83.45], [42.38, -83.2], [42.33, -83.08]], [43.02, -85.3]],
      ["I-75", [[41.73, -83.47], [41.92, -83.39], [42.2, -83.2], [42.33, -83.06], [42.55, -83.2], [42.75, -83.35], [43.0, -83.68], [43.4, -83.95], [43.6, -83.92], [43.98, -84.05], [44.35, -84.45], [44.66, -84.71], [45.0, -84.69], [45.4, -84.62], [45.78, -84.73]], [44.5, -84.92]],
      ["US-131", [[41.76, -85.65], [42.2, -85.6], [42.29, -85.59], [42.6, -85.64], [42.97, -85.67], [43.4, -85.55], [43.9, -85.45], [44.25, -85.4], [44.65, -85.2], [45.0, -85.0], [45.35, -84.95]], [43.62, -85.88]],
      ["US-23", [[41.73, -83.69], [42.0, -83.7], [42.28, -83.73], [42.6, -83.78], [42.85, -83.72], [43.0, -83.68]], [41.95, -83.98]]
    ];

  const pin=(lat,lon)=>[56+(lon+86.82)*200,516-(lat-41.76)*260];
  const cases=[
    [43.4,-83.92,38,-28,'I-75 / I-675','Saginaw','Detour'],
    [42.87,-85.11,0,-40,'I-96 west','Ionia','Movable barrier'],
    [42.83,-85.67,-45,27,'US-131 south','Kent','Crossover'],
    [42.106,-86.4,38,-26,'I-94 west','Berrien','Crossover'],
    [41.891,-83.401,-46,-33,'I-75 south','Monroe','Weekday closure'],
    [41.891,-83.401,35,-6,'I-75 south','Monroe','Weekend closure'],
    [42.225,-85.98,-10,-41,'I-94 east','Van Buren','Single lane closure'],
    [42.269,-84.91,-17,-38,'I-94 east','Calhoun','Single lane closure'],
    [42.269,-84.91,25,34,'I-94 west','Calhoun','Single lane closure'],
    [42.255,-84.53,17,-39,'I-94 east','Jackson','Single lane closure'],
    [42.012,-83.335,46,-24,'I-75 north','Monroe','Shoulder closure'],
    [42.36,-83.216,13,-53,'M-39 service drive','Wayne','Single lane closure'],
    [42.565,-83.915,-22,-34,'I-96 east','Livingston','Single lane closure'],
    [42.117,-86.386,7,41,'I-94 east','Berrien','Single lane closure'],
    [42.33,-83.75,-36,24,'US-23 south','Washtenaw','Shoulder closure'],
    [42.384,-83.402,-22,-38,'I-96','Livonia','Double lane closure'],
    [42.377,-83.043,40,10,'I-94','Wayne','Shoulder closure']
  ];
  const source=i=>i<6?0:i<9?1:2;
  function geography(){
    const lake=N?'#153a41':'#b5d8d5',land=N?'#203e31':'#f5ebcf';
    rect(0,0,900,680,lake);
    for(let pts of [SOUTH,ONTARIO,LOWER])shape(pts.map(pt=>pin(...pt)),pts===LOWER?land:N?'#24392a':'#e1ddc4',N?'#4f836e':'#71978c',2);
    c.save();c.clip();
    const r=seed(94);
    for(let i=0;i<380;i++){
      const x=r()*900,y=r()*490;
      rect(x,y,8+40*r(),9+r()*32,N?'#609b5c17':'#72994b13',5)
    }
    for(let i=0;i<24;i++){
      const x=i*39;
      line([[x,0],[x,520]],N?'#e4f3ce0c':'#c5873522');
      line([[0,x],[900,x]],N?'#e4f3ce0c':'#c5873522')
    }
    for(let [name,points] of ROADS){
      const pts=points.map(pt=>pin(...pt));
      line(pts,N?'#142e28':'#fdf8e7',8);line(pts,N?'#c09752':'#d09d55',3)
    }
    line([pin(42.20,-83.20),pin(42.43,-83.22)],'#d09d55',2.5);
    c.restore();
    for(let [x,y,name] of [[528,241,'Lansing'],[293,141,'Grand Rapids'],[358,416,'Kalamazoo'],[732,413,'Detroit'],[646,215,'Flint']]){
      c.font='bold 20px Cambria,serif';c.textAlign='center';c.textBaseline='middle';
      c.lineWidth=5;c.strokeStyle=land;c.strokeText(name,x,y);
      txt(name,x,y,20,dim,'center',true)
    }
    txt('Lake',85,203,21,ink,'center');txt('Michigan',85,228,21,ink,'center');

    txt('Lake Erie',851,509,19,ink,'center');
    rect(19,14,247,78,N?'#133629dd':'#fff4dbdc',8);
    txt('Lower Michigan',33,39,30,ink,'left',true);
    txt('Approximate locations',33,71,19,dim);
    shape([[65,488],[72,468],[79,488],[72,484]],ink);txt('N',72,453,19,ink,'center',true);
    for(let [x,y,label] of [[340,328,'US-131'],[459,211,'I-96'],[355,358,'I-94'],[579,148,'I-75']]){
      txt(label,x,y,19,dim,'center')
    }
  }
  function sites(t){
    staticLayer('mi',geography);
    const cl=['#126344','#a8431e','#325b94'];
    const order=[2,1,0,3,4,5,6,7,8,9,10,11,12,13,14,15,16],focus=order[Math.floor(t/3)%cases.length];
    cases.forEach(([lat,lon,dx,dy],i)=>{
      const [a,b]=pin(lat,lon),x=a+dx,y=b+dy,col=cl[source(i)];
      if(N)line([[a,b],[x,y]],'#fff8ee9d',4);
      line([[a,b],[x,y]],col,2);dot(a,b,5,col);
      dot(x,y,19,'#fffae7');dot(x,y,16,col);
      if(i===focus){
        const p=t%1.5/1.5;
        c.save();c.globalAlpha=1-p;c.beginPath();c.arc(x,y,21+14*p,0,TAU);c.strokeStyle=gold;c.lineWidth=3;c.stroke();c.restore();
        dot(x,y,20,'#eba73b');dot(x,y,16,col)
      }
      txt(i+1,x,y+1,19,'#ffffeb','center',true)
    });
    rect(0,537,900,143,bg);
    for(let [i,x,str] of [[0,35,'6 field cases at 5 sites'],[1,349,'3 Safe Zone cases'],[2,615,'8 detector cases']]){
      dot(x+8,571,9,cl[i]);txt(str,x+27,572,21,ink,'left',true)
    }
    const [,,,,route,city,details]=cases[focus];
    rect(28,603,844,56,N?'#1d3b31':'#eddbb6',8);
    dot(58,631,19,cl[source(focus)]);txt(focus+1,58,632,20,'#fffae6','center',true);
    txt(route+'   ·   '+city,92,632,23,ink,'left',true);txt(details,850,632,22,dim,'right')
  }
  function results(t,art){
    // Queue illustration above a separate plot of actual report values.
    const r=seed(131);
    rect(0,0,900,305,N?'#293f2d':'#a1b669');
    for(let i=0;i<27;i++){
      art.tree(i*41-17,10+r()*24,r()*24+14,i);
      art.tree(i*41-22,291+r()*41,r()*26+14,i+5)
    }
    lane(79,3);
    for(let x=442;x<912;x+=12){
      const y=227-46*ease((x-440)/208);
      rect(x,y,12,229-y,N?'#534d3e':'#b19c76')
    }
    for(let x=442;x<940;x+=22)barrel(x,224-46*ease((x-440)/208));
    worker(art,790,223,t,0);worker(art,830+8*Math.cos(t),216,t,1);
    art.car(705,208,0,63,'#ea8c35',true);
    // A zipper merge. Lane 3 vehicles start between lane 2 vehicles.
    for(let j=0;j<2;j++){
      for(let i=0;i<14;i++){
        const s=mod(t*62+73*i+40*j,1022)-55;
        const x=s+ease((s-390)/470)*87;
        const y=a=>104+j*50+(j&&i%2?50*(1-ease((a-170)/257)):0);
        art.car(x,y(x),Math.atan2(y(x+4)-y(x-4),8),48,paint[(i*3+j)%8])
      }
    }
    art.tag('Illustrated merge',136,40,'#103a2d',20);
    rect(0,304,900,376,bg);
    txt('Observed free-flow speeds',32,341,31,ink,'left',true);
    txt('SPR-1774  ·  Table 6-4',868,341,20,dim,'right');
    const a=N?'#84dcb3':'#146345',b=N?'#ffbc66':'#b94b1e';
    dot(43,389,7,a);txt('Without roadwork',60,390,21,dim);
    dot(276,389,7,b);txt('In a work zone',293,390,21,dim);
    txt('Miles per hour',866,390,20,dim,'right');
    const X=v=>235+(v-50)*19.15;
    for(let v=50;v<=80;v+=5){
      const x=X(v);
      rect(x,424,1,195,N?'#c8ebd328':'#0b342123');txt(v,x,641,19,dim,'center')
    }
    for(const [i,name,left,right,from,to] of [[0,'3 to 2 lanes',60,78,'78','60'],[1,'2 to 1 lane',59,77,'76 to 78','58 to 60'],[2,'4 to 2 lanes',56,78,'78','56']]){
      const y=454+i*67,x=X(left),z=X(right);
      txt(name,32,y,24,ink,'left',true);
      line([[x,y],[z,y]],N?'#f9e6bd75':'#c0ac87',6);
      const u=mod(t*.26-i*.14,1);
      dot(mix(z,x,ease(u)),y,4.7,gold);
      for(const [anchor,col,value,side] of [[x,b,to,-1],[z,a,from,1]]){
        dot(anchor,y,10,col);
        txt(value,anchor+side*18,y+1,24,col,side<0?'right':'left',true)
      }
    }
  }
  window.scenes.workzone={
    modes:['Camera view','Field setup','Michigan sites','Observed speeds'],
    draw(g,t,m,art){
      c=g;N=art.night;bg=N?'#091c18':'#f8eacd';ink=art.ink;dim=art.sub;jade=art.green;gold='#efad49';
      g.save();
      try{rect(0,0,900,680,bg);[camera,field,sites,results][m](t,art)}
      finally{g.restore()}
    }
  }
})();

