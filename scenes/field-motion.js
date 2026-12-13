/* Journey chapter handoffs. All geometry is in the 900 by 680 drawing
   coordinates. Each side is rendered at its live time. */
(() => {
  'use strict';
  const moves=window.journeyMoves||(window.journeyMoves={});
  const {PI,cos,sin,exp,log,min,max}=Math,T=PI*2;
  const clamp=p=>max(0,min(1,p)),mix=(a,b,p)=>a+(b-a)*p;
  const smooth=(a,b,t)=>{let p=clamp((t-a)/(b-a));return p*p*(3-2*p)};
  const ink='#143b34',cream='#fff3d7',mint='#8cffe4',gold='#ffbd4f';
  let c,t,v,before,after,surface;
  function transition(key,duration,paint){
    moves[key]={duration,draw(g,u,source){
      if(u<=0)return source.before(g);
      if(u>=1)return source.after(g);
      c=g;t=u;v=source;before=()=>v.before(c);after=()=>v.after(c);
      g.save();g.beginPath();g.rect(0,0,900,680);g.clip();
      g.lineWidth=1;g.lineJoin=g.lineCap='round';
      try{
        rect(0,0,900,680,source.art?.paper||'#f8eacd');paint()
      }finally{g.restore()}
    }}
  }
  function enter(fn){c.save();fn();c.restore()}
  function frame(x,y,w,h,fn){enter(()=>{c.beginPath();c.rect(x,y,w,h);c.clip();fn()})}
  function round(x,y,r,fill,stroke,w){
    c.beginPath();c.arc(x,y,r,0,T);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  }
  function shape(pts,fill,stroke,w){
    c.beginPath();pts.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  }
  const line=(pts,col,w=1)=>shape(pts,null,col,w);
  function rect(x,y,w,h,fill,r=0){
    c.fillStyle=fill;
    if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)
  }
  function grad(x,y,a,b,...colors){
    const gr=c.createLinearGradient(x,y,a,b);
    colors.forEach((p,i)=>gr.addColorStop(i/(colors.length-1),p));return gr
  }
  function position(fn,x,y,scale,X=x,Y=y){
    enter(()=>{c.translate(X,Y);c.scale(scale,scale);c.translate(-x,-y);fn()})
  }
  function readFrame(){
    if(!surface){
      const el=document.createElement('canvas');el.width=1080;el.height=816;
      surface=el.getContext('2d');surface.scale(1.2,1.2);surface.lineCap=surface.lineJoin='round'
    }
    surface.save();surface.fillStyle=v.art?.paper||'#f8eacd';surface.fillRect(0,0,900,680);
    v.before(surface);surface.restore();
    return surface.canvas
  }
  function focus(x,y,col,s){
    for(let d of [-1,1])for(let e of [-1,1]){
      const X=x+d*s,Y=y+e*s;
      line([[X-d*.37*s,Y],[X,Y],[X,Y-e*.37*s]],col,max(1.4,.065*s))
    }
  }
  // Zoom from the Kent field marker into the monitoring camera.
  // On the way back to street level in Kalamazoo, use the measured point.
  function lens(x,y){
    const q=smooth(.07,.62,t),z=1+3.6*q;
    const X=mix(x,450,q),Y=mix(y,340,q);
    const r=11*exp(log(68)*smooth(.03,1,t))*smooth(0,.14,t);
    if(r<696)position(before,x,y,z,X,Y);
    if(r<.1)return;
    enter(()=>{
      c.translate(X,Y);c.scale(r,r);
      round(.02,.045,1.04,'#0d242448');
      round(0,0,1,grad(-1,-1,.96,.86,'#263735','#9ab4a6','#1f3332','#707973','#142627'));
      round(0,0,.972,'#152523',cream,.008);
      for(let i=0;i<68;i++){
        const a=T*(i/68+.36*q);
        line([[.93*cos(a),.93*sin(a)],[.96*cos(a),.96*sin(a)]],i%4?'#5f7069':'#c2d6c5',.012)
      }
      round(0,0,.885,'#07272d','#c88743',.014);
      for(let i=0;i<6;i++){
        const a=T*i/6-.42*q;
        round(.842*cos(a),.842*sin(a),.019,'#b1bdaf');
        round(.842*cos(a),.842*sin(a),.011,'#192c31')
      }
      round(0,0,.787,grad(-.7,-.8,.7,.8,'#31787f','#0c292f','#041b23','#347676'),'#748980',.015)
    });
    const open=.82*r*smooth(.21,.83,t);
    if(open<=0)return;
    enter(()=>{
      round(X,Y,open);c.clip();
      position(after,450,340,1+.29*(1-smooth(.32,1,t)),X,Y)
    });
    round(X,Y,open,null,'#87bfbd',min(3,r*.018));
    if(t<.84){
      c.save();c.globalAlpha*=smooth(.39,.56,t)*(1-smooth(.7,.84,t));focus(X,Y,cream,min(open*.5,52));c.restore()
    }
  }
  // Keep the surveyed east crossing and the camera's painted crossing
  // in the same place throughout the scan. The registration returns the
  // actual projected southwest, southeast, northeast and northwest corners.
  function crosswalk(){
    const y=690-704*smooth(.07,.49,t);
    const rise=smooth(.45,1,t),show=smooth(.015,.135,t)*(1-smooth(.46,.85,rise));
    if(y>0)before();
    const points=window.options.kalamazoo[1].register(rise,()=>{
      if(y<=0)after();else frame(0,y,900,680,after)
    });
    if(points&&show>0)enter(()=>{
      c.globalAlpha*=show;
      const road=[...points,points[0]];
      shape(road,'#53ebc337','#123631d9',5);
      line(road,mint,2.6);
      for(const [x,h] of points){
        round(x,h,10.55,ink);round(x,h,6.26,'#ffbe54');
        focus(x,h,mint,16)
      }
    });
    if(y>0&&y<680){
      rect(0,y-41,900,41,grad(0,y-41,0,y,'#0c272900','#0c272962'));
      rect(0,y-3,900,6,ink);rect(0,y-1.5,900,3,mint);
      for(let j=0;j<20;j++)rect(j*46,y-9,1.7,8,mint)
    }
  }
  // Reproject the work zone camera in horizontal strips.
  function rectify(){
    const k=smooth(0,1,t),a=smooth(.04,.92,t),p=sin(k*PI);
    const Y=686-692*k;
    const source=readFrame(),zoom=1+.19*(1-a);
    const slope=.31*p,stretch=1+.47*p;
    if(Y<680)frame(0,max(0,Y-3),900,681,()=>{
      position(after,376,256,zoom)
    });
    if(Y>0)frame(0,0,900,Y+1,()=>{
      for(let y=0;y<Y;y+=3){
        const b=(y-340)/340,scale=stretch*(1-slope*b);
        const dy=340+(y-340)/stretch;
        c.drawImage(source,0,1.2*dy,1080,1.2*3.75/stretch,450-450*scale,y,900*scale,3.75)
      }
    });
    const tone='#ffe083';
    enter(()=>{
      c.globalAlpha*=smooth(.01,.19,t)*(1-smooth(.8,1,t));
      const x=412,W=mix(176,340,k),h=mix(127,265,k);
      const corners=[[x-W,340-h],[x+W,340-h],[x+W,340+h],[x-W,340+h]];
      line([...corners,corners[0]],'#1430308c',4);
      line([...corners,corners[0]],tone,1.7);
      for(let i=0;i<4;i++){
        const [X,V]=corners[i];
        round(X,V,8,ink);round(X,V,4.5,tone);focus(X,V,tone,14)
      }
    });
    if(Y>0&&Y<680){
      rect(0,Y-55,900,54,grad(0,Y-55,0,Y,'#0c272900','#0c272965'));
      rect(0,Y-3,900,6,ink);rect(0,Y-1.5,900,3,tone);
      for(let j=0;j<20;j++)rect(j*46,Y-9,1.7,8,tone)
    }
  }
  // A moving work-zone delineator separates the two views. Its stripes
  // run diagonally across the reflective face, with a warm warning lamp.
  function barricade(){
    const k=smooth(.01,.99,t),x=mix(-185,1085,k);
    const lean=.225,edge=y=>x+lean*(340-y);
    position(before,450,340,1+.14*k);
    enter(()=>{
      shape([[-1,-1],[edge(0),-1],[edge(680),681],[-1,681]],ink);c.clip();
      position(after,450,340,1+.18*(1-k))
    });
    enter(()=>{
      c.translate(x,340);c.rotate(Math.atan(lean));
      rect(-65,-500,155,1000,grad(-65,0,90,0,'#1d3a2a00','#1d322b80','#1d322b00'));
      rect(-46,-480,92,960,'#293835');
      rect(-42,-480,84,960,'#f4eadd');
      frame(-42,-480,84,960,()=>{
        for(let j=-6;j<=6;j++){
          const y=j*106;
          shape([[-44,y],[44,y-54],[44,y],[ -44,y+54]],'#ef762b')
        }
        rect(-42,-480,84,960,grad(-42,0,42,0,'#2516094c','#fff9d358','#fff6cb05','#38180844'))
      });
      for(let y of [-246,223]){
        round(0,y,37,'#172b2b','#f4d591',3);
        round(0,y,29,'#ab501a','#eca947',2.6);
        round(0,y,24,sin(t*T*3)>0?'#ffc246':'#d3751d');
        for(let r of [7,12,17,21])round(0,y,r,null,'#fff3aa73',1.6)
      }
    })
  }
  // Turn the field sketch into the results page. The visible fold uses
  // the original image, foreshortened around a rolling paper edge.
  function page(vertical=false){
    const k=smooth(0,1,t),L=vertical?680:900,edge=L*(1-k),w=sin(k*PI)*(vertical?134:178);
    const source=readFrame();
    after();
    const sx=vertical?900:edge,sy=vertical?edge:680;
    // Draw the flat part at its native resolution. Only the curled strip
    // needs a resampled texture, keeping fine type still as the turn starts.
    if(sx>.1&&sy>.1)frame(0,0,sx,sy,before);
    if(w<.1)return;
    enter(()=>{
      if(vertical){c.translate(900,0);c.rotate(PI/2)}
      const len=vertical?900:680,x=edge;
      rect(x,0,w*.32,len,grad(x,0,x+w*.32,0,'#1c342c96','#1c342c00'));
      rect(x-w,0,w,len,grad(x-w,0,x,0,'#172e223d','#10251e62'));
      for(let j=0;j<22;j++){
        const a=j*PI/44,b=(j+1)*PI/44;
        const X=x-w*(1-sin(a)),W=w*(sin(b)-sin(a))+.76;
        if(X+W<0)continue;
        const h=1+.047*sin(a);
        if(vertical){
          c.save();c.translate(X,len);c.rotate(-PI/2);
          c.drawImage(source,0,(x-w+w*j/22)*1.2,1080,w*1.23/22,(1-h)*450,0,900*h,W);
          c.restore()
        }else c.drawImage(source,(x-w+w*j/22)*1.2,0,w*1.23/22,816,X,(1-h)*340,W,680*h)
      }
      rect(x-w,0,w,len,v.art?.night?grad(x-w,0,x,0,'#154d4600','#49756f56','#c2e0c978','#142e3276'):
        grad(x-w,0,x,0,'#ffefb700','#ffffff47','#fffef0a6','#69493376'));
      rect(x-2.4,0,2.4,len,v.art?.night?'#b6cbad':'#fffbe2')
    })
  }
  function iconZoom(){
    // Finish centering the camera before the advancing rim reaches
    // the top of the canvas. Magnification only increases, never rebounds.
    const k=smooth(0,1,t),p=smooth(.03,.54,t);
    const X=mix(529,301,p),Y=mix(151,148,p);
    const m=mix(.36,1,p);
    const R=(52+272*t*t+3250*max(0,t-.49)**2)*smooth(0,.14,t);
    if(R<820){
      position(before,529,151,1+2.48*k,X,Y);
      enter(()=>{
        c.globalAlpha*=.87*smooth(.37,.84,t);
        rect(0,0,900,680,v.art?.paper||'#f8eacd')
      })
    }
    enter(()=>{
      round(X,Y,R);c.clip();position(after,301,148,m,X,Y)
    });
    enter(()=>{
      c.globalAlpha*=smooth(0,.1,t)*(1-smooth(.54,.96,t));
      round(X,Y,R,null,cream,7);round(X,Y,R+3,null,'#2e6955',2.5)
    })
  }
  // A vehicle follows a circulating lane as its spiral sweeps across
  // the old entry. The road underneath is the proposed layout.
  function spiral(){
    const k=smooth(0,1,t),origin=[mix(301,430,k),mix(148,304,k)];
    const length=2*PI,theta=-.69-length*k,radius=881*k;
    position(before,301,148,1+.1*k);
    if(radius<1)return;
    function point(a,offset=0){
      const r=max(0,radius+offset+min(56,radius*.23)*sin(a-.63*theta)+min(22,radius*.1)*sin(2*a-1.26*theta));
      return [origin[0]+r*cos(a),origin[1]+r*sin(a)]
    }
    const route=Array.from({length:169},(_,i)=>point(i*T/168));
    enter(()=>{
      shape(route,ink);c.clip();position(after,430,304,1+.28*(1-k))
    });
    const width=min(51,max(0,radius*.26));
    if(width<.5)return;
    line(route,cream,width+4);line(route,v.art?.night?'#21333b':'#536164',width);
    c.setLineDash([13,15]);line(route,cream,2.2);c.setLineDash([]);
    for(let j=0;j<4;j++){
      const phase=theta-j*1.49,pt=point(phase),q=point(phase+.004);
      enter(()=>{
        c.translate(...pt);c.rotate(Math.atan2(q[1]-pt[1],q[0]-pt[0])+PI);
        c.scale(width/50,width/50);
        const color=['#ef7243','#68b9cc','#ffb33d','#f8edce'][j];
        rect(-18,3,36,17,'#1624207d',3);
        rect(-19,1,37,17,color,3);rect(-14,3,24,13,'#1a3438',2);
        rect(-9,3,14,13,color,2);rect(14,2,3,3,cream);rect(14,13,3,3,cream)
      })
    }
  }
  // Put both plans on the table at their final scale. The chart slides
  // up from the footer; the live overhead views meet at the median.
  function comparison(){
    const sheet=smooth(0,.70,t),pair=smooth(.20,1,t);
    const y=680-347*sheet,w=450*pair,dx=450-w;
    before();
    if(sheet>0){
      frame(0,y,900,680-y,()=>position(after,0,333,1,0,y));
      enter(()=>{
        c.globalAlpha*=min(1,sheet*12,(1-pair)*10);
        rect(0,y-25,900,25,grad(0,y-25,0,y,'#12342500','#12342570'));
        rect(0,y-2,900,3,gold)
      })
    }
    if(w<.01)return;
    for(let side of [-1,1]){
      const x=450+side*dx;
      frame(side<0?0:x,0,w,333,()=>position(after,0,0,1,side*dx,0));
      enter(()=>{
        c.globalAlpha*=min(1,pair*12,(1-pair)*16);
        const outer=x-side*min(25,dx);
        rect(min(x,outer),0,Math.abs(outer-x),333,grad(x,0,outer,0,'#12342580','#12342500'));
        rect(x-2,0,4,333,cream);
        rect(side<0?x-3:x+1,0,2,333,gold)
      })
    }
  }
  transition('work-zones:0:1',1.8,()=>lens(159,433));
  transition('work-zones:1:2',1.55,rectify);
  transition('work-zones:2:3',1.24,barricade);
  transition('work-zones:3:4',1.38,()=>page(true));
  transition('work-zones:4:0',1.44,()=>page(false));
  transition('design:0:1',1.56,iconZoom);
  transition('design:1:2',1.68,spiral);
  transition('design:2:3',1.55,comparison);
  transition('design:3:0',1.36,()=>page(false));
  transition('kalamazoo:0:1',1.88,crosswalk);
  transition('kalamazoo:1:0',1.57,()=>lens(565,378));
})();

