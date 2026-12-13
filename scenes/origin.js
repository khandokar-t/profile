/* Offline locator and traffic scenes for the Journey. City coordinates and
   spherical interpolation follow version4/js/globe.js and scenes-a.js.
   Coastlines, borders, rivers and street views are hand-drawn illustrations.
   The annual crash series is from ICACE 2022 Table 1 in the local publications. */
(() => {
'use strict';
const {sin,cos,PI}=Math, TAU=PI*2,wrap=x=>x-Math.floor(x),mix=(x,y,q)=>x+q*(y-x);
const ink='#123f35',cream='#fff1cf',amber='#ffb845',red='#c4462e',deep='#182e35';
const tones=['#c85437','#378a80','#355d88','#e7a534','#f1e2bd','#883549','#236254'];
let g,t,p,A,r,night;
// Keep the sky independent of the street's random seed, so switching
// illumination changes neither the skyline nor the shapes of the trees.
function stars(h){
 const next=random(2017);
 for(let i=0;i<115;i++)dot(900*next(),h*next(),.46+next()*.98,i%4?'#cee2c7a3':'#ffe09bc2')
}
const random=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
const pick=list=>list[Math.floor(r()*list.length)];
function gradient(x,y,u,v,...colors){
 const d=g.createLinearGradient(x,y,u,v);
 colors.forEach((k,i)=>d.addColorStop(i/(colors.length-1),k));return d
}
const V=(a,b,...k)=>gradient(0,a,0,b,...k),H=(a,b,...k)=>gradient(a,0,b,0,...k);
function glow(x,y,R,color){
 const d=g.createRadialGradient(x,y,0,x,y,R);
 d.addColorStop(0,color);d.addColorStop(1,color.slice(0,7)+'00');box(x-R,y-R,2*R,2*R,d)
}
function box(x,y,w,h,k,d=0){g.fillStyle=k;if(d){g.beginPath();g.roundRect(x,y,w,h,d);g.fill()}else g.fillRect(x,y,w,h)}
function dot(x,y,w,k,h=w,a=0){g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fillStyle=k;g.fill()}
function path(points,fill,edge,width=1){
 let q;
 if(typeof points==='string')q=new Path2D(points);
 else if(points instanceof Path2D)q=points;
 else{q=new Path2D();q.moveTo(...points.slice(0,2));for(let j=2;j<points.length;j+=2)q.lineTo(points[j],points[j+1]);if(fill)q.closePath()}
 if(fill){g.fillStyle=fill;g.fill(q)}
 if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(q)}
 return q
}
const line=(pts,k,w=1)=>path(pts,null,k,w);
function txt(s,x,y,size,k=ink,align='center',style='bold'){
 g.font=style+' '+size+'px Cambria,serif';g.textBaseline='middle';g.textAlign=align;g.fillStyle=k;g.fillText(s,x,y)
}
function at(x,y,s,a,render){g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);render();g.restore()}
const layers=new Map();
function layer(name,paint){
 if(night)name='night:'+name;
 if(!layers.has(name)){
  if(layers.size>15)layers.delete(layers.keys().next().value);
  const old=g,orig=r,canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=816;
  g=canvas.getContext('2d');g.scale(1.2,1.2);g.lineJoin=g.lineCap='round';r=random(2017);
  try{paint();layers.set(name,canvas)}finally{g=old;r=orig}
 }
 g.drawImage(layers.get(name),0,0,900,680)
}
function finish(){
 layer('texture',()=>{
  const img=g.createImageData(1080,816);
  for(let i=0;i<img.data.length;i+=4){let v=r()*255;img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=12}
  g.putImageData(img,0,0);
  const l=g.createRadialGradient(435,302,215,435,302,555);
  l.addColorStop(0,'#0d283000');l.addColorStop(1,'#11253433');box(0,0,900,680,l)
 })
}


