/* Map elapsed seconds to each illustration’s original animation clock. */
window.createJourneyTiming=function(chapters,findMove){
 'use strict';
 const saved=window.journeyTiming||{};
 const round=n=>Math.round(n*100)/100;
 const siteSets={
  dhaka:[[['Globe to Bangladesh',6.15],['Bangladesh',1.85]]],
  indetechs:[[['Source reports',3],['Language processing',4],['Ontology',10.5],['Sample agenda',6.5]]],
  teaching:[[['Classroom opening',2.4],['Traffic lab',3.2],['Programming',3.2],['Water lab',3.2],['Environment',3.2],['Hydrology',4.8]]],
  ssa:window.storyArt.safety.segments
 };
 const transitionNames={
  dhaka:['Rickshaw wheel','Return to globe'],
  capstone:['Spanning the channel','Return to current channel'],
  waterbus:['Zoom to survey','Show proposed loop','Return to four stops'],
  ta:['Roll to Travel time','Roll to Traffic Design'],
  'work-zones':['Approach camera','Match Bluetooth data','Enter lane closure','Reveal speeds','Return to Michigan'],
  ite:['Open quiz stage','Return to chapter'],
  ssa:['Change films','Return to 2025'],
  design:['Enter the roundabout','Trace new paths','Reveal results','Return to history'],
  kalamazoo:['Move overhead','Return to camera']
 };
 const plans=chapters.map(c=>{
  const id=c.slug,setting=saved[id]||{},rows=[],shots=[];
  const repeat=typeof setting.repeat==='boolean'?setting.repeat:!['dhaka','wmu','forecast'].includes(id);
  const make=(mode,key,native,kind,part=0)=>{
   const min=kind==='move'?0:.1;
   const seconds=setting[key];
   const time=Number.isFinite(seconds)&&seconds>=min&&seconds<=3600?seconds:native;
   const row={mode,key,kind,part,native,time};
   rows.push(row);return row
  };
  c.shots.forEach((view,i)=>{
   const parts=siteSets[id]?.[i]||[[view.key,Number.isFinite(view.duration)?view.duration:(id==='wmu'?10:18)]];
   const steps=parts.map((x,j)=>make(i,x.label||x[0],x.duration||x[1],id==='ssa'&&j%2?'inside':'view',j));
   const next=(i+1)%c.shots.length;
   const motion=findMove(c,i,next);
   const jump=c.shots.length===1?null:make(i,transitionNames[id][i],motion?.duration??(c.continuous?1.7:1.14),'move');
   if(jump)jump.target=next;
   shots.push({steps,jump,
    length:round(steps.reduce((sum,x)=>sum+x.time,0)),
    native:steps.reduce((sum,x)=>sum+x.native,0)
   })
  });
  return {id,shots,rows,repeat}
 });
 // Preserve the motion's full path, including its precise end pose.
 function sample(i,elapsed,entry=0){
  const shot=plan.shots[i];
  let start=0;
  for(const row of shot.steps){
   if(elapsed<row.time){
    const a=row.part===0?entry:0;
    return start+a+Math.max(0,elapsed/row.time)*(row.native-a)
   }
   elapsed-=row.time;start+=row.native
  }
  return start+Math.max(0,elapsed)
 }
 let plan=plans[0];
 return {get plan(){return plan},set(i){plan=plans[i]},sample}
};
