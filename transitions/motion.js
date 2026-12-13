/* The five studies share the actual Journey artwork and a common instant
   of arrival. Times are in seconds. A paused frame can be drawn in any order. */
(() => {
 'use strict';
 const parts=window.storyArt.motionParts;
 window.renderMove=function(g,key,u,art,start=8) {
  const move=window.moves[key];
  u=Math.max(0,Math.min(1,u));
  const time=(u-1)*move.duration;
  const v={
   art,time,
   map:(c,options)=>parts.map(c,start+u*move.duration,art,options),
   street:(c,options)=>parts.street(c,time,art,options)
  };
  g.save();
  try{
   g.lineJoin=g.lineCap='round';
   g.beginPath();
   move.draw(g,u,v);
  }finally{g.restore()}
  parts.finish(g,time,art)
 };
})();
