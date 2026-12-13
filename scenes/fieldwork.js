/* Journey field illustrations. All timelines are illustrative.
   Work zones follow SPR-1774, Tables 6-1 and 6-4 and Figures 6-1 and 6-7.
   Roundabout figures use the local ITE poster and the V4 chart.
   PET examples are synthetic. The first pair matches crossing.js. */
(() => {
  'use strict';
  const registry=window.storyArt||(window.storyArt=Object.create(null));
  const {PI,cos,sin,abs,min,max,floor}=Math,tau=2*PI;
  const cream='#fff3d5',lime='#cfee7b',gold='#ffbf55';
  let night,ink,green,paper,muted,panel,tone;
  const shade=(light,dark)=>night?dark:light;
  function theme(){
    night=a.night;
    paper=shade('#f8eacd','#0b241f');panel=shade('#103a2d','#10372f');
    ink=shade('#103a2d',cream);green=shade('#196648','#9ee8ae');
    muted=shade('#455b4c','#c0d4c6');tone=night?nightSites:daySites
  }
  function pool(x,y,r,color){
    const light=g.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);light.addColorStop(1,color.slice(0,7)+'00');
    dot(x,y,r,light)
  }
  const colors=['#246987','#c76446','#edf0dc','#388888','#7896b5','#994636','#304552','#ccd3d9'];
  const clamp=k=>max(0,min(1,k)),ease=k=>(k=clamp(k),k*k*(3-2*k)),lerp=(a,b,k)=>a+(b-a)*k;
  let g,a,t,s;
  const random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);
  function scene(duration,paint){
    return (ctx,time,art)=>{
      g=ctx;a=art;theme();t=time%duration;s=1704;ctx.save();
      try{
        ctx.lineJoin=ctx.lineCap='round';ctx.beginPath();ctx.rect(0,0,900,680);ctx.clip();
        paint()
      }finally{ctx.restore()}
    }
  }
  const surfaces={};
  function layer(name,paint){
    if(night)name+='-night';
    if(!surfaces[name]){
      const ctx=g,art=a,r=s,el=document.createElement('canvas');
      el.width=1350;el.height=1020;
      try{
        g=el.getContext('2d',{willReadFrequently:name.startsWith('map')});g.scale(1.5,1.5);g.lineJoin=g.lineCap='round';a=journeyArt(g);
        paint();surfaces[name]=el
      }finally{g=ctx;a=art;s=r}
    }
    g.drawImage(surfaces[name],0,0,900,680)
  }
  const rect=(...p)=>a.rect(...p),dot=(...p)=>a.circle(...p),line=(...p)=>a.line(...p);
  const text=(str,x,y,h=22,color=ink,align='left',bold=true)=>a.text(str,x,y,h,color,align,bold?700:400);
  function local(x,y,r,fn){g.save();g.translate(x,y);g.rotate(r);fn();g.restore()}
  function clip(x,y,w,h,fn){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();fn();g.restore()}
  function outline(x,y,w,h,col,width=2,r=0){
    g.beginPath();g.roundRect(x,y,w,h,r);g.strokeStyle=col;g.lineWidth=width;g.stroke()
  }
  function ring(x,y,r,col,w=2){
    g.beginPath();g.arc(x,y,r,0,tau);g.strokeStyle=col;g.lineWidth=w;g.stroke()
  }
  function noise(x,y,w,h,n){
    for(let i=0;i<n;i++)rect(x+random()*w,y+random()*h,.5+random()*1.4,.53+random()*1.14,i%2?'#fff3d825':'#16292823')
  }
  function halo(str,x,y,size,col=ink,back='#fff8df'){
    g.font='bold '+size+'px Cambria,serif';g.textAlign='center';g.textBaseline='middle';
    g.strokeStyle=back;g.lineWidth=5;g.strokeText(str,x,y);text(str,x,y,size,col,'center')
  }
  function gradient(y,h,...stops){let q=g.createLinearGradient(0,y,0,y+h);stops.forEach((col,i)=>q.addColorStop(i/(stops.length-1),col));return q}
  // V4 work-zone locator. These dots describe approximate corridors.
  // The report numbers the Monroe weekday and weekend cases separately.
  const LOWER = [[41.76, -86.82], [41.95, -86.6], [42.12, -86.47], [42.4, -86.28], [42.66, -86.21], [42.8, -86.21], [43.05, -86.24], [43.25, -86.34],
    [43.45, -86.47], [43.66, -86.54], [43.95, -86.45], [44.25, -86.33], [44.5, -86.25], [44.7, -86.25], [44.88, -86.06], [45.02, -85.8],
    [45.2, -85.62], [44.98, -85.62], [44.78, -85.6], [44.86, -85.45], [44.98, -85.38], [45.18, -85.32], [45.32, -85.26], [45.37, -85.0],
    [45.45, -85.08], [45.6, -84.98], [45.75, -84.82], [45.78, -84.72], [45.72, -84.45], [45.65, -84.3], [45.55, -84.1], [45.43, -83.85],
    [45.35, -83.48], [45.2, -83.39], [45.06, -83.43], [44.85, -83.3], [44.6, -83.3], [44.4, -83.32], [44.25, -83.45], [44.1, -83.6],
    [43.98, -83.75], [43.85, -83.85], [43.68, -83.9], [43.62, -83.87], [43.7, -83.68], [43.86, -83.45], [43.98, -83.2], [44.04, -82.98],
    [43.95, -82.75], [43.8, -82.62], [43.55, -82.55], [43.3, -82.5], [42.98, -82.42], [42.8, -82.47], [42.62, -82.52], [42.6, -82.7],
    [42.65, -82.78], [42.55, -82.88], [42.42, -82.9], [42.35, -82.98], [42.32, -83.06], [42.2, -83.12], [42.05, -83.18], [41.9, -83.37],
    [41.73, -83.45], [41.71, -84.81], [41.76, -84.81]];
  const UPPER = [[46.4, -86.5], [46.0, -86.0], [45.92, -85.5], [45.95, -85.0], [45.87, -84.73], [45.95, -84.45], [46.0, -84.1], [45.98, -83.8], [46.1, -83.6], [46.4, -83.5]];
  const SOUTH = [[41.76, -88], [41.76, -86.82], [41.76, -84.81], [41.71, -84.81], [41.73, -83.45], [41.68, -83.3], [41.6, -83.05], [41.45, -82.7], [41, -82], [41, -88]];
  const ONTARIO = [[41.98, -83.12], [42.2, -83.1], [42.33, -82.97], [42.31, -82.62], [42.38, -82.45], [42.62, -82.45], [42.98, -82.38], [43.3, -82], [43.3, -81], [41.98, -81]];
  const ROADS = [
    ["I-94", [[42.1, -86.48], [42.18, -86.2], [42.25, -85.85], [42.25, -85.55], [42.3, -85.2], [42.27, -84.75], [42.26, -84.4], [42.25, -84.0], [42.24, -83.7], [42.24, -83.4], [42.32, -83.15], [42.36, -83.05], [42.5, -82.92], [42.75, -82.6], [42.97, -82.45]], [42.1, -85.45]],
    ["I-96", [[43.22, -86.2], [43.05, -85.95], [42.97, -85.67], [42.9, -85.3], [42.85, -84.9], [42.72, -84.62], [42.6, -84.2], [42.53, -83.78], [42.47, -83.45], [42.38, -83.2], [42.33, -83.08]], [43.02, -85.3]],
    ["I-75", [[41.73, -83.47], [41.92, -83.39], [42.2, -83.2], [42.33, -83.06], [42.55, -83.2], [42.75, -83.35], [43.0, -83.68], [43.4, -83.95], [43.6, -83.92], [43.98, -84.05], [44.35, -84.45], [44.66, -84.71], [45.0, -84.69], [45.4, -84.62], [45.78, -84.73]], [44.5, -84.92]],
    ["US-131", [[41.76, -85.65], [42.2, -85.6], [42.29, -85.59], [42.6, -85.64], [42.97, -85.67], [43.4, -85.55], [43.9, -85.45], [44.25, -85.4], [44.65, -85.2], [45.0, -85.0], [45.35, -84.95]], [43.62, -85.88]],
    ["US-23", [[41.73, -83.69], [42.0, -83.7], [42.28, -83.73], [42.6, -83.78], [42.85, -83.72], [43.0, -83.68]], [41.95, -83.98]]
    ];
    // [lat, lon, source]: f = our field data, s = Safe Zone, m = MDOT detectors. Placed by route and county.
  const SITES = [[43.42, -83.95, "f"], [42.93, -85.07, "f"], [43.05, -85.66, "f"], [42.08, -86.42, "f"], [41.96, -83.47, "f"], [41.96, -83.3, "f"],
    [42.22, -85.95, "s"], [42.29, -85.1, "s"], [42.27, -84.88, "s"],
    [42.26, -84.35, "m"], [41.83, -83.42, "m"], [42.39, -83.22, "m"], [42.55, -83.85, "m"], [42.2, -86.25, "m"], [42.33, -83.73, "m"], [42.4, -83.42, "m"], [42.37, -83.04, "m"]];
  const projectMI=([lat,lon])=>[1.607*(162+(lon+84.6)*59.7),2.5+1.607*(210-(lat-43.75)*82.3)];
  const daySites={f:'#df5d22',s:'#255494',m:'#075139'};
  const nightSites={f:'#ff9655',s:'#8bc6ff',m:'#74ebb6'};
  const kent=projectMI(SITES[2]);
  // Six small forest stamps keep the first camera move responsive.
  function canopyStamps(){
    const atlas=document.createElement('canvas');
    atlas.width=720;atlas.height=120;
    const ctx=atlas.getContext('2d',{willReadFrequently:true}),seed=s;
    function fleck(x,y,r,col){
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
    }
    for(let i=0;i<6;i++){
      for(let k=0;k<42;k++){
        const angle=random()*tau,d=37*random(),r=37*(.06+.19*random());
        const X=i*120+60+d*cos(angle),Y=60+.76*d*sin(angle);
        for(let j=0;j<4;j++){
          const off=random()*r,dir=random()*tau,xx=X+off*cos(dir),yy=Y+off*sin(dir);
          fleck(xx,yy,r*.61,shade('#21623e2b','#08271f50'));
          fleck(xx-r*.19,yy-r*.22,r*.38,shade('#c8ed8922','#4185652a'))
        }
      }
    }
    s=seed;
    return atlas
  }
  function mapBase(){
    rect(0,0,900,680,paper);
    const atlas=canopyStamps();
    g.save();g.beginPath();g.roundRect(22,25,476,630,22);g.clip();
    rect(22,25,476,630,night?gradient(25,630,'#082332','#102c38','#0b3843'):gradient(25,630,'#317d76','#215e59','#43887d'));
    const land=[SOUTH,ONTARIO,UPPER,LOWER].map(pts=>pts.map(projectMI));
    // Layers of shallower water fringe the shoreline. The surface
    // texture and tree clusters are decorative, not land-cover data.
    for(let shore of land){
      const q=[...shore,shore[0]];
      for(let [size,shade] of [[88,'#b3e5a70c'],[62,'#93e5bd18'],[38,'#a0e5b936'],[17,'#b1e3c64d']])line(q,shade,size)
    }
    for(let i=0;i<1500;i++){
      const x=22+random()*476,y=24+random()*631,w=2+9*random();
      line([[x,y],[x+w,y-.3]],i%3?'#bcf4cb21':'#142d3222',.5+random()*1.25)
    }
    for(let [n,shore] of land.entries()){
      const main=n===3;
      const terrain=night?gradient(60,534,'#1b4d3e','#245c47','#28583f','#365e43'):
        gradient(60,534,'#70a562','#a8c776','#cfda97','#e2dca1');
      a.fill(shore,main?terrain:n===2?shade('#79a163','#285441'):shade('#c1c99a','#283e37'));
      g.save();g.clip();
      // Soft, irregular stands of greenery. Keep the southern corridors
      // open so the overlapping sites remain easy to distinguish.
      for(let i=0;i<173;i++){
        const x=49+random()*427,y=21+random()**1.23*625;
        if(y>325&&random()<.65)continue;
        const size=(9+random()*34)*120/37;
        g.globalAlpha=y<349?1:.48;
        g.drawImage(atlas,i%6*120,0,120,120,x-size/2,y-size/2,size,size)
      }
      if(night&&main){
        g.globalAlpha=1;
        // Distant windows and street lights, clustered around the routes.
        for(let [,path] of ROADS)for(let anchor of path){
          const [x,y]=projectMI(anchor);
          pool(x,y,14,'#ffcb553d');
          for(let i=0;i<14;i++){
            const r=random()*16,a=random()*tau;
            dot(x+r*cos(a),y+r*sin(a),.6+random()*.67,i%4?'#ffdc799f':'#f7f0d698')
          }
        }
      }
      g.restore();
      line([...shore,shore[0]],main?'#184f41':'#476f51',3.8);
      line([...shore,shore[0]],main?shade('#ffdd92','#dbbc77'):'#d9d79d',1.8)
    }
    noise(22,25,476,630,10400);
    for(let [label,x,y,p] of [['Lake Michigan',51,338,-PI/2],['Lake Huron',441,216,0],['Lake Erie',452,612,0]]){
      local(x,y,p,()=>text(label,0,0,19,cream,'center',false))
    }
    for(let [,road] of ROADS)line(road.map(projectMI),shade('#4a5336','#0c2b27'),6.6);
    for(let [,road] of ROADS)line(road.map(projectMI),'#ffcf65',3.55);
    for(let [name,,anchor] of ROADS){
      const [x,y]=projectMI(anchor);
      halo(name,x+(name==='I-94'?4:name==='US-23'?-7:0),y+(name==='I-96'?-24:name==='US-23'?8:0),18,ink,paper)
    }
    text('Michigan',47,629,25,ink);
    g.restore();
    outline(22,25,476,630,shade('#2048385e','#8ebc947d'),2,22);
    text('Work zones studied',531,67,31,ink);
    line([[532,197],[868,197]],shade('#1545354d','#9fcda169'),1.5);
    const labels=[['f','Field data by our team','6 camera and Bluetooth cases'],['s','Safe Zone project data','3 work zones'],['m','MDOT detectors (MVDS)','8 work zones']];
    labels.forEach(([key,title,detail],i)=>{
      const y=229+78*i;dot(542,y,10,tone[key]);text(title,569,y,24,ink);
      text(detail,569,y+30,21,muted,'left',false)
    });
    line([[532,443],[868,443]],shade('#1545354d','#9fcda169'),1.5);
    text('Additional data sources',531,483,25,ink);
    for(let [x,w,str] of [[531,155,'Google API'],[699,103,'RITIS']]){
      rect(x,510,w,42,shade('#205841','#275a46'),21);text(str,x+w/2,532,21,cream,'center')
    }
    text('Locations are approximate, based',531,604,21,muted,'left',false);
    text('on each route and county.',531,633,21,muted,'left',false)
  }
  function michigan(){
    layer('map',mapBase);
    let count=0;
    const offsets={4:[-3,-1],5:[2,-1],10:[0,2],11:[-1,1],15:[-3,-2],16:[3,2]};
    SITES.forEach((row,i)=>{
      const b=ease((t-.35-i*.13)/.42);
      if(b===0)return;
      count++;
      const [px,py]=projectMI(row),[dx,dy]=offsets[i]||[0,0],x=px+dx,y=py+dy;
      if(i<6&&t>2.9){
        const k=(t*.55+i*.17)%1;
        g.save();g.globalAlpha*=.82*(1-k)*ease((t-2.9)/.4);ring(x,y,10+19*k,tone.f,3.1);g.restore()
      }
      if(night)pool(x,y,22*b,tone[row[2]]+'90');
      dot(x+1,y+1.4,11.5*b,'#1635266e');dot(x,y,10.7*b,night?'#06211e':cream);dot(x,y,8*b,tone[row[2]])
    });
    text(count,527,145,101,ink);
    if(t>6.5){
      const p=ease((t-6.5)/.5);
      g.save();g.globalAlpha*=p;
      const [x,y]=kent;
      ring(x,y,15,shade('#a44017','#ffaf55'),2);
      line([[x-12,y+10],[x-27,y+30],[x-27,y+46]],shade('#ae4517','#ffab50'),2);
      rect(x-123,y+37,149,35,panel,7);
      text('Kent County',x-49,y+55,21,gold,'center');
      g.restore()
    }
  }
  // US-131 southbound in Kent County. A single illustrative direction
  // keeps the three Bluetooth detections unambiguous. Time is illustrative.
  function woods(y,h,n=29){
    for(let i=0;i<n;i++)a.tree(i*980/n-33,y+(random()-.5)*23,h*(.72+.46*random()),i)
  }
  function drum(x,y){
    a.oval(x+3,y+4,10,7,'#26312f55');rect(x-7,y-6,14,15,'#283936',2);
    dot(x,y,6.6,'#d25e29');ring(x,y,4.4,'#fff2d1',2.2);dot(x,y,2.7,'#fb9b42')
  }
  const stations=[112,376,772];
  function radioBase(){
    rect(0,0,900,680,night?gradient(0,490,'#0f2f2c','#2a4934','#173126'):gradient(0,490,'#618842','#a8b968','#92ae62','#a4b866','#54853f'));
    for(let i=0;i<400;i++)a.oval(random()*900,random()*490,random()*9,random()*6,i%2?'#65863c23':'#c3c36021');
    rect(0,178,900,234,shade('#d1c7a7','#526260'));rect(0,183,900,224,shade('#848880','#405253'));rect(0,189,900,212,shade('#545f65','#243945'));
    for(let y of [234,279,312,357])rect(0,y,900,9,'#15212617');
    rect(0,215,900,4,'#efcc72');rect(0,371,900,4,'#fff7d7');
    for(let i=-1;i<14;i++)rect(20+68*i,293,33,4,'#fdf8e3');
    const edge=x=>363-58*ease((x-376)/167)+58*ease((x-698)/69);
    for(let x=376;x<770;x+=3)rect(x,edge(x),3.2,371-edge(x),shade('#b39061','#65503b'));
    for(let j=0;j<900;j++){
      const x=382+random()*377,y=edge(x);
      rect(x,y+random()*(371-y),2+5*random(),.85+2*random(),j%2?shade('#f1ce9648','#f1ce9622'):'#5e483336')
    }
    noise(0,182,900,227,16900);
    for(let x=376;x<=766;x+=21)drum(x,edge(x));
    for(let j=0;j<9;j++){
      const x=506+j*24;rect(x,371,22,11,'#5b594c');rect(x,368,22,9,'#eee0bf',2);
      rect(x+5,370,8,4,'#f9ad48')
    }
    if(night){
      for(let x of stations)pool(x,167,107,'#ffce6170');
      pool(651,330,97,'#ffce619a')
    }
    a.car(596,337,0,81,'#ed8927',true);
    rect(559,325,53,24,'#f5a32e',3);rect(561,327,47,20,'#ab5a1e',2);
    for(let j=0;j<9;j++)rect(562+5*j,328,3,18,'#cf7c2c');
    woods(22,56,22);woods(449,42,27);woods(476,61,20);
    for(let [j,x] of stations.entries()){
      line([[x,174],[x,390]],'#fdf8ce8c',2.5,[6,7]);
      a.tag(['Advance warning','Closure begins','End of work'][j],x+(j===0?17:0),96,panel,21)
    }
  }
  function crew(x,y,k){
    const p=sin(1.5*t+k)*.41;
    local(x,y,p,()=>{
      a.oval(4,9,12,9,'#402b224d');
      line([[-5,-2],[-6,5]],'#304451',5);line([[5,-2],[7,4]],'#304451',5);
      a.oval(0,0,10,6.5,'#ff772b');
      rect(-7,-5,3,10,'#fcee67');rect(4,-5,3,10,'#fcee67');
      dot(0,-2,6,'#df7213');dot(0,-4,5.5,'#ffda47');dot(-1,-7,2,'#fff49f')
    })
  }
  function bluetooth(){
    layer('radio',radioBase);
    const x=112+66*(t-1.5)+44*(1-ease(t/1.5)),timer=clamp((t-1.5)/10)*10,count=t<1.5?0:t<5.5?1:t<11.5?2:3;
    const path=X=>334-78*ease((X-126)/247);
    for(let i=0;i<10;i++){
      const X=(x+99*i+45)%990-45,Y=i%2?256:path(X);
      if(!i){
        const l=Array.from({length:62},(_,j)=>{const q=lerp(max(0,X-195),X,j/61);return [q,path(q)]});
        line(l,'#ffc54860',16);line(l,'#ffda74',3);
        dot(X,Y,43,'#ffcd5d49');ring(X,Y,38,'#fcf0a5',3.6)
      }
      const angle=i%2?0:Math.atan2(path(X+4)-path(X-4),8);
      a.car(X,Y,angle,63,i?colors[(i*3)%8]:'#ffbd29')
    }
    crew(666,339,0);crew(695,350,1);
    if(night&&cos(t*6)>0)pool(617,336,32,'#ffb327de');
    for(let d of [326,346])dot(617,d,3.45,cos(t*6)>0?gold:'#cf610d');
    for(let [i,X] of stations.entries()){
      const d=abs(X-x),lit=count>i,focus=d<65;
      if(focus){
        g.save();g.globalAlpha=.36*(1-d/65);
        a.fill([[X,149],[X+57,369],[X-54,369]],'#ffdf6d');g.restore()
      }
      dot(X+4,154,24,'#20382f46');dot(X,151,24,cream);dot(X,151,21,lit?'#176044':'#31546a');
      text(i+1,X,152,24,cream,'center');
      const f=(t*.98+i*.13)%1;
      for(let k of [0,1]){
        g.save();g.globalAlpha=(1-f)*.87;g.beginPath();
        g.arc(X,151,29+k*9+24*f,.22*PI,.78*PI);g.strokeStyle=focus?gold:cream;g.lineWidth=3;g.stroke();g.restore()
      }
    }
    rect(0,469,900,211,paper);
    const timing=['0.0 s','4.0 s','10.0 s'];
    for(let i=0;i<3;i++){
      const X=stations[i];
      text(i<count?timing[i]:'Sensor '+(i+1),X,508,i<count?28:22,i<count?green:muted,'center');
      if(i<2)line([[X,543],[stations[i+1],543]],shade('#b7bba2','#436c61'),5)
    }
    line([[112,543],[112+66*timer,543]],green,5);
    for(let [i,X] of stations.entries()){
      dot(X,543,10,i<count?green:'#a4b497');dot(X,543,4,cream)
    }
    if(count)dot(112+66*timer,543,6.5,'#eea627');
    rect(0,574,900,106,panel);
    text('Bluetooth travel time',30,607,27,cream);
    text(['Follow the gold car past three sensors.','Sensor 1 detects a device and starts the clock.',
      'Sensor 2 detects the same device.','Sensor 3 confirms the total travel time.'][count],30,645,22,'#daf0d7','left',false);
    text('Example',863,604,19,cream,'right',false);text(timer.toFixed(1)+' s',865,644,39,lime,'right')
  }
  function speeds(){
    // Keep the original merging example, with a more compact comparison
    // underneath. The report's speed ranges stay ranges throughout.
    rect(0,0,900,680,paper);
    clip(0,0,900,342,()=>{
      rect(0,0,900,51,shade('#a1b669','#293f2d'));woods(11,33);
      g.translate(0,38);window.scenes.workzone.draw(g,t,3,a);woods(-25,34)
    });
    text('Observed free-flow speeds',31,383,32,ink);
    text('SPR-1774, Table 6-4',865,382,21,muted,'right',false);
    const labels=['Lanes','Without roadwork','With roadwork','Reduction'],X=[76,331,559,776];
    for(let j=0;j<4;j++)text(labels[j],X[j]+(j?0:11),435,23,muted,'center',false);
    rect(31,458,836,1.8,shade('#53674b5b','#abc8af7a'));
    const data=[['4 to 2','78','56','28%'],['3 to 2','78','60','23%'],['2 to 1','76 to 78','58 to 60','24%']];
    for(let i=0;i<3;i++){
      const y=495+68*i,p=clamp(t/5-i);
      if(p>0&&p<1){
        g.save();g.globalAlpha=ease(p*8)*(1-ease((p-.9)*10));
        rect(22,y-29,856,61,shade('#ebe0bc','#1b4336'),10);rect(22,y-29,6,61,green,4);g.restore()
      }
      text(data[i][0],X[0]+11,y,26,ink,'center');
      for(let j=1;j<=2;j++){
        const col=j===1?green:shade('#9c431e','#ffc27c'),x=X[j],v=data[i][j],bar=parseInt(v,10)/80;
        text(v+' mph',x,y-5,25,col,'center');
        rect(x-83,y+16,166,5,shade('#b5b59b9c','#4a665e'),3);
        rect(x-83,y+16,166*bar*ease((t-.19*i-.1*j)/1.06),5,col,3)
      }
      text(data[i][3],X[3],y,29,ink,'center')
    }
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
  function pencil(x,y,angle,color){
    local(x,y,angle,()=>{
      rect(12,0,267,17,'#341d184f',7);
      a.fill([[0,0],[34,-8.25],[34,8.25]],'#ffdf9e');
      a.fill([[0,0],[10,-2.5],[10,2.5]],'#253432');
      rect(33,-8,217,16,color);rect(33,-2,217,6,'#fff4be8c');
      rect(33,5,217,3,'#3929154c');
      rect(250,-8,12,16,'#a3a592');rect(262,-8,12,16,'#d2735c',3)
    })
  }
  function leadership(){
    rect(0,0,900,680,night?gradient(0,680,'#513627','#332a26','#231f21'):gradient(0,680,'#cb9458','#e3af75','#a97542'));
    for(let j=0;j<1370;j++){
      const x=random()*870-120,y=random()*680;
      rect(x,y,35+310*random(),.28+random()*1.9,j%2?'#7345251f':'#f4cb871f',1)
    }
    for(let j=0;j<6;j++)rect(0,44+132*j,900,1.8,'#57362055');
    if(night)pool(672,80,672,'#ffbd5874');
    local(404,288,-.162,()=>{
      rect(-350,-244,712,513,'#2f2d2760',3);
      rect(-358,-253,712,513,shade('#f9f6e7','#365a5e'),3);
      g.save();g.beginPath();g.rect(-341,-237,678,475);g.clip();
      rect(-341,-237,678,475,shade('#f0efdd','#153343'));
      for(let j=-24;j<24;j++){
        rect(j*19,-240,.9,480,'#6e998326');rect(-350,19*j,700,.92,'#6e998326')
      }
      local(-28,-2,.088,()=>{
        for(let i=0;i<4;i++)local(0,0,PI*i/2,()=>{
          rect(76,77,256,177,shade('#d8e4c9','#274f51'),12);
          rect(93,96,92,73,shade('#9cbdaa','#2d6865'),6);
          rect(195,96,117,72,shade('#becdb8','#316560'),6);
          rect(205,106,97,52,shade('#92b19b','#275251'),5);
          for(let j=0;j<6;j++){
            const a=91+j*41;
            ring(a,187,14,shade('#6e936d','#92b777'),1.7);line([[a-6,187],[a+6,187]],shade('#6e936d','#92b777'),1.6)
          }
        });
        for(let [w,col] of [[133,shade('#648477','#72ada0')],[129,shade('#f3f1df','#58877f')],[117,shade('#91a698','#8ab0a6')],[113,shade('#dbe0d7','#304e56')]]){
          rect(-420,-w*.5,840,w,col);rect(-w*.5,-310,w,620,col)
        }
        for(let i=0;i<4;i++)local(0,0,PI*i/2,()=>{
          line([[98,0],[398,0]],shade('#628074','#ffce71'),2);
          for(let j=0;j<7;j++)rect(104+j*38,-27,22,1.7,shade('#7c9689','#b8cdad'));
          a.fill([[111,-11],[119,-16],[119,-13],[139,-13],[139,-10],[119,-10],[119,-7]],shade('#4a6a58','#c4e1b4'));
          dot(55,55,6,'#385541');dot(55,55,3,'#ece2b0')
        });
        for(let j=0;j<4;j++){
          let x=431-(t*111+j*222)%888;
          a.car(x,-39.6,PI,38,colors[j+2]);a.car(-x,37,0,37,colors[(j*3)%8])
        }
      });
      if(night)pool(266,-184,317,'#ffd66c35');
      g.restore();
      g.lineWidth=1.6;g.strokeStyle='#577c63';g.strokeRect(-341,-237,678,475)
    });
    // A chapter lanyard and an illustrative design sketch, not a formal credential.
    local(180,329,-.08,()=>{
      for(let k of [-1,1]){
        const q=[[k*72,-428],[k*83,-306],[k*38,-201],[0,-127]];
        line(q,'#39271b48',34);line(q,'#153f34',29);line(q,'#43775d',21);line(q,'#184d3b',16)
      }
      rect(-149,-128,316,317,'#24191559',19);rect(-155,-136,315,315,shade('#d0c3a4','#518672'),18);
      rect(-154,-141,311,313,shade('#faf3d9','#1a4138'),16);
      rect(-141,-127,285,83,panel,12);
      text('WMU',0,-83,43,gold,'center',true);
      rect(-41,-146,82,9,'#735a47',5);ring(0,-154,19,'#d8dcca',5);rect(-11,-169,22,37,'#acae9d',7);
      text('ITE Student Chapter',1,-9,28,ink,'center',true);
      rect(-108,24,216,1.8,'#709377');
      text('Vice Secretary',0,64,34,green,'center',true);
      text('Since 2025',0,109,25,ink,'center');
      for(let i=0;i<14;i++)rect(-114+i*17,140,9,11,'#658971')
    });
    local(844,284,.15,()=>{
      rect(-26,-218,74,445,'#3c291e56',6);
      rect(-31,-222,66,445,shade('#f4dd9c','#b89f6b'),4);
      for(let j=0;j<54;j++)rect(-31,-211+8*j,j%5===0?24:13,1.29,'#705535')
    });
    pencil(401,598,-.13,'#d75029');pencil(412,620,-.086,'#2f7455');
    mug(759,73,69);
    pencil(492,548,-.206,'#eead31');
    for(let j=0;j<3;j++){
      const p=(t*.375+j/3)%1;
      g.save();g.globalAlpha=.38*sin(PI*p);line(Array.from({length:18},(_,i)=>[730+j*21+8*sin(.29*i+t*PI*.75+j),92-p*64-i*2]),'#fffce8',4.3);g.restore()
    }
    for(let i=0;i<4;i++)a.tree(-51+51*i,700-i*4,75+12*i,i)
  }
  // Stacked annual counts transcribed in the V4 scene from the team's
  // poster. Each row gives property damage only, then injury. The 2015
  // construction year is excluded from both historical averages.
  const annual=[[3,2],[0,1],[0,1],[0,0],[1,1],[2,3],[2,4],[5,3],[11,2],[0,0],
    [104,9],[76,5],[54,4],[124,6],[69,3],[94,5],[117,11],[112,12],[167,11],[115,5]];
  function roadGlyph(cx,cy,round){
    local(cx,cy,0,()=>{
      dot(2,3,57,'#143a242e');dot(0,0,57,'#fffbeb');
      g.save();g.beginPath();g.arc(0,0,54,0,tau);g.clip();
      rect(-56,-56,112,112,shade('#97b968','#365a43'));
      for(let i=0;i<4;i++)local(0,0,i*PI/2,()=>{
        rect(-16,-60,32,61,shade('#fff1cc','#aec5b4'));rect(-14,-60,28,61,shade('#4c6163','#263941'));
        rect(-.7,-56,1.4,round?16:36,'#ffce6f');
        if(!round){
          for(let j=0;j<7;j++)rect(-12+j*3.6,-22,2,4,'#fff9d5');
          dot(19,-18,3.7,'#244841');dot(19,-18,2.15,(t%8<4)===!!(i%2)?'#ff6b44':'#d7f884')
        }
      });
      if(round){
        dot(0,0,39,shade('#fff2d3','#aec5b4'));dot(0,0,37.6,shade('#526567','#263941'));dot(0,0,20,'#ffedc5');dot(0,0,17,shade('#539345','#134535'));
        for(let j=0;j<8;j++)dot(11*cos(j*PI/4),11*sin(j*PI/4),3,j%2?'#edf6ae':'#a0c84d');
        for(let k=0;k<3;k++){
          const theta=tau*(k/3-t/8);
          a.car(29*cos(theta),29*sin(theta),theta-PI*.5,18,['#ffb32d','#fff3cf','#bb4a31'][k])
        }
      }else{
        for(let j=0;j<2;j++){
          let s=(t+j*4)%8;
          local(0,0,j*PI/2,()=>{
            for(let k of [-1,1]){
              const p=s<4?lerp(-34,72,ease(s/4)):lerp(-72,-34,ease((s-4)/4));
              a.car(k*p,k*7,k===1?0:PI,19,k===1?'#f8a727':'#f9f4dc')
            }
          })
        }
      }
      g.restore()
    })
  }
  function crashes(){
    rect(0,0,900,680,paper);
    text('Crashes per year',32,42,34,ink);
    text('Lakeville, Minnesota',868,42,24,muted,'right',false);
    rect(34,73,828,1.5,shade('#4171474d','#86be9b6b'));
    const goldFill=shade('#d99a26','#f2b64e'),redFill=shade('#a43d26','#ff7c60');
    for(let j=0;j<=1;j++){
      const X=j?529:104,Z=X+77;
      roadGlyph(X,151,!!j);
      text(j?'Two-lane roundabout':'Traffic signal',Z,105,24,ink);
      text(j?'110.3 per year':'4.6 per year',Z,150,34,green);
      text(j?'2016 to 2025':'2006 to 2014',Z,190,21,muted,'left',false)
    }
    const axis=72,base=519,pitch=39.65,X=i=>axis+pitch*(i+.5),Y=n=>base-n*1.428;
    rect(X(9)-17,220,34,base-220,shade('#ccbb925c','#62877575'),4);
    text('2015',X(9),194,19,muted,'center');
    for(let q=0;q<=200;q+=50){
      const y=Y(q);
      text(q,58,y+1,19,muted,'right',false);line([[axis,y],[865,y]],q?shade('#28452e3b','#b8dcc040'):shade('#476552','#81af9a'),q?1.12:2.4)
    }
    local(X(9),366,-PI*.5,()=>text('Intersection rebuilt',0,1,20,ink,'center'));
    for(let [i,[p,inj]] of annual.entries()){
      const x=X(i),k=ease((t+.37-.075*i)/1.1),y=Y((p+inj)*k);
      if(i!==9){
        g.save();g.globalAlpha=.35;
        rect(x-12.5,Y(p),25,p*1.428,goldFill);rect(x-12.5,Y(p+inj),25,inj*1.428,redFill);g.restore();
        const h=(p+inj)*k;
        rect(x-12.5,Y(min(p,h)),25,min(p,h)*1.428,goldFill);
        if(h>p)rect(x-12.5,y,25,(h-p)*1.428,redFill);
        text(p+inj,x,Y(p+inj)-14,18,ink,'center')
      }
      text('’'+String(i+2006).slice(2),x,545,19,muted,'center',false)
    }
    rect(0,573,900,107,panel);
    rect(32,595,20,19,goldFill,3);text('Property damage only',64,605,23,cream);
    rect(345,595,20,19,'#ec805e',3);text('Injury',377,605,23,cream);
    text('The two-lane roundabout opened in 2015.',32,647,22,'#d8ebd2','left',false);
    text('24 times',858,609,35,lime,'right');text('as many crashes per year',858,647,22,cream,'right',false)
  }
  function conflict(){
    // The source scene loops early by starting 1.8 s into the approach.
    // Show one continuous approach, then hold at the point of conflict.
    const drive=-.50+2.94*clamp(t/6.2);
    clip(0,0,900,535,()=>window.scenes.turbo.draw(g,drive,1,a));
    rect(0,535,900,145,panel);
    text('Why the paths cross',34,574,29,cream);
    text('The red driver enters, expecting the blue car to keep circling.',34,613,23,'#deedd8','left',false);
    text('Instead, the blue car exits across the red car’s path.',34,647,23,'#deedd8','left',false)
  }
  function results(){
    // Compare the historical average with the poster estimate only.
    clip(0,0,900,333,()=>window.scenes.turbo.draw(g,t,3,a));
    rect(0,333,900,347,paper);
    text('Crashes per year',34,377,31,ink);
    text('44% fewer expected',865,377,29,green,'right');
    const values=[141,79];
    for(let [i,v] of values.entries()){
      const y=438+62*i,w=v*3.32,k=ease((t+.8-i*.55)/1.99);
      text(i?'Proposal estimate':'2023 to 2025 average',34,y,22,ink);
      rect(284,y-14,469,28,shade('#ddceb0','#2b5145'),5);rect(284,y-14,w*k,28,i?green:shade('#c17725','#f3ac49'),5);
      text(v,859,y,32,ink,'right')
    }
    rect(0,551,900,129,panel);
    text('62 fewer crashes per year',34,593,34,lime);
    text('The team estimated this reduction for the proposed design.',34,641,23,cream,'left',false)
  }
  // Carry the same projected road, stripes, polygons and sixteen corner
  // markers into both PET examples. Only the tracked road users change.
  function survey(time){window.options.kalamazoo[1].forTracking(g,time,a)}
  const settle=1.8,petStart=2.4;
  function street(){survey(settle)}
  function trail(x,y,X,Y,col){
    const d=Math.hypot(X-x,Y-y);
    if(d<1)return;
    line([[x,y],[X,Y]],'#0a3535cf',9);line([[x,y],[X,Y]],col,4.6);
    for(let i=11;i<d-1;i+=27){
      const u=lerp(x,X,i/d),v=lerp(y,Y,i/d);
      dot(u,v,4.6,panel);dot(u,v,2.9,col)
    }
  }
  function footstep(x,y,step){
    local(x,y,0,()=>{
      const stride=sin(step);
      a.oval(5,5,11,9,'#16333069');
      for(let r of [-1,1]){
        line([[3*r,0],[3*r,8*stride*r]],'#1f3b48',5);
        a.oval(3*r,8*stride*r,2.8,4,'#192931');
        line([[7*r,0],[8*r,-6*stride*r]],'#a95129',4.2);
        dot(8*r,-6*stride*r,2.3,'#e8a773')
      }
      a.oval(0,0,9.4,6.84,'#f57232');a.oval(0,-2,4.8,5.96,'#edb873');
      a.oval(0,-.9,5.47,5.78,'#452b20');a.oval(-1.1,-3.1,3.4,2.3,'#74543e')
    })
  }
  // Two pedestrians cross simultaneously at opposite ends of the block.
  // A position, direction, speed and first-frame location determine each
  // track. Read the time gap at the intersection of their trajectories,
  // from the back of the pedestrian's footprint to the vehicle's nose.
  // This is an invented demonstration, not an extracted camera sample.
  const cyan='#72fff1',yellow='#ffc65a',trackInk='#0d302c',cycle=10.2;
  const pairs=[
    // x, initial y, walking speed, car lane y, initial front x, speed
    [327,432,-32,378,663,105],
    [565,183, 32,237,1075.4,88],
    [327,183, 32,237,789,105],
    [565,432,-32,378,1031.4,88]
  ].map(([x,y,v,Y,X,speed],i)=>{
    const start=(Y-y)/v+10/abs(v),stop=(X-x)/speed;
    return {x,y,v,Y,X,speed,start,stop,person:'P'+(i+1),vehicle:'V'+(i+1)}
  });
  function tagAt(x,y,name,col,w=36){
    rect(x-w*.5,y-13,w,26,trackInk,5);
    text(name,x,y+1,18,col,'center')
  }
  function traceBox(x,y,w,h,col){
    outline(x-w*.5,y-h*.5,w,h,trackInk,4.8,3);
    outline(x-w*.5,y-h*.5,w,h,col,2.35,3)
  }
  function trackedCar(front,Y,vehicle,color){
    if(front>900||front<-270)return;
    const L=87,mid=front+L*.5;
    trail(min(900,front+209),Y,max(0,front),Y,yellow);
    if(front+L<=0)return;
    a.car(mid,Y,PI,L,color);traceBox(mid,Y,L,46,yellow);
    if(mid>0&&mid<900){
      const x=max(21,min(mid+25,878));
      tagAt(x,Y-20,vehicle,yellow)
    }
  }
  function trackedWalk(data,u){
    const {x,y,v,person}=data,h=y+v*u;
    if(u<0||u>=9.7)return;
    g.save();
    g.globalAlpha*=ease((u+.03)/.35)*(1-ease((u-8.4)/1.24));
    if(u<8.9){
      g.globalAlpha*=1-ease((u-8)/.85);
      local(x,h,v>0?PI:0,()=>footstep(0,0,u*9.4));
      traceBox(x,h,26,25,cyan);
      tagAt(x+(x<450?-34:34),h,person,cyan)
    }
    g.restore()
  }
  function tracking(tick){
    const index=tick>=cycle?1:0,u=tick-index*cycle;
    const group=pairs.slice(index*2,index*2+2);
    for(let p of group){
      g.save();g.globalAlpha*=ease(u/.25)*(1-ease((u-8.3)/1.24));
      trail(p.x,p.y,p.x,p.y+p.v*min(u,8.7),cyan);g.restore()
    }
    // A short stream of other traffic runs in the third lane. The two
    // highlighted pairs use the two outer lanes throughout.
    for(let [X,V,id,col] of [[180,121,'V5','#88a39c'],[1332,118,'V6','#965332'],[2510,118,'V7','#44746c']]){
      trackedCar(X-V*tick,308,id,col)
    }
    for(let [i,p] of pairs.entries()){
      const dt=tick-(i>=2?cycle:0);
      if(dt< -1.5||dt>10.55)continue;
      trackedCar(p.X-p.speed*dt,p.Y,p.vehicle,['#255e91','#aa492c','#b1562f','#296c77'][i])
    }
    for(let p of group){
      trackedWalk(p,u);
      const {x,Y,start,stop}=p;
      const done=u>=stop-1e-7,live=!done&&u>=start-1e-7;
      const accent=done?yellow:live?cyan:cream;
      const pulse=(u*1.29)%1;
      g.save();g.globalAlpha*=ease((u-.65)/1.1)*(1-ease((u-9.6)/.52));
      if(live){
        g.save();g.globalAlpha*=1-pulse;ring(x,Y,17+15*pulse,cyan,4);g.restore()
      }
      if(abs((p.y+p.v*u)-Y)>13){
        ring(x,Y,15,trackInk,7);ring(x,Y,15,accent,3.8);dot(x,Y,4.8,trackInk);dot(x,Y,2.9,accent);
        if(done&&u>stop+.48){
          const dx=x<450?-1:1;
          const dy=Y<300?-1:1;
          g.save();g.globalAlpha*=ease((u-stop-.48)/.38);
          line([[x+dx*13,Y+dy*8],[x+dx*49,Y+dy*52],[x+dx*63,Y+dy*52]],trackInk,5.4);
          line([[x+dx*13,Y+dy*8],[x+dx*49,Y+dy*52],[x+dx*63,Y+dy*52]],accent,2);
          tagAt(x+dx*107,Y+dy*52,'PET  '+(stop-start).toFixed(1)+' s',yellow,112);
          g.restore()
        }
      }
      g.restore()
    }
    rect(23,22,309,72,'#0e372df5',8);
    text('Illustrative tracking',40,44,23,cream);
    text('P   Pedestrian',40,74,19,cyan);
    text('V   Vehicle',195,74,19,yellow);
    rect(0,575,900,105,panel);
    rect(449,595,2,65,'#8eb39d85');
    for(let [i,p] of group.entries()){
      const {start,stop}=p,done=u+1e-7>=stop,live=!done&&u+1e-7>=start;
      const x=30+445*i,color=done?yellow:live?cyan:cream;
      const seconds=Math.round(1e6*max(0,min(u,stop)-start))/1e6;
      text(p.person+' and '+p.vehicle,x,606,25,cream);
      text(done?'Vehicle reaches the point':live?'Pedestrian clears the point':'Approaching the point',x,648,19,'#e2efdc','left',false);
      text('PET',x+391,602,18,color,'right');
      text(seconds.toFixed(1)+' s',x+391,644,35,color,'right');
      rect(x,624,235,3,'#55806b',1.5);
      if(seconds>0)rect(x,624,235*seconds/(stop-start),3,color,1.5)
    }
  }
  function overhead(){
    if(t<settle){survey(t);return}
    layer('street',street);
    const clock=t-petStart;
    g.save();g.globalAlpha*=ease((clock+.49)/.22);
    rect(0,575,900,105,panel);g.restore();
    if(clock<=-.27)return;
    g.save();g.globalAlpha*=ease((clock+.27)/.27);tracking(max(0,clock));g.restore()
  }
  registry.field={
    michigan:scene(34,michigan),
    bluetooth:scene(15,bluetooth),
    speeds:scene(15,speeds),
    leadership:scene(16,leadership),
    crashes:scene(16,crashes),
    conflict:scene(Infinity,conflict),
    results:scene(16,results),
    overhead:scene(petStart+2*cycle,overhead)
  };
})();