const deg=PI/180,range=(v,a,b)=>Math.max(0,Math.min(1,(v-a)/(b-a)));
const smooth=(v,a=0,b=1)=>{const k=range(v,a,b);return k*k*(3-2*k)};
const D=[90.41,23.81],K=[-85.59,42.29];
// Coordinates are longitude then latitude. The globe does not load a remote atlas.
function trace(str){return str.trim().split(/\s+/).map(x=>x.split(',').map(Number))}
const coast=[
 // Europe, the Asian mainland and the Bay of Bengal
 '-9,37 -9.5,39 -9,43 -7,43.8 -2,43.5 -1,46 -5,48.6 -1.6,48.8 1,50 4,51.5 7,53 8.8,55 8.6,57 10.5,57.6 10,55 13,54.5 15,54 19,54.8 22,55.4 24,57.5 22.5,59.7 30,60 25,60 21,60.5 22,63 25.6,65.6 22,65.8 19,64 17.5,62 17,60.7 19,59.5 16.5,57.1 14,55.3 12,56 10.8,59 9,58.4 7,58 4.7,59.5 5,62 9,63.4 13,66 15.7,68 18,69 22,70.5 27,71 33,69 40,68 41,66.5 34,66.7 40,64 46,67 54,68 59,69 65,69 69,73 73,73.5 72,69 75,68 75,72 81,73 87,74 99,76 104,77.7 113,75 106,73 113,72 122,73 130,71.7 137,72 144,72 151,71 161,69 168,69 174,70 181,68 190,66 183,64 178,63 172,60.5 164,59.5 162,56 158,53 156,51 155,55 160,61 151,59.5 144,59 137,56 137,53 140,51 140,47 135,43 132,42 129,41 129.5,39 127.3,38 129.5,36 128.4,34.5 126,34.3 126.3,37.6 124.1,39.8 121.2,38.9 121.7,40.5 118,39 119.2,37.6 122.5,37.2 121.3,36.5 119.2,35 120.8,32.2 121.9,31.2 121.9,29.5 120,26.6 118.2,24.5 114.4,22.5 112.3,21.8 109.8,20.5 109.6,21.8 107.2,21.1 106.3,19.5 106.1,17.5 108.1,16.4 109.3,13.8 109.1,11.6 106.6,10.3 104.8,8.6 104.5,10.3 102.6,12.1 100.5,13.7 99.8,10.2 100.5,7.3 102.4,6.6 103.5,4.3 104.1,1.4 102,2.3 100.6,3.6 100.1,6 98.4,8.2 98.6,10.8 97.7,13.2 97.6,16.4 96.6,16.2 95.3,15.8 94.3,16.1 94.5,18.2 93.9,19.3 93.2,20.2 92.9,20.5 92.65,20.35 92.45,20.63 92.34,20.75 92.12,21.26 92.01,21.44 91.98,21.89 91.86,22.24 91.69,22.5 91.46,22.7 91.16,22.57 91.02,22.71 90.83,22.54 90.67,22.21 90.62,22.03 90.34,21.91 90.15,21.83 89.94,21.88 89.69,21.78 89.55,21.71 89.38,21.78 89.05,21.65 88.77,21.59 88.42,21.64 88.05,21.59 87.76,21.76 87.27,21.52 86.86,21.33 86.93,20.89 86.58,20.47 86.2,19.94 85.17,19.53 83.4,17.8 82.5,17.2 82.1,16.5 80.3,15.9 80.1,14.3 80.3,13 79.8,10.5 78.9,9.3 77.5,8.1 76.4,9.6 75.4,11.6 74.5,14 73.4,16.1 72.8,18.9 72.8,21.9 70.8,20.8 68.8,22.2 70.3,22.5 68.3,23.4 66.8,24.9 64,25.3 60,25.4 57,27.1 56,27.1 52,27.8 49,30.4 48,29.4 50.4,26.1 51.6,24.2 54.4,24.1 56.3,26.3 56.6,24.2 59.9,22.4 58,20.1 55.7,17.9 51.5,15.5 48,14 44.5,12.7 43.1,13.4 41,16.6 39.2,20.9 36.7,24.8 34.8,29.5 33,31.5 34.8,32.4 36,36.6 32,36.1 28.3,36.6 26.5,38.2 26.1,40.5 29,41.1 34.4,42 39.1,41.3 41.6,42 38.4,44.4 33.5,44.4 30.6,46.5 28.2,44.2 27.9,42 26.5,40.4 23.6,40.6 24.3,37.7 22.6,36.4 20.4,39.5 19.4,41 16.5,43 13.2,45.6 12,44.1 17.9,40 16.2,39.9 15.8,38.2 13,41.2 9.4,44.2 5.7,43.3 3,42.7 0.8,41 -.7,38.5 -4.5,36.7',
 // Africa
 '-5,35.9 1,36.8 9,37.2 11,36.5 10,33.4 15,32 20,30.9 22,32.6 25,31.6 29,31.3 32,31.7 33,29.5 35.6,24 37,20 39.4,16.4 43,12 44,11.4 47,11 51.4,11.8 50.6,8 47.3,4.2 44,1 42,-1 39.4,-5 39,-9 40.5,-11 40.4,-15.5 36.4,-18.3 35,-21.5 35.4,-24.6 32.5,-26 32.4,-28.6 30,-31.4 27,-33.6 23,-34.1 20,-34.8 17.6,-32 15,-26 12,-18 13.4,-12 12.3,-6 9.1,-1.4 9.5,4.5 6.5,4.2 4,6.4 0,5 -3.5,5 -7.6,4.4 -12,6.8 -15.6,11.1 -17.5,14.7 -16.6,19.1 -17,21 -14,26.2 -10,30 -8,34',
 '43.5,-12.6 48.1,-13.9 50,-16.1 47.2,-24.2 44.7,-25.6 43.4,-22.7 44.7,-18.6',
 '-5.5,50 -1,50.7 1.5,52 0,53.5 -2,55.7 -1.6,57.6 -4.5,58.7 -6.3,57 -4.1,54.7 -3.4,53.2 -5.2,52.5 -3.3,51.3',
 '-10.1,51.4 -6,52 -5.8,55 -8.8,55 -10.3,53',
 '-24,64 -21,66.6 -15,66.5 -14,64 -18,63.5',
 '79.8,9.6 80.5,9.8 81.8,7.1 81,6 80,6.1',
 '129,31 131,31.5 132,33.7 134.2,34.6 136.4,34.3 140,36.2 142,40.5 143,43 145,44.6 142,45.6 139,41 136.5,37 132,35 130.4,33.5',
 '141.8,54.3 143,53 143.6,48 142.1,46.6 141.5,49',
 '120.1,23.7 121.5,25.3 121.7,24 120.7,21.8',
 '119.7,18.4 122.4,18.4 122,14.7 124.2,12.7 121.3,13.9',
 '122,8.5 125,9.9 126.5,7.5 124.9,5.3',
 '109.3,0.9 112,2.9 116.9,7 119.1,5.4 117.2,.4 115.3,-4 111,-3.1',
 '95.2,5.7 98,5 104,.5 106,-5.8 103.6,-5.6 98,-1',
 '105.2,-6 111,-6.6 114.5,-7.6 114,-8.8 109,-8.2',
 '119.2,-5.5 120,2 125,1.4 122,-.4 123.6,-5 121,-3',
 '131,-1 136,-2.4 141,-1.6 148,-5 151,-10.7 144,-8.3 139,-8.6 135,-5.1',
 '113,-22 115,-20 119,-19.2 123,-16.8 126,-14.1 130,-12.2 136,-12 138,-16.8 141,-17.1 142.6,-10.7 146,-18.9 151,-23.3 153.5,-28 151,-34.5 148.4,-38 143,-38.8 139,-35.6 136,-34.7 134,-32.2 129,-31.4 124,-33.8 117,-35 114,-32',
 '144.5,-40.5 148.6,-41 146,-44',
 '166,-46 172,-40.5 173,-42 169,-46.5',
 '174,-41 175.1,-38 173,-34.1 178,-37.7',
 // Americas and Greenland
 '-167,65 -162,66 -158,70 -148,70.8 -137,69.4 -128,70 -123,69 -115,68 -109,66 -102,68 -94,70 -88,68 -85,69 -82,67 -84,63 -90,64 -94,60 -94.8,56 -90,55 -85,54.8 -82,52 -79,54 -76,58 -78,62 -74,62 -70,59 -65,60.6 -58,55 -55,52 -60.3,50 -66.7,49 -69,47 -62,46 -60,47 -64,44 -69,44 -70,42 -74,40.5 -75.2,37.5 -77,34 -80,32 -80.4,28 -81,25 -82.8,27.8 -83.5,29.5 -87,30.4 -89,29 -93,29.7 -97,27 -97.5,23.6 -95.5,19 -91,18.6 -90,21.6 -87,21.5 -88,16 -84,15.7 -81,9 -77,8.5 -79,7 -83.6,9 -88,13 -94,16 -99.5,16.5 -105.7,21 -109.3,26.2 -113.5,30.5 -111,25 -110,23 -114.8,27 -118,34 -123,38 -124.8,45 -122,48.2 -129.2,52 -132,55.1 -138,59 -147,60.3 -152,59 -161,56 -166,54 -157.7,59 -166,61',
 '-51,60 -43,62 -37,66 -27,70 -20,70 -17,75 -17,82 -32,83 -53,82 -65,80 -72,77 -57,74 -51,69 -55,65',
 '-83,72 -77,77 -69,77 -64,73 -62,66 -67,64 -72,67 -78,70',
 '-123,71 -118,75 -110,76 -108,71',
 '-100,72 -94,75 -89,73 -92,70',
 '-93,79 -82,83 -65,83 -74,78 -84,77',
 '-59,47 -58,51 -54,50 -53,47',
 '-85,22 -81,23 -74,20 -79,20',
 '-77,8.5 -72,12 -66,10.7 -62,10.6 -56,6.3 -51,3 -49,-.3 -43,-2.5 -35,-5.8 -35.6,-9.7 -39,-15.2 -40,-20.6 -46,-24 -49,-28 -54,-34.4 -57,-35 -62,-40 -65,-41 -66,-47 -68,-51.5 -66,-55 -73,-54 -75,-49 -72,-41.5 -72,-34 -70,-27 -70,-19 -77,-12 -81,-5 -79,.7 -78,5.5',
 '15,78 23,80 25,77',
 '53,73 57,76.3 68,77.1 61,75 57,71'
].map(trace);
const lakes=['-92,46.7 -89,48.1 -85,48 -84.7,46.6 -87.3,46.7 -87.9,47.5','-87.1,45.1 -85.8,45.9 -85.6,44.9 -86.4,42 -87.5,41.7 -87.9,43.7','-84.6,46.2 -81.9,45.7 -81.8,43.5 -83.4,44.1','-83,41.85 -79.3,42.9 -80,42 -82.9,41.5','-79.8,43.4 -76,44 -77.6,43.2','47,46.8 51,46 54,42 53.2,36.8 49,38.4 47,42.4'].map(trace);
const bangladesh=trace('88.02,24.66 88.11,24.47 88.47,24.36 88.71,24.25 88.74,24.11 88.69,23.91 88.54,23.8 88.78,23.62 88.71,23.51 88.83,23.33 88.88,23.18 88.9,23.01 88.78,22.95 88.97,22.79 88.98,22.5 89.07,22.27 89.05,21.99 89.11,21.68 89.25,21.76 89.33,21.68 89.43,21.8 89.54,21.71 89.66,21.83 89.77,21.78 89.87,21.96 89.92,21.86 90.04,21.96 90.12,21.84 90.22,21.79 90.39,21.91 90.45,22.13 90.52,22.05 90.56,22.19 90.51,22.41 90.64,22.62 90.63,22.78 90.53,23.09 90.7,22.97 90.83,22.76 91.02,22.67 91.1,22.55 91.31,22.57 91.42,22.74 91.54,22.66 91.68,22.54 91.82,22.33 91.91,22.16 91.92,21.91 92.02,21.69 91.98,21.46 92.11,21.12 92.23,20.89 92.33,20.74 92.32,20.98 92.22,21.17 92.16,21.39 92.32,21.45 92.39,21.34 92.6,21.24 92.68,21.53 92.59,21.97 92.64,22.22 92.52,22.69 92.46,23.21 92.34,23.71 92.22,23.65 92.23,23.45 92.08,23.59 91.96,23.69 91.96,23.36 91.78,23.16 91.6,22.98 91.45,23.25 91.31,23.41 91.18,23.64 91.23,23.88 91.29,24.03 91.53,24.1 91.66,24.26 91.91,24.17 92.12,24.28 92.23,24.22 92.25,24.49 92.42,24.67 92.3,24.89 92.28,25.09 92.01,25.17 91.84,25.12 91.44,25.16 91.15,25.2 90.88,25.14 90.51,25.17 90.23,25.12 89.84,25.29 89.84,25.77 89.79,26.04 89.63,25.98 89.54,26.22 89.39,26.01 89.19,26.05 89.01,26.34 88.91,26.48 88.92,26.23 88.79,26.27 88.72,26.15 88.43,26.45 88.42,26.64 88.26,26.58 88.11,26.42 88.26,26.24 88.08,26.13 88.16,25.91 88.5,25.69 88.7,25.46 88.91,25.42 89.02,25.27 88.94,25.04 88.77,25.01 88.6,25.16 88.4,25.18 88.33,24.98 88.05,24.82');
const islands=['90.67,22.84 90.79,22.66 90.77,22.34 90.7,22.1 90.61,22.2','91,22.4 91.14,22.44 91.08,22.05 90.99,22.03','91.44,22.57 91.53,22.43 91.51,22.3 91.4,22.45','91.85,21.86 91.92,21.84 91.87,21.66'].map(trace);
const rivers=[
 '78,29.8 80.4,27.2 82,25.35 83.8,25.5 85,25.67 86,25.39 87.33,25.26 87.94,24.82 88.24,24.46 88.6,24.35 88.75,24.17 89.01,24.1 89.34,23.98 89.56,23.85 89.76,23.78 90.09,23.55 90.33,23.46 90.57,23.21 90.66,22.89 90.62,22.72',
 '96,28.5 94.87,27.59 93.34,26.7 91.75,26.18 90.57,26.18 89.91,26.16 89.74,25.78 89.77,25.52 89.65,25.26 89.76,24.83 89.69,24.41 89.74,24.15 89.76,23.78',
 '93,24.92 92.37,24.87 91.72,24.86 91.28,24.78 90.98,24.5 90.98,24.09 90.71,23.86 90.63,23.61 90.57,23.21',
 '88.29,26.99 89.25,25.92 89.74,25.58','88.24,24.46 88.13,23.7 88.43,22.87 88.33,22.53 88.03,22.03 88.18,21.6',
 '89.11,24.08 89.54,23.48 89.78,23.1 89.6,22.76 89.56,22.43 89.48,21.66',
 '89.61,23.87 89.9,23.56 90.13,23 90.24,22.63 90.06,21.91',
 '89.76,25.05 90.21,24.9 90.48,24.69 90.98,24.09'
].map(trace);

