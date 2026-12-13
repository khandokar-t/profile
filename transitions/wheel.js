/* The pulse at Dhaka opens into a compass. Its spokes have the same
   angular velocity, axle position and scale as the passing rickshaw. */
(() => {
 'use strict';
 const {PI,sin,cos}=Math,rev=2*PI,px=455.49,py=332.28,wr=1.49*42,wy=613-1.49*43;
 const mix=(a,b,t)=>a+(b-a)*t;
 function ease(u,a,b){u=Math.max(0,Math.min(1,(u-a)/(b-a)));return u*u*u*(10+u*(6*u-15))}
 function compass(g,R,phase,intro,exit){
  if(!intro||exit>=1)return;
  const circle=(r,color,width)=>{
   g.beginPath();g.arc(0,0,r,0,rev);
   if(width){g.lineWidth=width;g.strokeStyle=color;g.stroke()}
   else{g.fillStyle=color;g.fill()}
  };
  g.save();
  g.globalAlpha*=Math.min(1,intro*5)*(1-exit);
  const ivory='#fff1cf',gold='#ffba47',fern='#163e32';
  circle(R,'#193e30a3');
  circle(.991*R,fern,.065*R);
  circle(R,ivory,.012*R);
  circle(.912*R,gold,.015*R);
  circle(.835*R,ivory,.007*R);
  g.rotate(phase);
  for(let j=0;j<24;j++){
   g.rotate(PI/12);
   g.strokeStyle=j%2?'#ffeaafaa':ivory;
   g.lineWidth=.012*R;
   g.beginPath();g.moveTo(.109*R,0);g.lineTo(.834*R,0);g.stroke();
   g.fillStyle=j%6?ivory:gold;
   g.beginPath();g.moveTo(R*.888,0);g.lineTo(R*.788,-.024*R);
   g.lineTo(R*(j%6?.73:.51),0);g.lineTo(R*.788,.024*R);g.closePath();g.fill();
   for(let k=0;k<4;k++){
    g.fillStyle=k?'#f6e0aa9e':gold;
    g.fillRect(R*.935,-.004*R,R*(k?.021:.044),.009*R);
    g.rotate(PI/48)
   }
   g.rotate(-PI/12)
  }
  circle(R*.178,fern);circle(R*.15,ivory,.012*R);
  circle(R*.116,'#c53e22');circle(R*.055,ivory);
  g.restore()
 }
 window.moves.wheel={duration:2.42,draw(g,u,v){
  if(u===0){v.map(g);return}
  // Move in on the locator before following the axle to the left.
  const inwards=ease(u,.005,.416),away=ease(u,.466,.994);
  const wx=406-99*1.49-104*v.time;
  const x=mix(px-25*inwards,wx,away),y=mix(py+7*inwards,wy,away);
  const phase=-v.time*104/wr+1.32*(1-inwards);
  const R=mix(13+190*inwards,wr,away);
  const reveal=ease(u,.325,.667),exit=ease(u,.38,.58);
  if(reveal<1){
   g.save();g.translate(x,y);
   const k=1+1.23*inwards;
   g.scale(k,k);g.translate(-px,-py);
   v.map(g,{labels:1-ease(u,.025,.24),pin:1-ease(u,.045,.179)});
   g.restore()
  }
  g.save();g.translate(x,y);
  compass(g,R,phase,ease(u,.033,.224),exit);
  if(reveal>0){
   // Sunlight between the spokes grows out from the hub. One connected
   // silhouette avoids the hairline seams of individually clipped petals.
   if(reveal<1){
    const L=750*reveal,petal=R*.12*sin(PI*reveal);
    const halo=new Path2D();
    for(let j=0;j<=240;j++){
     const a=j*rev/240,l=L+petal*(1-cos((a-phase)*12));
     halo.lineTo(l*cos(a),l*sin(a))
    }
    halo.closePath();
    g.save();g.shadowBlur=25;g.shadowColor='#17322595';
    g.fillStyle='#fff1cf';g.fill(halo);g.restore();
    g.clip(halo)
   }
   g.scale(R/wr,R/wr);g.translate(-wx,-wy);
   v.street(g)
  }
  g.restore()
 }};
})();
