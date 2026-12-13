// Two animated illustrations for the ITE chapter and the Lakeville proposal.
// The street example and the vehicle timings are explanatory, not field data.
(() => {
  'use strict';
  const scenes = window.scenes || (window.scenes = {});
  const {PI:pi,sin,cos,min,max,abs,hypot,atan2}=Math, turn=pi*2, rad=pi/180;
  const clamp=x=>max(0,min(1,x));
  function ease(x){x=clamp(x);return x*x*(3-2*x)}
  function lerp(a,b,k){return a+(b-a)*k}
  let g,art,night,ink,paper,grass,pave,road,white,stone;
  const yellow='#f9bb4a',leaf='#cdee70';
  function begin(ctx,a){
    g=ctx;art=a;night=art.night;
    ink=night?'#fff4d9':'#103a2d';paper=night?'#091c18':'#f8eacd';
    grass=night?'#284944':'#95b574';pave=night?'#5b6c6d':'#d7d2c0';
    road=night?'#24323d':'#596466';white=night?'#b6c7c6':'#fffbe7';stone=night?'#819089':'#f2ecd3';
    g.save();g.beginPath();g.rect(0,0,900,680);g.clip();g.lineJoin=g.lineCap='round';fill(0,0,900,680,paper);
  }
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function box(x,y,w,h,r,c){
    g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()
  }
  function dot(x,y,r,c,ry=r){
    g.beginPath();g.ellipse(x,y,r,ry,0,0,turn);g.fillStyle=c;g.fill()
  }
  function path(points,c,w=1,dash=[]){
    g.beginPath();
    for(let i=0;i<points.length;i++){
      let [x,y]=points[i];i?g.lineTo(x,y):g.moveTo(x,y)
    }
    if(!w){g.closePath();g.fillStyle=c;g.fill();return}
    g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.stroke();g.setLineDash([])
  }
  const line=(x,y,X,Y,c,w,d)=>path([[x,y],[X,Y]],c,w,d);
  function text(s,x,y,size,c=ink,align='left',bold=false){
    g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';
    g.font=(bold?'bold ':'')+size+'px Cambria,serif';g.fillText(s,x,y)
  }
  function ring(x,y,r,c,w){
    g.beginPath();g.arc(x,y,r,0,turn);g.lineWidth=w;g.strokeStyle=c;g.stroke()
  }
  function light(x,y,r,c){
    let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,a)
  }
  function at(x,y,a,fn){g.save();g.translate(x,y);g.rotate(a);fn();g.restore()}
  function clip(x,y,w,h){g.save();g.beginPath();g.rect(x,y,w,h);g.clip()}
  let tile;
  function texture(x,y,w,h){
    if(!tile){
      tile=document.createElement('canvas');tile.width=tile.height=144;
      const c=tile.getContext('2d');let z=517;
      const rand=()=>((z=Math.imul(16807,z)>>>0)/4294967296);
      for(let i=0;i<5100;i++){
        c.fillStyle=i%2?'#ecfff920':'#10201922';c.fillRect(rand()*144,rand()*144,.5+rand(),.5+rand())
      }
    }
    fill(x,y,w,h,g.createPattern(tile,'repeat'))
  }
  function bench(x,y,a=0){
    at(x,y,a,()=>{
      box(-39,-5,82,29,4,'#1b332c46');
      for(let i of [-29,29])box(i,-15,4,31,1,'#183a35');
      for(let i=-2;i<=2;i++){
        box(-39,i*6-3,78,5,1,night?'#76543a':'#a6542e');
        fill(-38,i*6-3,76,1.7,night?'#a38163':'#dc9760')
      }
      for(let i of [-26,26])for(let j of [-1,1])dot(i,j*11,1.2,'#4e473e')
    })
  }
  function lamp(x,y){
    dot(x+12,y+7,14,'#14312835',7);
    dot(x,y,8,'#193931');dot(x,y,6,stone);dot(x-1,y-1,4.3,night?'#fffaaf':'#fffceb');
    if(night)light(x,y,87,'#f9c56485')
  }
  function flowerbed(x,y,w){
    box(x,y,w,25,12,night?'#25433a':'#497739');
    for(let j=0;j<16;j++){
      const xx=x+9+(w-19)*j/15,yy=y+12+5*sin(j*4.22);
      dot(xx,yy,6,night?'#426849':'#69973d');dot(xx-1,yy,3,[yellow,'#fff4d7','#f1805f'][j%3])
    }
  }
  function crossSign(x,y){
    dot(x+5,y+4,13,'#142d2d4f',6);dot(x,y,7,'#56685f');
    line(x,y,x,y-35,'#233e3f',5);line(x-1,y,x-1,y-35,stone,1.6);
    at(x,y-37,pi/4,()=>{box(-16,-16,32,32,3,'#274338');box(-14,-14,28,28,2,'#ffca48')});
    dot(x+1,y-47,3,'#273c3a');
    path([[x-6,y-36],[x,y-42],[x+6,y-37]],'#273c3a',2.8);
    path([[x-5,y-27],[x,y-36],[x,y-42]],'#273c3a',3.2);
    line(x,y-36,x+5,y-29,'#273c3a',3)
  }
  function arrow(x,y,a,k=1){
    at(x,y,a,()=>{g.scale(k,k);path([[-16,-2.4],[4,-2.4],[4,-7.4],[17,0],[4,7.4],[4,2.4],[-16,2.4]],white,0)})
  }
  // One crossing, five different ways to limit the consequences of an error.
  const steps=['Road users','Vehicles','Speeds','Roads','Post-crash care'];
  const message=[
    ['Give people time to cross','A driver sees a person at the curb and stops before the crosswalk.'],
    ['A second chance to stop','If the driver misses the crossing, automatic braking can help.'],
    ['Leave room to slow down','At a lower speed, the driver can stop in less distance.'],
    ['Cross one direction at a time','A protected island gives people a place to wait between lanes.'],
    ['Help after a crash','A prompt emergency response can reduce the severity of injuries.']
  ];
  function layers(m,t){
    fill(0,0,900,102,paper);
    const xs=[88,263,439,614,792],f=night?leaf:'#217358';
    line(88,34,792,34,night?'#587264':'#b3ba97',4);
    line(88,34,xs[m],34,f,4);
    for(let j=0;j<steps.length;j++){
      const x=xs[j],current=j===m;
      if(current)dot(x,34,27+1.6*sin(2.2*t),night?'#a1cd5f30':'#aec76075');
      dot(x,34,current?22:16,j<=m?f:night?'#314d42':'#fff8e7');ring(x,34,current?22:16,j<=m?f:night?'#748777':'#9aab80',2);
      text(String(j+1),x,34,current?26:20,j<=m?paper:ink,'center',true);
      text(steps[j],x,76,23,ink,'center',current)
    }
    fill(0,539,900,141,night?'#102e25':'#103a2d');
    line(0,539,900,539,'#94a86f',2);
    for(let j=0;j<5;j++){
      let x=37+j*15,cy=607;
      let slit=j<m?0:23+7*sin(j*1.5+t*1.2),color=j===m?leaf:'#89aa96';
      box(x,cy-41,9,34+slit,3,color);box(x,cy+7+slit,9,34-slit,3,color)
    }
    const pulse=(t+.73)%3.67;
    g.save();g.globalAlpha=ease(pulse/.35)*(1-ease((pulse-3.1)/.57));
    dot(lerp(13,31+m*15,ease(pulse/1.88)),607,5.65,yellow);g.restore();
    text(message[m][0],140,587,32,'#fff6d9','left',true);
    text(message[m][1],140,631,23,'#e3efda')
  }
  function emergency(x,y,t){
    at(x,y,0,()=>{
      box(-68,-26,145,70,11,'#101a2352');
      box(-64,-32,103,64,5,'#ad3f30');box(-64,-27,103,54,3,'#f9f6ec');
      box(35,-28,39,56,8,'#ede7ce');box(37,-25,22,50,6,'#294963');
      box(34,-22,16,44,3,'#fffcef');fill(57,-19,3,39,'#70929b');
      for(let s of [-1,1]){box(63,s*19-4,9,8,2,'#fff3b0');box(-62,26*s-2,9,5,2,'#ff7545')}
      fill(-33,-6,35,12,'#d74d3d');fill(-22,-17,12,34,'#d74d3d');
      box(13,-22,11,44,4,'#24353c');
      for(let s of [-1,1]){
        const c=s<0?'#ff4e4e':'#3e9fff';
        box(14,s*11-9,9,18,3,c);
        light(19,s*11,30+7*s*sin(t*4.3),c+'b9')
      }
    })
  }
  function safe(ctx,t,m,a){
    begin(ctx,a);
    clip(0,102,900,437);
    const u=(t+1.28)%10.8,refuge=m===3,rescue=m===4;
    fill(0,88,900,470,grass);
    for(let y of [162,441]){
      fill(0,y,900,57,pave);
      for(let j=-1;j<18;j++)fill(56*j,y,1.4,57,'#25414340')
    }
    fill(518,102,87,437,pave);
    fill(0,208,900,248,stone);fill(0,216,900,232,road);
    fill(0,217,900,7,'#131e263e');fill(0,443,900,4,'#17292e4a');
    for(let y of [232,432])fill(0,y,900,2.7,white);
    for(let y of [328,335])for(let [x,w] of [[0,483],[638,262]])fill(x,y,w,2.6,yellow);
    for(let y of [218,434])for(let x of [101,681]){
      box(x,y,44,11,2,'#203439');for(let i=0;i<8;i++)fill(x+3+5*i,y+1,1.9,9,'#6b7776')
    }
    for(let y of [194,450]){fill(509,y,101,20,'#e4b64f');for(let i=0;i<15;i++)for(let j=0;j<3;j++)dot(515+i*6.4,y+4+6*j,1.6,'#82523591')}
    for(let i=0;i<12;i++)fill(512,220+i*19,96,11,white);
    fill(455,349,6,82,white);fill(667,234,6,80,white);
    for(let x of [120,342,775]){arrow(x,277,pi,1.36);arrow(x,389,0,1.36)}
    if(refuge)for(let d of [-1,1]){
      let x=d<0?353:593;
      box(x,314,174,41,21,'#182c346e');box(x,312,174,39,20,stone);box(x+5,317,164,29,14,grass);
      flowerbed(x+15,319,135);dot(d<0?503:616,331,9,'#394942');dot(d<0?503:616,331,6,yellow)
    }
    texture(0,102,900,438);
    bench(318,136);bench(719,518,pi);flowerbed(72,134,138);flowerbed(299,505,120);
    for(let [x,y] of [[234,184],[782,181],[250,474],[786,474]])lamp(x,y);
    for(let [i,v] of [[38,111,70],[129,96,46],[432,112,52],[660,99,57],[844,110,71],[906,159,46],[43,523,64],[158,545,64],[466,544,39],[851,538,71]].entries())
      a.tree(...v,17+i*13);
    crossSign(475,486);crossSign(639,199);
    if(m===2){
      line(232,481,232,442,stone,5);box(207,418,50,48,8,stone);dot(232,442,22,'#ae402c');dot(232,442,18,'#fff7df');
      text('20',232,441,23,'#162c27','center',true)
    }
    let stop=m===2?325:rescue?345:397;
    let x=lerp(-85,stop,1-(1-clamp(u/3.25))**1.72);
    if(!rescue&&u>7.1)x+=710*((u-7.1)/3.7)**1.57;
    const walk=clamp((u-3.16)/3.74);
    const fraction=refuge?.5*clamp((u-3.07)/1.4)+.5*clamp((u-5.5)/1.46):walk;
    let py=rescue?468:477-fraction*348+122*(1-ease(u/1.39))-110*ease((u-7.02)/1.18);
    if(m===1&&u<6.92){
      g.save();g.globalAlpha=1-ease((u-5.9)/.99);
      const l=x+51,r=365,half=.49;
      g.beginPath();g.moveTo(l,389);g.arc(l,389,r,-half,half);g.closePath();
      const b=g.createRadialGradient(l,389,15,l,389,r);b.addColorStop(0,'#58ece994');b.addColorStop(1,'#71e9ec13');g.fillStyle=b;g.fill();
      for(let i=0;i<4;i++){
        const r=60+((i*74+113*u)%296);
        g.strokeStyle='#95ffffab';g.lineWidth=3;g.beginPath();g.arc(l,389,r,-half,half);g.stroke()
      }
      g.restore()
    }
    if(m===2&&u<7.1){
      const k=ease((u-1.4)/1.8)*(1-ease((u-6.5)/.6));
      g.save();g.globalAlpha=k;line(388,386,481,386,leaf,5,[8,9]);
      for(let xx of [388,481])line(xx,371,xx,401,leaf,4);
      g.restore()
    }
    if(!rescue){
      a.car(x,388,0,102,'#df6039');
      if(u>1.2&&u<7.08)for(let dy of [-16,16])light(x-44,389+dy,17,'#ff5134db');
      a.person(555,py,-pi/2,51,'#df6730',(py-477)*.129);
      if(m===1&&u>2&&u<5.9)ring(555,py-20,35+sin(u*4)*4,'#81f4e4',3.4);
      if(refuge&&u>4.3&&u<5.65)ring(555,321,34+3*sin(u*3),yellow,3.5)
    }else{
      const k=clamp((u-2.45)/2.48)*(1-clamp((u-5.2)/1.9));
      a.car(709,392,.08,98,'#dfa934');
      a.person(651,473,pi,49,'#ce6341',0);
      for(let i=0;i<4;i++){let X=478+47*i;box(X,417,17,17,3,'#723c26');dot(X+8,425,7,'#ffbb62');dot(X+8,425,4,white)}
      g.save();g.globalAlpha=1-ease((u-8.95)/1.69);emergency(x,386,t);g.restore();
      if(k>0){g.save();g.globalAlpha=ease(k*6);a.person(363+242*k,433+36*k,.37,51,'#36a197',k*36);g.restore()}
    }
    let west=964-387*u;
    if(u>6.87)west=986-285*(u-6.87);
    a.car(west,276,pi,100,'#608fbc');
    
    g.restore();layers(m,t);g.restore()
  }
  // Clockwise screen angles, counterclockwise circulation. Coordinates are
  // local to the east approach. Sample each route at arc length for motion
  // independent of the number of Bezier control points or frame frequency.
  const turnpaths=new Map();
  function polar(a,r){return [cos(a*rad)*r,sin(a*rad)*r]}
  function cubic(arr,a,b,d){
    let [x,y]=arr[arr.length-1];
    for(let i=1;i<=32;i++){
      let t=i/32,s=1-t,j=3*t*s*s,k=3*t*t*s;
      arr.push([x*s*s*s+j*a[0]+k*b[0]+d[0]*t*t*t,y*s*s*s+j*a[1]+k*b[1]+d[1]*t*t*t])
    }
  }
  function route(lane,modern,bypass=false){
    const key=[lane,modern,bypass].join('.');
    if(turnpaths.has(key))return turnpaths.get(key);
    const y=23+lane*26,points=[];
    if(bypass){
      points.push([570,-76],[297,-76]);
      cubic(points,[167,-76],[76,-166],[76,-297]);points.push([76,-570])
    }else{
      const radius=theta=>96+lane*29-(modern?6*modern*sin(theta*rad*2):0);
      let r=radius(-32),[X,Y]=polar(-32,r);
      points.push([570,-y],[181,-y]);
      cubic(points,[132,-y],[X+20,Y+29],[X,Y]);
      for(let a=-34;a>=-148;a-=2)points.push(polar(a,radius(a)));
      [X,Y]=points[points.length-1];
      cubic(points,[X-20,Y+29],[-132,-y],[-181,-y]);points.push([-570,-y])
    }
    const d=[0];
    for(let i=1;i<points.length;i++)d.push(d[i-1]+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
    const L=d[d.length-1];
    function pose(s){
      let i=1;while(i<d.length-1&&d[i]<s)i++;
      let f=clamp((s-d[i-1])/(d[i]-d[i-1])),a=points[i-1],b=points[i];
      return [lerp(a[0],b[0],f),lerp(a[1],b[1],f),atan2(b[1]-a[1],b[0]-a[0])]
    }
    const value={points,pose,L};turnpaths.set(key,value);return value
  }
  function radial(r,modern,start=0,end=360){
    const p=[];for(let a=start;a<=end;a+=2)p.push(polar(a,r-(modern?6*sin(2*a*rad):0)));
    return p
  }
  function landscape(modern){
    fill(-620,-620,1240,1240,grass);
    const slip=route(0,true,true).points;
    for(let i=0;i<4;i++)at(0,0,pi*i/2,()=>{
      const x=i%2?355:288;
      box(135,99,x,162,28,night?'#24413b':'#85a867');
      line(107,181,598,181,night?'#465957':'#c9c5a0',9);
      line(192,181,192,529,night?'#465957':'#c9c5a0',9)
    });
    for(let [width,c] of [[162,pave],[138,stone],[125,road]]){
      for(let i=0;i<4;i++)at(0,0,pi*i/2,()=>{
        fill(0,-width/2,602,width,c);
        dot(0,0,146+(width-125)/2,c);
        if(modern&&(i===2||i===3))path(slip,c,width-99)
      })
    }
    for(let i=0;i<4;i++)at(0,0,i*pi/2,()=>{
      const s=modern&&(i===2||i===3);
      for(let j of [-1,1]){
        line(167,j*36,610,j*36,white,1.9,[16,13]);
        line(143,j*60,608,j*60,white,1.8);
        for(let n=0;n<2;n++)arrow(302+n*44,j*23,j<0?pi:0,.61)
      }
      if(s){
        line(274,-62,570,-62,white,1.6,[10,10]);
        const border=[[87,-300]];cubic(border,[87,-191],[187,-91],[300,-91]);
        path(border,stone,2.8)
      }
      path([[147,0],[151,-10],[555,-10],[555,10],[151,10]],stone,0);
      path([[151,0],[156,-8],[555,-8],[555,8],[156,8]],grass,0);
      for(let j of [-1,1])line(162,j*10,583,j*10,yellow,1.5);
      for(let j of [-1,1]){
        for(let k=0;k<7;k++)fill(219,j<0?-59+k*7:12+k*7,14,4,white);
        fill(221,j*66-5,10,10,'#d8a849')
      }
      fill(219,-10,14,20,pave);
      if(modern){
        line(242,-60,242,-12,white,3);
        if(s){
          for(let k=0;k<4;k++)fill(219,-103+k*6,14,3.7,white);
          line(242,-96,242,-74,white,3)
        }
        box(353,-62,10,48,2,'#0d4634');
        for(let n of [-24,-48])arrow(358,n,pi,.36)
      }else{
        for(let j=0;j<6;j++)path([[155,-58+j*8],[155,-52+j*8],[162,-55+j*8]],white,0)
      }
    });
    // A mountable apron wraps the central island. The proposed road has
    // asymmetric spiral dividers and bypasses on the two western quadrants.
    if(!modern)path(radial(110,false),white,1.8,[14,10]);
    else{
      for(let a of [-52,128,26,206]){
        const divider=radial(110,true,a,a+(a===-52||a===128?14:38));
        path(divider,'#16272588',7);path(divider,stone,4.8);
        path(divider.slice(0,3),yellow,3.3)
      }
      for(let i=0;i<4;i++)at(0,0,pi*i/2,()=>{
        path(route(.5,i%2?-1:1).points.slice(1,33),white,1.9,[8,10])
      })
    }
    path(radial(82,modern),stone,0);path(radial(79,modern),night?'#a0825b':'#d6b381',0);
    for(let a=0;a<360;a+=8){
      const f=modern?6*sin(2*a*rad):0;
      path([polar(a,69-f),polar(a,79-f)],'#99663366',1)
    }
    path(radial(69,modern),stone,0);path(radial(66,modern),grass,0);
    texture(-595,-580,1190,1160);
    for(let i=0;i<4;i++)at(0,0,pi*i/2,()=>{
      const park=[[158,104,29],[113,146,25],[149,153,23],[198,126,33],[258,134,42],[212,226,42],[282,222,36],[376,165,47],[449,208,57],[382,271,37],[478,122,35],[334,243,29],[97,337,23],[257,329,43],[166,311,36],[430,304,33],[308,123,21],[341,154,27],[521,158,25]];
      for(let [k,[x,y,r]] of park.entries()){
        if(modern&&(i===1||i===2)&&x<202&&y<202)continue;
        if(modern&&(i===1||i===2)&&y<145&&x<312)continue;
        art.tree(x,y,r,13*k+7*i)
      }
      if(night)for(let j of [220,365,496])lamp(j,i===2||i===3?-109:-82)
    });
    for(let [i,v] of [[-23,-22,24],[16,-23,23],[-20,19,23],[25,18,23],[0,-2,28]].entries())art.tree(...v,8+i);
    for(let i=0;i<14;i++)dot(...polar(25*i,51),2.8,i%2?'#fff2c9':'#ffc268')
  }
  const palette=['#d15434','#e6b04b','#348484','#f4e7cf','#7dadd1','#8999b0','#ee8947','#406393'];
  function signal(x,y,k){
    box(x-8,y-20,18,43,5,'#122b28aa');box(x-9,y-22,18,42,5,'#e0b787');box(x-7.5,y-20.5,15,39,4,'#15282a');
    for(let j=0;j<3;j++){
      let col=['#fd593f','#ffc946','#64f398'][j],cy=y-13+12*j;
      dot(x,cy,4.94,j===k?col:'#465151');
      if(j===k)light(x,cy,11,col+'99')
    }
  }
  function flow(t,modern){
    // Alternating entry groups keep circulating cars clear of the next pair.
    for(let i=0;i<4;i++)at(0,0,i*pi/2,()=>{
      const phase=(t+4.08+(i%2?8:0))%16;
      for(let j=0;j<(modern&&i>=2?3:2);j++){
        const q=route(min(j,1),modern?(i%2?-1:1):0,j===2);
        for(let k=0;k<2;k++){
          const p=(phase+16-.83*k-.23*j)%16,dd=308-k*48;
          // The queue comes to rest before the zebra crossing.
          const d=p<10?dd+124*(p<.74?p*p/1.48:p-.37):dd*(1-(1-clamp((p-10)/4.76))**1.63);
          if(d<=1||d>=q.L)continue;
          const car=q.pose(d),bus=i===3&&j===0&&k===1;
          art.car(...car,bus?47:32,palette[(i*3+j*5+2*k)%palette.length],bus)
        }
      }
    });
    if(modern)for(let i=0;i<4;i++){
      const phase=(t+4.08+(i%2?8:0))%16;
      signal(...polar(90*i,238),phase<3.52?2:phase<4.5?1:0)
    }
  }
  function plate(x,y,w,label){
    box(x+2,y+4,w,38,8,'#13271d43');box(x,y,w,38,8,night?'#12332df5':'#fff7dff0');
    text(label,x+w*.5,y+19.5,22,ink,'center',true)
  }
  function compare(t){
    fill(0,531,900,149,night?'#102e25':'#103a2d');
    text('Crashes per year',33,569,25,'#fff0ce','left',true);
    text('Lakeville, Minnesota',33,607,22,'#dbe8d4');
    line(265,554,265,651,'#d8e7c247',2);
    for(let i=0;i<2;i++){
      let x=i?587:303;
      text(i?'110.3':'4.6',x,577,45,i?yellow:leaf,'left',true);
      text(i?'Two-lane roundabout':'Traffic signal',x,618,23,'#fff3d4','left',true);
      text(i?'2016 to 2025':'2006 to 2014',x,648,21,'#dce5d1')
    }
  }
  function conflict(t){
    // The actual exit crosses an entering path. The broken blue guide
    // shows the path the entering driver may have expected instead.
    const blue=route(0,false),red=route(1,false);
    const blueAt=d=>{let [x,y,a]=blue.pose(d);return [-x,-y,a+pi]};
    const redAt=d=>{let [x,y,a]=red.pose(d);return [-y,x,a+pi/2]};
    const trail=(fn,start,end)=>{let p=[];for(let i=start;i<=end;i+=3)p.push(fn(i));return p};
    if(!blue.conflict){
      let d1=0,d2=0,best=1e6;
      for(let a=642;a<767;a+=2){
        const x=blueAt(a);
        for(let b=408;b<589;b+=2){const y=redAt(b),d=(x[0]-y[0])**2+(x[1]-y[1])**2;if(d<best){d1=a;d2=b;best=d}}
      }
      blue.conflict=[d1,d2]
    }
    const [d1,d2]=blue.conflict;
    const center=blueAt(d1),p=(t+1.8)%7.9,k=ease(p/4.12);
    clip(0,0,900,535);g.translate(301,148);g.scale(1.67,1.67);
    landscape(false);
    const bluePath=trail(blueAt,315,995),redPath=trail(redAt,242,750);
    path(radial(96,false,-45,55),'#97d4ff',2.6,[4,5]);
    for(let [q,col] of [[bluePath,'#62c9ff'],[redPath,'#ff9671']]){path(q,'#21383694',7);path(q,col,3.75)}
    let first=d1-27-(1-k)*266,second=d2-33-(1-k)*175;
    g.save();g.globalAlpha=1-ease((p-6.8)/1.1);
    art.car(...blueAt(first),35,'#2483db');art.car(...redAt(second),35,'#ef583c');
    g.restore();
    light(center[0],center[1],32,'#f7ac3c8c');ring(center[0],center[1],15+3*sin(3*t),yellow,2.5);
    dot(center[0],center[1],4,'#fff8c4');g.restore();
    plate(28,27,193,'Inner lane exits');plate(644,460,224,'Entering vehicle');
    line(40,69,208,69,'#55bdf2',5);line(659,503,854,503,'#ef6947',5);
    fill(0,535,900,145,night?'#102e25':'#103a2d');
    text('13,126',34,584,45,yellow,'left',true);text('failures to yield',34,631,23,'#fff4d7');
    line(257,560,257,654,'#fff5d04a',2);
    text('570 hours of video',290,576,27,'#fdf2d4','left',true);
    text('The red driver expects the blue car to stay in the circle.',290,613,22,'#eaf2dc');
    text('Instead, the blue car exits across the red car’s path.',290,644,22,'#eaf2dc')
  }
  function projection(t){
    for(let j=0;j<2;j++){
      clip(j*450,0,450,333);g.translate(225+j*450,153);g.scale(.679,.679);
      landscape(!!j);flow(t,!!j);g.restore();
      plate(104+j*450,272,242,j?'Proposed turbo':'Existing two-lane')
    }
    fill(448,0,4,333,paper);
    const green=night?leaf:'#217358';
    text('Expected annual crashes',34,376,30,ink,'left',true);
    text('44% fewer',856,376,30,green,'right',true);
    for(let j=0;j<2;j++){
      let y=429+j*53,w=(j?277:495)*(.6+.4*ease(t/1.2));
      text(j?'Proposal estimate':'2023 to 2025 average',36,y,22,ink);
      box(259,y-12,495,24,6,night?'#284738':'#dccfb0');
      box(259,y-12,w,24,6,j?green:night?'#e6a666':'#b86b2a');
      text(j?'79':'141',854,y,29,ink,'right',true)
    }
    line(35,525,865,525,night?'#587663':'#acb18c',1.6);
    const results=[['24 to 14','Conflict points'],['$19.8 million','Planning cost'],['1.16 to 1.42','Benefit/cost ratio']];
    for(let j=0;j<3;j++){
      const x=157+j*291;
      text(results[j][0],x,569,31,green,'center',true);
      text(results[j][1],x,603,22,ink,'center')
    }
    text('Poster estimates for the proposed retrofit',450,650,21,ink,'center')
  }
  function turbo(ctx,t,m,a){
    begin(ctx,a);
    if(m===1)conflict(t);
    else if(m===3)projection(t);
    else{
      const modern=m===2;
      clip(0,0,900,modern?680:531);g.translate(450,modern?340:266);
      if(!modern)g.scale(1.02,1.02);
      landscape(modern);flow(t,modern);g.restore();
      if(!modern){
        plate(551,28,190,'Kenwood Trail');plate(29,151,171,'185th St W');
        compare(t)
      }else{
        for(const [x,y,w,s,px,py] of [
          [30,33,210,'Right-turn bypass',313,202],[615,33,253,'Signalized crossings',478,113],
          [30,605,218,'Pedestrian refuge',225,340],[634,605,234,'Raised dividers',530,407]
        ]){
          let xx=x<400?x+w*.68:x+w*.32,yy=y<340?y+34:y;
          path([[xx,yy],[xx,lerp(yy,py,.34)],[px,py]],'#112e28b5',4.7);
          path([[xx,yy],[xx,lerp(yy,py,.34)],[px,py]],'#fff7db',1.8);
          dot(px,py,8,'#163c34');dot(px,py,5,yellow);
          plate(x,y,w,s)
        }
      }
    }
    g.restore()
  }
  scenes.safe={modes:steps,draw:safe};
  scenes.turbo={modes:['Two-lane site','Yield conflict','Turbo design','Projection'],draw:turbo}
})();

