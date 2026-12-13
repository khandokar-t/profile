/* Shared drawing tools. Coordinates in every Journey illustration are 900 × 680. */
window.scenes=Object.create(null);
function journeyArt(g){
 const PI=Math.PI,TAU=2*PI,bank=[];
 const night=document.body.classList.contains('night');
 const ink=night?'#f8edd1':'#113c30',sub=night?'#c7dbca':'#455e4f',paper=night?'#0b221d':'#f8eacd',
 green=night?'#c9eb7a':'#176345',amber=night?'#ffc579':'#ab5417';
 function line(points,c,w=1,dash=[]){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;
  g.setLineDash(dash);g.stroke();g.setLineDash([])
 }
 function fill(points,c){g.beginPath();for(let [x,y] of points)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill()}
 function rect(x,y,w,h,c,r=0){g.fillStyle=c;if(r){g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}else g.fillRect(x,y,w,h)}
 function oval(x,y,r,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,0,0,TAU);g.fill()}
 function circle(x,y,r,c){oval(x,y,r,r,c)}
 function text(str,x,y,size=22,color=ink,align='left',weight=400){
  g.font=weight+' '+size+'px Cambria, Georgia, serif';g.fillStyle=color;g.textBaseline='middle';g.textAlign=align;g.fillText(str,x,y)
 }
 function tag(str,x,y,color='#154735',size=21){
  g.font='700 '+size+'px Cambria, Georgia, serif';
  const w=g.measureText(str).width+32;
  rect(x-w/2+1,y-size*.8+4,w,size*1.7,'#08251a28',8);rect(x-w/2,y-size*.8,w,size*1.7,color,8);
  text(str,x,y+1,size,'#fff3d2','center',700)
 }
 function tree(x,y,r,seed=0){
  if(!bank.length){
   const crowns=journeyArt.crowns||(journeyArt.crowns={});
   const parts=crowns[night]||(crowns[night]=makeFoliage(night));
   bank.push(...parts.map(p=>{
    let el=document.createElement('canvas');el.width=el.height=144;el.getContext('2d').drawImage(p.crown,0,0,144,144);return el
   }))
  }
  const j=Math.abs(Math.floor(seed))%bank.length;
  oval(x+.31*r,y+.46*r,r*.94,r*.82,'#071f2143');oval(x+.23*r,y+.29*r,r*.91,r*.86,'#0e291d43');
  g.drawImage(bank[j],x-r*1.14,y-r*1.19,r*2.28,r*2.28)
 }
 function car(x,y,a,L,col='#d45832',bus=false){
  const w=bus?.301:.435;
  g.save();g.translate(x,y);g.rotate(a);g.scale(L,L);
  rect(-.47,-w*.5+.048,1,w,'#071a1b56',.067);
  for(let j of [-1,1]){
   for(let k of [-1,1])rect(.31*k-.076,j*w*.48-.021,.152,.042,'#172729',.013);
   rect(.094,j*w*.52-.02,.078,.04,col,.012)
  }
  rect(-.5,-w/2,1,w,col,bus?.035:.085);
  rect(-.48,-w/2+.018,.942,w*.968,'#172d352e',.043);
  if(bus){
   rect(-.496,-w*.4,.914,w*.8,'#fff1ca',.025);
   for(let k=0;k<2;k++){rect(-.31+k*.37,-.071,.18,.142,'#c6c4b1',.014);for(let j=0;j<4;j++)rect(-.286+k*.37+j*.035,-.05,.018,.1,'#909789')}
   rect(.422,-w*.41,.067,w*.82,'#234956',.018)
  }else{
   rect(-.388,-.186,.66,.372,'#183642',.061);
   fill([[.115,-.166],[.252,-.146],[.254,-.096],[.122,.046]],'#aadaea55');
   rect(-.275,-.154,.39,.308,col,.045);
   rect(-.25,-.137,.336,.269,'#ffffff22',.034);
   rect(.266,-.166,.198,.332,col,.051);
   line([[-.35,-.19],[.367,-.19]],'#fffffd85',.012)
  }
  for(let side of [-1,1]){
   rect(-.501,side*w*.31-.036,.041,.076,'#f44223',.01);
   rect(.464,side*w*.31-.04,.041,.08,'#fff6bd',.012);
   if(night){
    const light=g.createLinearGradient(.49,0,1.35,0);light.addColorStop(0,'#ffffb86e');light.addColorStop(1,'#ffed9a00');
    fill([[.496,side*w*.31-.045],[1.35,side*w*.31-.23],[1.35,side*w*.31+.23],[.496,side*w*.31+.045]],light)
   }
  }g.restore()
 }
 function person(x,y,a,h,color='#d86542',step=0){
  g.save();g.translate(x,y);g.scale(h,h);
  const k=Math.sin(step),f=Math.cos(a),v=Math.sin(a),skin='#d49666';
  oval(.22,.02,.34,.11,'#132d294e');
  for(let s of [-1,1]){
   let xx=.215*k*f*s+.055*s,yy=.123*k*v*s-.05*Math.max(0,-s*Math.cos(step));
   line([[s*.064,-.43],[xx*.49+.03*f,-.235+yy*.5],[xx,yy-.032]],'#293b47',.105);
   line([[xx,yy-.016],[xx+.059*f,yy-.016]],'#192d30',.07)
  }
  oval(0,-.575,.152,.237,color);
  for(let s of [-1,1])line([[s*.115,-.698],[s*.141-s*k*f*.09,-.498],[s*.12-s*k*f*.188,-.406-s*k*v*.071]],s>0?skin:color,.067);
  circle(0,-.867,.135,skin);oval(-.023*f,-.922,.129,.105,'#443831');
  g.restore()
 }
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{let p=clamp(x);return p*p*(3-2*p)};
 return {tree,car,person,night,ink,sub,paper,green,amber,rect,oval,circle,line,fill,text,tag,clamp,ease}
}