// Round joins on the river network, preserving each specified confluence.
function meander(q){
 const points=[q[0]];
 for(let i=1;i<q.length;i++){
  const a=q[Math.max(0,i-2)],b=q[i-1],c=q[i],d=q[Math.min(i+1,q.length-1)];
  const length=Math.hypot(c[0]-b[0],c[1]-b[1]),n=Math.ceil(length*24);
  for(let j=1;j<=n;j++){
   const f=j/n;
   points.push([0,1].map(k=>mix(b[k],c[k],smooth(f))+f*(1-f)*.5*((1-f)*(c[k]-a[k])-f*(d[k]-b[k]))+.022*sin(f*PI)*sin(f*length*14+i*3+2*k)))
  }
 }
 return points
}
const riverLines=rivers.map(meander);


function vector([lon,lat]){lon*=deg;lat*=deg;return [cos(lat)*cos(lon),cos(lat)*sin(lon),sin(lat)]}
function greatArc(a,b){
 const x=vector(a),y=vector(b),theta=Math.acos(x[0]*y[0]+x[1]*y[1]+x[2]*y[2]),w=1/sin(theta);
 return f=>{
  const [i,j,k]=x.map((v,l)=>w*(v*sin(theta*(1-f))+y[l]*sin(theta*f)));
  return [Math.atan2(j,i)/deg,Math.atan2(k,Math.hypot(i,j))/deg]
 }
}
const route=greatArc(D,K);
function projection(lon,lat,R,cx=450,cy=340){
 const cp=cos(lat*deg),sp=sin(lat*deg);
 return ([x,y],limb=false)=>{
  const theta=(x-lon)*deg,cl=cos(theta),a=cos(y*deg),b=sin(y*deg);
  const X=a*sin(theta),Y=cp*b-sp*a*cl,z=sp*b+cp*a*cl;
  const k=limb&&z<0?R/Math.hypot(X,Y):R;
  return [cx+k*X,cy-k*Y,z]
 }
}
function projected(q,P,fill,edge,width){
 const tr=new Path2D();let start=false,front=false;
 for(const v of q){
  const [x,y,z]=P(v,true);
  if(z>=0)front=true;
  if(!fill&&z<0){start=false;continue}
  if(!start)tr.moveTo(x,y);else tr.lineTo(x,y);
  start=true
 }
 if(!front)return;
 if(fill)tr.closePath();path(tr,fill,edge,width)
}
const parallels=[],meridians=[],detailGrid=[];
for(let y=-75;y<90;y+=15)parallels.push(Array.from({length:181},(_,i)=>[-180+2*i,y]));
for(let x=-180;x<180;x+=15)meridians.push(Array.from({length:91},(_,i)=>[x,-90+i*2]));
for(let x=63;x<=123;x+=2)detailGrid.push(Array.from({length:51},(_,i)=>[x,i]));
for(let y=0;y<=48;y+=2)detailGrid.push(Array.from({length:72},(_,i)=>[55+i,y]));
function cartography(lon,lat,R,cy=340){
 const P=projection(lon,lat,R,450,cy),near=smooth(R,370,2800),z=Math.min(1,R/4300);
 const ocean=night?V(0,680,'#123c42','#145357','#0c343b'):V(0,680,'#75afbc','#82c6c7','#4f9fa8');
 const shade=night?V(35,690,'#346857','#49846b','#2f5d4b'):V(35,690,'#d4d59d','#efe0b5','#d7c794');
 const rim=new Path2D();rim.arc(450,cy,R,0,TAU);
 g.save();
 // Warm paper, a fine outer ring and directional lighting on the sphere.
 box(0,0,900,680,night?V(0,680,'#071b19','#102e28','#10352d'):V(0,680,'#f9efdc','#f5e5bf','#f8edda'));
 if(R<600){
  if(night)stars(680);
  const c=g.createRadialGradient(450,cy+12,R*.85,450,cy+12,R*1.12);
  c.addColorStop(0,'#284e4959');c.addColorStop(1,'#103c3f00');dot(450,cy+12,R*1.12,c);
  for(let i=0;i<120;i++){
   const a=TAU*i/120,k=R+12,v=k+(i%5?3:8);
   line([450+cos(a)*k,cy+sin(a)*k,450+cos(a)*v,cy+sin(a)*v],night?(i%5?'#c7f9df66':'#ffd487cf'):i%5?'#27413a51':'#8d5a29b0',1.4)
  }
 }
 g.clip(rim);box(0,0,900,680,ocean);
 for(const q of coast){
  projected(q,P,shade,night?'#a4d69a':'#d1e4bb',3.1);
  projected(q,P,shade,'#607c5d',.86)
 }
 for(const q of lakes)projected(q,P,night?'#163e47':'#81b8b6','#598689',.75);
 // Shape the river delta separately at regional scale.
 if(R>460){
  g.save();g.globalAlpha*=smooth(R,460,980);
  projected([[89.05,21.65],...bangladesh.slice(12,56),[92.45,20.63],[92.35,19.6],[89.10,19.6]],P,ocean);
  g.restore()
 }
 for(const q of [...parallels,...meridians])projected(q,P,null,night?'#e9fbdb48':'#144a5438',.74);
 if(R>720){g.save();g.globalAlpha*=smooth(R,720,1720);for(const q of detailGrid)projected(q,P,null,'#32685821',.75);g.restore()}
 if(R>972){
  g.save();g.globalAlpha*=smooth(R,972,1840);
  const bound=[
   '80.45,28.75 80.4,27.8 81.6,27.99 83.8,27.43 84.2,27.4 85,26.8 86,26.59 87.15,26.42 88.11,26.42 88.22,27.05 88.08,27.61 88.17,27.89',
   '88.93,28.23 88.88,27.46 89.04,26.84 89.56,26.72 90.2,26.75 91.24,26.81 92.07,26.88 91.89,27.46 92.1,28',
   '92.68,21.53 93.12,21.97 93.36,22.56 93.39,23.19 93.52,23.95 94.1,24.17 94.36,24.7 94.77,25.12 95.12,26.3 96.17,27.29 96.14,27.61 96.79,27.72'
  ];
  for(const l of bound)projected(trace(l),P,null,night?'#a4c695':'#8f8968',1.2);
  g.restore()
 }
 projected(bangladesh,P,night?'#0a453e':'#196d53','#fff2bb',1.4+z*2);
 for(const i of islands)projected(i,P,'#247957','#e8dcad',.6);
 if(R>620){
  g.save();g.globalAlpha*=smooth(R,620,1800);
  riverLines.forEach((points,i)=>{
   const w=(i<3?4.35:1.55)*Math.max(.5,z);
   projected(points,P,null,'#faffef52',w+1.8);
   projected(points,P,null,'#73b4b5',w)
  });g.restore()
 }
 const dark=g.createRadialGradient(450-R*.26,cy-R*.36,0,450,cy,R);
 dark.addColorStop(0,'#ffffc838');dark.addColorStop(.63,'#fff1a800');dark.addColorStop(.9,'#08363b1b');dark.addColorStop(.982,'#0f3f4949');dark.addColorStop(1,'#113b4f96');
 g.globalAlpha*=1-near;box(0,0,900,680,dark);g.restore();line(rim,'#11433798',1.3);
 return P
}
function locator(x,y,pulse=true){
 const f=wrap(t/1.85);
 if(pulse){
  const q=new Path2D();q.arc(x,y,12+26*f,0,TAU);g.save();g.globalAlpha*=1-f;
  line(q,'#fff1a9',3.5);line(q,'#c14b26',1.8);g.restore()
 }
 dot(x+1,y+3,12,'#1c362c52');dot(x,y,11.6,cream);dot(x,y,8.5,'#c53e22');dot(x-1,y-1,3,'#fff4ce')
}
function placard(label,x,y,side,k=1,color=ink){
 const w=label.length*13.1*k+32;
 const h=42*k,dx=x+side*27,dy=y-43*k;
 const u=dx+(side===-1?-w:0);
 line([x,y,dx,y-43*k],color,2.15);
 box(u+2,dy-h/2+4,w,h,'#132c2541',8);box(u,dy-h/2,w,h,color,8);
 txt(label,u+w/2,dy+1,23*k,cream)
}
function mapName(str,x,y,size,fg,bg){
 g.font='bold '+size+'px Cambria,serif';g.textAlign='center';g.textBaseline='middle';
 g.lineWidth=4.3;g.strokeStyle=night?'#123d35':bg;g.strokeText(str,x,y);g.fillStyle=night?'#fff0c5':fg;g.fillText(str,x,y)
}
function map({labels=1,pin=1,tag=labels}={}){
 // Keep the city visible throughout the zoom. Interpolating radius in log
 // space keeps the ground moving smoothly over a 18-fold change of scale.
 const a=smooth(t,0,3.74),v=smooth(t,1.45,6.15),R=274*Math.exp(2.887*v);
 const P=cartography(mix(44.6,90.34,a),mix(17,23.72,a),R);
 const [x,y]=P(D);
 if(t>4.32){
  g.save();g.globalAlpha*=labels*smooth(t,4.32,5.7);
  const place=(label,lon,lat,k,fg,bg)=>{const [u,v]=P([lon,lat]);mapName(label,u,v,k,fg,bg)};
  place('India',86.44,23.91,29,'#6d643f','#f1deae');
  place('Bay of Bengal',89.62,20.79,24,'#1d5258','#95c9c5');
  place('Myanmar',94.60,21.76,23,'#6c6340','#eddeb2');
  place('Bangladesh',90.17,24.61,27,'#fff4d2','#156248');
  g.restore()
 }
 if(t<4.7){
  const f=1-smooth(t,3.60,4.30);
  g.save();g.globalAlpha*=labels*f;
  placard('Bangladesh',x,y,1,1);g.restore()
 }
 if(t>4.05){
  const f=smooth(t,4.05,5.62);
  g.save();g.globalAlpha*=tag*f;
  const d=x+31,l=y+31;
  line([x,y,d,l],cream,4);line([x,y,d,l],ink,2);
  box(d+1,l-20,108,51,'#0b332764',7);box(d,l-23,108,51,'#fff4d5',7);txt('Dhaka',d+54,l+4,29,ink);
  g.restore()
 }
 g.save();g.globalAlpha*=pin;locator(x,y);g.restore()
}
function plane(x,y,a){
 at(x,y,1,a,()=>{
  const wings='M15 -4L-10 -35L-18 -35L-8 -4L-8 4L-18 35L-10 35L15 4Z';
  g.save();g.translate(-4,6);path(wings,'#10293856');box(-30,-6,66,13,'#10293842',7);g.restore();
  path(wings,V(-36,32,'#e08429','#efead0','#fdf8df','#e89d3f'),deep,1.3);
  for(let d of [-1,1]){
   box(-6,d*15-2.6,15,5.2,'#163e40',2.6);
   path([-21,3*d,-32,14*d,-38,14*d,-32,2*d],'#0f674d',deep,1)
  }
  path('M-34 0Q-27 -7 10 -7Q32 -8 38 0Q32 8 10 7Q-27 7 -34 0Z',V(-7,7,'#fffdfa','#ffedb9','#b4c0b2'),deep,1.5);
  path([27,-5,31,0,27,5,24,4,27,0,24,-4],ink);
  line([-26,0,-13,0],red,3.5)
 })
}
function flightMap(){
 const f=smooth(t,.94,7.52),bias=.5-.5*cos(PI*f);
 const P=cartography(13.5-23*bias,46+6*sin(PI*f),283,329);
 const open=[],flown=[];
 for(let i=0;i<=112;i++){
  const q=P(route(i/112));open.push(q[0],q[1]);if(i/112<f)flown.push(q[0],q[1])
 }
 const [x,y]=P(route(f));flown.push(x,y);
 line(open,'#fff5cb',6.5);g.setLineDash([7,7]);line(open,'#635D42',2.8);g.setLineDash([]);
 if(flown.length>2)line(flown,night?'#ffc05a':'#b4401c',4.3);
 const [dx,dy]=P(D),[kx,ky]=P(K);
 placard('Dhaka',dx,dy,1,1);placard('Kalamazoo',kx,ky,-1,.95);
 locator(dx,dy,f<.1);locator(kx,ky,f>.86);
 if(t<8.45){
  const [x0,y0]=P(route(f-.002)),[x1,y1]=P(route(f+.002));
  g.save();g.globalAlpha*=(1-smooth(t,7.47,8.4))*smooth(t,0,.52);
  plane(x,y,Math.atan2(y1-y0,x1-x0));g.restore()
 }
 txt('Schematic route',450,651,21,night?'#c6dac7':'#36594a','center','italic')
}

