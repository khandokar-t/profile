// Five reusable, independently lit clusters of broadleaf city trees.
// Each variation uses the same geometry by day and night, including the light gaps.
function makeFoliage(night) {
  const n=320, half=n/2, total=n*n, min=Math.min,max=Math.max,floor=Math.floor;
  const makeCanvas=(size=n)=>{if(typeof document==='undefined')return new OffscreenCanvas(size,size);const e=document.createElement('canvas');e.width=e.height=size;return e};
  const aspect=[.95,1.09,.97,.98,1.02],hue=[-5,7,-1,11,3];
  function leaf(cluster,part,heights,shades,pigment,X,Y,H,r,inv,falloff,lum,pig){
    if(X<7||X>n-7||Y<7||Y>n-7)return;
    for(let iy=floor(Y-r*1.35);iy<=Y+r*1.35;iy++){
      const dy=iy-Y,f=dy*dy*falloff;
      for(let ix=floor(X-r);ix<=X+r;ix++){
        const dx=ix-X,len=(dx*dx+f)*inv;
        if(len>=1)continue;
        const idx=iy*n+ix,zz=H+r*(1-len);
        if(zz<=heights[idx])continue;
        cluster[idx]=part;heights[idx]=zz;shades[idx]=lum-(dx+dy)*11/r;pigment[idx]=pig;
      }
    }
  }
  function sky(heights,p,h,d){
    const index=d*(n+1),before=heights[p-index]||0,after=heights[p+index]||h;
    return min(1,max(-1,((h-before)*.66+(after-h)*.34)/(d+2)));
  }
  // Scene-space relief map of the leaf clusters. Keep only brightness and local hue for relighting.
  const model=makeFoliage.relief||(makeFoliage.relief=aspect.map((stretch,k)=>{
    let seed=(k+1)*37742;
    function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
    const cluster=new Uint8Array(total),heights=new Float32Array(total),shades=new Int8Array(total),pigment=new Int8Array(total);
    const level=new Uint8ClampedArray(total),shadow=makeCanvas(),sc=shadow.getContext('2d',{willReadFrequently:true});
    const branches=[0,1,2].map(()=>makeCanvas().getContext('2d',{willReadFrequently:true}));
    const groups=24+floor(random()*9),start=random()*6.28;
    for(let g=0;g<groups;g++){
      const az=start+g*2.39996+.24*random(),distance=Math.sqrt((g+.25)/groups),
        radial=distance*(89+random()*18+5*Math.cos(az*3)),
        gx=Math.cos(az)*radial*stretch,gy=Math.sin(az)*radial/stretch,
        gz=9+76*Math.sqrt(max(.025,1-radial*radial/11664))+23*random(),
        big=28+random()*14,baseHue=(random()-.5)*22+hue[k];
      for(let b=0;b<18;b++){
        const a=start*3+b*2.4+.52*random(),t=Math.sqrt(random()),
          x=gx+big*t*Math.cos(a),y=gy+big*t*Math.sin(a),
          z=gz+.64*big*Math.sqrt(1-t*t)+random()*14-9,
          radius=7+random()*9,polar=random()*8,tonal=baseHue+random()*20-10;
        // Irregular sun flecks in the projected shadow.
        sc.fillStyle='rgba(13,33,28,'+(.13+.22*random())+')';
        const size=radius*(.6+random()*.49),part=g%3;
        const h=branches[part];h.fillStyle=sc.fillStyle;
        for(const target of [sc,h]){target.beginPath();target.arc(half+x,half+y,size,0,6.284);target.fill()}
        for(let l=0;l<33;l++){
          const angle=l*2.4+polar,dr=Math.sqrt(random()),
            X=half+x+Math.cos(angle)*radius*dr,Y=half+y+Math.sin(angle)*radius*dr,
            H=z+.89*radius*Math.sqrt(1-dr*dr)+5*random(),r=1.1+3.8*random(),
            inv=1/(r*r),falloff=.6+random()*.95,lum=(random()-.52)*48,pig=tonal+random()*14-7;
          leaf(cluster,part,heights,shades,pigment,X,Y,H,r,inv,falloff,lum,pig);
        }
      }
    }
    // Upper-left skylight. Near and far samples keep both the little tufts and the whole tree legible.
    for(let j=6;j<n-6;j++)for(let i=6;i<n-6;i++){
      const p=j*n+i,h=heights[p];if(!h)continue;
      const sun=sky(heights,p,h,1)+sky(heights,p,h,3)+sky(heights,p,h,6)+sky(heights,p,h,11)+sky(heights,p,h,19)+sky(heights,p,h,33);
      level[p]=115+(h-90)*.56-((i-half)*.38+(j-half)*.5)+sun*10+shades[p]+(random()+random()-1)*19;
      if(!level[p])level[p]=1;
    }
    // Bake feathered ground shadow once. No per-frame filters.
    const shade=makeCanvas(176),c=shade.getContext('2d',{willReadFrequently:true});
    c.filter='blur(1.6px)';c.globalAlpha=.54;c.drawImage(shadow,0,0,176,176);
    c.filter='none';c.globalAlpha=.31;c.drawImage(shadow,0,0,176,176);
    const shadowFans=branches.map(part=>{
      const canvas=makeCanvas(152),c=canvas.getContext('2d',{willReadFrequently:true});
      c.filter='blur(1.45px)';c.globalAlpha=.56;c.drawImage(part.canvas,0,0,152,152);
      c.filter='none';c.globalAlpha=.24;c.drawImage(part.canvas,0,0,152,152);return canvas
    });
    return {shade,level,pigment,cluster,shadowFans};
  }));
  const ramp=night
    ? [[6,19,26],[10,32,41],[15,48,52],[21,65,66],[34,85,80],[56,106,89],[97,130,102]]
    : [[14,36,31],[23,54,39],[32,76,44],[49,101,55],[74,127,63],[113,157,76],[167,188,103]];
  let lookup=new Uint8Array(256*3);
  for(let b=1;b<256;b++){
    const t=b*5.999/255,segment=floor(t),w=t-segment;
    for(let j=0;j<3;j++)lookup[b*3+j]=ramp[segment][j]*(1-w)+ramp[segment+1][j]*w;
  }
  return model.map(({shade,level,pigment,cluster,shadowFans})=>{
    const crown=makeCanvas(),c=crown.getContext('2d',{willReadFrequently:true}),image=c.createImageData(n,n),pixels=image.data;
    for(let p=0;p<total;p++){
      const b=level[p];if(!b)continue;
      const h=pigment[p]*(night?.55:1),j=p*4;
      pixels[j]=lookup[b*3]+h*.88;pixels[j+1]=lookup[b*3+1]+h*.27;
      pixels[j+2]=lookup[b*3+2]-h*.61;pixels[j+3]=255;
    }
    c.putImageData(image,0,0);
    const fans=[0,1,2].map(part=>{
      const fan=makeCanvas(),g=fan.getContext('2d',{willReadFrequently:true});
      const piece=g.createImageData(n,n),out=new Uint32Array(piece.data.buffer),src=new Uint32Array(image.data.buffer);
      for(let p=0;p<total;p++)if(cluster[p]===part)out[p]=src[p];
      g.putImageData(piece,0,0);return fan
    });
    return {crown,shade,fans,shadowFans};
  });
}


