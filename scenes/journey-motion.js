/* Two different physical handoffs. The chapter desk gives way to a
   lit quiz stage. The film chapters share a projector and lens. */
(()=>{
'use strict';
const moves=window.journeyMoves;
const clamp=x=>Math.max(0,Math.min(1,x));
function ease(x,a,b){const u=clamp((x-a)/(b-a));return u*u*u*(10-15*u+6*u*u)}
const {sin,PI}=Math;
function both(slug,duration,draw){
 moves[slug+':0:1']={duration,draw};
 moves[slug+':1:0']={duration,draw(g,u,v){
  draw(g,1-u,{...v,before:v.after,after:v.before})
 }}
}
function curtain(g,p,side,direction,night){
 const folds=night?['#041815','#0b2b24','#143f32','#0b2b25','#041815']:['#0c2a23','#1a4f3e','#23634d','#133f32','#0c2a23'];
 g.save();
 g.translate(side<0?0:900,0);g.scale(-side,1);
 const x=p*521-55;
 const wind=direction*32*sin(PI*p);
 const ripple=(y)=>x+wind*(y/680)**1.7+5*sin(PI*y/680);
 const hem=new Path2D();hem.moveTo(-5,-3);
 for(let y=-3;y<=685;y+=8)hem.lineTo(ripple(y),y);
 hem.lineTo(-5,688);hem.closePath();
 g.shadowColor='#071f19ac';g.shadowOffsetX=-side*9;g.shadowBlur=18;
 g.fillStyle=night?'#0b251f':'#153b33';g.fill(hem);g.shadowColor='transparent';
 g.clip(hem);
 const period=33+24*p;
 for(let j=0;j<14;j++){
  const r=x-j*period,grad=g.createLinearGradient(r-period,0,r,0);
  folds.forEach((c,i)=>grad.addColorStop(i/4,c));
  g.fillStyle=grad;g.fillRect(r-period-1,-2,period+1,686)
 }
 const light=g.createLinearGradient(0,0,0,680);
 light.addColorStop(0,'#081f1b77');light.addColorStop(.44,'#cdcf7418');light.addColorStop(1,'#091c1c6b');
 g.fillStyle=light;g.fillRect(-1,-1,550,686);
 for(const gap of [4,12]){
  g.beginPath();for(let y=0;y<=684;y+=6)g.lineTo(ripple(y)-gap,y);
  g.lineWidth=gap===4?3:1;g.strokeStyle=night?'#f6bf68':'#d9ac61';g.stroke()
 }
 g.restore()
}
both('ite',1.86,(g,u,v)=>{
 // Retain the original proportions of both scenes throughout.
 if(u<=0)return v.before(g);if(u>=1)return v.after(g);
 const desk=u<.47;
 if(desk)v.before(g);else v.after(g);
 const p=desk?ease(u,.006,.447):1-ease(u,.48,.99);
 g.save();
 g.fillStyle='rgba(10,32,25,'+(.48*p)+')';g.fillRect(0,0,900,680);
 curtain(g,p,-1,desk?-1:1,v.art.night);curtain(g,p,1,desk?-1:1,v.art.night);
 if(!desk){
  const show=sin(PI*ease(u,.5,.98));
  for(const x of [100,800]){
   const gradient=g.createRadialGradient(x,15,9,x,15,315);
   gradient.addColorStop(0,'#fff4bfd4');gradient.addColorStop(1,'#f8af4800');
   g.globalAlpha=.78*show;g.fillStyle=gradient;g.fillRect(0,0,900,340)
  }
 }
 g.restore()
});
// One quick change of focus between the two student films.
let temp;
both('ssa',1.34,(g,u,v)=>{
 if(u<=0)return v.before(g);if(u>=1)return v.after(g);
 if(!temp){
  const surface=document.createElement('canvas');surface.width=900;surface.height=680;
  temp=surface.getContext('2d')
 }
 const blend=ease(u,.19,.81),lens=sin(ease(u,0,1)*PI);
 g.save();
 if(blend<1)v.before(g);else v.after(g);
 if(blend>0&&blend<1){v.after(temp);g.globalAlpha=blend;g.drawImage(temp.canvas,0,0);g.globalAlpha=1}
 if(lens>.001){
  temp.drawImage(g.canvas,0,0,900,680);
  g.globalAlpha=lens;g.filter='blur('+(5*lens)+'px)';g.drawImage(temp.canvas,-7,-6,914,692);
  g.filter='none';g.globalAlpha=(v.art.night?.12:.24)*lens;g.fillStyle=v.art.night?'#b4d781':'#ffeca7';g.fillRect(0,0,900,680)
 }
 g.restore()
});
})();