function clouds(x,y,s,opacity=1){
 at(x,y,s,0,()=>{
  let q=random(32);g.globalAlpha*=opacity;
  for(let i=0;i<94;i++){
   const a=q()*232-116,b=(7+q()*16)*(1-Math.abs(a)/120),w=12+27*q();
   dot(a,5-b,w,'#fffbdd42',w*.44)
  }
 })
}
function sky(y=314){
 if(night){
  box(0,0,900,680,V(0,y,'#071e26','#13404a','#b17e58'));
  stars(165);glow(620,70,98,'#fee9a448');dot(620,70,24,'#ffefc8');
  clouds(240,110,.92,.16);clouds(715,136,1.38,.16);return
 }
 box(0,0,900,680,V(0,y,'#6bacbf','#cbe3d8','#fcd79d'));glow(631,112,179,'#ffedbdaa');
 dot(631,112,36,'#fff8cd');clouds(240,110,.92);clouds(715,136,1.38,.66);clouds(430,71,.43)
}
function skyline(y,k=1,shared=false){
 for(let j=0;j<3;j++){
  for(let x=-8;x<935;){
   const w=(13+40*r())*k,h=(34+100*r())*k*(1.35-.34*j),v=y-h;
   const wall=j?pick(['#d49e76','#ad6755','#cbaf86','#e4b67f','#66949a','#d8ceab']):'#719498';
   box(x,v,w,h,night?(j?'#2d4a49':'#365253'):wall);
   box(x+w*.77,v,w*.27,h,'#152c4044');box(x+4,v-9*k,w*.31,9*k,'#515753');
   for(let z=0;z<2;z++)box(x+r()*w,v,.85,-r()*22*k,'#52473d');
   for(let a=v+2;a<y;a+=12*k){
    box(x,a,w,1.1*k,night?'#a4ba984d':'#ffd79a99');
    for(let b=x+1.3*k;b<x+w-4*k;b+=7*k)box(b,a+2*k,4.1*k,6*k,r()<(night?.4:.18)?(night?'#ffd782':'#ffe2a2'):'#2d394898')
   }
   x+=w
  }
  const haze=night?'#0c303641':j===0?'#ffe3ba63':j===1?'#ffe6ae42':'#fff0ca24';
  if(!shared)box(0,0,900,y,haze)
 }
}
function birds(){
 for(let j=0;j<7;j++){
  const x=1050-wrap(p+j*.032+.27)*1250,y=63+sin(4*j)*20+sin(5*p*TAU+j)*6,f=sin(16*p*TAU+j)*6;
  line([x-9,y+f,x-3,y-2,x,y,x+3,y-2,x+9,y+f],'#334548',1.8)
 }
}
function foliage(x,y,R,light=false){
 const pal=night?(light?['#0d2a28','#205040','#436d48','#a69b47']:['#071f1a','#103a31','#285240','#51734a']):light?['#40654b','#5e8846','#95ac44','#d1bc4e']:['#0e372e','#236046','#5a8731','#a1ac42'];
 for(let i=0;i<24;i++){
  let a=r()*TAU,h=R*Math.sqrt(r()),u=x+h*sin(a),v=y+h*cos(a)*.76;
  dot(u,v,R*.34,pal[0],R*.26);
  for(let j=0;j<37;j++){
   let b=r()*TAU,d=R*.35*Math.sqrt(r());
   dot(u+d*sin(b),v+d*cos(b),R*(.026+.072*r()),pal[1+Math.floor(1.63*r()+(cos(b)<-.38?.55:0))],R*(.015+.041*r()),r()*PI)
  }
 }
}