// An illustrative junction. Local longitudinal positions are measured at the centre.
window.createFlow = function () {
  const pi = Math.PI, bend = 8.3, radius = 9.9, turnEnd = radius*pi/2 - bend;
  // The curbside lane turns from (-9,4.8) to (-4.8,9) in local coordinates.
  const corner=9, rightRadius=corner-4.8, rightEnd=rightRadius*pi/2-corner;
  const transfer=corner-rightEnd;
  const dx = [1,0,-1,0], dy = [0,1,0,-1], edge = 142;
  const paint = ['#ef6b43','#f6f1de','#4e94b2','#f4b136','#2e6866','#94b3c8'];
  const lengths = {car:4.15, suv:4.6, bus:8.4};
  const lanes = [], walks = [];
  let time = 0, stage = 2, light = 'green', age = 2.7, idle = 2.7, cycle = 1;
  let serial = 0, seed = 1226;
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const between = (a,b) => a + random()*(b-a);
  const ramp = x => (x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
  const tint = () => Math.floor(random()*paint.length);
  const clearAt = lane => 10.45 + (lane.left ? turnEnd-bend:0);

  function arrive(lane, kind, color, s, v=0, outbound=false) {
    const half=lengths[kind]/2, stop=-11.32-half, bus=kind==='bus';
    const right=!outbound&&!lane.left&&!bus&&lane.count>=lane.nextRight;
    if(right){
      // Leave space for through trips and keep the scheduled buses on their route.
      const pattern=[3,4,2,4,3,3,4,2,3];
      lane.nextRight=lane.count+pattern[(lane.turnCount++ + lane.dir*2)%pattern.length];
    }
    const c={
      id:++serial,kind,color:paint[color],s:s??stop,v,half,stop,
      right,merged:false,approach:lane.dir,turn:lane.left?'left':right?'right':'through',
      committed:s != null && s > stop,phase:lane.count*.47+lane.dir*.21,
      gap:between(1.4,2.05),headway:between(.69,1.02),
      limit:(lane.left?5.8:bus?6.2:6.7)*between(.94,1.075),
      acceleration:bus?1.77:between(2.18,2.78),
      halt:lane.dir===0 && bus ? 16.35:Infinity, boarding:false, dwell:0,hold:0
    };
    if(v)c.limit=v;
    if(outbound)lane.row.unshift(c);
    else{lane.row.push(c);lane.count++}
    return c;
  }
  // The facing arms share movement phases. In an arm's own coordinates travel is east.
  for(let dir=0;dir<4;dir++) for(const left of [true,false]){
    const lane={dir,left,stage:(dir%2)*2+(left?1:2),row:[],count:0,
      next:(left?[9,4,12,7]:[5,8,2,4])[dir],busAt:[4,8,7,10][dir],
      nextRight:[1,1,1,0][dir],turnCount:0};
    lanes.push(lane);
    if(left){
      arrive(lane,dir===1?'suv':'car',[1,4,2,0][dir]);
      if(dir===3)arrive(lane,'car',5,-46,5.8);
    }else if(dir===0){
      arrive(lane,'car',0,-1.7,6.7);
      arrive(lane,'suv',5,-18.8,6.7);
      arrive(lane,'car',4,-38.6,6.5);
    }else if(dir===2){
      arrive(lane,'bus',3,-9.5,6.2);
      arrive(lane,'car',1,-32.9,6.6);
      arrive(lane,'car',2,-61.5,6.4);
    }else{
      arrive(lane,dir===1?'car':'suv',dir===1?3:1);
      arrive(lane,dir===1?'suv':'car',dir===1?5:2,dir===1?-31.2:-52.8,6.5);
    }
  }

  function place(lane,c){
    let x=c.s,y=lane.left?1.6:4.8,heading=c.merged&&c.approach===3?2*pi:0;
    if(lane.left && c.s>-bend){
      const angle=Math.min(pi/2,(c.s+bend)/radius);
      x=-bend+radius*Math.sin(angle);
      y=-bend+radius*Math.cos(angle)-Math.max(0,c.s-turnEnd);
      heading=-angle;
    }else if(c.right&&!c.merged&&c.s>-corner){
      heading=Math.min(pi/2,(c.s+corner)/rightRadius);
      x=-corner+rightRadius*Math.sin(heading);
      y=corner-rightRadius*Math.cos(heading);
    }
    const u=dx[lane.dir],v=dy[lane.dir];
    const blinkSide=lane.left?-1:c.right?1:0;
    const turning=lane.left?c.s>-bend&&c.s<turnEnd:c.right&&!c.merged&&c.s>-corner;
    const signal=c.s>-40&&(lane.left?c.s<turnEnd-1:c.right&&!c.merged);
    return {id:c.id,x:u*x-v*y,y:v*x+u*y,a:lane.dir*pi/2+heading,
      color:c.color,kind:c.kind,brake:!!c.braking||c.v<.2,
      approach:c.approach,turn:c.turn,turning,blinkSide,
      blink:signal&&(time+c.phase)%1.05<.52,
      scale:1,speed:c.v,boarding:c.boarding};
  }

  // Solve for the speed after this time step. The front car's braking distance
  // and a speed-dependent following gap are both included in the same bound.
  // A previous current-speed headway term caused oscillation near stationary queues.
  function approach(room,v,dt,b,lead=0,factor=1){
    if(room===Infinity)return Infinity;
    const spare=2*b*room+lead*lead-b*dt*v;
    if(spare<=0)return 0;
    const half=b*dt*.5;
    return spare/(Math.sqrt(half*half+factor*spare)+half);
  }
  function addArrival(lane,queue,opening=false){
    const bus=!lane.left&&lane.count+1===lane.busAt;
    const kind=bus?'bus':random()<.33?'suv':'car';
    if(bus)lane.busAt+=9+Math.floor(random()*4);
    const c=arrive(lane,kind,bus?3:tint(),-edge-lengths[kind]/2);
    c.v=c.limit;
    // Fill the longer approach before the first frame. The next platoon reaches
    // the old boundary at roughly the original time instead of ten seconds later.
    const early=opening?Math.min((edge-72)/c.v,lane.next):0;
    if(opening)c.s=-72-c.half-early*c.v;
    lane.next=(lane.left?between(17.5,25.5):
      (queue===0 && random()<.34?between(3.8,5.7):between(9.6,14.3)));
    if(opening)lane.next=Math.max(1.7,lane.next+early-(edge-72)/c.v);
  }
  // A pedestrian or cyclist about to step off the near curb has priority. Once
  // the group has cleared this side of the road, trailing traffic can follow.
  function crossingBusy(path,walk){
    for(const g of path.row){
      if(g.departed){if(g.s< -1.85)return true;}
      else if(walk&&path.served!==cycle&&g.s>=-8.4-g.speed*Math.max(0,1.75-idle))return true;
    }
    return false;
  }
  function tickLane(lane,dt,walk){
    const row=lane.row, green=lane.stage===stage && light==='green';
    const tail=row[row.length-1];
    lane.next-=dt;
    // Occasional two-car arrivals interrupt the longer gaps. Limit new demand while
    // a movement is held so that no incoming vehicle appears inside a standing queue.
    if(lane.next<=0 && (!tail||tail.s-tail.half>-edge+14)){
      const queue=row.reduce((n,c)=>n+(c.committed?0:1),0);
      if(queue<(lane.left?4:6))addArrival(lane,queue);
      else lane.next=between(1.8,3.5);
    }
    let blocked=false;
    for(let i=0;i<row.length;i++){
      const c=row[i],leader=row[i-1],distance=c.stop-c.s;
      if(c.boarding){
        c.dwell-=dt;
        if(c.dwell<=0){c.halt=Infinity;c.boarding=false;}
      }
      const right=c.right&&!c.merged;
      // The exit is also used by through traffic from a different signal phase.
      // Find its rearmost departing vehicle, including a bus at the shelter.
      let ahead=null;
      if(right){
        for(const v of lane.exit.row){
          if(v.s<corner)break;
          ahead=v;
        }
      }
      const yieldRight=right&&!c.committed&&(
        crossingBusy(lane.cross,walk)||
        (ahead&&ahead.s-ahead.half<10.45+2*c.half+c.gap));
      const open=!blocked&&!yieldRight;
      if(open && green && c.s>=c.stop)c.committed=true;
      // Decide at the onset of amber. A vehicle already braking to a stop
      // must not change its mind as it approaches the line at low speed.
      if(open && lane.stage===stage && light==='amber' && age===0 && c.v>.65 &&
         distance<c.v*c.v/8+.12)c.committed=true;
      let room=(green&&open)||c.committed?Infinity:Math.max(0,distance);
      room=Math.max(0,Math.min(room,c.halt-c.s));
      let limit=c.limit;
      if(lane.left){
        const curve=ramp((c.s+bend+6)/6)*(1-ramp((c.s-turnEnd+2)/5));
        limit-=curve*(c.kind==='suv'?.88:.63);
      }else if(right){
        const speed=c.kind==='suv'?3.15:3.35;
        limit+=(speed-limit)*ramp((c.s+corner+10)/10);
      }
      const decel=Math.min(4.5,Math.max(3.2,c.v*c.v/(2*Math.max(room,.00001))));
      let target=Math.min(limit,approach(room,c.v,dt,decel));
      if(leader){
        const gap=Math.max(0,leader.s-leader.half-c.s-c.half-c.gap);
        room=Math.min(room,gap);
        target=Math.min(target,approach(gap,c.v,dt,3.2,leader.v,1+6.4*c.headway/limit));
        // A slight delay as the queue begins to move.
        if(c.v<.05 && gap<.26)target=0;
      }
      if(ahead){
        const gap=Math.max(0,ahead.s-ahead.half-c.s-transfer-c.half-c.gap);
        room=Math.min(room,gap);
        target=Math.min(target,approach(gap,c.v,dt,3.2,ahead.v,1+6.4*c.headway/limit));
      }
      const next=Math.min(c.v+c.acceleration*dt,Math.max(c.v-4.6*dt,target));
      c.hold=next<c.v-.48*dt||next<.2?.28:Math.max(0,c.hold-dt);
      c.braking=c.hold>0;
      c.s+=Math.min(room,dt*(next+c.v)/2);
      c.v=next;
      if(green&&open && c.s>c.stop)c.committed=true;
      if(c.halt!==Infinity){
        // The rear of a stopped bus has already cleared the eastern crosswalk.
        // Keep following vehicles at their bar until there is downstream space.
        if(!c.boarding && c.halt-c.s<.0001 && next<.015){
          c.s=c.halt;c.v=0;c.boarding=true;c.dwell=between(3.5,5.4);
        }
        blocked=true;
      }
    }
    while(row.length && row[0].s-row[0].half>=edge+(lane.left?turnEnd-bend:0))row.shift();
  }
  // Move cars into the receiving lane after every lane has advanced exactly once.
  // The overshoot past the tangent point is carried into the new coordinate frame.
  function transferTurns(){
    for(const lane of lanes){
      if(lane.left)continue;
      for(let i=lane.row.length-1;i>=0;i--){
        const c=lane.row[i];
        if(!c.right||c.merged||c.s<rightEnd)continue;
        lane.row.splice(i,1);
        c.s+=transfer;c.merged=true;
        const row=lane.exit.row;
        let slot=row.length;
        while(slot>0&&row[slot-1].s<c.s)slot--;
        row.splice(slot,0,c);
      }
    }
  }

  // Each group follows a continuous sidewalk-to-sidewalk trip through one crossing.
  // At the curb companions fan out side by side, then fall back into single file.
  function group(path,s,kind='walk',pair=false,speed=0,departed=false,outbound=false){
    const bike=kind==='bike',color=tint();
    const people=Array.from({length:pair?2:1},(_,i)=>({
      id:++serial,kind,color:paint[(color+i*3)%paint.length],
      gait:between(0,2*pi),student:pair
    }));
    const g={s,people,bike,departed,delay:between(.13,.84),
      speed:speed||(bike?between(3.48,4.12):between(1.87,2.18)),
      v:0};
    if(departed||s< -8)g.v=g.speed;
    if(outbound)path.row.unshift(g);else path.row.push(g);
    return g;
  }
  for(const ns of [false,true]) for(const side of [-1,1]){
    const path={ns,side,dir:ns?-side:side,stage:ns?4:2,row:[],served:ns?0:cycle,
      wave:ns?1:0,spawn:ns?Infinity:0};
    walks.push(path);
    if(ns){
      group(path,side>0?21.5:32.4,'walk',false,1.98,true);
      group(path,side>0?-7.4:-7.5,side>0?'bike':'walk',side<0);
    }else{
      const speed=side>0?2.05:2.22;
      group(path,-7.45+speed*(side>0?3.28:1.55),'walk',side>0,speed,true);
    }
    group(path,ns?(side>0?-26:-46):(side>0?-34:-57),'walk',ns&&side>0);
  }
  for(const path of walks){
    path.adjacent=walks.find(p=>p.ns!==path.ns&&p.side===(path.ns?path.side:-path.side));
    const dir=path.ns?(path.side<0?1:3):(path.side>0?0:2);
    const entering=lanes.find(l=>!l.left&&l.dir===dir);
    entering.cross=path;path.entering=entering;
    entering.exit=lanes.find(l=>!l.left&&l.dir===(dir+1)%4);
  }
  function addWalk(path){
    const n=path.wave++ +(path.ns?2:0)+(path.side>0?1:3);
    return group(path,-edge-1,n%5===1?'bike':'walk',n%5===3);
  }
  for(const lane of lanes){
    addArrival(lane,lane.row.length,true);
    if(!lane.left||lane.dir%2===0){
      arrive(lane,lane.dir%2?'suv':'car',tint(),between(74,126),lane.left?5.8:6.7,true);
    }
  }
  for(const path of walks){
    const g=addWalk(path);
    g.s=-73-(path.ns?14*g.speed:0);
    group(path,between(78,108),'walk',false,1.92,true,true);
  }
  const farSide = g=>g.s>(g.people.length===2?8.2:7.8);
  function turningAcross(path){
    const lane=path.entering;
    return lane.row.some(c=>c.right&&!c.merged&&c.committed)||
      lane.exit.row.some(c=>c.right&&c.merged&&c.s-c.half<10.45);
  }
  function tickPath(path,dt,walk){
    const row=path.row,tail=row[row.length-1];
    if(path.spawn<=time && (!tail || tail.s> -edge+9)){
      addWalk(path);
      path.spawn=Infinity;
    }
    const incoming=path.adjacent.row.some(g=>g.departed && g.s<13);
    for(let i=0;i<row.length;i++){
      const g=row[i],leader=row[i-1];
      if(!g.departed && path.stage===stage && walk && path.served!==cycle &&
         g.s>= -8.4 && (!leader||farSide(leader)) && age>=g.delay&&!turningAcross(path)){
        g.departed=true;path.served=cycle;
        path.spawn=time+between(1,4);
      }
      let room=g.departed?Infinity:Math.max(0,(g.bike?-7.4:-7.5)-g.s);
      if(!g.departed && g.s<=-12 && incoming)room=-12-g.s;
      if(leader)room=Math.min(room,Math.max(0,leader.s-g.s-4.75));
      const next=Math.min(g.v+dt*(g.bike?2.25:3.6),g.speed,approach(room,g.v,dt,2.1));
      g.s+=Math.min(room,(g.v+next)*dt*.5);
      g.v=next;
    }
    while(row.length && row[0].s>edge+2.6)row.shift();
  }
  function location(path,g,i){
    const p=g.people[i],pair=g.people.length===2;
    const z=(11.22-Math.abs(g.s))/4.08;
    const spread=ramp(z)*pi/2;
    const gradient=z>0&&z<1?-Math.sign(g.s)*6*z*(1-z)*pi/8.16:0;
    const lane=pair?(i===0?8.93:9.98):9.07;
    const along=pair?.5-i:0;
    const a=path.dir*(g.s+along*(.22+1.33*Math.cos(spread)));
    const b=path.side*(9.45+(lane-9.45)*Math.sin(spread));
    const da=1-along*1.33*Math.sin(spread)*gradient;
    const db=path.side*(lane-9.45)*Math.cos(spread)*gradient;
    const angle=(path.ns?pi/2:0)+(path.dir<0?pi:0)+
      (path.ns?-1:1)*Math.atan2(db*path.dir,da);
    const speed=g.v*Math.hypot(da,db);
    const stride=Math.sin(a*path.dir*(g.bike?1.66:4.22)+p.gait)*Math.min(1,speed);
    return {id:p.id,kind:p.kind,color:p.color,student:p.student,
      x:path.ns?b:a,y:path.ns?a:b,a:angle,stride,speed};
  }

  function step(dt,request=0){
    // Bound integration steps for wheel-induced frame drops and display refresh changes.
    let left=Number.isFinite(dt)?Math.max(0,dt):0;
    const canWalk=()=>stage%2===0 && light==='green' && (!!request || idle<1.75);
    while(left>1e-9){
      const d=Math.min(1/50,left);
      left-=d;time+=d;age+=d;idle=request?0:idle+d;
      // Allow time for the leading vehicle to yield in a shared through/right lane.
      const duration=stage%2?4:9.9;
      const desired=request || (light==='green' && idle<duration?stage:stage%4+1);
      if(light==='green' && desired!==stage){light='amber';age=0;}
      else if(light==='amber' && age>=.88 &&
          !lanes.some(l=>l.row.some(c=>c.committed&&c.s<c.stop+.18))){
        light='red';age=0;
      }
      else if(light==='red' && age>=.38){
        const busy=lanes.some(l=>l.row.some(c=>c.committed&&c.s-c.half<clearAt(l)));
        if(!busy && !walks.some(p=>p.row.some(g=>g.departed&&!farSide(g)))){
          stage=desired;light='green';age=idle=0;cycle++;
        }
      }
      for(const lane of lanes)tickLane(lane,d,canWalk());
      transferTurns();
      for(const path of walks)tickPath(path,d,canWalk());
    }
    const cars=[],people=[];
    for(const lane of lanes)for(const c of lane.row)cars.push(place(lane,c));
    for(const path of walks)for(const g of path.row)
      for(let i=0;i<g.people.length;i++)people.push(location(path,g,i));
    return {stage,light,cars,people,walk:canWalk()};
  }
  return {step};
};

function createStreet(canvas,signFor) {
const typeface=getComputedStyle(document.body).fontFamily;
const ctx=canvas.getContext('2d'), back=document.createElement('canvas'), front=document.createElement('canvas'), middle=document.createElement('canvas');
let c=ctx,W,H,dpr,cx,cy,u,C,S,V,Z,night,plan,cache='',mode;
// Cache a small opacity map of each foreground layer. A hidden road user
// must never leave a tracking label floating over a roof or tree.
const mask=document.createElement('canvas'),maskCtx=mask.getContext('2d',{willReadFrequently:true});
let maskKey='',nearLayer,farLayer;
function updateMask(key){
 if(maskKey===key)return;
 let w=Math.ceil(W/6),h=Math.ceil(H/6);
 if(mask.width!==w||mask.height!==h){mask.width=w;mask.height=h}
 maskCtx.clearRect(0,0,w,h);
 maskCtx.drawImage(front,0,0,w,h);nearLayer=maskCtx.getImageData(0,0,w,h).data;
 maskCtx.drawImage(middle,0,0,w,h);farLayer=maskCtx.getImageData(0,0,w,h).data;
 maskKey=key
}
function visible(pt,behind){
 const x=Math.floor(pt[0]*dpr*mask.width/W),y=Math.floor(pt[1]*dpr*mask.height/H);
 if(x<0||y<0||x>=mask.width||y>=mask.height)return false;
 return (behind?farLayer:nearLayer)[4*(x+y*mask.width)+3]<192
}
const pi=Math.PI, tau=pi*2, cos=Math.cos,sin=Math.sin,abs=Math.abs;
const clamp=t=>Math.min(1,Math.max(0,t)),mix=(a,b,t)=>a+(b-a)*t;
const P=(x,y,z=0)=>[cx+(C*x-S*y)*u,cy+((S*x+C*y)*V-z*Z)*u];
function poly(points,col,outline,width=.045){
 c.beginPath();for(let i=0;i<points.length;i++){let p=P(...points[i]);if(i)c.lineTo(...p);else c.moveTo(...p)}
 if(col){c.closePath();c.fillStyle=col;c.fill()}
 if(outline){c.strokeStyle=outline;c.lineWidth=Math.max(width*u,.45);c.stroke()}
}
const line=(ps,color,width=.1)=>poly(ps,null,color,width);
function rect(x,y,w,d,col,z=0){
 let a=w/2,b=d/2;poly([[x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z]],col);
}
function oval(x,y,z,rx,ry,col,ang=0){
 c.beginPath();c.ellipse(...P(x,y,z),u*rx,u*ry,ang,0,tau);c.fillStyle=col;c.fill();
}
function dot(x,y,z,r,col){oval(x,y,z,r,r,col)}
function glow(x,y,z,r,a,b){
 let p=P(x,y,z),g=c.createRadialGradient(...p,0,...p,r*u);g.addColorStop(0,a);g.addColorStop(1,b||'rgba(0,0,0,0)');dot(x,y,z,r,g)
}
function tint(hex,mul,plus=0){
 let n=parseInt(hex.slice(1),16),f=i=>Math.round(Math.min(255,Math.max(0,i*mul+plus)));
 return '#'+[f(n>>16),f((n>>8)&255),f(n&255)].map(x=>x.toString(16).padStart(2,'0')).join('')
}
const paint=(lit,dark)=>night?dark:lit;
function box(x,y,z,w,d,h,top,south,east){
 let x0=x-w/2,x1=x+w/2,y0=y-d/2,y1=y+d/2,t=z+h;
 if(!south)south=tint(top,.88);if(!east)east=tint(top,.69);
 if(Z>.0001){
 poly([[x1,y0,z],[x1,y1,z],[x1,y1,t],[x1,y0,t]],east,east,.018);
 poly([[x0,y1,z],[x1,y1,z],[x1,y1,t],[x0,y1,t]],south,south,.018)}
 rect(x,y,w,d,top,t);
}
function shadow(x,y,w,d,h){
 let visible=reveal(x,y);if(visible<.01)return;
 let [px,py]=P(x,y);
 if(px< -13*u||px>W+13*u||py< -12*u||py>bottom+12*u)return;
 let r=x+w/2,l=x-w/2,f=y+d/2,b=y-d/2,dx=h*.52,dy=-h*.16;
 c.save();c.globalAlpha=visible;poly([[l,b],[l+dx,b+dy],[r+dx,b+dy],[r+dx,f+dy],[r,f],[l,f]],night?'#0615225e':'#19373f25');c.restore()
}
function orb(x,y,z,r,hi,mid,lo,ry=1){
 let [px,py]=P(x,y,z),g=c.createRadialGradient(px-r*u*.41,py-r*u*.59,.05,px,py,r*u*1.13);
 g.addColorStop(0,hi);g.addColorStop(.57,mid);g.addColorStop(1,lo);
 oval(x,y,z,r,r*ry,g);
}
function onPlane(x,y,z,ax,ay,bx,by,bz,draw){
 let p=P(x,y,z);c.save();c.transform((C*ax-S*ay)*u,(S*ax+C*ay)*u*V,(C*bx-S*by)*u,((S*bx+C*by)*V-bz*Z)*u,...p);
 draw();c.restore()
}
function label(txt,x,y,z,size,col,side=0){
 let f=()=>{c.fillStyle=col;c.font='700 40px '+typeface;c.textAlign='center';c.textBaseline='middle';c.scale(size/40,size/40);c.fillText(txt,0,0)};
 if(side===1)onPlane(x,y,z,1,0,0,0,-1,f);
 else if(side===2)onPlane(x,y,z,0,-1,0,0,-1,f);
 else onPlane(x,y,z,1,0,0,1,0,f);
}


// Paint the pavement, markings and little details once, in world coordinates.
let surfaceCache={},crowns=[],randN=7;
function rand(){randN=(randN*16807)%2147483647;return randN/2147483647}
function clipBoard(){c.beginPath();c.rect(-200,-200,W+400,H+400);c.clip()}
function makeBase(dusk,wide=false,compact=false){
 let img=typeof document==='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas'),g=img.getContext('2d',{willReadFrequently:true});
 const span=144,side=wide?span:48;
 img.width=img.height=compact?(wide?1440:1728):(wide?2304:2736);randN=62901;
 const scale=img.width/(side*2);g.translate(img.width/2,img.width/2);g.scale(scale,scale);
 const shade=(day,dark)=>dusk?dark:day;
 const asphalt=shade('#565e60','#2b3741'),walk=shade('#c9c7b8','#505e64'),edge=shade('#e6dfc2','#708087'),grass=shade('#779359','#244741'),lime=shade('#d5a84b','#cc9a42'),paint=shade('#efeee1','#bec6be'),amber=shade('#f3cb72','#d8a950');
 function f(col,x,y,w,h){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function grade(x,y,w,h,c1,c2){const fill=g.createLinearGradient(x,y,x+w,y+h);fill.addColorStop(0,c1);fill.addColorStop(1,c2);return fill}
 f(asphalt,-span,-span,span*2,span*2);
 for(let j=0;j<530;j++){let x=rand()*26-13,y=rand()*26-13;f(rand()<.5?'#020f1c08':'#eff6f108',x,y,.025+rand()*.89,rand()*2.3)}
 for(let k=0;k<4;k++){
  g.save();g.rotate(k*pi/2);
  function corner(color,t,r){g.beginPath();g.moveTo(t,span);g.lineTo(t,t+r);g.arcTo(t,t,t+r,t,r);g.lineTo(span,t);g.lineTo(span,span);g.closePath();g.fillStyle=color;g.fill()}
  corner(shade('#414b4c','#151d28'),6.32,2.5);corner(edge,6.42,2.38);corner(walk,6.62,2.18);
  for(let j=0;j<100;j++)for(let a=0;a<3;a++){
   const col=rand()<.5?'#26332e11':'#fffad948';let p=8.9+j*1.37,q=6.65+a*1.34;
   f(col,p,q,1.335,1.31);f(col,q,p,1.31,1.335);
   f('#222b2d43',p,q,1.37,.019);f('#222b2d43',q,p,.019,1.37);
   f('#222b2d43',p,q,.018,1.34);f('#222b2d43',q,p,1.34,.018)
  }
  corner(shade('#4a7146','#1d342f'),10.66,1.32);
  corner(grass,10.83,1.14);
  f(walk,22,10.7,1.82,span);f(walk,10.7,22,span,1.82);
  for(let i=0;i<11;i++){
   // A continuous pedestrian grid, with wider, tree-lined promenades every third block.
   const cross=32.05+i*11,thick=i%3===1?2.26:1.5;
   for(let j=0;j<2;j++){
    g.save();if(j)g.transform(0,1,1,0,0,0);
    f(shade('#607e50','#162e31'),cross-thick*.5-.16,10.7,thick+.32,span);
    f(walk,cross-thick*.5,10.7,thick,span);
    for(let t=11.65;t<span;t+=1.72){
     f((i+Math.round(t))%3===1?'#fffae212':'#30312812',cross-thick*.5,t,thick,1.68);
     f('#20292d30',cross-thick*.5,t,thick,.046)
    }
    g.restore()
   }
  }
  // Variation in the planted ground keeps adjacent blocks distinct.
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){
   if(i<2&&j<2)continue;
   let x=i?26.55+11*(i-1):16.47,y=j?26.55+11*(j-1):16.47;
   f(['#0a473711','#fff4bb0a','#285d441b','#bbcd4d0d'][(i*11+j*7+k)%4],x-4.4,y-4.4,8.8,8.8);
   f(walk,x-.68,y+2.55,1.36,2.7);f(walk,x+2.55,y-.68,2.7,1.36)
  }
  for(let j=0;j<620;j++){let x=10.9+rand()*34.8,y=11+rand()*33;
   f(rand()<.5?'#fffadd1a':'#1036211a',x,y,.035+rand()*.26,rand()*.29)}
  for(let j of [12.4,18.3,24.8,30.6,39,52,64,75,86,98,111,128]){
   f('#1c2a32b0',j,5.94,.8,.36);for(let m=0;m<7;m++)f('#8e98925f',j+.05+.11*m,5.97,.043,.28)
  }
  for(let j of [1.6,4.8,-1.6,-4.8])for(let a of [-.79,.79]){
   let x=j+a;
   f(grade(0,x-.31,0,.31,'#121a1f00','#111d251c'),10.3,x-.31,span,.31);f(grade(0,x,0,.31,'#111d251c','#111d2500'),10.3,x,span,.31)
  }
  f(lime,7.97,6.67,2.12,.66);f(lime,6.67,7.97,.66,2.12);
  for(let j=0;j<16;j++)for(let m=0;m<5;m++){let x=8.03+j*.13,y=6.73+m*.13;f('#6d3c167f',x,y,.066,.066);f('#6d3c167f',y,x,.066,.066)}
  for(let j=0;j<13;j++){let y=-6.12+j*.979;
   f(paint,7.76,y,2.48,.526);
   for(let t=0;t<9;t++)f('#232a292b',rand()*2.29+7.83,y+rand()*.46,.058,.061)
  }
  f(paint,10.93,-6.19,.327,6.02);
  f(amber,10.95,-.178,span,.105);f(amber,10.95,.073,span,.105);
  f(paint,10.9,-6.14,span,.101);f(paint,10.9,6.034,span,.101);
  f(paint,10.93,-3.25,6.86,.105);
  for(let j=11;j<span;j+=3.9)f(paint,j,3.15,1.8,.105);
  for(let j=19.6;j<span;j+=3.9)f(paint,j,-3.25,1.8,.105);
  for(let j of [0,12.3]){
   g.save();g.translate(j,0);
   g.fillStyle=paint;g.beginPath();g.moveTo(15.7,-4.79);g.lineTo(16.85,-5.36);g.lineTo(16.85,-4.96);g.lineTo(18.55,-4.96);g.lineTo(18.55,-4.62);g.lineTo(16.85,-4.62);g.lineTo(16.85,-4.22);g.fill();
   // Shared through/right lane. The upstream arm of the arrow curves to the curb.
   g.beginPath();g.moveTo(18.31,-4.79);g.quadraticCurveTo(17.28,-4.8,17.28,-5.35);
   g.strokeStyle=paint;g.lineWidth=.29;g.stroke();
   g.beginPath();g.moveTo(17.28,-5.98);g.lineTo(16.77,-5.24);g.lineTo(17.79,-5.24);g.fill();
   g.beginPath();g.moveTo(18.48,-1.94);g.lineTo(17.14,-1.94);g.quadraticCurveTo(16.56,-1.94,16.56,-1.38);g.strokeStyle=paint;g.lineWidth=.32;g.stroke();
   g.beginPath();g.moveTo(16.56,-.59);g.lineTo(15.99,-1.45);g.lineTo(17.13,-1.45);g.fill();g.restore()
  }
  g.restore()
 }
 f(walk,-17.22,-13.6,3.47,3.27);f(walk,10.66,-17.77,2.67,2.97);
 f(walk,-14.75,14.76,4.1,2.6);f(walk,11.9,10.51,6.93,3.67);
 f(walk,14.4,14,1.5,8.1);f(walk,10.4,17.45,12.73,1.61);

 if(dusk)for(let i=0;i<4;i++){for(let x of [13.1,21.7,31.1,42,53,64,75,86,97,108,119,130]){
   let light=g.createRadialGradient(x,4.8,0,x,4.8,6.8);light.addColorStop(0,'#ffbd5d4e');light.addColorStop(1,'#ffbe5000');f(light,x-6.8,-2,13.6,13.6)
  }g.rotate(pi/2)}
 // A deterministic, fine-grained texture which stays attached to the road during a camera move.
 let raw=g.getImageData(0,0,img.width,img.height),p=raw.data,r=83;
 for(let j=0;j<p.length;j+=4){
  r=(Math.imul(1664525,r)+1013904223)|0;
  let off=(((r>>>24)+(r&255))-255)*(dusk?.073:.12)*(wide?.64:1);p[j]+=off;p[j+1]+=off;p[j+2]+=off
 }
 g.putImageData(raw,0,0);return img
}
// Generate the street textures and branch sprites away from the greeting.
// A Blob keeps the preview usable directly from disk, including offline.
function textureWorker(firstNight,compact){
 function pack(night){
  const bundle=[],take=canvas=>{
   const bitmap=canvas.transferToImageBitmap();
   bundle.push(bitmap);return bitmap
  };
  const first=take(makeBase(night,false,compact)),outer=take(makeBase(night,true,compact));
  const trees=makeFoliage(night).map(s=>({
    crown:take(s.crown),fans:s.fans.map(take),
    // A transferred canvas is empty. Both palettes share the original shadows.
    ...(night===firstNight?{shade:take(s.shade),shadowFans:s.shadowFans.map(take)}:{})
  }));
  postMessage({style:Number(night),first,outer,trees},bundle)
 }
 onmessage=()=>pack(!firstNight);
 pack(firstNight)
}
const compact=Math.min(innerWidth,innerHeight)<640;
let askPalette=()=>{};
function prepare(startNight=false){
 return new Promise(resolve=>{
  if(typeof Worker==='undefined'||!globalThis.OffscreenCanvas||
     !OffscreenCanvas.prototype.transferToImageBitmap){resolve();return}
  let worker,url,timer,later,requested=false,deliver;
  const alternate=new Promise(done=>{deliver=done});
  const close=()=>{
    clearTimeout(timer);clearTimeout(later);askPalette=()=>{};
    if(worker)worker.terminate();
    if(url)URL.revokeObjectURL(url);
    deliver();resolve()
  };
  try{
   const code=['"use strict"; const pi=Math.PI;let randN=7;',rand.toString(),
               makeBase.toString(),makeFoliage.toString(),textureWorker.toString(),
               'textureWorker('+startNight+','+compact+');'];
   url=URL.createObjectURL(new Blob([code.join('\n')],{type:'text/javascript'}));
   worker=new Worker(url);
   worker.onerror=close;
   timer=setTimeout(close,6500);
   askPalette=()=>{
    if(requested)return alternate;
    requested=true;clearTimeout(timer);timer=setTimeout(close,6500);worker.postMessage('palette');return alternate
   };
   worker.onmessage=e=>{
    const {style,first,outer,trees}=e.data;
    if(!surfaceCache[style]){
     if(!!style!==startNight)trees.forEach((tree,i)=>{
      const original=crowns[+startNight][i];
      tree.shade=original.shade;tree.shadowFans=original.shadowFans
     });
     surfaceCache[style]=first;surfaceCache[style+2]=outer;crowns[style]=trees
    }
    if(!!style!==startNight){close();return}
    resolve();
    // Leave the first reveal clear of a second large transfer.
    if(!requested){
     clearTimeout(timer);
     const defer=()=>{if(moving)later=setTimeout(defer,320);else askPalette()};
     later=setTimeout(defer,2800)
    }
   }
  }catch{close()}
 })
}
function ground(){
 let style=Number(night);
 if(!surfaceCache[style])surfaceCache[style]=makeBase(night,false,compact);
 if(!crowns[style])crowns[style]=makeFoliage(night);
 if(!surfaceCache[style+2])surfaceCache[style+2]=makeBase(night,true,compact);
 onPlane(0,0,0,1,0,0,1,0,()=>{
  // Restrict texture sampling to the opening slab. The central tile
  // and the outer streets share exactly the same world coordinates.
  const width=transition?transition.width:144;
  function tile(image,span){
   const r=Math.min(width,span),cut=image.width*.5*(1-r/span);
   c.drawImage(image,cut,cut,image.width-2*cut,image.height-2*cut,-r,-r,2*r,2*r)
  }
  if(width>48)tile(surfaceCache[style+2],144);
  tile(surfaceCache[style],48)
 });
}
function cropShadows(){
 if(!transition||transition.p>.42)return;
 const size=22.15+64*ramp(transition.p,.055,.48);
 plot([[-size,-size],[size,-size],[size,size],[-size,size]]);c.clip()
}
// Wind is measured in simulation seconds, never wall time. Camera moves use
// the same branch poses as a settled view. The separate trunks stay rooted.
const calm=window.matchMedia('(prefers-reduced-motion: reduce)');
let breezeTime=0,windStart=0,windActive=false,windCapture=false,windAvailable=false;
let windStacks=[[],[],[]],windShade=[],windCount=0;
const windPool=[],windGround=document.createElement('canvas');
function breezeSprites(s,x,y,xx,yy,w,ratio,shade){
 const target=shade?s.shade:s.crown,wide=shade?w*1.16:w,tall=shade?w*1.12*ratio:w;
 const power=clamp((w/dpr-23)/36);
 if(!windAvailable||moving||power<.001){
  c.drawImage(target,xx-wide*.5,yy-tall*.5,wide,tall);return
 }
 // Local gusts travel diagonally along the street. Branches nearer the
 // prevailing wind bend first, with a delayed smaller response in the lee.
 const phase=(x*.13+y*.073),q=breezeTime*1.42-phase,tree=sin(x*2.231+y*.7621);
 const gust=.81+.19*sin(.517*breezeTime-.54*phase);
 const amp=power*gust*w*(shade?.030:.024),fork=tree*1.48;
 const swaying=shade?s.shadowFans:s.fans;
 if(w/dpr<57){
   // At this scale the three branches travel less than one pixel.
   // Keep the whole crown and its shadow swaying together.
   c.drawImage(target,xx-wide*.5+sin(q)*amp*.64,yy-tall*.5+cos(q)*amp*.22,wide,tall);
   return
 }
 if(!shade){
   // Smaller inner leaves close the gaps between independently moving boughs.
   c.drawImage(target,xx-wide*.472,yy-tall*.472,wide*.944,tall*.944)
 }
 for(let i=0;i<3;i++){
  const a=q+i*.655+fork*.27,secondary=2.58*breezeTime+fork+i*2.17-.7*phase;
  const dx=amp*(sin(a)*.67+sin(secondary)*.259+.14*sin(q*2.75+i*1.7));
  const dy=amp*(.22*sin(a+.79)+.161*cos(secondary+.25)+.091*sin(q*3.3+i))*(shade?ratio:1);
  c.drawImage(swaying[i],xx-wide*.5+dx,yy-tall*.5+dy,wide,tall)
 }
}
// Compile immobile street furniture and architecture once per settled
// camera. Composite those small stamps in their original depth order on
// either side of vehicles, avoiding a full scenery redraw as leaves move.
function windStamp(fn,x,y,part,stack){
 if(part===1||part===4){stack.push(fn);return}
 const p=P(x,y);
 let extent=part===2?[2.1,6.5,2.25]:part===3?[3.09,3.49,3.09]:[7.5,13.7,7.5];
 let l=Math.max(0,Math.floor(p[0]-extent[0]*u)-2),t=Math.max(0,Math.floor(p[1]-extent[1]*u)-2);
 let w=Math.min(W,Math.ceil(p[0]+extent[0]*u)+2)-l,h=Math.min(H,Math.ceil(p[1]+extent[2]*u)+2)-t;
 if(w<=0||h<=0)return;
 let stamp=windPool[windCount];
 if(!stamp)stamp=windPool[windCount]=document.createElement('canvas');
 windCount++;
 if(stamp.width!==w||stamp.height!==h){stamp.width=w;stamp.height=h}
 let dest=c;c=stamp.getContext('2d');c.clearRect(0,0,w,h);c.save();c.lineJoin=c.lineCap='round';c.translate(-l,-t);fn();c.restore();c=dest;
 stack.push(()=>c.drawImage(stamp,l,t))
}
function compileWind(list){
 windStacks=[[],[],[]];windCount=0;
 for(const [_,fn,zone,x,y,part] of list)windStamp(fn,x,y,part,windStacks[zone]);
 windPool.length=windCount
}
function settledWind(){
 const original=c;
 if(windGround.width!==W||windGround.height!==H){windGround.width=W;windGround.height=H}
 c=windGround.getContext('2d');c.clearRect(0,0,W,H);c.lineJoin=c.lineCap='round';
 windCapture=true;windShade=[];if(transition)deck();else ground();scenery();windCapture=false;
 c=original;windActive=true
}
function windLayer(i,image){
 if(flightLayers){for(const paint of flightLayers[i])paint();return}
 if(!windActive){c.drawImage(image,0,0);return}
 if(i===0){
  c.drawImage(windGround,0,0);c.save();cropShadows();for(const f of windShade)f();c.restore()
 }
 for(const f of windStacks[i])f()
}
function treeShade(x,y,h,type=0){
 let alpha=reveal(x,y);if(alpha<.01)return;
 let r=h*(type===2?.351:.439),s=crowns[Number(night)][type%5];
 let [xx,yy]=P(x+h*.52,y+h*.1,.02);
 let w=r*u*2.61;
 if(xx<-.68*w||xx>W+.68*w||yy<-.68*w||yy>bottom+.68*w)return;
 c.save();c.globalAlpha=alpha;
 if(windCapture&&windAvailable&&w/dpr>23)windShade.push(()=>breezeSprites(s,x,y,xx,yy+w*.022*V,w,V,true));else breezeSprites(s,x,y,xx,yy+w*.022*V,w,V,true);
 oval(x,y,.04,r*.33,r*.26*V,'#0c302d42');c.restore()
}
function tree(x,y,h,type=0){
 let r=h*(type===2?.351:.439),s=crowns[Number(night)][type%5];
 let [px,py]=P(x,y,h*.715);
 let w=r*u*2.61;
 if(px<-w*.5||px>W+w*.5||py<-w*.5||py>bottom+w*.5)return;
 if(Z>.0001){
  line([[x,y,.04],[x-.03,y,h*.65]],night?'#111f2c':'#574633',.238);
  line([[x,y,h*.19],[x+.43,y,h*.47]],'#483d2f',.143)
 }
 breezeSprites(s,x,y,px,py,w,1,false)
}

function hedge(x,y,w,d){
 let base=paint('#5f9b52','#27544a','#80b8a1');box(x,y,0,w,d,.6,base);
 for(let i=0;i<Math.max(w,d);i++)oval(x+(w>d?i-w/2+.5:0),y+(w>d?0:i-d/2+.5),.6,.6,.48*V,paint('#79ad52','#3e6855','#8abba9'))
}
function bench(x,y){
 let a=paint('#b17442','#926039','#739bb0');
 for(let i of [-1,1])box(x+i*.88,y,0,.14,.64,.54,'#485a5c');
 for(let i=0;i<3;i++)box(x,y+.23*i-.25,.54,2.46,.19,.09,a);
 box(x,y-.28,.64,2.46,.12,.48,a)
}
function planter(x,y,s=1){
 oval(x,y,.04,.9*s,.7*s*V,paint('#356b45','#1b3c40','#509796'));
 for(let j=0;j<7;j++)dot(x+.58*cos(j*2.5)*s,y+.41*sin(j*2.5)*s,.18,.13*s,night?'#db9569':j%2?'#ffed99':'#ed7345')
}
function lamp(x,y){
 let dark=paint('#294451','#122634','#3f647a');
 line([[x,y,.1],[x,y,4.55]],dark,.116);box(x,y,0,.24,.24,.52,dark);
 oval(x,y,4.56,.39,.22,night?'#fff6c0':'#fdf8cf');oval(x,y,4.76,.41,.22,dark);
 if(night)glow(x,y,4.47,1.95,'#ffdb80c4','#ffb35300')
}
function block(x,y,w,d,h,face,facade,roof){
 const top=paint('#f8efdc','#93a2ab','#a4c8da'),glass=paint('#386578','#243f58','#729aae'),sill=paint('#f4dfb3','#455562','#91b4c2');
 const windowColor=n=>night?(n%5===0||n%6===2?'#fbe1a1':n%3===1?'#fac177':'#405a71'):n%3===1?'#5b8994':'#416778';
 let f=y+d/2,r=x+w/2;box(x,y,0,w+.28,d+.28,.27,top);
 box(x,y,.27,w,d,h-.27,face);
 if(plan){box(x,y,h,w+.19,d+.19,.32,'#91b4ca');rect(x,y,w-.5,d-.5,'#b3cddb',h+.36);return}
 for(let j=0;j<2;j++){
  let z=.72+2.84*j;
  if(facade==='glass'){
   box(x,f+.04,z,w-.3,.12,1.93,glass);
   box(r+.03,y,z,.11,d-.3,1.93,glass);
   for(let k=0;k<7;k++){
    let X=x+(k-3)*w/7;
    rect(X,f+.13,w/7-.1,.23,sill,z+1.91);
    box(X,f+.13,z+.05,w/7-.105,.025,1.73,glass,windowColor(k+3*j),glass)
   }
   for(let k=0;k<6;k++){
    let Y=y+(k-2.5)*d/6;
    box(r+.13,Y,z+.05,.03,d/6-.082,1.73,glass,glass,night?windowColor(k+8*j):k%2?'#274e67':'#2c5971');
   }
   box(x,y,z+2.04,w+.61,d+.61,.29,top);
  }else{
   for(let k=0;k<5;k++){
    if(!j && k===2)continue;
    let X=x+(k-2)*w/5.22;
    box(X,f+.028,z,1.07,.09,1.63,sill);
    box(X,f+.086,z+.09,.89,.05,1.4,glass,windowColor(j*5+k),glass);
    box(X,f+.13,z+.91,.96,.05,.073,sill);box(X,f+.14,z-.03,1.27,.19,.12,top);
   }
   for(let k=0;k<4;k++){
    let Y=y+(k-1.5)*d/4.27;
    box(r+.04,Y,z,.12,1.03,1.57,sill);
    box(r+.12,Y,z+.09,.05,.86,1.4,glass,glass,night?windowColor(j*7+k):'#284958');
    box(r+.17,Y,z+.96,.06,.95,.07,sill);
    box(r+.15,Y,z-.03,.18,1.15,.12,top)
   }
   box(x,y,z+2.13,w+.24,d+.24,.13,sill)
  }
 }
 box(x,f+.16,.27,1.7,.15,2.11,glass);box(x,f+.25,.27,.07,.09,2.11,top);
 box(x,y,h-.19,w+.38,d+.38,.32,top);
 box(x,y,h+.13,w-.18,d-.18,.13,roof);
}
function hall(){
 const x=-15.4,y=-16.7,w=9,d=7.15,f=y+d/2,e=x+w/2;
 const stone=paint('#fff1d3','#c9b79e'),trim=paint('#ecd9b7','#ad9a87'),brick=paint('#bf6548','#804c42'),
 slate=paint('#445e60','#2f4654'),bronze=paint('#ce9858','#d18e4e'),copper=paint('#4d7c75','#435f69');
 // Paint brick coursing, sash windows and recessed entries once per lighting condition.
 function elevation(side){
  const W=side?d:w,H=5.78,tag='face'+Number(side)+Number(night);
  if(!hall[tag]){
   const a=hall[tag]=document.createElement('canvas');a.width=Math.round(W*64);a.height=Math.round(H*64);
   const g=a.getContext('2d');g.scale(a.width/W,a.height/H);
   const r=(x,y,b,h,v)=>{g.fillStyle=v;g.fillRect(x,y,b,h)};
   const path=(cmd,style,l=0)=>{g.beginPath();cmd();if(l){g.strokeStyle=style;g.lineWidth=l;g.stroke()}else{g.fillStyle=style;g.fill()}};
   const wash=(a,b,t)=>{let grad=g.createLinearGradient(0,a,0,b);t.forEach((col,i)=>grad.addColorStop(i/(t.length-1),col));return grad};
   r(0,0,W,H,paint('#bc7859','#764641'));
   const bond=night?['#693d3a','#76453b','#70433b','#824c41']:['#ae573b','#bb6442','#bc5b43','#a8533d'];
   for(let j=0;j<42;j++)for(let i=-1;i<25;i++)r(.42*i+(j%2)*.21,.139*j,.405,.127,bond[(i*5+j*7+(i*j+33)%13+30)%4]);
   r(0,0,W,H,wash(0,H,['#291b2490','#271e2004','#27151412','#38252d36']));
   for(let x of [0,W-.26])for(let i=0;i<17;i++)r(x+(x>0&&i%2?-.12:0),.35*i,.26+.12*(i%2),.328,trim);
   for(let y of [0,.18,2.83,3.01,5.53]){r(0,y,W,.2,'#261d2180');r(0,y,W,.12,trim)}
   function opening(x,y,width,h,curve,fill,stroke=0){
    path(()=>{g.moveTo(x-width/2,y+h);g.lineTo(x-width/2,y+curve);g.bezierCurveTo(x-width/2,y-curve*.35,x+width/2,y-curve*.35,x+width/2,y+curve);g.lineTo(x+width/2,y+h);g.closePath()},fill,stroke)
   }
   let count=side?4:5;
   for(let j=0;j<2;j++)for(let b=0;b<count;b++){
    let X=W/2+(b-(count-1)/2)*1.68,Y=j?3.35:.51;
    if(j&&!side&&b===2){
     r(X-.91,Y-.03,1.82,2.46,stone);r(X-.8,Y+.09,1.6,2.34,'#412c29');
     for(let s of [-1,1]){
      r(X+s*.38-.31,Y+.19,.62,1.69,night?'#ffc577':'#456573');r(X+s*.38-.31,Y+.46,.62,.077,'#553530');
      r(X+s*.38-.31,Y+1.99,.62,.28,'#714434');r(X+s*.12-.024,Y+1.4,.048,.36,'#ebbb6f')
     }continue
    }
    let arch=j?.04:.56,lit=night&&((j*3+b+(side?1:0))%4!==0);
    opening(X+.068,Y+.065,1.2,1.98,arch,'#371e3080');
    opening(X,Y,1.14,1.96,arch,trim);
    opening(X,Y+.09,.956,1.86,arch,'#353033');
    let pane=lit?wash(Y,Y+1.9,['#d67c3c','#ffe7a8','#ffc372']):night?'#274456':wash(Y,Y+1.9,['#819ea5','#507380','#294959','#4c676a']);
    opening(X,Y+.16,.826,1.72,arch,pane);
    if(!j)r(X-.083,Y-.068,.166,.213,stone);
    r(X-.024,Y+.143,.048,1.755,trim);r(X-.452,Y+.687,.904,.06,trim);r(X-.45,Y+1.28,.90,.042,trim);
    r(X-.66,Y+1.98,1.34,.163,'#33181c82');r(X-.65,Y+1.913,1.3,.114,stone);
    if(lit){let g1=g.createRadialGradient(X,Y+1,.22,X,Y+1,1.13);g1.addColorStop(0,'#ffd06755');g1.addColorStop(1,'#ff9b3300');r(X-1.15,Y-.2,2.3,2.4,g1)}
   }
   if(side)r(0,0,W,H,night?'#1c243537':'#21233444');
  }
  onPlane(side?e+.01:x-w/2,side?f:f+.01,H+.25,side?0:1,side?-1:0,0,0,-1,()=>c.drawImage(hall[tag],0,0,W,H))
 }
 box(x,y,0,w+.27,d+.27,.28,trim);
 box(x,y,.25,w,d,5.74,brick);
 if(Z>.04){elevation(true);elevation(false)}
 box(e+.047,y,2.93,.098,d+.12,.09,stone);
 box(x,f+.047,2.93,w+.18,.098,.09,stone);
 // The colonnade has a recessed pair of doors and a lit stair.
 for(let i=0;i<3;i++)box(x,f+.73-i*.113,.1*i,4.22-i*.18,1.57-.23*i,.106,stone);
 if(night)glow(x,f+.86,.37,2.43,'#ffb8428d','#ff963000');
 for(let i of [-1.57,-.88,.88,1.57]){
  let xx=x+i;
  box(xx,f+.927,.31,.38,.37,.25,trim);box(xx,f+.927,.53,.29,.29,.114,stone);
  box(xx,f+.927,.64,.213,.214,1.92,stone);box(xx,f+.927,2.55,.305,.31,.12,trim);
  box(xx,f+.927,2.66,.42,.40,.16,stone)
 }
 for(let dx of [-1.98,1.98]){
  box(x+dx,f+1.25,.18,.26,.26,.83,trim);box(x+dx,f+1.25,1,.31,.31,.16,slate);
  dot(x+dx,f+1.25,1.31,.177,night?'#ffeeb7':'#fff8e5');if(night)glow(x+dx,f+1.25,1.31,.68,'#ffbf55aa','#ff9b3100')
 }
 box(x,f+.614,2.8,4.25,1.38,.27,stone);
 poly([[x-2.14,f+1.31,3.08],[x+2.14,f+1.31,3.08],[x,f+1.31,4.13]],stone);
 poly([[x-1.56,f+1.32,3.19],[x+1.56,f+1.32,3.19],[x,f+1.32,3.94]],paint('#ce9d78','#846966'));
 onPlane(x,f+1.33,3.47,1,0,0,0,-1,()=>{c.fillStyle=trim;c.beginPath();c.arc(0,0,.186,0,tau);c.fill()});
 poly([[x-2.26,f+1.4,3.08],[x,f+1.4,4.17],[x,f,4.17],[x-2.26,f,3.08]],slate);
 poly([[x+2.26,f+1.4,3.08],[x,f+1.4,4.17],[x,f,4.17],[x+2.26,f,3.08]],paint('#2c494f','#254152'));
 line([[x-2.23,f+1.4,3.08],[x,f+1.4,4.17],[x+2.23,f+1.4,3.08]],stone,.102);
 // Hipped standing-seam roof, with chimney pots and a copper tower.
 function hip(w,d,z,w2,d2,hh,tower){
  const a=w/2,b=d/2,m=w2/2,n=d2/2,j=z+hh;
  for(let s of [-1,1]){
   const t=s===1;
   let v=[[x-a,y+s*b,z],[x+a,y+s*b,z],[x+m,y+s*n,j],[x-m,y+s*n,j]],
       p=[[x+s*a,y-b,z],[x+s*a,y+b,z],[x+s*m,y+n,j],[x+s*m,y-n,j]];
   poly(v,t?(tower?copper:slate):paint('#537578','#395563'));
   poly(p,t?(tower?paint('#305d5d','#274755'):paint('#304b50','#213442')):paint('#688484','#416072'));
   for(let i=1,l=tower?6:14;i<l;i++){
    const A=(2*i/l-1);
    if(t||V>.83){line([[x+A*a,y+s*b,z],[x+A*m,y+s*n,j]],'#effde928',.037);line([[x+s*a,y+A*b,z],[x+s*m,y+A*n,j]],'#c0d9d929',.034)}
   }
   for(let u of [-1,1])line([[x+s*a,y+u*b,z],[x+s*m,y+u*n,j]],tower?copper:paint('#648182','#466274'),.065)
  }
  if(w2)rect(x,y,w2,d2,paint('#496165','#263e4d'),j)
 }
 box(x,y,5.76,9.26,7.41,.16,trim);box(x,y,5.91,9.49,7.64,.20,stone);
 hip(9.52,7.68,6.12,5.87,4.03,1.03,false);
 // Enamel and brass set into the south slope, clear of the clock tower.
 campusPlate(signFor(1),x-.28,y+2.911,6.803,7.1,1.52,.858,paint('#123e3d','#102c35'),bronze,paint('#fff6d6','#ffe9ac'));
 for(let dx of [-2.82,2.82]){
  box(x+dx,y-1.64,6.73,.52,.66,1.09,brick);
  box(x+dx,y-1.64,7.81,.68,.79,.117,stone);
  rect(x+dx,y-1.64,.39,.5,slate,7.94)
 }
 poly([[x-1.41,y-1.38,7.16],[x+2.59,y-1.99,7.16],[x+2.83,y+.92,7.16],[x+1.43,y+1.39,7.16]],'#112d394a');
 box(x,y,7.15,2.97,2.97,.165,stone);
 box(x,y,7.31,2.65,2.65,1.86,brick);
 for(let s of [-1,1])for(let t of [-1,1])box(x+s*1.25,y+t*1.25,7.31,.18,.18,1.83,trim);
 for(let side=0;side<2;side++){
  const a=1-side,b=side;
  onPlane(x+1.35*b,y+1.35*a,8.25,a,-b,0,0,-1,()=>{
   function face(r,col){c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,tau);c.fill()}
   face(.89,bronze);face(.824,'#263337');face(.739,night?'#ffdf94':'#fff1cc');
   c.strokeStyle='#273638';c.lineWidth=.04;
   for(let i=0;i<12;i++){c.beginPath();c.moveTo(0,-.668);c.lineTo(0,i%3?-.582:-.495);c.stroke();c.rotate(tau/12)}
   c.lineWidth=.084;c.beginPath();c.moveTo(-.348,-.24);c.lineTo(0,0);c.lineTo(.44,-.28);c.stroke();
   face(.09,'#8d4c31')
  })
  if(night&&Z>.28)glow(x+1.35*b,y+1.35*a,8.25,1.32,'#ffd0653d','#ffa43300')
 }
 box(x,y,9.14,2.85,2.85,.14,stone);box(x,y,9.27,3.01,3.01,.12,slate);
 hip(3.14,3.14,9.39,1.99,1.99,.39,true);
 hip(2.02,2.02,9.78,0,0,1.12,true);
 line([[x,y,10.84],[x,y,11.47]],bronze,.084);orb(x,y,11.45,.137,'#fff1b0','#e6ae53','#8c572a');
}