// Each clutch of leaves sways on its own branch, around a stable trunk.
const crowns=[];
function breeze(x,z){
 return sin(t*1.75+x*.016+z)*.55+sin(t*2.51+x*.009+z*.5)*.28+sin(t*.91+z)*.46
}
function crown(x,y,R,j){
 const i=j%8+(night?8:0);
 if(!crowns[i]){
  const old=g,rand=r,leaf=document.createElement('canvas');
  leaf.width=leaf.height=192;
  g=leaf.getContext('2d');r=random(189+823*(i%8));
  try{foliage(96,96,64,i%4===2);crowns[i]=leaf}finally{g=old;r=rand}
 }
 const b=breeze(x,i%8);
 at(x+R*.086*b,y+R*.029*sin(t*2+j),R/64,b*.068,()=>{
  g.drawImage(crowns[i],-96,-96)
 })
}
function tree(x,y,h,i){
 dot(x+28,y,h*.53,'#14372242',h*.062);
 line([x,y,x-4,y-h*.50,x+6,y-h*.91],'#513b27',h*.072);
 line([x-4,y,x-8,y-h*.48,x+3,y-h*.87],'#aa6f3f',h*.014);
 for(let j=0;j<7;j++){
  const u=x+.32*h*sin(j+i),v=y-h*(.73+.16*cos(i+j));
  line([x-4,y-h*.42,(x+u)/2,y-.55*h,u+2*breeze(u,j),v],'#654733',.03*h)
 }
 crown(x,y-h*.91,h*.41,8*i+1);
 crown(x-h*.25,y-h*.74,h*.27,i+3);
 crown(x+h*.29,y-h*.80,h*.25,8*i+6);
 crown(x+h*.09,y-h*1.09,h*.22,i+2)
}
function framing(){
 for(let j=0;j<2;j++)at(j*900,0,j?.88:1,0,()=>{
  if(j)g.scale(-1,1);
  line('M-16 172Q23 46 190 -18','#3e392a',18);
  for(let i=0;i<6;i++)crown(39*i-14,82-28*i,52+15*r(),i+j*2);
  for(let i=0;i<38;i++){
   const x=r()*214,y=101-x*.76+46*r();
   at(x,y-39,.8+.44*r(),-.22+.41*r()+breeze(x,i)*.18,()=>{
    line([0,-4,5,55],'#315838',1.4);
    for(let a=0;a<7;a++)dot(a%2?10:-4,8*a+8,7+5*r(),pick(night?['#28583c','#0d362a','#627a40','#22513a']:['#366736','#194730','#91a83a','#336d39']),3.6,(a%2?.58:2.12)+.15*sin(2*t+a+i))
   })
  }
 })
}
function petals(count=23){
 for(let i=0;i<count;i++){
  let k=wrap(p*(i%2?2:3)+i*.329),a=TAU*k;
  dot((i*139.1)%900+sin(3*a+i)*34,-26+748*k,4.1+2*sin(i),i%3?'#db9b35':'#abbe47',1.9,2*a+i)
 }
}
function pedestrian(x,y,S,i,face=1,phase=0,student=false){
 at(x,y,S,0,()=>{
  g.scale(face,1);
  const skin=['#a86641','#c68655','#85472d','#b47a47'][i%4],k=tones[i%7],swing=sin(phase);
  dot(13,0,27,'#19372a49',5);
  for(let v of [-1,1]){
   const X=v*17*swing,Y=-4-Math.max(0,v*cos(phase))*10;
   line([0,-40,X*.44+3,-22,X,Y],v>0?'#2a4146':'#132936',8);
   line([X-1,Y,X+7,Y+1],'#17232c',5)
  }
  line([3,-64,12,-51,7+14*swing,-37],skin,6.4);
  box(-4,-77,9,14,skin);dot(1,-82,10,skin,12);dot(-1,-88,11,'#25292d',7);dot(-5,-82,5,'#25292d',8);
  path('M-12 -64Q-7 -73 5 -68L10 -63L13 -36L-13 -36Z',k);
  if(i%3===1){
   path('M-11 -41L9 -42L15 -15L-15 -14Z',k);
   path('M7 -90Q-7 -101 -11 -85L-14 -68L-23 -59L-5 -61L9 -65L6 -74L-2 -80L0 -88Z',i%2?'#f4a149':'#b13747')
  }
  if(student){
   box(-19,-67,13,33,deep,5);line([-13,-60,-10,-68,4,-64],'#172c2c',3);
   box(-20,-52,8,11,'#426067',2)
  }
  line([-3,-62,-5,-48,-2-15*swing,-36],skin,6.2);
  line([-3,-62,-4,-52],k,9)
 })
}
function spoke(x,y,R,a){
 dot(x,y,R,'#16282e');dot(x,y,R*.89,'#b4a790');
 for(let j=0;j<24;j++)line([x,y,x+R*.85*cos(a+j*PI/12),y+R*.85*sin(a+j*PI/12)],j%2?'#536565':'#f9eeda',1.3);
 dot(x,y,R*.18,'#153336');dot(x,y,R*.06,cream)
}
function rickshaw(x,y,s,a,j){
 at(x,y,s,0,()=>{
  dot(5,2,161,'#1522245e',15);
  for(let X of [-73,99])spoke(X,-43,42,a);
  line('M-111 -70Q-78 -110 -35 -73M65 -72Q87 -98 121 -82','#d6682e',4);
  line([-73,-43,-2,-44,69,-96,99,-43],'#195348',7);
  line([-73,-43,-17,-95,-2,-44,-73,-43],red,6);
  line([-2,-44,-26,-108,62,-103,-2,-44],'#e5a431',5);
  line([99,-43,61,-112,41,-121],deep,6);
  path('M-109 -100L-125 -161Q-73 -226 -34 -159L-24 -93Z','#185855','#163333',5);
  path('M-130 -161Q-99 -218 -45 -197Q-17 -190 -15 -160Z',V(-199,-161,'#ffd062',['#d84427','#236454','#6d3666'][j]),ink,3);
  line('M-111 -160Q-99 -191 -72 -201Q-49 -191 -40 -160M-72 -201L-72 -160','#ffdf9e80',1.7);
  line([-130,-160,-13,-160],'#efb735',9);
  line([-129,-161,-14,-161],'#fff7b8',1.6);
  for(let i=0;i<9;i++){
   const X=-123+i*13;
   const dx=sin(t*6+i*.7)*1.9-2;line([X,-159,X+dx,-149-i%2*4],i%2?red:cream,3);dot(X+dx,-147-4*(i%2),3,'#e8a63e')
  }
  for(let i=0;i<3;i++){
   const X=-108+i*25;
   for(let j=0;j<6;j++)dot(X+7*sin(j*PI/3),-122+7*cos(j*PI/3),4,i===1?amber:'#ff7851');
   dot(X,-122,4,cream)
  }
  box(-114,-100,94,17,'#b43929',5);box(-115,-95,93,5,amber);
  // The chain drives a crank, with bent knees solving two fixed leg lengths.
  const phase=a*1.32+j*2.5,q=cos(phase),v=sin(phase);
  line([-35,-97,-8,-97],deep,6);line([-70,-36,-2,-35],deep,1.45);line([-70,-50,-2,-53],deep,1.45);
  dot(-2,-44,12,'#283136');dot(-2,-44,8,'#b3b194');
  for(let d of [-1,1]){
   const a=-2+d*q*17,b=-44+d*15*v;
   line([-2,-44,a,b],'#c9c3bd',3);line([a-7,b+3,a+10,b+3],deep,4);
   const dx=a-2+16,dy=b-5+100,L=Math.hypot(dx,dy),h=Math.sqrt(Math.max(0,37*37-L*L*.25));
   const kneeX=-16+dx*.5+h*dy/L,kneeY=-100+dy*.5-h*dx/L;
   line([-16,-100,kneeX,kneeY,a-2,b-5],d<0?'#174554':'#296266',12);
   line([a-5,b-2,a+8,b-1],'#281f1c',5)
  }
  const lean=1.7*sin(2*phase);
  at(lean,0,1,0,()=>{
   line([-20-lean,-101,3,-147],H(-30,8,...[['#b2763f','#efcc83','#ffe5b9'],['#8b3831','#d67147','#fff2b7'],['#25535c','#579385','#b9d89e']][j]),26);
   line([2,-144,7,-158],'#9e5e36',12);
   dot(8,-167,16,'#a86340',18);dot(5,-178,18,'#212831',9);
   path('M20 -168L26 -162L18 -162Z','#a86340');dot(0,-169,4,'#22272c',8);
  dot(20,-166,2.1,deep);dot(2,-164,4,'#ca7f53');line([15,-157,20,-157],'#53342d',1.5);
  line([-8,-181,18,-174],'#b93b2d',6);
  line([7,-145,21,-124,45-lean,-121],'#905337',10);line([5,-146,13,-132],cream,15)
  })
 })
}
function cityBus(x,y,s){
 at(x,y,s,0,()=>{
  dot(0,-1,181,'#1c242857',12);box(-178,-138,356,126,'#c33a2b',14);
  box(-178,-131,356,74,'#f0cd99',9);
  for(let i=0;i<9;i++){
   const x=-169+i*38;
   box(x,-126,34,54,night?V(-128,-68,'#ffe391','#ae6625'):V(-128,-68,'#234050','#5c8580'),3);
   dot(x+14,-96,7,deep);dot(x+14,-81,11,deep,9);line([x+3,-81,x+30,-122],'#b6ede638',8)
  }
  box(-177,-65,354,6,amber);box(-178,-53,356,10,'#196951');
  box(-138,-126,40,109,deep);box(-135,-121,34,73,'#40686b');box(-120,-126,4,108,deep);
  for(let X of [-76,132]){dot(X,-20,25,'#1b2932');dot(X,-20,14,'#bfb09f');dot(X,-20,8,'#41525a');for(let j=0;j<5;j++){const a=t*172/(25*s)+j*TAU/5;dot(X+10*cos(a),-20+10*sin(a),1.7,deep)}}
  if(night){
   path([161,-38,302,-57,302,-8,161,-29],H(160,305,'#ffefb781','#ffdc7700'));
   glow(170,-35,40,'#ffe28dbd')
  }
  box(161,-40,16,11,cream,3);line([170,-119,185,-116,186,-92],deep,3);box(180,-109,12,21,deep,4)
 })
}
function street({depth=0,sign=true}={}){
 // Keep the street entrance on the same clock as the animation itself.
 // Each plane closes the remaining distance at a different apparent speed.
 function planeAt(k){
  g.restore();g.save();
  if(!depth)return;
  g.translate(450,336);g.scale(1+depth*k,1+depth*k);g.translate(-450,-336)
 }
 g.save();planeAt(.055);
 layer('avenue',()=>{
  sky(270);skyline(336,1.35);
  });
 birds();planeAt(.14);
 layer('pavement',()=>{
  box(0,368,900,312,night?V(369,656,'#75644b','#554a34'):V(369,656,'#e6d1a0','#c58655'));
  for(let i=0;i<39;i++)box(i*24,438,24,14,i%2?'#394138':'#ffbd46');
  box(0,452,900,228,night?V(452,680,'#334441','#142526'):V(452,680,'#787167','#564e44'));
  for(let k=0;k<11;k++)box(k*105,515,52,6,cream);
  for(let j=0;j<2200;j++)box(r()*900,458+r()*219,3*r(),1,j%2?'#00111638':'#fff0c933');
  });
 for(let i=0;i<10;i++)tree(101*i-14,378,118+74*r(),i);
 layer(sign?'fixtures':'lampPosts',()=>{
  for(let x of [112,770]){
   line([x,392,x,107,x-68,107],'#2b4541',6);
   box(x-83,104,47,12,deep,4);
   if(night){
    const u=x-60;
    path([u-16,113,u+16,113,u+104,445,u-104,445],V(113,445,'#ffd77e47','#ffe6a511'));
    glow(u,115,68,'#ffe186a6');box(u-18,113,36,4,'#fff1ad',2);
    dot(u,415,106,'#ffd88828',18)
   }
   if(x===112)for(let j=0;j<4;j++)line('M-60 '+(137+7*j)+' Q382 '+(244+8*j)+' 960 '+(121+8*j),'#2638368c',1.55)
  }
  if(!sign)return;
  box(637,179,139,63,ink,5);box(641,183,131,55,'#fff2c8',4);box(643,185,127,51,ink,3);
  txt('Dhaka',707,212,32,cream)
 });

 planeAt(.16);
 // Paint the rear sidewalk stream first where the two cross in projection.
 for(const i of [1,3,5,7,9,0,2,4,6,8]){
  const d=i%2?1:-1;
  pedestrian(wrap(i*.101+t*.044*d)*1000-50,i%2?394:424,.83,i,d,t*4.15+i,i%3===0)
 }
 // Bangladesh drives on the left. Across the median, traffic heads screen right.
 planeAt(.19);
 cityBus(wrap((t*172+918)/1350)*1350-225,494,.87);
 planeAt(.245);
 for(let j=0;j<3;j++){
  const s=[1.49,1.27,1.38][j];
  const x=1260-1935*wrap((t*104+854+j*645)/1935);
  at(x,0,1,0,()=>{g.scale(-1,1);rickshaw(0,613+5*j,s,t*104/(s*42),j)})
 }
 planeAt(.32);framing();petals(8);g.restore()
}