// Lettering follows the pitch of the roof or entrance canopy in both camera views.
const landmarks=new Map();
function campusPlate(title,x,y,z,width,run,drop,face,metal,ink){
 const l=x-width/2,r=x+width/2,b=y-run/2,f=y+run/2,h=z+drop/2,k=z-drop/2;
 landmarks.set(title,[[l,b,h],[r,b,h],[l,f,k],[r,f,k]]);
 poly([[l,f,k-.114],[r,f,k-.114],[r,f,k],[l,f,k]],tint(face,.57));
 poly([[r,b,h],[r,f,k],[r,f,k-.114],[r,b,h-.114]],tint(face,.67));
 onPlane(x,y,z,1,0,0,run,-drop,()=>{
  const w=width*.5;
  c.fillStyle=face;c.fillRect(-w,-.5,width,1);
  c.fillStyle=metal;
  c.fillRect(-w,-.5,width,.027);c.fillRect(-w,.473,width,.027);
  c.fillRect(-w,-.5,.039,1);c.fillRect(w-.039,-.5,.039,1);
  for(const s of [-1,1])for(const u of [-1,1])c.fillRect(s*(w-.143)-.029,u*.338-.019,.058,.038);
  c.font='700 100px '+typeface;c.fillStyle=ink;c.textAlign='center';c.textBaseline='alphabetic';
  const metrics=c.measureText(title),cap=metrics.actualBoundingBoxAscent||72;
  const tail=Math.max(0,metrics.actualBoundingBoxDescent||0);
  c.scale((width-.584)/metrics.width,Math.min(.615/cap,1.008/run/cap,.768/(cap+tail)));
  c.fillText(title,0,(cap-tail)*.5)
 })
}
function lab(){
 const x=16.65,y=-16.7,w=8.8,d=7.25,f=y+d/2,e=x+w/2,top=paint('#eeeada','#8d9fab'),silver=paint('#d5ddd6','#758694'),dark=paint('#264457','#132b3d'),teal=paint('#288d8f','#59c3b6'),blue=paint('#17483e','#103832');
 // Reflected sky, fins, worktops and a mixture of lit and unlit rooms.
 function glass(side){
  const W=side?d:w,H=5.86,tag='wall'+Number(side)+Number(night);
  if(!lab[tag]){
   const a=lab[tag]=document.createElement('canvas');a.width=Math.round(W*64);a.height=Math.round(H*64);
   const g=a.getContext('2d');g.scale(a.width/W,a.height/H);
   const r=(x,y,b,h,v)=>{g.fillStyle=v;g.fillRect(x,y,b,h)};
   const wash=(a,b,t)=>{let grad=g.createLinearGradient(0,a,0,b);t.forEach((col,i)=>grad.addColorStop(i/(t.length-1),col));return grad};
   r(0,0,W,H,blue);
   for(let j=0;j<2;j++){
    const Y=.19+2.93*j,cols=side?7:9;
    for(let i=0;i<cols;i++){
     let lit=night&&(i+j*3+Number(side)*2)%5<3,ww=W/cols,u=i*ww;
     let colors=lit?['#ac7752','#ffd197','#f7b574','#c0875c']:night?['#163442','#315062','#1b3549','#1b2a38']:side?['#385261','#57838e','#294b5c','#254149']:['#407583','#85b9be','#477c8b','#2e525e'];
     r(u+.04,Y,ww-.07,2.36,wash(Y,Y+2.36,colors));
     r(u+.045,Y+.04,ww-.08,.13,lit?'#ffeab5':'#23384a70');
     if(i%3===0){r(u+.09,Y+.62,.07,1.68,'#e2e1cb40');r(u+ww-.18,Y+.62,.07,1.68,'#e2e1cb40')}
     if((i+j)%3!==1){
      r(u+.07,Y+1.86,ww-.18,.09,'#26374695');
      r(u+.33,Y+1.37,.35,.3,'#182d3c9c');r(u+.49,Y+1.61,.037,.27,'#1a2a30a9')
     }
    }
    for(let z of [.2,2.27,5.01,6.8]){
     g.fillStyle=night?'#d8fcff11':'#fffde41b';g.beginPath();g.moveTo(z,Y);g.lineTo(z+1.2,Y);g.lineTo(z-.38,Y+2.36);g.lineTo(z-1.59,Y+2.36);g.fill()
    }
    for(let i=0;i<cols;i++){
     let u=i*W/cols;r(u-.04,Y,.079,2.46,dark);r(u-.05,Y,.021,2.46,silver)
    }
    r(0,Y+.49,W,.077,dark);r(0,Y+2.23,W,.075,dark);r(0,Y+2.44,W,.23,'#1f3444')
   }
   if(!side){
    r(W/2-1.04,H-2.36,2.08,2.4,dark);
    for(let s of [-1,1]){
     r(W/2+s*.46-.42,H-2.2,.84,2.22,night?'#d29157':'#42727d');
     r(W/2+s*.46-.42,H-.39,.84,.036,silver);r(W/2+s*.13-.024,H-1.4,.045,.72,top)
    }
   }
  }
  onPlane(side?e+.01:x-w/2,side?f:f+.01,H+.25,side?0:1,side?-1:0,0,0,-1,()=>c.drawImage(lab[tag],0,0,W,H))
 }
 box(x,y,0,w+.26,d+.26,.27,silver);
 box(x,y,.26,w,d,5.85,dark);
 if(Z>.04){glass(true);glass(false)}
 for(let z of [2.89,5.89]){
  box(e+.135,y,z,.27,d+.39,.2,top);
  box(x,f+.135,z,w+.54,.27,.2,top);
  box(e+.079,y,z+.214,.162,d+.26,.086,teal);
  box(x,f+.079,z+.214,w+.31,.162,.086,teal)
 }
 for(let s of [-1,1]){
  box(x+s*4.33,f,0,.22,.36,6.08,top);
  box(e,y+s*3.54,0,.32,.2,6.08,top)
 }
 for(let k=0;k<4;k++)box(e+.176,y-2.74+k*.33,.21,.37,.097,5.86,paint('#d9a371','#a57958'));
 box(x,f+.67,.03,4.82,1.65,.11,top);
 box(x,f+.42,.14,4.51,1.27,.114,silver);
 for(let s of [-1,1])box(x+s*1.93,f+.68,.22,.11,.11,2.37,dark);
 if(night)glow(x,f+.66,.33,2.3,'#ffc16273','#ffb75300');
 box(x,f+.55,2.52,5.29,1.51,.179,top);
 box(x,f+.87,2.72,4.99,.73,.061,paint('#77b7b6','#366677'));
 for(let k=-2;k<=2;k++)rect(x+k*.828,f+.87,.047,.74,top,2.789);
 // A photovoltaic array with anodized rails, service walk and mechanical plant.
 box(x,y,6.18,w+.4,d+.46,.23,top);
 rect(x,y,w-.12,d-.12,paint('#b3bfb6','#435663'),6.439);
 for(let k=0;k<7;k++)rect(x,y-3.13+k*.925,8.39,.036,'#28374020',6.456);
 box(x,y+d/2-.08,6.42,w+.04,.34,.11,silver);
 box(x,y-d/2+.08,6.42,w+.04,.34,.11,silver);
 for(let s of [-1,1])box(x+s*4.23,y,6.42,.32,d,.11,silver);
 const px=x-1.05;
 for(let j=0;j<2;j++){
  let p=y-1.32+j*2.37;
  rect(px+.21,p+.08,5.87,2.19,'#25343c56',6.465);
  for(let i=0;i<3;i++){
   let t=px+(i-1)*1.91;
   box(t,p-.75,6.46,1.55,.224,.48,dark);
   const surface=(dx,dy)=>[t+dx,p+dy,6.86-.205*dy];
   const face=[surface(-.902,-.999),surface(.902,-.999),surface(.902,.999),surface(-.902,.999)];
   let grad=c.createLinearGradient(...P(...face[0]),...P(...face[2]));
   grad.addColorStop(0,paint('#57889a','#295068'));grad.addColorStop(.36,paint('#315775','#183444'));grad.addColorStop(1,paint('#243e5a','#13273c'));
   poly(face,grad,silver,.055);
   for(let a=1;a<4;a++){let b=.45*a-.9;line([surface(b,-.98),surface(b,.98)],'#d4e9ea8a',.023)}
   for(let b=-2;b<=2;b++)line([surface(-.89,b/3),surface(.89,b/3)],'#c9e2e7a6',.024)
  }
 }
 // Service conduits and paired ventilation fans.
 rect(x+3.08,y+1.21,1.69,3.47,'#192e435b',6.47);
 box(x+2.94,y-1.25,6.44,.27,2,.16,dark);
 box(x+2.87,y+1.26,6.45,1.61,3.13,.63,silver);
 for(let i=0;i<8;i++)box(x+3.692,y+.015+i*.347,6.56,.018,.20,.38,dark);
 for(let i of [-.747,.747]){
  let X=x+2.87,Y=y+1.26+i;
  oval(X,Y,7.104,.612,.612*V,dark);
  oval(X,Y,7.107,.526,.526*V,paint('#627478','#263641'));
  for(let j=0;j<6;j++){
   const a=j*pi/3;
   poly([[X,Y,7.115],[X+.497*cos(a),Y+.497*sin(a),7.115],[X+.445*cos(a+.57),Y+.445*sin(a+.57),7.115]],dark)
  }
  oval(X,Y,7.142,.13,.13*V,silver)
 }
 // A single roof nameplate above the glass entrance.
 campusPlate(signFor(4),x-.88,y+3.127,6.91,5.92,1.52,.83,blue,paint('#77c8bb','#87e6da'),paint('#fff9e9','#defffc'));
 // Roof-mounted receiver. The oval follows the same camera projection as the pedestal.
 let dx=x+2.85,dy=y-2.08;
 box(dx,dy,6.46,.93,.93,.285,blue);
 line([[dx,dy,6.69],[dx,dy,8.10]],dark,.16);
 line([[dx-.32,dy,6.7],[dx,dy,7.55],[dx+.32,dy,6.7]],silver,.07);
 const bowl=paint('#e9ede2','#adb9c0'),base=paint('#8d9e9f','#586b79');
 oval(dx,dy,8.17,.97,.39+.25*V,base,-.38);
 oval(dx,dy,8.32,.95,.37+.25*V,bowl,-.38);
 oval(dx,dy,8.365,.76,.278+.18*V,paint('#d5dfda','#889fae'),-.38);
 line([[dx,dy,8.385],[dx-.88,dy,9.12]],dark,.07);
 dot(dx-.88,dy,9.12,.12,'#f88548');if(night)glow(dx-.88,dy,9.12,.43,'#ff904f8e','#fb540000')
}



function studio(){
 const x=-17.45,y=16.21,w=7.46,d=7.53,r=x+w/2,f=y+d/2;
 const stone=paint('#f5ebd8','#bba998'),steel=paint('#25454a','#21303c'),amber=paint('#d27546','#a45738'),trim=paint('#ffc48b','#de995c');
 // Glazed teaching bays, lecture benches and the double doors on the east side.
 function glazing(east){
  const W=east?d:w,H=6.07,id='facade'+Number(east)+Number(night);
  if(!studio[id]){
   const a=studio[id]=document.createElement('canvas');a.width=Math.round(W*64);a.height=Math.round(H*64);
   const g=a.getContext('2d');g.scale(a.width/W,a.height/H);
   const block=(x,y,b,h,v)=>{g.fillStyle=v;g.fillRect(x,y,b,h)};
   const stroke=(x,y,a,b,col,size)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=col;g.lineWidth=size;g.stroke()};
   const grad=(a,b,list)=>{let G=g.createLinearGradient(0,a,0,b);list.forEach((color,i)=>G.addColorStop(i/(list.length-1),color));return G};
   block(0,0,W,H,steel);
   for(let level=0;level<2;level++){
    const Y=level*3.03+.19;
    for(let j=0;j<3;j++){
     const X=.17+j*(W-.34)/3,L=(W-.34)/3,lit=night&&(east?j!==2||!level:j!==1||level);
     let glass=lit?['#c47942','#ffdf95','#ffbf65','#8d583b']:night?['#142f3e','#375064','#435e6c','#202e3b']:['#4c7280','#82b0b4','#466972','#293f4b'];
     block(X,Y,L,2.56,grad(Y,Y+2.56,glass));
     for(let i=0;i<3;i++){
      let X1=X+i*L/3;
      block(X1+.12,Y+.11,.53,.059,lit?'#fff5c6':'#d1eae2a3');
      block(X1+.045,Y+1.79,.67,.077,'#2232388a');block(X1+.16,Y+1.85,.046,.57,'#20383c98');
      block(X1+.25,Y+1.47,.32,.22,'#26374181');
      block(X1,Y,.057,2.57,steel)
     }
     block(X,Y+.66,L,.07,steel);block(X,Y+2.26,L,.063,steel);
     if(level&&j===1&&east){
      block(X+.25,Y+.39,L-.5,2.26,steel);
      for(let s=0;s<2;s++){
       block(X+.37+s*.87,Y+.53,.775,2.12,lit?'#f7c173':'#37545b');
       block(X+1.088+s*.193,Y+1.37,.036,.49,trim)
      }
     }else{
      stroke(X+.11,Y+1.36,X+.92,Y+.07,'#ffffff16',.16);
      if(j!==1){
       stroke(X+.04,Y+2.55,X+L/2,Y+.02,stone,.091);
       stroke(X+L/2,Y+.02,X+L-.04,Y+2.55,stone,.091)
      }
     }
     block(X-.13,Y-.12,.23,2.93,amber);
     for(let i=0;i<3;i++)block(X-.107+i*.069,Y-.12,.023,2.91,trim);
    }
    block(0,Y-.18,W,.22,stone);block(0,Y+.023,W,.172,'#152e363a');
    block(0,Y+2.53,W,.144,steel)
   }
   if(east)block(0,0,W,H,'#16283a19')
  }
  onPlane(east?r+.01:x-w/2,f+.006,H+.21,east?0:1,east?-1:0,0,0,-1,()=>c.drawImage(studio[id],0,0,W,H))
 }
 box(x,y,0,w+.31,d+.30,.26,stone);
 box(x,y,.23,w,d,6.02,steel);
 if(Z>.04){glazing(true);glazing(false)}
 for(let t of [-1,1]){
  box(x+t*(w/2-.075),f,.22,.21,.24,5.99,amber);
  box(r,y+t*(d/2-.074),.22,.24,.21,5.99,amber)
 }
 box(r+.13,y,3.04,.26,d+.31,.15,stone);
 box(x,f+.13,3.04,w+.52,.26,.15,stone);
 // Entrance canopy and seating steps.
 box(r+.73,y,.04,1.46,4.09,.11,stone);
 box(r+.52,y,.15,1.08,3.68,.115,stone);
 for(let s of [-1,1]){
  box(r+.88,y+s*1.52,.24,.097,.097,2.39,steel);
  line([[r+.91,y+s*1.52,2.07],[r+1.38,y+s*1.52,2.68]],steel,.09)
 }
 if(night)glow(r+.97,y,.36,2.15,'#ffba6080','#ffa54600');
 box(r+.69,y,2.64,1.53,3.69,.17,amber);
 for(let j=-4;j<=4;j++)rect(r+.69,y+j*.397,1.48,.033,trim,2.816);
 for(let s of [-1,1]){
  dot(r+1.05,y+s*1.78,.44,.131,night?'#fff2bc':steel);
  if(night)glow(r+1.05,y+s*1.78,.47,.6,'#ffcf7baa','#ffac4900')
 }
 box(x,y,6.17,w+.39,d+.39,.18,stone);
 // The three roof lights face east. Standing seams and exposed trusses mark the bays.
 const near=f+.154,far=y-d/2-.154,z=6.37,h=7.64,L=(w+.36)/3;
 for(let j=0;j<3;j++){
  const left=x-w/2-.18+j*L,right=left+L,peak=right-.88;
  const pane=[ [peak,far,h],[peak,near,h],[right,near,z],[right,far,z] ];
  let roof=c.createLinearGradient(...P(left,near,z),...P(peak,near,h));
  roof.addColorStop(0,paint('#9c4a35','#603d3b'));roof.addColorStop(.21,paint('#c56943','#794437'));roof.addColorStop(1,paint('#e29259','#aa6043'));
  poly([[left,far,z],[peak,far,h],[peak,near,h],[left,near,z]],roof);
  let glass=c.createLinearGradient(...P(peak,near,h),...P(right,near,z));
  glass.addColorStop(0,paint('#62969f','#d98843'));glass.addColorStop(.43,paint('#8cb6b6','#ffdc82'));glass.addColorStop(1,paint('#395c66','#e38a46'));
  poly(pane,glass,steel,.053);
  for(let i=0;i<16;i++){
   let yp=far+(near-far)*i/16;
   line([[left,yp,z],[peak,yp,h]],i%2?'#72371f73':'#74331b9c',.029);
   line([[left,yp+.035,z],[peak,yp+.035,h]],'#ffe6a63d',.023);
   if(!(i%2))line([[peak,yp,h],[right,yp,z]],steel,.067)
  }
  line([[peak,far,h],[peak,near,h]],stone,.08);
  line([[right,far,z],[right,near,z]],steel,.075);
  poly([[left,near,z],[peak,near,h],[right,near,z]],paint('#396772','#865240'));
  line([[left,near,z],[peak,near,h],[right,near,z]],stone,.12);
  line([[peak,near,h-.07],[peak,near,z]],stone,.083);
  line([[peak-.86,near,z+.594],[peak,near,z],[peak+.45,near,z+.59]],stone,.051);
  if(night)glow(peak+.44,y,h-.64,1.86,'#ffd66a42','#ee972900')
 }
 // A copper-edged nameboard spans the three clerestory peaks.
 campusPlate(signFor(2),x+.06,y+3.017,8.05,7.54,1.58,.817,paint('#253e42','#1a3035'),trim,paint('#fff2d4','#ffe2b1'));
}