// Side views of an Easy Bike and a locally built open-bed utility vehicle.
function smallVehicle(x,y,dx,color,easy,j){
 at(x,y,dx>0?.84:1.01,0,()=>{
  if(dx<0)g.scale(-1,1);
  const dark='#15272c',s=t*Math.abs(dx)/(11.5*(dx>0?.84:1.01));
  if(night){
   path([46,-21,113,-32,113,0,46,-14],H(46,113,'#ffe9999a','#f8ce5f00'));glow(49,-19,16,'#ffed98cc')
  }
  dot(1,0,70,'#13222688',5);
  function wheel(u){
   dot(u,-11,11.5,dark);dot(u,-11,7,'#b4b296');
   for(let k=0;k<5;k++)dot(u+4*cos(s+k*TAU/5),-11+4*sin(s+k*TAU/5),1.2,deep);
   dot(u,-11,2.2,cream)
  }
  function driver(u){
   at(u,-1,1,0,()=>{
    line([-6,-24,7,-23,11,-14],deep,5);
    box(-10,-43,13,19,j%2?'#dc8134':'#f6d996',4);
    dot(-2,-49,6,'#aa6438',7);dot(-3,-53,7,dark,4);
    line([-2,-39,4,-32,15,-34],'#c38450',4);
    line([-3,-39,1,-35],j%2?'#dc8134':'#f6d996',6)
   })
  }
  if(easy){
   box(-50,-32,63,21,color,4);box(-49,-19,83,7,dark);
   box(-45,-30,31,6,'#5e3526');
   for(let i=0;i<2;i++){
    const u=-40+i*18;box(u,-42,11,16,i?'#e28c56':cream,4);dot(u+4,-47,5,'#a16038',6);dot(u+3,-50,6,dark,4)
   }
   driver(13);
   for(let u of [-49,-10,27])line([u,-60,u,-17],dark,3);
   path('M22 -61Q38 -59 44 -34L32 -32Z','#94cbc8c2',dark,2);
   box(-54,-65,85,8,color,4);box(-52,-63,81,2,'#f0ce73');
   box(-53,-31,43,6,'#f7b342');
   line([-50,-52,-12,-52],cream,2);
   path('M26 -34L45 -35L47 -23L34 -18L20 -18Z',color,dark,2);
   line([37,-27,43,-10],dark,4);dot(44,-30,3,cream);
   wheel(-32);wheel(43)
  }else{
   box(-62,-20,107,8,'#303135');line([24,-14,21,-34,28,-34],dark,3);
   for(let i=0;i<3;i++){
    box(-61+i*20,-42+i%2*4,19,16,i%2?'#a67141':'#c59250',3);
    box(-54+i*20,-41+i%2*4,6,15,'#f5d98777')
   }
   box(-65,-34,69,19,color,2);
   for(let i=0;i<4;i++)box(-64+i*20,-34,3,18,'#532e29aa');
   box(-64,-32,67,3,amber);
   driver(8);box(27,-29,27,14,'#773829',2);box(27,-31,26,6,color,2);
   for(let i=0;i<4;i++)box(31+i*4,-24,2,7,deep);
   line([48,-30,48,-41,53,-41],dark,3);dot(53,-25,3,cream);
   wheel(-42);wheel(42)
  }
 })
}
function road(){
 layer('forecastRoad',()=>{
  box(0,500,900,180,night?'#295739':'#719a48');box(0,510,900,152,night?V(510,665,'#1c2f2f','#303e39','#1b312d'):V(510,665,'#485754','#606765','#394846'));
  for(let i=0;i<2300;i++)box(r()*900,513+r()*146,3*r(),1,i%2?'#00111637':'#fff0c932');
  for(let v of [514,656])box(0,v,900,3,cream);
  for(let j=0;j<19;j++)box(j*53,581,32,3,'#fad372')
 });
 for(let i=0;i<30;i++)crown(i*32,505,14+4*sin(i),i+3);
 const coats=['#bf4436','#167652','#398898','#ad452b','#409786'];
 for(let i=0;i<5;i++){
  smallVehicle(wrap((t*112+119+i*230)/1150)*1150-100,574,112,coats[i],i%2===0,i);
  smallVehicle(1000-wrap((t*89+258+i*237)/1185)*1185,651,-89,coats[(4+i)%5],i%2===1,i)
 }
 for(let i=0;i<26;i++)crown(i*38,682,23+6*sin(i*3),i)
}