function transit(){
 const X=15.58,L=12.03,R=19.13,F=12.98,B=11.17;
 const enamel=paint('#124b41','#103932'),rim=paint('#f8cf77','#ffd78d'),ivory=paint('#fff0c6','#f8daa0'),
       frame=paint('#24494b','#173039'),steel=paint('#467170','#34535b'),silver=paint('#b7c8bc','#899ea6'),
       jade=paint('#36ad96','#56bfab'),gold=paint('#ec9f3e','#e89539'),wood=paint('#bb663b','#ac6339');
 // A flush, grouted waiting pad links the wide pavement to the path into the garden.
 const paving=paint('#dad6c6','#586b70'),joint=paint('#b1b3a9','#354b53');
 box(15.405,12.33,0,9.09,3.66,.044,joint);
 for(let i=0;i<9;i++)for(let j=0;j<4;j++){
  const x=11.365+i*1.01,y=10.96+j*.914;
  rect(x,y,.991,.894,(i+2*j)%5===1?paint('#d2cebd','#506169'):paving,.048)
 }
 for(const edge of [10.98,19.82])rect(edge,12.33,.23,3.66,paint('#efe5cf','#78888a'),.055);
 for(const [edge,w] of [[12.63,3.54],[17.93,4.04]])rect(edge,14.029,w,.23,paint('#efe5cf','#78888a'),.055);
 rect(X,12.18,7.78,2.54,night?'#17233336':'#173b4130',.059);
 rect(X+.22,12.16,7.23,2.15,night?'#f9c16b41':'#10404321',.06);
 for(let i=0;i<2;i++){
  const x=11.36+i*8.075;
  rect(x,10.94,.73,.62,gold,.066);
  for(let j=0;j<5;j++)for(let k=0;k<4;k++)rect(x+(j-2)*.14,10.94+(k-1.5)*.143,.071,.071,rim,.069)
 }
 // Powder-coated uprights and the two glass end screens.
 function post(x,y,h){
  box(x,y,.057,.275,.27,.122,silver);
  box(x,y,.175,.182,.17,.218,steel);
  box(x,y,.391,.119,.118,h-.391,frame);
  box(x,y,.385,.188,.174,.038,rim);
  line([[x-.041,y+.061,.41],[x-.041,y+.061,h]],silver,.024)
 }
 function glass(x,y,dx,dy,side=false){
  if(Z<.008)return;
  const w=Math.hypot(dx,dy);
  onPlane(x,y,.274,dx/w,dy/w,0,0,1,()=>{
   const pane=c.createLinearGradient(0,0,0,2.56);
   pane.addColorStop(0,night?'#264a597e':'#28656e70');
   pane.addColorStop(.53,night?'#3f707855':'#72c9d245');
   pane.addColorStop(1,night?'#ffca795d':'#254e5b76');
   c.fillStyle=pane;c.fillRect(0,0,w,2.52);
   c.beginPath();c.rect(0,0,w,2.52);c.clip();
   c.fillStyle=night?'#ffedbd21':'#fcffff42';
   for(const [p,t] of [[.12,.25],[.47,.073],[1.42,.15]]){
    c.beginPath();c.moveTo(p-.55,0);c.lineTo(p-.55+t,0);c.lineTo(p+.74+t,2.52);c.lineTo(p+.74,2.52);c.closePath();c.fill()
   }
   c.fillStyle=side?'#10353925':'#d4f4f013';c.fillRect(0,0,w,2.52);
   c.fillStyle=night?'#fbe6bfad':'#ffffd8cd';
   for(let i=.14;i<w-.04;i+=.215)c.fillRect(i,1.166,.105,.061);
   c.fillStyle=jade;c.fillRect(0,1.078,w,.047);
   c.fillStyle=frame;c.fillRect(0,0,w,.09);c.fillRect(0,2.427,w,.09)
  })
 }
 for(let x of [L,R])post(x,B,3.145);
 glass(L,F,0,B-F,true);
 // Timber seat faces the curb. Curved metal arms rise from the steel runners.
 const seat=14.87;
 rect(seat+.12,12.17,3.88,.86,'#1027273b',.073);
 for(let x of [seat-1.49,seat,seat+1.49]){
  box(x,12.2,.06,.22,.61,.089,steel);box(x,12.18,.145,.122,.36,.362,frame);
  line([[x,11.93,.49],[x,12.44,.49],[x,12.551,1.17]],frame,.078)
 }
 for(let i=0;i<4;i++)box(seat,11.919+i*.136,.489,3.72,.114,.09,paint('#d3884a','#db8e49'),wood,wood);
 for(let i=0;i<3;i++){
  const z=.657+i*.184,y=12.437+i*.037;
  box(seat,y,z,3.72,.087,.148,paint('#edb470','#fbbe70'),i===1?wood:paint('#ca7a43','#c87941'));
 }
 for(let i=0;i<3;i++)line([[seat-1.833,12.481+i*.037,.789+i*.184],[seat+1.833,12.481+i*.037,.789+i*.184]],paint('#f5b572','#ec9f52'),.027);
 for(let x of [seat-1.8,seat-.6,seat+.6,seat+1.8])
  line([[x,11.965,.541],[x,11.965,.74],[x,12.012,.804],[x,12.414,.804],[x,12.459,.749],[x,12.459,.554]],frame,.066);
 if(night)for(let x of [13.41,15.49,17.66])glow(x,12.05,.57,1.6,'#ffc56058','#ffbd4000');
 glass(R,F,0,B-F,true);
 const joints=[L,14.10,16.53,R];
 for(let i=0;i<3;i++)glass(joints[i],F,joints[i+1]-joints[i],0);
 for(let x of joints)post(x,F,2.94);
 // Backlit timetable with a three-stop diagram and rows of colored service bands.
 const tx=17.825;
 box(tx,F+.104,.591,1.568,.126,1.99,frame);
 if(Z>.008)onPlane(tx,F+.177,2.509,1,0,0,0,-1,()=>{
  const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  fill(-.694,0,1.388,1.841,night?'#ffe5ad':'#faf0cf');
  fill(-.694,0,1.388,.237,jade);fill(-.694,0,.414,.237,gold);
  c.strokeStyle=enamel;c.lineWidth=.064;c.beginPath();
  c.moveTo(-.507,.682);c.lineTo(-.146,.682);c.lineTo(.138,.414);c.lineTo(.515,.414);c.stroke();
  for(let [x,y] of [[-.496,.682],[0,.545],[.484,.414]]){
   c.fillStyle=enamel;c.beginPath();c.arc(x,y,.112,0,tau);c.fill();
   c.fillStyle=rim;c.beginPath();c.arc(x,y,.057,0,tau);c.fill()
  }
  for(let i=0;i<4;i++){
   const y=.93+i*.219;
   fill(-.54,y,.22,.126,i%2?jade:gold);
   for(let j=0;j<3;j++)fill(-.218+j*.257,y+.029,.169,.063,steel)
  }
 });
 box(tx,F+.126,2.557,1.633,.222,.074,steel);
 if(night)glow(tx,F+.18,1.61,1.36,'#ffb95b4d','#f7ab3f00');
 // Cantilevered gutter with a thin jade reveal, brass fascia and warm strip lighting.
 box(X,12.083,2.785,7.56,2.078,.267,enamel,frame);
 box(X,F+.172,2.868,7.66,.114,.079,jade);
 box(X,12.091,3.037,7.692,2.191,.106,rim);
 for(let x of joints){
  box(x,F+.043,2.639,.181,.153,.176,steel);
  box(x,F+.043,2.609,.189,.16,.049,gold);
  line([[x,F+.094,2.709],[x,F+.094,2.761]],silver,.045)
 }
 if(Z>.008)onPlane(X,F+.236,3.042,1,0,0,0,-1,()=>{
  // Brass and mint flashes match the transit colors on the map below.
  for(let s of [-1,1])for(let k=0;k<3;k++){
   const x=s*(3.695-k*.167);
   c.beginPath();c.moveTo(x,0);c.lineTo(x-s*.103,0);c.lineTo(x-s*.206,.219);c.lineTo(x-s*.103,.219);c.closePath();
   c.fillStyle=[gold,ivory,jade][k];c.fill()
  }
 });
 for(let x of [13.069,15.312,17.833]){
  box(x,F+.099,2.721,1.489,.132,.063,ivory,night?'#ffedab':ivory);
  if(night)glow(x,F+.131,2.694,1.26,'#ffd26b95','#ffb53a00')
 }
 const roof=3.73;
 for(let x of [11.808,13.42,15.58,17.74,19.34])
  poly([[x,10.994,3.139],[x,13.17,3.139],[x,13.17,3.166],[x,10.994,4.081]],frame);
 poly([[19.36,10.994,3.14],[19.36,13.17,3.14],[19.36,13.17,3.17],[19.36,10.994,4.08]],steel);
 for(let i=0;i<5;i++){
  const y=11.18+i*.244;
  line([[19.37,y,3.223],[19.37,y,3.93-i*.098]],frame,.042)
 }
 // Roof-mounted field camera at the rear lip, with the lens facing the junction.
 box(12.59,10.94,3.12,.245,.49,.138,steel);
 line([[12.59,10.779,3.24],[12.59,10.779,4.653]],frame,.094);
 box(12.59,10.779,4.46,.253,.275,.183,steel);
 campusPlate(signFor(3),X,12.088,roof,7.72,2.212,.922,enamel,rim,'#fff8d9');
 onPlane(X,12.088,roof,1,0,0,2.212,-.922,()=>{
  const sheen=c.createLinearGradient(-3.84,-.487,3.84,.487);
  sheen.addColorStop(0,'#e6fdb319');sheen.addColorStop(.50,'#c6e8c103');sheen.addColorStop(1,'#06201c1f');
  c.fillStyle=sheen;c.fillRect(-3.82,-.47,7.64,.94)
 });
 box(12.452,10.779,4.607,.785,.375,.34,'#e7ece4');
 box(12.01,10.779,4.653,.139,.36,.24,'#284353');
 box(12.41,10.779,4.935,.937,.462,.065,'#fffae6');
 for(let k=0;k<3;k++)line([[12.247+k*.063,10.971,4.76],[12.247+k*.063,10.971,4.857]],steel,.021);
 dot(12.669,10.976,4.796,.04,night?'#ffcc79':'#ed6b44');
 // Enamel stop disc. A single bus pictogram stays recognizable at the opening scale.
 const sx=10.981,sy=13.202,sz=2.655;
 post(sx,sy,sz);
 const [px,py]=P(sx,sy,sz);
 c.save();c.translate(px,py);c.scale(u,u);
 function badge(r,fill){c.fillStyle=fill;c.beginPath();c.arc(0,0,r,0,tau);c.fill()}
 function part(x,y,w,h,r,fill){c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 const milk=night?'#ffefbc':'#fffae5',bus=paint('#165360','#0b4850');
 c.translate(.032,.054);badge(.737,frame);c.translate(-.032,-.054);
 badge(.724,rim);badge(.658,bus);
 part(-.39,-.445,.78,.787,.133,milk);
 part(-.291,-.238,.582,.321,.043,bus);part(-.177,-.368,.354,.071,.034,bus);
 for(let s of [-1,1]){
  part(s*.248-.076,.197,.152,.091,.034,bus);
  part(s*.248-.076,.311,.152,.126,.035,milk)
 }
 c.restore()
}

function cityPark(x,y,variant){
 const k=variant&3,detail=true;
 const paving=paint('#dbd4bb','#59696e'),border=paint('#b4bba4','#45565c'),wood=paint('#b87849','#926140'),iron=paint('#2e4448','#1c303d'),teal=paint('#267e78','#246260'),water=paint('#60abb0','#367982'),cream=paint('#fff2cc','#dac49f'),orange=paint('#d97540','#ac5841');
 const ovalAt=(a,b,z,r,col)=>oval(x+a,y+b,z,r,r*V,col);
 const foot=(a,b,r)=>ovalAt(a+.22,b-.07,.035,r,'#1f302932');
 function patio(w,d,r){
  let p=w/2,t=d/2;
  return [[x-p+r,y-t],[x+p-r,y-t],[x+p,y-t+r],[x+p,y+t-r],[x+p-r,y+t],[x-p+r,y+t],[x-p,y+t-r],[x-p,y-t+r]]
 }
 function lowLight(a,b){
  const X=x+a,Y=y+b;
  box(X,Y,.01,.16,.16,.85,iron);
  oval(X,Y,.88,.139,.139*V,night?'#ffea9f':cream);
  if(night)glow(X,Y,.89,.94,'#ffbd53a0','#ffbf4000')
 }
 function seat(a,b){
  rect(x+a+.13,y+b-.04,2.58,.86,'#263b3436');
  if(detail)bench(x+a,y+b);
  else{box(x+a,y+b,.1,2.39,.67,.46,wood);box(x+a,y+b-.27,.56,2.39,.12,.39,wood)}
 }
 function borderBed(a,b,W,D){
  box(x+a,y+b,.01,W,D,.25,border);
  rect(x+a,y+b,W-.15,D-.15,paint('#446943','#274745'),.268);
  for(let i=0;i<4;i++){
   const h=i*.25-.375;
   let X=x+a+(W>D?h*W:.09*sin(i*9)),Y=y+b+(W>D?.09*sin(i*9):h*D);
   oval(X,Y,.36,.333,.3*V,paint(i%2?'#6e964d':'#598048',i%2?'#376d53':'#244b47'));
   if(detail)dot(X-.07,Y,.52,.081,i%2?cream:orange)
  }
 }
 // Keep the paving open to the paths bordering each side.
 poly(patio(7.68,7.68,.92),border);poly(patio(7.39,7.39,.83),paving);
 if(detail){
  for(let n of [-2.53,-1.27,0,1.27,2.53]){
   rect(x+n,y,.029,7.36,'#243e4520',.01);rect(x,y+n,7.36,.029,'#243e4520',.01)
  }
 }
 lowLight(-3.08,-2.81);
 if(k===0){
  // Stepped reflecting pool with a small fan of water jets.
  seat(-.48,-2.99);borderBed(-3.02,.16,.85,3.18);borderBed(3.02,-.2,.85,3.18);
  foot(0,0,2.53);ovalAt(0,0,.06,2.42,border);ovalAt(0,0,.19,2.32,cream);
  ovalAt(0,0,.20,2.05,paint('#2a7f87','#1f5868'));ovalAt(0,0,.21,1.94,water);
  for(let r of [1.72,1.04,.64]){
   ovalAt(0,0,.22,r,paint('#9cd2c7','#77beb3'));ovalAt(0,0,.23,r-.075,water)
  }
  box(x,y,.18,.64,.64,.76,border);ovalAt(0,0,.91,.77,cream);ovalAt(0,0,.94,.67,water);
  for(let i=0;i<6;i++){
   let a=i*pi/3,dx=cos(a),dy=sin(a);
   line([[x,y,1.38],[x+dx*.44,y+dy*.44,1.58],[x+dx*.79,y+dy*.79,1.36],[x+dx*1.24,y+dy*1.24,.28]],'#d9ffffbf',.062);
   ovalAt(dx*1.24,dy*1.24,.27,.144,'#ccede6')
  }
  dot(x,y,1.42,.14,'#e6fff4');
  if(night)glow(x,y,.56,2.6,'#6ef5f771','#8ee5d100');
  seat(.91,2.98)
 }else if(k===1){
  // Café terrace. Upholstered chairs surround two striped parasols.
  function table(a,b,canopy){
   const X=x+a,Y=y+b;
   foot(a+.31,b-.14,1.46);
   for(let j=0;j<4;j++){
    const xx=X+1.02*cos(j*pi/2+.33),yy=Y+1.02*sin(j*pi/2+.33);
    box(xx,yy,.11,.51,.49,.37,canopy)
   }
   box(X,Y,.05,.17,.17,.73,iron);
   ovalAt(a,b,.78,.66,wood);ovalAt(a,b,.83,.655,cream);
   line([[X,Y,.84],[X,Y,2.34]],iron,.078);
   if(night)glow(X,Y,1,1.6,'#ffbd685f','#ffc54100');
   for(let j=0;j<8;j++){
    const p=tau*j/8,t=p+pi/4;
    poly([[X,Y,2.72],[X+1.42*cos(p),Y+1.42*sin(p),2.23],[X+1.42*cos(t),Y+1.42*sin(t),2.23]],j%2?cream:canopy)
   }
   dot(X,Y,2.75,.112,iron)
  }
  borderBed(1.76,-3.03,2.55,.72);seat(2,-1.77);
  table(-1.69,-1.24,teal);table(1.53,1.58,orange);
  borderBed(-1.78,2.76,2.76,.86)
 }else if(k===2){
  // Covered seating and low flower beds.
  borderBed(-2.98,-.8,.86,3.63);borderBed(2.98,-.8,.86,3.63);
  for(let k=0;k<9;k++)rect(x-1.51+.52*k,y-1.13,.17,2.43,'#2635293b');
  seat(.1,-1.17);
  for(let a of [-2.02,2.02])for(let b of [-2.06,.03]){
   box(x+a,y+b,.02,.21,.21,2.28,wood);
   if(night)glow(x+a,y+b,1.68,.87,'#ffd97772','#ffc14400')
  }
  for(let b of [-2.06,.03])box(x,y+b,2.26,4.74,.18,.2,wood);
  for(let i=-4;i<=4;i++)box(x+i*.51,y-1,2.45,.187,2.96,.138,paint('#d39763','#975c3d'));
  for(let i=-2;i<=2;i++)rect(x+i*.94,y+1.46,.75,.6,cream);
  borderBed(-1.87,2.81,2.52,.75);borderBed(1.87,2.81,2.52,.75)
 }else{
  // Small bicycle corral with a teal wayfinding blade.
  borderBed(.22,-3.1,4.85,.72);rect(x,y-.54,6.05,3.23,paint('#a2b5a4','#394f55'));
  for(let i=0;i<5;i++){
   let a=x+(i-2)*1.12,Y=y-.62;
   rect(a,Y,.76,2.55,'#2232271d');
   line([[a-.27,Y-.62,.03],[a-.27,Y-.62,.81],[a-.27,Y+.53,.81],[a-.27,Y+.53,.03]],iron,.076);
   if(i===1||(!detail&&i===3))continue;
   for(let t of [-.61,.61]){
    const pts=[];
    for(let j=0;j<=12;j++)pts.push([a,Y+t+.361*cos(tau*j/12),.379+.361*sin(tau*j/12)]);
    line(pts,iron,.072)
   }
   const color=i%2?orange:teal;
   line([[a,Y-.61,.38],[a,Y-.22,.81],[a,Y+.43,.74],[a,Y+.61,.38],[a,Y,.32],[a,Y-.61,.38]],color,.09);
   line([[a,Y,.32],[a,Y-.22,.84]],color,.086);
   box(a,Y-.22,.86,.23,.29,.07,iron);
   line([[a-.31,Y+.43,.95],[a+.31,Y+.43,.95]],iron,.078)
  }
  box(x-3.12,y+1.59,0,.116,.12,2.2,iron);
  box(x-3.12,y+1.59,1.53,.92,.112,.82,teal);
  if(Z>.18)label('P',x-3.12,y+1.657,1.94,.64,cream,1);
  seat(1.04,2.52)
 }
 lowLight(3.13,2.81)
}
function districtRoof(x,y,variant){
 const k=variant&3,w=7,d=6.3,r=x+w/2,f=y+d/2,h=[4.8,6.1,5.7,6.5][k],detail=true;
 const wall=night?['#826055','#58636b','#54675e','#71504e'][k]:['#c98256','#b4c5c4','#dcc69d','#a85843'][k];
 const stone=paint('#f3e6cc','#94a3ab'),steel=paint('#37565d','#223440'),rust=paint('#c96f45','#8d473d'),roof=paint('#a3b0a9','#455965'),teal=paint('#387b76','#285558');
 // Shopfront textures are shared among buildings of each type and lighting.
 function wallTexture(side){
  const W=side?d:w,key='front'+k+Number(side)+Number(night);
  if(!districtRoof[key]){
   const a=districtRoof[key]=document.createElement('canvas');a.width=Math.round(42*W);a.height=Math.round(42*h);
   const g=a.getContext('2d');g.scale(a.width/W,a.height/h);
   function p(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
   p(0,0,W,h,wall);
   if(k===3||k===0)for(let i=0;i<h/.19;i++)p(0,.19*i,W,.022,'#ffe6bd47');
   const sill=k===1?steel:stone,count=[4,5,3,4][k],spacing=(W-.58)/count;
   for(let j=0;j<2;j++){
    const y0=j*h*.5;
    p(0,y0+.16,W,.12,sill);p(0,y0+.28,W,.12,'#1b303936');
    for(let l=0;l<count;l++){
     let left=.29+l*spacing,wide=spacing-(k===1?.079:k===2?.31:.36),tall=h/2-.97;
     const lit=night&&((j*3+k*2+l+Number(side))%4<2),door=!side&&j&&l===1;
     const win=g.createLinearGradient(0,y0+.4,0,y0+.42+tall);
     win.addColorStop(0,lit?'#ffc06a':night?'#344b62':'#688595');win.addColorStop(1,lit?'#ffe19c':night?'#1a3544':'#304f57');
     p(left,y0+.46,wide+.13,tall+.15,'#22303c9b');
     p(left+.061,y0+.52,wide,door?tall+.36:tall,win);
     p(left,y0+.5+tall*.41,wide+.1,.056,steel);
     p(left+wide*.5,y0+.51,.05,tall,steel);
     if(!door)p(left-.049,y0+.535+tall,wide+.245,.11,sill)
    }
   }
   p(0,h-.21,W,.21,steel);if(side)p(0,0,W,h,'#14293936')
  }
  onPlane(side?r+.01:x-w/2,f,h,side?0:1,side?-1:0,0,0,-1,()=>c.drawImage(districtRoof[key],0,0,W,h))
 }
 box(x,y,0,w,d,h,wall);
 if(Z>.045){wallTexture(false);wallTexture(true)}
 box(x,y,h,w+.38,d+.38,.196,stone);
 let z=h+.22;
 function skylight(X,Y,a,b){
  box(X,Y,z,a,b,.29,steel);
  rect(X,Y,a-.16,b-.16,paint('#739b9f','#c19664'),z+.305);
  for(let i=1;i<=3;i++)rect(X,Y+b*(i/4-.5),a-.073,.071,stone,z+.32);
  rect(X,Y,.056,b-.07,stone,z+.33)
 }
 function vent(X,Y){
  box(X,Y,z,1.57,1.45,.59,stone);
  oval(X,Y,z+.607,.537,.537*V,steel);oval(X,Y,z+.613,.359,.359*V,roof);
  for(let i=-1;i<=1;i++)rect(X,Y+i*.242,.991,.097,steel,z+.637)
 }
 if(k===0){
  // Warm tiled shop with a striped canvas awning.
  if(Z>.05)for(let j=0;j<10;j++){
   const a=x-3.17+j*.634;
   poly([[a,f,2.26],[a+.635,f,2.26],[a+.635,f+.763,1.97],[a,f+.763,1.97]],j%2?stone:teal)
  }
  const a=x-3.78,b=x+3.78,c0=y-3.4,c1=y+3.4,m=z+1.46;
  poly([[a,c0,z],[b,c0,z],[b,y,m],[a,y,m]],paint('#e39b66','#75544e'));
  poly([[b,c0,z],[b,c1,z],[b,y,m]],wall);
  poly([[a,c1,z],[b,c1,z],[b,y,m],[a,y,m]],rust);
  for(let j=1;j<9;j++)line([[a+j*.84,c0,z],[a+j*.84,y,m],[a+j*.84,c1,z]],'#4f171d29',.058);
  for(let j=1;j<(detail?7:4);j++)rect(x,y+3.4*j/7,7.54,.055,'#6b333138',m-1.46*j/7);
  line([[a,y,m],[b,y,m]],paint('#eeae74','#936e5b'),.117);
  box(x+1.97,y-.47,z+1.27,.59,.74,1.02,wall);box(x+1.97,y-.47,z+2.31,.81,.91,.118,stone)
 }else{
  rect(x,y,w-.12,d-.12,k===1?paint('#516d78','#384d5c'):roof,z);
  if(k===1){
   for(let j=-1;j<=1;j++)skylight(x-1+j*1.46,y,1.176,4.94);
   vent(x+2.24,y-.79);
   for(let j=0;j<4;j++)rect(x+2.17,y+.42+j*.48,1.44,.29,roof,z+.03)
  }else if(k===2){
   // Setback rooftop terrace and planting beds.
   rect(x,y,6.3,5.56,paint('#bc966e','#685755'),z+.01);
   for(let j=-2;j<=2;j++)rect(x,y+j*.89,6.26,.061,'#412e213c',z+.05);
   box(x-.74,y-1.03,z,4.06,2.57,1.5,steel);
   if(Z>.045)for(let j=0;j<3;j++)box(x-1.95+j*1.17,y+.273,z+.178,1.076,.082,.975,night?'#e7ad60':'#6c979e');
   box(x-.74,y-1.03,z+1.48,4.39,2.88,.166,stone);
   for(let j of [-1,1]){
    box(x+j*2.54,y+1.48,z,.88,2.07,.34,stone);
    rect(x+j*2.54,y+1.48,.75,1.91,paint('#557e4e','#31594e'),z+.352)
   }
   box(x,y+1.54,z,2.06,.66,.535,teal)
  }else{
   // Brick loft, utility skylight and an elevated water tank.
   skylight(x-1.73,y+.22,1.92,4.15);
   let a=x+1.27,b=y-.59;
   oval(a+.61,b-.24,z+.02,1.4,1.4*V,'#24313143');
   if(Z>.055)for(let s of [-1,1])for(let t of [-1,1]){
    line([[a+.88*s,b+.86*t,z],[a+.72*s,b+.71*t,z+1.37]],steel,.143)
   }
   const wood=paint('#b57c50','#825e4a');
   oval(a,b,z+1.3,1.16,1.16*V,steel);
   if(Z>.045)for(let j=0;j<14;j++){
    let v=j*tau/14,t=v+tau/14;
    if(S*cos(v+.23)+C*sin(v+.23)<0)continue;
    let X=a+1.12*cos(v),Y=b+1.12*sin(v),R=a+1.12*cos(t),Q=b+1.12*sin(t);
    poly([[X,Y,z+1.32],[R,Q,z+1.32],[R,Q,z+2.84],[X,Y,z+2.84]],tint(wood,.8-.18*cos(v)),steel,.022)
   }
   oval(a,b,z+2.84,1.18,1.18*V,steel);
   for(let j=0;j<8;j++){let v=j*pi/4,t=v+pi/4;
    poly([[a+1.18*cos(v),b+1.18*sin(v),z+2.84],[a+1.18*cos(t),b+1.18*sin(t),z+2.84],[a,b,z+3.47]],tint(teal,.91-.18*cos(v)))
   }
  }
 }
}
// Distant blocks use the same projection as the lots beneath them. During a
// flight reuse their textures over small pitch changes and scale continuously
// about each lot centre. Landmarks always retain their precise 3D geometry.
const blockCache=[];
function drawBlock(x,y,kind){
 const draw=kind<4?districtRoof:cityPark;
 if(u>31&&!moving){draw(x,y,kind%4);return}
 const [px,py]=P(x,y);
 let tile=blockCache[kind];
 if(!tile)tile=blockCache[kind]=document.createElement('canvas');
 const scale=moving?Math.min(29,Math.ceil(u/9)*9):u;
 if(tile.dark!==night||!tile.scale||(!moving&&(tile.s!==S||tile.v!==V||tile.scale!==u))||
    (moving&&(abs(tile.s-S)>.037||abs(tile.v-V)>.033||tile.scale<scale*.68||tile.scale>scale*2))){
  const prev=c,bx=cx,by=cy,size=u;
  const offset=Math.ceil(7*scale),lift=Math.ceil(13*scale);
  if(tile.width!==2*offset||tile.height!==offset+lift){tile.width=2*offset;tile.height=offset+lift}
  c=tile.getContext('2d');c.clearRect(0,0,tile.width,tile.height);
  c.lineJoin=c.lineCap='round';cx=offset;cy=lift;u=scale;draw(0,0,kind%4);
  c=prev;cx=bx;cy=by;u=size;
  tile.dark=night;tile.scale=scale;tile.s=S;tile.v=V;tile.lift=lift
 }
 const k=u/tile.scale;
 c.drawImage(tile,px-tile.width*k*.5,py-tile.lift*k,tile.width*k,tile.height*k)
}
// Beyond the terminal, a fairground wheel and a little water garden.
// The wind compositor also handles small moving objects in scenery depth.
// Only the wheel and the water move. Platforms and paving stay cached.
const plazaX=28.84,plazaY=16.45;
const visitors=[[.44,2.84,1.03,'#d64a33'],[-.35,3,1.53,'#275b8c'],[2.33,3.1,1.47,'#da813a']];
function fairPlaza(x,y){
 const p=paint('#e4d3b4','#455b66'),edge=paint('#a5ad9c','#31474f'),deck=paint('#769ca0','#48657b'),iron=paint('#255269','#213948'),cream=paint('#fff2d9','#f5d5a2');
 box(x,y,.01,9.69,7.42,.12,edge);
 rect(x,y,9.41,7.19,p,.14);
 for(let i=-4;i<=4;i++)rect(x+i,y,.022,7.1,'#14293622',.15);
 for(let i=-3;i<=3;i++)rect(x,y+i,9.44,.022,'#14293622',.15);
 rect(x+.45,y-.06,7.82,4.28,'#0a222b3a',.16);
 box(x,y,.15,7.61,4.03,.22,deck);
 box(x,y+2.14,.13,2.47,.48,.13,cream);
 rect(x,y,6.96,3.68,paint('#97b9b6','#607887'),.38);
 for(let i of [-1,1]){
  rect(x+i*1.89,y+1.9,1.51,.09,cream,.39);
  for(let k of [-1,1])box(x+i*2.43,y+1.23*k,.385,.65,.6,.26,iron)
 }
 // Two short handrails at the boarding queue.
 for(let i of [-1,1]){
  let a=x+i*1.23,h=y+2.45;
  for(let b=0;b<3;b++)line([[a,h+b*.5,.16],[a,h+b*.5,.97]],iron,.063);
  line([[a,h,.97],[a,h+1,.97]],cream,.07)
 }
 for(let i of [-1,1]){
  let a=x+4.48*i;
  box(a,y,.16,.18,.18,2.2,iron);
  dot(a,y,2.48,.196,night?'#fff4ba':cream);
  if(night)glow(a,y,2.46,1.3,'#ffd982ab','#ffb14500')
 }
 // Small striped ticket booth on the east side of the walk.
 let X=x+3.56,Y=y+2.68,r=paint('#ce5138','#a83e29');
 box(X,Y,.15,1.57,1.27,1.92,cream);
 box(X,Y,.22,1.61,1.31,.86,r);
 box(X,Y+.65,1.1,1.17,.06,.78,night?'#ffe0a1':'#315166');
 box(X,Y+.68,1.04,1.39,.22,.105,iron);
 for(let i=-3;i<4;i++)box(X+i*.276,Y,2.09,.277,1.65,.17,i%2===0?r:cream);
 // People waiting. A child in a red jacket and a taller visitor in blue.
 for(let [dx,dy,h,coat] of visitors){
  let xx=x+dx,yy=y+dy;
  oval(xx+.26,yy,.16,.46,.16*V,'#132c3948');
  for(let k of [-1,1])line([[xx+k*.105,yy,.16],[xx+k*.08,yy,h*.53]],iron,.123);
  orb(xx,yy,h*.63+.15,.217,coat,coat,iron,1.4);
  dot(xx,yy,h*.93+.12,.157,'#ce8e60');dot(xx,yy-.031,h+.168,.166,'#302b2d')
 }
}
function fairWheel(x,y){
 const time=calm.matches?0:breezeTime,angle=.08-time*.20944;
 const r=4.10,h=r+1.75,step=pi/6,side=.738,N=12;
 const ivory=paint('#fff6dc','#eed19c'),teal=paint('#367981','#47667a'),steel=paint('#143e56','#10283d'),gold=paint('#eca540','#ffba54');
 const coats=night?['#cf4534','#e7a333','#249b98','#6083b1']:['#f45039','#ffb828','#00a998','#4676bf'];
 const shade=night?['#8a3428','#986322','#1b6264','#394f7e']:['#af3722','#bf7820','#007875','#255992'];
 const clear=night?'#ffe4a1':'#bfe3e3',pane=night?'#e4a751':'#2e566c';
 const point=(a,t,R=r)=>[x+R*cos(a),y+t,h+R*sin(a)];
 const rim=(t,R,color,thick)=>{
  const path=[];
  for(let j=0;j<=48;j++)path.push(point(j*pi/24,t,R));
  line(path,color,thick)
 };
 const stand=k=>{
  let b=y+k*1.23;
  for(let m of [-1,1]){
   let foot=x+m*2.43,L=[[foot,b,.58],[x,b,h]];
   line(L,steel,.35);line(L,ivory,.20);
   box(foot,b,.56,.45,.44,.45,teal)
  }
  line([[x-1.7,b,2.28],[x+1.7,b,2.28]],teal,.145);
  line([[x,b,h],[x,y+k*side,h]],steel,.378)
 };
 stand(-1);rim(-side,r,steel,.22);rim(-side,r-.36,teal,.125);
 const cars=[];
 for(let j=0;j<N;j++){
  let a=angle+step*j,[xx,,zz]=point(a,0);
  let p=point(a,-side);
  line([[x,y-side,h],p,point(a,side)],teal,.114);
  cars.push({j,xx,zz,depth:xx*S*Z+zz*V})
 }
 // A level cabin suspended below each moving axle. Sorting keeps the upper
 // return foremost as the view moves toward a vertical aerial photograph.
 cars.sort((a,b)=>a.depth-b.depth);
 for(let {j,xx,zz} of cars){
  const i=j%4,body=coats[i],dark=shade[i],z=zz-1.21;
  box(xx,y,z,1.185,1.04,.42,body,body,dark);
  box(xx,y,z+.42,1.135,.992,.48,clear,pane,clear);
  box(xx,y,z+.91,1.33,1.19,.146,body,body,dark);
  if(u>22){
   rect(xx,y,.83,.63,dark,z+1.061);
   rect(xx,y,.63,.44,body,z+1.063)
  }
  if(Z>.08){
   line([[xx,y+.507,z+.42],[xx,y+.507,z+.9]],ivory,.057);
   line([[xx-.545,y+.511,z+.42],[xx+.545,y+.511,z+.42]],ivory,.064);
   line([[xx,y+.52,z+1.04],[xx,y+side,zz]],steel,.102)
  }
  if(night)glow(xx,y+.46,z+.69,.872,'#ffbf5c6d','#ffab5000')
 }
 rim(side,r,steel,.258);rim(side,r,ivory,.138);rim(side,r-.36,gold,.101);
 for(let j=0;j<N;j++){
  let a=angle+step*j,pos=point(a,side);
  line([[x,y+side,h],point(a,side,r-.36)],steel,.138);
  line([[x,y+side,h],point(a,side,r-.36)],ivory,.075);
  line([point(a-step*.29,side,r-.36),pos,point(a+step*.29,side,r-.36)],ivory,.072);
  dot(...pos,.131,steel);dot(...pos,.078,gold);
  if(night){
   const bulb=point(a+step*.5,side);
   dot(...bulb,.117,'#fff8bc');glow(...bulb,.54,'#ffb335b1','#ff9b2000');
   dot(...point(a+step*.5,side,r-.36),.091,'#ffb740');
   dot(...point(a,side,2.2),.09,'#fff2a2')
  }
 }
 stand(1);
 // Painted enamel hub. Its concentric circles follow the wheel's plane.
 for(let [R,color] of [[.84,steel],[.689,ivory],[.533,'#da4931'],[.259,gold]]){
  const face=[];
  for(let j=0;j<20;j++)face.push(point(j*pi*.1,1.41,R));
  poly(face,color)
 }
 dot(x,y+1.43,h,.116,ivory);
 if(night)glow(x,y+1.5,h,1.37,'#ffd77596','#ff9b3400')
}
function waterGarden(x,y){
 const water=paint('#41a9b2','#136481'),trim=paint('#f6e7ce','#a2aaa9');
 oval(x+.3,y-.03,.05,3.61,3.61*V,'#10273549');
 for(let [z,r,color] of [[.1,3.56,paint('#abaca0','#445664')],[.25,3.55,trim],[.265,3.2,paint('#25768a','#184659')],[.28,3.05,water],[.285,2.78,'#d4ffef55'],[.29,2.69,water]])oval(x,y,z,r,r*V,color);
 for(let j=0;j<24;j++){
  const a=tau*j/24;
  line([[x+3.22*cos(a),y+3.22*sin(a),.26],[x+3.54*cos(a),y+3.54*sin(a),.26]],'#53686767',.049)
 }
 oval(x,y,.33,1,1*V,'#294c644c');
 box(x,y,.3,.65,.65,.97,paint('#b5c4b4','#729b9c'));
 oval(x,y,1.28,.93,.93*V,trim);
 oval(x,y,1.315,.78,.78*V,water);
 if(night)glow(x,y,.48,3.7,'#46e2ffb9','#35d8ec00')
}
function fountain(x,y){
 const time=calm.matches?0:breezeTime,shine=night?'#c9fffb':'#f4fff7';
 for(let j=0;j<8;j++){
  const a=pi*.25*j,dx=cos(a),dy=sin(a),phase=(time*.99+j*.55)%1;
  const peak=2.6+.58*sin(2.17*time+j*pi*.5),d=2.19+.08*sin(3*time+j);
  const stream=t=>[x+dx*(.25+(d-.25)*t),y+dy*(.25+(d-.25)*t),1.37-t*1.03+4*peak*.52*t*(1-t)];
  const parts=[];
  for(let i=0;i<=9;i++)parts.push(stream(i/9));
  line(parts,night?'#7defffad':'#b9f9f5d4',.132);
  line(parts,shine,.056);
  for(let i=0;i<3;i++)dot(...stream((i+phase)/3),.088,shine);
  const [xx,yy]=stream(1),r=.17+.56*phase;
  c.save();c.globalAlpha*=1-phase;c.beginPath();c.ellipse(...P(xx,yy,.306),r*u,r*u*V,0,0,tau);c.strokeStyle=shine;c.lineWidth=.055*u;c.stroke();c.restore();
  oval(xx,yy,.35,.184,.184*V,shine);
  if(night)glow(xx,yy,.4,.896,'#91fffbd6','#8cdde500')
 }
 const height=2.95+.37*sin(time*2.17);
 line([[x,y,1.36],[x,y,height]],'#86e5f1b3',.286);
 line([[x,y,1.42],[x,y,height]],shine,.097);
 for(let j=0;j<9;j++){
  const p=(time*1.42+j*.119)%1,drift=.51*p;
  dot(x+drift*cos(j*4),y+drift*sin(j*4),height-.72*p*p,.106-.044*p,shine)
 }
 if(night)glow(x,y,height-.36,1.47,'#55e6ffad','#59caff00')
}
function scenery(){
 c.save();cropShadows();
 let list=[];
 function add(x,y,f,d=0,part=0){
  let [px,py]=P(x,y);
  const radius=part===2?2.2:part===3?4:part===4?7:9.8;
  if(px< -radius*u||px>W+radius*u||py< -radius*u||py>bottom+(part===2?7:part===3?5:15)*u)return;
  // One consistent paint order for the static neighborhood, since all
  // views look into the same quadrant. Leaves no longer jump over roofs mid-tilt.
  const visible=reveal(x,y);
  if(visible<=.001)return;
  const draw=visible>.999?f:part===1||part===4?()=>{
   c.save();c.translate(0,1.95*u*(1-visible));c.globalAlpha=visible;f();c.restore()
  }:()=>paintSubject(f,x,y,visible);
  list.push([x*.5+y+d,draw,(x>0?1:0)+(y>0?1:0),x,y,part]);
 }
 // Surround the four primary sites with leafy blocks and additional rooflines.
 function office(x,y,w,d,h,i){
  const walls=night?['#5f4b4c','#3d565e','#614e48']:['#cc9573','#d6ddd6','#dac39d'];
  let roof=night?'#384e5b':'#b3b4a6';
  box(x,y,0,w,d,h,walls[i%3]);let bands=~~(h/2.95);
  for(let j=0;j<bands;j++){
   let z=.8+j*2.75;
   for(let k=-1;k<2;k++){
    let windowColor=night?(j%2?'#e8bb78':'#506676'):'#426271';
    box(x+w/2,y+k*d*.314,z,.11,d*.242,1.56,windowColor);
    box(x+k*w*.313,y+d/2,z,w*.244,.1,1.56,windowColor)
   }
   box(x,y,z+1.7,w+.12,d+.12,.149,walls[i%3])
  }
  box(x,y,h,w+.53,d+.53,.3,paint('#eee7d6','#728995'));
  rect(x,y,w-.29,d-.29,roof,h+.323);
  box(x+.2,y-.78,h+.34,w*.32,2,.49,paint('#d9dece','#708291'));
  for(let k=0;k<5;k++)rect(x+.2,y-1.42+k*.31,w*.29,.138,'#536366',h+.84)
 }
 let extras=[[27,-16,5.7,7.7,6],[-16.9,-27,8.3,5.62,6.7],[-27,-15.9,5.5,8.63,6.4],[plazaX,plazaY,5.6,7.1,5.56],[17.32,-26.3,8.9,5.37,5.93],[-15.65,26.89,8.91,5.7,6.9],[-27,16.22,5.12,7.7,5.78]];
 for(let [i,a] of extras.entries()){
   let [x,y,w,d,h]=a;
   if(x===plazaX&&y===plazaY){
    add(x,y,()=>fairPlaza(x,y));add(x,y,()=>fairWheel(x,y),.001,1);
    continue
   }
   shadow(x,y,w,d,h);add(x,y,()=>office(...a,i))
 }
 shadow(-15.4,-16.7,9,7.15,6);shadow(16.65,-16.7,8.8,7.25,6.2);shadow(-17.45,16.21,7.46,7.53,6);shadow(15.58,12.10,7.72,2.20,3.80);
 add(-15.4,-16.7,hall);add(16.65,-16.7,lab);add(-17.45,16.21,studio);add(15.4,12.02,transit);
 let trees=[
 [-21.7,-20.5,6.6],[-21.64,-15.7,5.1],[-20.7,-11.3,5.4],[-10.83,-12.32,4.3],[-11.15,-21.2,6.3],
 [11.8,-21.6,6.5],[15.4,-21.74,4.8],[21.7,-11.48,4.66],[19.70,-11.43,2.84],[11.5,-12.32,3.85],
 [-21,11.46,5.72],[-18,11.45,4.65],[-11.68,11.72,3.52],[-11.36,21.55,3.87],[-14.52,21.74,2.82],
 [11.27,15.27,1.87],[21.24,13.53,3.74],[21.27,15.36,3.39],[19.93,20.78,4.4],[17,21.39,4.71],[11.83,20.39,5.42]
 ];
 randN=594378;
 for(let s of [-1,1])for(let k of [-1,1]){
  for(let j=24.7;j<55;j+=3.6){
   let h=5.24+rand()*2.95;
   trees.push([s*j,k*(11.8+rand()*.54),h],[s*(11.97+rand()*.67),k*j,(s<0&&k>0&&j<25?3.75:h-.71)],[s*j,k*21.32,h+.7],[s*21.34,k*j,h])
  }
  for(let j=0;j<11;j++)trees.push([s*(24.3+rand()*8.5),k*(24.12+rand()*8.7),5.22+rand()*3.6])
 }
 // Extend all four districts past the maximum pan. The same seeded lot is
 // always occupied by the same building regardless of the visible rectangle.
 const mid=(i)=>i?26.55+11*(i-1):16.47;
 function hash(x,y,n){
  let r=Math.imul(x+1009,0x9e3779b1)^Math.imul(y+719,0x27d4eb2d)^Math.imul(n+51,0x85ebca6b);
  r=Math.imul(r^(r>>>15),0x2c1b3c6d);r=Math.imul(r^(r>>>12),0x297a2d39);
  return ((r^(r>>>15))>>>0)/4294967296
 }
 for(let s of [-1,1])for(let k of [-1,1]){
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){
   if(i<2&&j<2)continue;
   let x=s*mid(i),y=k*mid(j);
   if(transition&&Math.max(abs(x),abs(y))>transition.width+6)continue;
   let seed=n=>hash((i+1)*s,(j+1)*k,n);
   // Avoid identical adjacent rooftops and consecutive water features.
   const code=(i+2*j+(s===1?1:0)+(k===1?2:0)+Math.floor(seed(8)*2)*2)%4;
   const garden=s>0&&k>0&&i===0&&j===2;
   let plaza=garden||i+j>2&&(i+j)%2===1&&seed(5)<.48;
   let [px,py]=P(x,y);
   if(px<-13*u||px>W+13*u||py<-12*u||py>bottom+21*u)continue;
   if(!plaza)shadow(x,y,7,6.3,[4.8,6.1,5.7,6.5][code]);
   add(x,y,()=>drawBlock(x,y,garden?6:code+(plaza?4:0)),0,4);
   for(let a=0;a<(plaza?3:2);a++){
    let tx=x+(a===1?4.18:-4.13)*s,ty=y+(a===2?-4:3.85)*k;
    if((i===0||j===0)&&Math.max(i,j)<4)continue;
    let h=3.62+seed(9+a)*2.59,variant=Math.floor(seed(19+a)*5);
    treeShade(tx,ty,h,variant);add(tx,ty,()=>tree(tx,ty,h,variant),0,1)
   }
  }
  for(let j=57;j<140&&(!transition||j<=transition.width+2);j+=4.36){
   let h=4.36+hash(s*~~j,k*11,18)*2.25;
   treeShade(s*j,k*11.7,h,1);treeShade(s*11.66,k*j,h+.23,4);add(s*j,k*11.7,()=>tree(s*j,k*11.7,h,1),0,1);
   add(s*11.66,k*j,()=>tree(s*11.66,k*j,h+.23,4),0,1)
  }
 }
 for(let [i,a] of trees.entries()){
  // Lower the plantings along the queue to make space for visitors.
  if(a[1]===21.32&&a[0]>=24&&a[0]<32)a[2]=a[0]<26?2.9:a[0]<30?1.75:3.33;
  if(a[0]===21.34&&a[1]>=24&&a[1]<33)a[2]=a[1]<30?2.68:3.72;
  if(a[0]>24&&a[0]<33&&a[1]>24&&a[1]<33)a[2]*=.44;
  let variant=(i*7)%5;
  treeShade(...a,variant);
  add(a[0],a[1],()=>tree(...a,variant),i===9?.84:0,1)
 }
 for(let a of [[-18.56,-11.5,3.57,.78],[-11.51,-16.8,.85,4],[-11.57,18.6,1,2.15],[17.6,15.37,2.8,1],[11.63,-18.5,1,3.1],[19.35,19.6,3.7,1]])add(a[0],a[1],()=>hedge(...a),0,3);
 for(let a of [[-11.52,13.95],[-12.4,-11.24],[14.64,-11.51],[21.6,19.57],[17.32,19.72],[12.91,19.7],[13.36,15.52]])add(...a,()=>planter(...a),0,3);
 for(let s of [1,-1])for(let k of [1,-1])for(let j of [19,30.3,42,53,64,75,86,97,108,119,130]){
  add(j*s,7.69*k,()=>lamp(j*s,7.69*k),0,2);add(7.69*k,j*s,()=>lamp(7.69*k,j*s),0,2)
 }
 add(12.46,16.43,()=>bench(12.46,16.43),0,3);add(19.71,16.5,()=>bench(19.71,16.5),0,3);
 // A quieter corner with a circular reflecting pool, seats and a small garden.
 add(16.66,26.78,()=>waterGarden(16.66,26.78));
 add(16.66,26.78,()=>fountain(16.66,26.78),.001,1);
 c.restore();
 list.sort((a,b)=>a[0]-b[0]);
 if(windCapture){compileWind(list);return}
 if(transition)featherBlock();
 if(flightLayers){
  for(const item of list)flightLayers[item[2]].push(item[1]);
  return
 }
 for(let [z,fn,zone] of list)if(zone===0)fn();
 c=middle.getContext('2d');c.clearRect(0,0,W,H);c.lineJoin='round';c.lineCap='round';
 for(let [z,fn,zone] of list)if(zone===1)fn();
 c=front.getContext('2d');c.clearRect(0,0,W,H);c.lineJoin='round';c.lineCap='round';
 for(let [z,fn,zone] of list)if(zone===2)fn();
}

// Straight-running vehicles only change appearance when their lamps change.
// Reuse these small drawings between turns. Bound both memory and the amount
// of new artwork we cache per frame. Each bus, brake light and turn signal
// remains tied to its live simulation state.
const fleet=new Map();
let fleetView='',fleetPixels=0,fleetBudget=0;
function vehicle(v){
 if(moving||v.turning||u>39){car(v);return}
 const id=[v.kind,v.color,v.a,v.scale,v.id%2,v.brake,v.blink?v.blinkSide:0].join('/');
 let stamp=fleet.get(id);
 const [px,py]=P(v.x,v.y);
 if(!stamp){
  if(!fleetBudget){car(v);return}
  const b=v.kind==='bus',span=(b?4.2:2.3)+(night?4.42:.66);
  const extent=Math.ceil(Math.hypot(span,night?2.1:1.54)*u)+2;
  const top=extent+Math.ceil((b?2.8:2.1)*Z*u);
  const w=extent*2,h=top+extent;
  if(w*h+fleetPixels>2300000){car(v);return}
  stamp=document.createElement('canvas');
  stamp.width=w;stamp.height=h;
  const dst=c;c=stamp.getContext('2d');
  c.lineCap=c.lineJoin='round';c.translate(extent-px,top-py);car(v);c=dst;
  fleet.set(id,stamp);fleetPixels+=w*h;fleetBudget--
 }
 c.drawImage(stamp,px-stamp.width*.5,py-stamp.height+stamp.width*.5)
}
function car(v){
 const {x,y,a,color,kind}=v,l=cos(a),m=sin(a),k=v.scale;
 const bus=kind==='bus',suv=kind==='suv',L=(bus?4.2:suv?2.3:2.075)*k,B=(bus?1.2:suv?1:.95)*k;
 const pt=(i,j,z)=>[x+i*l-j*m,y+i*m+j*l,z*k],base=night?tint(color,.81):color;
 let glass=paint('#253d4b','#122533','#27465a'),roof=night?tint(color,.76,25):tint(color,1.04,6);
 if(k<.02)return;
 const screenX=C*l-S*m,screenY=S*l+C*m,right=screenX>=0?1:-1;
 // The projected winding of each sloping face determines its visibility.
 function frontFace(p,q,r){
  const x=q[0]-p[0],y=q[1]-p[1],a=r[0]-p[0],b=r[1]-p[1];
  return V*(x*b-y*a)-Z*k*(screenX*x-screenY*y)*(r[2]-p[2])>1e-6
 }
 let shape=(lo,hi,w,z,bevel=.24*k)=>[[lo,-w+bevel,z],[lo+bevel,-w,z],[hi-bevel,-w,z],[hi,-w+bevel,z],[hi,w-bevel,z],[hi-bevel,w,z],[lo+bevel,w,z],[lo,w-bevel,z]];
 function surface(s,col){poly(s.map(q=>pt(...q)),col)}
 function shell(down,up,col,top,win=false){
  for(let i=0;i<8;i++){
   let j=(i+1)%8,dx=down[j][0]-down[i][0];
   if(!frontFace(down[i],down[j],up[i]))continue;
   const coat=win?(i===3||i===7?paint('#507687','#30415a','#387391'):glass):tint(col,(Math.abs(dx)>.5&&right>0?.88:.73));
   surface([down[i],down[j],up[j],up[i]],coat);
  }
  surface(up,top)
 }
 if(night){
  let p=P(...pt(L,0,.06)),q=P(...pt(L+4,0,.06)),g=c.createLinearGradient(...p,...q);g.addColorStop(0,'#ffdc8380');g.addColorStop(1,'#ffdc8300');
  c.save();clipBoard();surface([[L,-B,.02],[L+4,-B*1.6,.02],[L+4,B*1.6,.02],[L,B,.02]],g);c.restore()
 }
 surface(shape(-L+.19,L+.36,B+.165,0),'#091924a1');
 if(Z>.01)for(let xi of [-.62,.62]){
  function wheel(r,col){
   let pts=[];
   for(let j=0;j<14;j++)pts.push(pt(xi*L+k*r*cos(j*tau/14),right*B*.997,.345+r*sin(j*tau/14)));
   poly(pts,col)
  }
  wheel(bus?.425:.353,'#172a30');wheel(.174,'#a5ada8')
 }
 {
  let shine=c.createLinearGradient(...P(...pt(0,-B,.92)),...P(...pt(0,B,.92)));
  shine.addColorStop(0,tint(color,.77));shine.addColorStop(.1,tint(color,1.03,13));
  shine.addColorStop(.28,roof);shine.addColorStop(.85,tint(base,.91));shine.addColorStop(1,tint(base,.65));
  roof=shine
 }
 shell(shape(-L,L,B,.35,.19*k),shape(-L,L,B,.91,.21*k),base,roof);
 let A=bus?-L+.08:suv?-.94*L:-.82*L,D=bus?L-.08:.63*L,T=bus?2.62:suv?1.78:1.56,
 aa=bus?A+.06:suv?-.79*L:-.54*L,dd=bus?D-.1:.26*L,b=bus?B*.94:B*.82;
 shell(shape(A,D,B*.956,.94),shape(aa,dd,b,T),base,roof,true);
 if(bus){
  for(let j=-2.95;j<3.6;j+=1.22)line([pt(j*k,right*B,.94),pt(j*k,right*b,2.62)],base,.1*k);
  surface(shape(aa,dd,b,T+.03),'#fff0c9');surface(shape(-.66*L,.06*L,B*.6,T+.07),'#d4cdbb');
  for(let j=-2.4;j<.05;j+=.29)line([pt(j*k,-B*.4,T+.09),pt(j*k,B*.4,T+.09)],'#9a9e94',.08*k);
 }else{
  for(let face of [1,-1]){
   let width=V*(B*.956-b)+face*screenX*Z*k*(T-.94);
   if(width>.005)line([pt(-.24*k,face*B*.96,.94),pt(-.15*k,face*b,T)],base,Math.min(.095*k,width*.85))
  }
  {
   const shine='#ecfcfd58',rim=night?'#132735':'#203847b0';
   for(let j of [-1,1]){
    line([pt(aa+.24*k,j*b*.91,T+.01),pt(dd-.22*k,j*b*.91,T+.01)],'#1f303754',.028*k);
    line([pt(D+.05*k,j*B*.71,.953),pt(L-.23*k,j*B*.62,.953)],'#2a1c112e',.026*k);
    line([pt(D+.04*k,j*B*.65,.96),pt(L-.23*k,j*B*.58,.96)],shine,.022*k);
    surface([[D-.35*k,j*B,.94],[D-.28*k,j*(B+.145*k),.94],[D-.46*k,j*(B+.169*k),1.08],[D-.49*k,j*B,1.02]],rim);
    line([pt(D-.36*k,j*(B+.02*k),1.05),pt(D-.4*k,j*(B+.12*k),1.08)],base,.096*k);
    line([pt(L-.06*k,j*B*.41,.94),pt(L-.095*k,j*B*.67,.94),pt(L-.21*k,j*B*.84,.94)],v.blink&&j===v.blinkSide?'#ffbb1e':'#fff3bc',.108*k);
    line([pt(-L+.07*k,j*B*.43,.94),pt(-L+.072*k,j*B*.74,.94),pt(-L+.21*k,j*B*.85,.94)],v.blink&&j===v.blinkSide?'#ffb916':v.brake?'#fe503a':'#a1352c',.104*k)
   }
   line([pt(L-.01*k,-B*.34,.87),pt(L-.01*k,B*.34,.87)],rim,.098*k);
   if(V*(D-dd)+Z*k*screenY*(T-.94)>.04){
    line([pt(dd+.046*k,-b*.67,T-.038),pt(dd+.046*k,b*.67,T-.038)],shine,.037*k);
    surface([[dd+.04*k,-b*.5,T-.032],[dd+.04*k,-b*.12,T-.032],[D-.04*k,b*.31,.975],[D-.04*k,-b*.12,.975]],'#e8fdff28')
   }
   if(V*(aa-A)-Z*k*screenY*(T-.94)>.04)for(let n of [.37,.6,.83]){
    let x=aa*n+A*(1-n);line([pt(x,-b*.72,.94+(T-.94)*n),pt(x,b*.72,.94+(T-.94)*n)],'#c3e5fe43',.023*k)
   }
  }
  if(suv||v.id%2===0){
   surface(shape(-.43*L,.115*L,b*.74,T+.016,.065*k),glass);
   line([pt(-.4*L,-b*.64,T+.02),pt(.08*L,-b*.64,T+.02)],'#accfcd70',.026*k)
  }
 }
 for(let face of [-1,1])for(let j of [-1,1]){
  let lamp=face===1?'#fff9d2':v.brake?'#ff4a35':'#d64f3f';
  if(v.blink&&j===v.blinkSide)lamp='#ffd536';
  let p=pt(face*L,j*B*.61,bus?1.04:.806);
  const visibility=clamp(face*screenY*Z*1.84);
  if(visibility>.001)dot(...p,.136*k*visibility,lamp);
  if(night)glow(...p,(.39+.245*visibility)*k,lamp+'9a',lamp+'00')
 }
}
function walker(p){
 let {x,y,a,stride:s,color}=p,l=cos(a),m=sin(a),at=(f,t,z)=>[x+f*l-t*m,y+f*m+t*l,z];
 let bike=p.kind==='bike';
 let long=at(.9,.0,0);
 line([[x,y,0],[x+.94,y+.22,.06]],'#1a242997',.325);oval(x+1.06,y+.26,.03,.16,.15*V,'#12202491');
 if(bike){
  for(let j of [-1,1]){
   let ps=[];for(let i=0;i<=12;i++)ps.push(at(.59*j+.349*cos(i*pi/6),0,.378+.349*sin(i*pi/6)));
   line(ps,'#18282d',.099)
  }
  line([at(-.6,0,.38),at(0,0,.96),at(.58,0,.38),at(.12,0,.38),at(-.56,0,.38)],'#de671b',.103);
  line([at(.58,0,.38),at(.46,0,1.09),at(.46,-.23,1.09),at(.46,.23,1.09)],'#1e3240',.075);
  for(let j of [-1,1]){
   line([at(0,j*.113,.91),at(.34,j*.126,.74),at(.08,j*.108,.39-.16*j*s)],'#1e2631',.194);
   line([at(.24,j*.2,1.31),at(.46,j*.23,1.09)],color,.155)
  }
  line([at(-.05,0,.92),at(.22,0,1.37)],color,.46);
  dot(...at(.27,0,1.57),.226,'#fbdb7e');dot(...at(.26,0,1.68),.172,'#f5f2de');return
 }
 oval(x+.38,y-.07,.01,.83,.28*V,'#182b365f',.28);
 for(let j of [-1,1]){
  let foot=at(j*s*.37,j*.13,.09),knee=at(j*s*.19+.05,j*.13,.46);
  line([at(0,j*.13,.81),knee,foot],'#213443',.17);dot(...foot,.106,'#fff5de');
 }
 line([at(0,0,.83),at(.06,0,1.29)],color,.51);
 for(let j of [-1,1])line([at(.05,j*.2,1.26),at(-j*s*.21,j*.27,.91),at(-j*s*.31+.13,j*.27,.75)],color,.136);
 {
  for(let j of [-1,1])dot(...at(-j*s*.35+.13,j*.27,.74),.072,'#df9c6b');
  if(p.student){
   line([at(-.18,-.17,1.11),at(-.18,.17,1.11)],'#1e3a45',.214);
   line([at(-.205,-.13,1.16),at(-.205,.13,1.16)],'#476570',.094);
   for(let j of [-1,1])line([at(-.14,j*.163,1.29),at(.086,j*.163,1.41)],'#173442',.047)
  }
 }
 dot(...at(.09,0,1.54),.207,'#d89462');dot(...at(.02,-.02,1.659),.202,p.id%2?'#39251d':'#2d201d');
 dot(...at(-.025,-.044,1.698),.129,p.id%2?'#432d22':'#332624')
}
function signal(i,state,post=false){
 const l=cos(i*pi/2),m=sin(i*pi/2),pt=(x,y,z)=>[l*x-m*y,m*x+l*y,z],pole=paint('#29454c','#86939a','#305574');
 let axis=i%2===0?2:4,lit=axis===state.stage||axis-1===state.stage?state.light:'red';
 let p=pt(7.16,7.22,0),q=pt(7.16,7.22,4.7);
 if(post){line([p,q],pole,.17);return}
 line([q,pt(7.16,4,4.7)],pole,.125);
 let loc=pt(7.16,4.37,4.17);let [px,py]=P(...loc),scale= .655;
 c.save();c.translate(px,py);c.scale(u*scale,u*scale);
 c.lineJoin='round';c.lineWidth=1.28;c.strokeStyle=night?'#6b7280':'#f5b546';c.beginPath();c.moveTo(0,-.81);c.lineTo(0,.81);c.stroke();c.strokeStyle='#182c34';c.lineWidth=1.08;c.stroke();
 for(let j=0;j<3;j++){let on=lit===['red','amber','green'][j];c.beginPath();c.arc(0,(j-1)*.75,.316,0,tau);
 // Protected left: use the corresponding arrow in both the green and amber lenses.
 if(j>0&&on&&state.stage%2===1){
  const y=(j-1)*.75;
  c.beginPath();c.moveTo(-.39,y);c.lineTo(-.018,y-.348);c.lineTo(-.018,y-.125);
  c.lineTo(.37,y-.125);c.lineTo(.37,y+.125);c.lineTo(-.018,y+.125);
  c.lineTo(-.018,y+.348);c.closePath()
 }
 c.fillStyle=on?['#ff5142','#ffbb26','#39f78a'][j]:'#35414b';if(on){c.shadowBlur=night?u:0;c.shadowColor=c.fillStyle}c.fill();c.shadowBlur=0}
 c.restore()
}

function resize(w,h){
 const ratio=Math.min(1.5,window.devicePixelRatio||1);
 if(dpr===ratio&&W===Math.round(w*ratio)&&H===Math.round(h*ratio))return;
 dpr=ratio;W=Math.round(w*dpr);H=Math.round(h*dpr);
 maskKey='';
 for(let el of [canvas,back,front,middle]){el.width=W;el.height=H}cache='';
}
const history=new Map();
function trails(state,t,enabled){
 if(!enabled){history.clear();return}
 for(let group of [state.people,state.cars]){
  let vehicle=group===state.cars;
  for(let v of group){
   if(Math.max(Math.abs(v.x),Math.abs(v.y))>142)continue;
   let id=(vehicle?'v':'p')+v.id;
   let prev=history.get(id)||[];
   const end=prev.at(-1);
   if(!end||Math.hypot(end[0]-v.x,end[1]-v.y)>.27)prev.push([v.x,v.y,.045,t]);
   while(prev.length&&t-prev[0][3]>4.7)prev.shift();
   history.set(id,prev);
   if(enabled&&prev.length>1){
    const color=v.kind==='bus'?'#ffe369':vehicle?'#ffac61':v.kind==='bike'?'#60ffea':'#cbff3e';
    line(prev,'#081b23ac',.182);line(prev,color,.099);
    for(let j=0;j<prev.length;j+=5){let p=prev[j];dot(p[0],p[1],.083,.077,color)}
   }
  }
 }
 for(let [id,arr] of history)if(!arr.length||arr.at(-1)[3]<t-5)history.delete(id);
}

// Fade a whole subject in one pass. Its windows and roof stay opaque
// relative to each other even halfway through the entrance.
const layer=document.createElement('canvas'),brush=layer.getContext('2d');
function paintSubject(fn,x,y,k,vehicle=false){
 if(k<=.001)return;
 if(k>.999){fn();return}
 let [px,py]=P(x,y),side=Math.ceil(u*(vehicle?6.7:9.3)),top=Math.ceil(u*(vehicle?8.5:14.7));
 let w=2*side,h=side+top,left=Math.round(px)-side,up=Math.round(py)-top;
 if(left>W||up>H||left+w<0||up+h<0)return;
 if(layer.width<w||layer.height<h){layer.width=Math.ceil(w/128)*128;layer.height=Math.ceil(h/128)*128}
 const dst=c;c=brush;c.save();c.clearRect(0,0,w,h);c.translate(-left,-up);c.lineJoin=c.lineCap='round';fn();c.restore();c=dst;
 c.save();c.globalAlpha*=k;c.drawImage(layer,0,0,w,h,left,up+(vehicle?0:1.95*u*(1-k)),w,h);c.restore()
}
let transition=null,moving=false,bottom=0,flightLayers=null;
const ramp=(x,low,high)=>{const f=clamp((x-low)/(high-low));return f*f*(3-2*f)};
function reveal(x,y){
 if(!transition)return 1;
 const dist=Math.max(abs(x),abs(y));
 if(dist<22.25)return 1;
 // Bring each building and its shadow in at the same time as its lot.
 return ramp(transition.width-dist,-1.16,Math.max(5,transition.feather*.84))
}
function plot(points){
 c.beginPath();points.forEach(([x,y],i)=>{const q=P(x,y);if(i)c.lineTo(...q);else c.moveTo(...q)});c.closePath()
}
// Paint the ground directly from its world rectangle. Clipping a changing
// screen-sized path and reblurring its shadow on every frame is costly.
function deck(){
 const {p,width}=transition;
 const pts=[[-width,-width],[width,-width],[width,width],[-width,width]];
 let h=1.66*(1-ramp(p,.02,.211));
 if(h>0){
  c.save();
  let k=1-ramp(p,.03,.187);
  // A stack of translucent outlines preserves the soft contact shadow
  // under the rising model without a dynamic full-canvas blur.
  if(k>0)onPlane(.23,(h+.49)/V,0,1,0,0,1,0,()=>{
   c.fillStyle='#153a31';
   for(let i=12;i>=0;i--){
    const spread=i*.19;
    c.globalAlpha=k*(.012+.054*(1-i/12));
    c.fillRect(-width-spread,-width-spread,2*(width+spread),2*(width+spread))
   }
  });
  c.globalAlpha=k;
  for(let i=0;i<pts.length;i++){
   let a=pts[i],b=pts[(i+1)%pts.length];
   const dx=b[0]-a[0],dy=b[1]-a[1];if(dy*S-dx*C<.0001)continue;
   let A=P(...a),B=P(...b);
   for(let [t,f,one,two] of [[.02,.97,'#66786e','#8c9c8f'],[.0,.26,'#b9bdb0','#d6dace'],[.85,1,'#546459','#798478']]){
    c.beginPath();c.moveTo(A[0],A[1]+u*h*t);c.lineTo(B[0],B[1]+u*h*t);c.lineTo(B[0],B[1]+u*h*f);c.lineTo(A[0],A[1]+u*h*f);c.closePath();
    c.strokeStyle=c.fillStyle=dy>0?one:two;c.lineWidth=.77;c.fill();c.stroke()
   }
  }
  c.restore()
 }
 ground()
}
// Reuse one strip of transparency along the four widening edges.
// Corners receive both falloffs just as they do on the paper model.
const edgeFade=document.createElement('canvas');
edgeFade.width=256;edgeFade.height=2;
{
 const brush=edgeFade.getContext('2d'),fade=brush.createLinearGradient(0,0,256,0);
 for(let t of [0,.24,.52,.78,1])fade.addColorStop(t,'rgba(0,0,0,'+(1-ramp(t,0,1))+')');
 brush.fillStyle=fade;brush.fillRect(0,0,256,2)
}
function featherBlock(){
 const {width,p,feather}=transition;
 // The first stationary frame also draws a very faint one-unit rim.
 // It primes the mask before the moving edges first become visible.
 if((feather<=.01&&p!==0)||p>=.90)return;
 onPlane(0,0,0,1,0,0,1,0,()=>{
  c.globalCompositeOperation='destination-out';
  c.globalAlpha=p===0?.008:ramp(p,.044,.192);
  for(let i=0;i<4;i++){
   c.drawImage(edgeFade,-width-.13,-width-.25,(p===0?1:feather)+.13,2*width+.5);
   c.rotate(pi/2)
  }
 })
}
function draw(state,cam,style,paths,t,motion=null){
 moving=!!cam.moving;
 bottom=Math.min(H,Math.ceil(H*(cam.clip||1)));
 transition=motion;
 night=style==='night';plan=false;mode=style;
 let a=cam.a;C=cos(a);S=sin(a);V=cam.v;Z=Math.sqrt(Math.max(0,1-V*V));
 u=Math.max(W/151,H/(cam.portrait?158:78),Math.min(W/65,H/41.4)*cam.zoom);
 if(motion){
  const start=Math.min(W/65,H/41.4)*cam.zoom;
  u=start+(u-start)*ramp(motion.p,.36,.94)
 }
 cx=W*cam.dx-(C*cam.x-S*cam.y)*u;cy=H*cam.dy+u*(-(S*cam.x+C*cam.y)*V);
 let slab=!!motion;
 let key=[style,bottom,C,S,V,u,cx,cy,signFor(1),signFor(2),signFor(3),signFor(4),slab?motion.p:''].join('/');
 if(slab){
  motion.width=22.15+111.85*Math.pow(ramp(motion.p,.038,.853),1.34);
  motion.feather=Math.min(19,(motion.width-22.15)*.91)
 }
 breezeTime=t;windAvailable=!calm.matches;
 // A moving camera cannot reuse screen-sized layers. Paint the three
 // depth groups directly, in order around the live traffic. Tracking
 // still gets its exact near/far occlusion masks when enabled.
 flightLayers=moving&&!paths?[[],[],[]]:null;
 if(flightLayers){
  cache='';windActive=false;windStart=t;
  c=ctx;c.clearRect(0,0,W,H);c.lineJoin=c.lineCap='round';
  if(slab)deck();else ground();
  scenery()
 }else if(key!==cache){
  windActive=false;windStart=t;
  c=back.getContext('2d');c.clearRect(0,0,W,H);c.lineJoin='round';c.lineCap='round';if(slab)deck();else ground();scenery();cache=key;
 }
 if(!moving&&!windActive&&windAvailable&&t-windStart>.19)settledWind();
 if(!windAvailable)windActive=false;
 if(!flightLayers){c=ctx;c.clearRect(0,0,W,H);c.lineJoin=c.lineCap='round'}
 windLayer(0,back);trails(state,t,paths);
 if(paths)updateMask(key);
 if(fleetView!==key&&fleet.size){
  for(const entry of fleet.values()){entry.width=entry.height=1}
  fleet.clear();fleetPixels=0
 }
 fleetView=key;fleetBudget=2;
 const things=[];let objs=[];
 const proj=(x,y,z=0)=>P(x,y,z).map(q=>q/dpr);
 for(let v of [...state.cars,...state.people]){
  let veh=v.kind!=='bike'&&v.kind!=='walk',pt=proj(v.x,v.y,veh?1:.78);
  if(pt[0]<-u*7||pt[0]>W/dpr+u*7||pt[1]<-u*7||pt[1]>bottom/dpr+u*7)continue;
  let L=v.kind==='bus'?8.4:v.kind==='suv'?4.6:v.kind==='bike'?1.94:veh?4.16:.73;
  // Keep a long vehicle behind the near canopy until the tail clears it.
  const behind=v.x-abs(cos(v.a))*L/2< -9.65||v.y-abs(sin(v.a))*L/2< -9.65;
  let opacity=1;
  if(slab){
   const d=Math.max(abs(v.x),abs(v.y))+L*.5;
   opacity=1-ramp(d,motion.width-Math.max(1.48,motion.feather),motion.width)
  }
  if(opacity<.001)continue;
  things.push([v.x*S+v.y*C,()=>paintSubject(()=>veh?vehicle(v):walker(v),v.x,v.y,opacity,true),behind]);
  let b=v.kind==='bus'?2.44:veh?1.92:.58;
  let z=v.kind==='bus'?2.62:1.76;
  let rx=abs(cos(a+v.a)),ry=abs(sin(a+v.a));
  const w=(L*rx+b*ry+.37)*u/dpr,h=((L*ry+b*rx)*V+Z*z+.26)*u/dpr;
  let covered=paths&&!visible(pt,behind);
  if(covered){
   for(const s of [-.44,-.23,.23,.44]){
    const q=proj(v.x+L*s*cos(v.a),v.y+L*s*sin(v.a),z*.52);
    if(visible(q,behind)){covered=false;break}
   }
  }
  objs.push({v,veh,x:pt[0],y:pt[1],w,h,covered})
 }
 for(let i=0;i<4;i++){
  const a=i*pi/2,x=7.16*cos(a)-7.22*sin(a),y=7.16*sin(a)+7.22*cos(a);
  things.push([i===2?-Infinity:x*S+y*C,()=>signal(i,state,true),i===2])
 }
 things.sort((a,b)=>a[0]-b[0]);for(let item of things)if(item[2])item[1]();
 windLayer(1,middle);
 for(let item of things)if(!item[2])item[1]();
 // The elevated heads and mast arms stay above every car and bus.
 for(let i=0;i<4;i++)signal(i,state);
 windLayer(2,front);
 if(night)for(let i=0;i<4;i++){
  let p=i*pi/2;glow(7.61*cos(p)-7.66*sin(p),7.61*sin(p)+7.66*cos(p),.05,3.39,'#f2ae434b','#ebb34200')
 }
 // Include the people in the ticket queue as stationary pedestrians.
 if(paths)visitors.forEach(([dx,dy,h],i)=>{
  const v={id:-1-i,x:plazaX+dx,y:plazaY+dy,kind:'walk'};
  const pt=proj(v.x,v.y,h*.53+.15);
  objs.push({v,veh:false,x:pt[0],y:pt[1],w:.72*u/dpr,h:((h+.26)*Z+.68*V)*u/dpr,covered:false})
 });
 // Pointer anchors must remain in their original camera during a drag.
 const left=cx,top=cy,zoom=u,angleX=C,angleY=S,vertical=V;
 return {proj,objs,landmarks,unit:u/dpr,unproject(x,y){
   let X=(x*dpr-left)/zoom,Y=(y*dpr-top)/zoom/vertical;
   return [X*angleX+Y*angleY,-X*angleY+Y*angleX]
 }}
}
return {resize,draw,prepare,requestPalette:style=>surfaceCache[+style]?null:askPalette(),clearPaths:()=>history.clear()};
}