function forecast(){
 const {rect,text,circle,sub,green}=A;
 const data=[345,322,287,211,324,314,327,331,329,329,330,329];
 const plot=i=>[86+i*69,450-(data[i]-175)*1.61];
 const shade=night?'#102f28':'#fff5dd',gold=night?'#ffc270':'#ab4f1b',ink=A.ink;
 rect(0,0,900,680,shade);text('Annual crashes',54,53,32,ink,'left',700);
 circle(459,54,7,green);text('Police records',476,54,21,ink);
 circle(685,54,7,gold);text('Forecast',702,54,21,ink);
 rect(533,113,335,334,'#f3c77538',14);
 for(let val=200;val<=350;val+=50){
  const y=450-(val-175)*1.61;
  A.line([[78,y],[867,y]],night?'#e7f5cc42':'#1e52362e',1.4);text(val,63,y,20,sub,'right')
 }
 const f=6+5*smooth(t,.25,4.4);
 for(let i=0;i<12;i++){
  const [x,y]=plot(i),col=i<7?green:gold;
  if(i<=f){
   A.line([[x,y],[x,449]],i<7?(night?'#aecd7740':'#387b5425'):'#bc7c382e',11);
   if(i<f&&i<11){
    const [u,v]=plot(i+1),s=Math.min(1,f-i);
    A.line([[x,y],[x+(u-x)*s,y+(v-y)*s]],i<6?green:gold,4,i<6?[]:[7,6])
   }
   circle(x,y,9,col);circle(x,y,4,shade);text(data[i],x,y+(i===3?28:-28),23,col,'center',700)
  }
  text(2009+i,x,472,19,sub,'center')
 }
 road()
}


function render(g1,t1,a,draw,texture=true){
 g=g1;t=t1;p=t/18;A=a;night=a.night;r=random(25);
 g.save();g.lineCap=g.lineJoin='round';
 try{draw();if(texture)finish()}finally{g.restore()}
}
(window.storyArt ||= {}).origin={
 map:(g,t,a)=>render(g,t,a,map),
 flight:(g,t,a)=>render(g,t,a,flightMap),
 dhaka:(g,t,a)=>render(g,t,a,street),
 forecast:(g,t,a)=>render(g,t,a,forecast)
};
if(window.moves)window.storyArt.motionParts={
 map:(g,t,a,o)=>render(g,t,a,()=>map(o),false),
 street:(g,t,a,o)=>render(g,t,a,()=>street(o),false),
 finish:(g,t,a)=>render(g,t,a,()=>{})
};
})();
