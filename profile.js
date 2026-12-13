(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
// Labels are plain text. Only approved destinations become links.
const routes=['overview','education','experience','research','skills'];
const signDefaults=['Transportation Engineer','Education','Experience','Research Stop','ITS Lab'];
const validData=v=>Array.isArray(v)&&v.length===5&&v.every(o=>typeof o?.heading==='string'&&o.heading.trim());
if(!validData(window.profileContent)){
 document.body.className='';
 document.body.replaceChildren();
 const message=document.createElement('p');message.style.padding='2rem';
 message.textContent='The website content could not be loaded. Keep content.js alongside the other website files.';
 document.body.append(message);throw new Error('Missing content.js')
}
const profile=window.profileContent,settings=window.homeSettings||{};
const asText=value=>String(value??'').trim();
const label=(value,fallback)=>typeof value==='string'&&value.trim()||fallback;
const titles=routes.map((_,i)=>label(settings.navigation?.[i],i?asText(profile[i].heading):'Overview'));
const introText=settings.intro||{},headerText=settings.header||{};
// Settings use seconds. A duration of zero completes that move immediately.
function duration(key,fallback){
 const seconds=settings.timing?.[key];
 return 1000*(Number.isFinite(seconds)&&seconds>=0?seconds:fallback)
}
const timing={intro:duration('intro',1.58),camera:duration('camera',.69),view:duration('view',.62)};
const signFor=i=>asText(profile[i].sign).replace(/\s+/g,' ')||signDefaults[i];
const list=value=>Array.isArray(value)?value:(value?[value]:[]);
const element=(tag,text,cls)=>{
 const n=document.createElement(tag);
 if(cls)n.className=cls;
 if(text!=null)n.textContent=text;
 return n
};
function icon(id){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),use=document.createElementNS(ns,'use');
 use.setAttribute('href','#'+id);svg.setAttribute('aria-hidden','true');svg.append(use);return svg
}
function destination(value){
 const s=asText(value);
 if(!s||/[\x00-\x1f\\]/.test(s))return '';
 if(s.startsWith('#'))return [...routes,'publications'].includes(s.slice(1).toLowerCase())?s.toLowerCase():'';
 if(/^https?:\/\//i.test(s)){try{return new URL(s).href}catch{return ''}}
 if(/^mailto:[^\s@]+@[^\s@]+$/i.test(s))return s;
 if(/^(?:[\w.-][\w .-]*\/)*[\w .-]+\.(?:html?|pdf|docx?|pptx?|xlsx?|png|jpg)(?:[?#][^\s]*)?$/i.test(s)&&!s.split('/').includes('..'))return s;
 return ''
}
// Older content arrays omit journey. Only those entries use inferred chapters.
const isJourney=url=>/^journey\.html(?:[?#]|$)/.test(url);
const references=[
 [/^https?:\/\/(?:www\.)?michigan\.gov\/mdot\/.*\/spr-1774\/?(?:[?#]|$)/i,'work-zones','Report'],
 [/^https?:\/\/(?:www\.)?researchgate\.net\/publication\/379118004(?:[\/_?#]|$)/i,'waterbus','Paper'],
 [/^https?:\/\/(?:www\.)?researchgate\.net\/publication\/368713906(?:[\/_?#]|$)/i,'forecast','Paper'],
 [/^assets\/poster-turbo-roundabout\.pdf(?:[?#]|$)/i,'design','Poster']
];
const referenceFor=url=>references.find(([pattern])=>pattern.test(url));
function chapterFor(title,detail,part){
 if(part===3||part===5){
  if(/\bKalamazoo\b/i.test(title)&&/safety|crossing|pedestrian|cyclist/i.test(title))return 'kalamazoo';
  if(/Michigan work zones|work zone delays|SPR-1774/i.test(title))return 'work-zones';
  if(/waterbus/i.test(title)&&/Dhaka/i.test(title))return 'waterbus';
  if(/crash.*forecast.*Bangladesh/i.test(title))return 'forecast';
  if(/turbo roundabout/i.test(title))return 'design'
 }
 if(part===4){
  if(/^traffic operations and simulation$/i.test(title))return 'design';
  if(/^data analysis and mapping$/i.test(title))return 'kalamazoo';
  if(/^field data collection$/i.test(title))return 'work-zones'
 }
 if(part===0&&/ITS Lab/i.test(title)&&/Western Michigan University|\bWMU\b/i.test(detail))return 'wmu';
 if(part===1||part===2){
  if(/Western Michigan University|\bWMU\b/i.test(title))return part===2&&/teaching assistant|\bTA\b/i.test(detail)?'ta':'wmu';
  if(/Bangladesh University of Engineering (?:and|&) Technology|\bBUET\b/i.test(title))return 'buet';
  if(/Presidency University/i.test(title))return 'teaching';
  if(/\bIndetechs\b/i.test(title))return 'indetechs'
 }
 return ''
}
function linkNode(target){
 const n=element('a');n.href=target;
 if(target==='#publications')n.dataset.papers='';
 else if(target[0]==='#')n.dataset.go=routes.indexOf(target.slice(1));
 else if(!target.startsWith('mailto:')&&!isJourney(target)){n.target='_blank';n.rel='noopener noreferrer'}
 return n
}
function addLink(host,item,index,header=false){
 const text=asText(item?.label),target=destination(item?.target);
 if(!text||!target)return;
 const n=linkNode(target);n.textContent=text;
 const internal=target[0]==='#'||isJourney(target);
 if(header){
  if(target==='#publications')n.id='papers';
  if(/^mailto:/i.test(target)){n.className='contact';n.href='journey.html#contact'}
 }else n.className=!index||host.classList.contains('primary-actions')?'pill':'inline';
 if(!header||!internal){
  const local=internal||n.classList.contains('contact');
  const down=target[0]==='#'&&routes.indexOf(target.slice(1))>0;
  n.append(icon(!local?'up':down?'down':'forward'))
 }
 host.append(n)
}
function sourceLink(target,label,title){
 const button=linkNode(target);button.className='source';
 button.append(label,icon('up'));
 const hint='Open '+label.toLowerCase()+' for '+title+(button.target==='_blank'?' in a new tab':'');
 button.setAttribute('aria-label',hint);button.title=hint;
 return button
}
function record(bold,regular,url,part,journey){
 const ref=referenceFor(url);
 const explicit=journey!==undefined;
 // A blank chapter removes only the Journey link. Its paper, poster or
 // report stays available even if a different chapter is selected.
 const slug=explicit
  ?(typeof journey==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(journey)?journey:'')
  :ref?.[1]||(!url?chapterFor(bold,regular,part):'');
 const separate=url&&(explicit||ref)&&!isJourney(url)&&url[0]!=='#';
 const href=slug?'journey.html#'+slug:separate?'':url;
 const row=element('div',null,'record'),head=element('div',null,'record-heading');
 const name=href?linkNode(href):element('div');
 if(bold)name.append(element('b',bold));
 else name.append(element('small',regular));
 if(href){
  const internal=isJourney(href);
  if(internal){
   const detail=part===4?'View an example in Journey':'View in Journey';
   name.title=detail;name.setAttribute('aria-label',(bold||regular)+'. '+detail)
  }
  name.append(icon(internal||href[0]==='#'?'forward':'up'))
 }
 head.append(name);
 if(separate)head.append(sourceLink(url,ref?.[2]||'Source',bold||regular));
 row.append(head);
 if(bold&&regular)row.append(element('small',regular));
 return row
}
function rowBox(source,title,part,desc){
 const box=element('div',null,part===0?'rows affiliation':'rows');
 box.setAttribute('role','region');box.setAttribute('aria-label',title);
 if(desc)box.append(element('p',desc,'description'));
 for(const item of list(source)){
  const bold=asText(item.bold),regular=asText(item.regular).replace(/(\d{4})\s*[–—]\s*(?=\d{4}\b)/g,'$1 to '),url=destination(item.link);
  if(!bold&&!regular)continue;
  box.append(record(bold,regular,url,part,item.journey))
 }
 return box
}
function displayName(host,text){
 const words=text.split(/\s+/);
 host.replaceChildren();
 words.forEach((word,i)=>{
  if(i){
   host.append(' ');
   if(i===1)host.append(element('br',null,'wide-break'));
   if(i===words.length-1)host.append(element('br',null,'tall-break'))
  }
  host.append(word)
 })
}
function renderProfile(){
 const intro=profile[0],name=asText(intro.heading),role=signFor(0);
 document.title=name+' · '+role;
 displayName($('.name'),label(introText.name,name));
 $('.job').textContent=label(introText.role,role);
 $('.full-name').textContent=label(headerText.name,name);
 $('.monogram').textContent=label(headerText.monogram,'KR');
 $('.journey-link span').textContent=label(headerText.journey,'Journey');
 nav.forEach((item,i)=>item.lastChild.nodeValue=titles[i]);
 const header=$('#headerLinks');header.replaceChildren();
 list(intro.links).slice(2).forEach((link,i)=>addLink(header,link,i,true));
 chapters.forEach((chapter,i)=>{
  const previous=chapter.querySelector('.rows')?.scrollTop||0;
  const papers=i===5,part=papers?profile[3]:profile[i];
  const title=papers?($('#papers')?.textContent||'Publications'):asText(part.heading);
  const panel=document.createDocumentFragment();
  if(i===0){
   panel.append(element('div',role,'eyebrow'));
   const heading=element('h1');
   displayName(heading,title);
   panel.append(heading);
  }else{
   panel.append(element('h2',title));
  }
  chapter.setAttribute('aria-label',i===0?titles[0]:title);
  const desc=!papers&&asText(part.paragraph);
  const box=rowBox(papers?part.publications:part.rows,title,i,desc);
  if(box.childElementCount)panel.append(box);
  const actions=element('div',null,i===0||i===3?'actions primary-actions':'actions');
  if(papers){
   const back=element('button',null,'pill');back.dataset.papers='';
   const arrow=icon('forward');arrow.classList.add('back');
   back.append(arrow,'Back to profile');actions.append(back)
  }else list(part.links).slice(0,i===0?2:undefined).forEach((link,index)=>addLink(actions,link,index));
  if(actions.childElementCount)panel.append(actions);
  chapter.replaceChildren(panel);box.scrollTop=previous
 })
}
const body=document.body,canvas=$('#city'),model=createStreet(canvas,signFor),flow=createFlow();
const slow=matchMedia('(prefers-reduced-motion: reduce)').matches;
body.style.setProperty('--camera-speed',Math.min(1,timing.camera/690));
body.style.setProperty('--view-speed',Math.min(1,timing.view/620));
const chapters=all('section'),nav=all('nav button'),lens=all('[data-camera]'),frame=$('#frame');
const clamp=t=>Math.max(0,Math.min(1,t)),lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t),mixShot=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
let active=0,scrollK=0,clock=0,last=0,full=false,night=new URLSearchParams(location.search).get('night')==='1',paused=slow,overhead=false,tracking=false,publications=false;
let dirty=true,camera,view,state=flow.step(0,0),panX=0,panY=0,magnify=1,held=null,fly=null,opening=true,entering=false;
const gate=$('#gate');
// An internal link goes directly to its destination, even while the city loads.
opening=body.classList.contains('intro');
if(!opening){
 const route=Math.max(0,routeFromURL());
 publications=route===5;
 active=scrollK=publications?3:route;
 gate.hidden=true;gate.inert=true
}
renderProfile();
const standing=matchMedia('(orientation:portrait)');
let portrait=standing.matches,portraitViews=[],portraitPlans=[],controlsY=.388,sectionY=.45;
function fitPortrait(){
 portrait=standing.matches;
 const w=innerWidth,h=innerHeight,unit=Math.min(w/65,h/41.4);
 const safe=Number.parseFloat(getComputedStyle($('.safe')).paddingTop)||0;
 const start=Math.max(47,Math.min(72,w*.122))+safe;
 const span=Math.max(115,Math.min(h*.317,h-433)-safe*.42);
 const room=Math.min(span,h*.34);
 controlsY=(start+room)/h;sectionY=controlsY+Math.max(50,Math.min(73,w*.139))/h;
 body.style.setProperty('--mapY',(h*controlsY)+'px');
 body.style.setProperty('--panelY',(h*sectionY)+'px');
 body.style.setProperty('--barHeight',(start-safe)+'px');
 body.style.setProperty('--windowHeight',h+'px');
 const mid=(start+room*.5)/h;
 function framing(a,v,scale,x,y,lift=0){
  return [a,v,scale/unit,x,y,.5,mid+scale*lift/h]
 }
 const campus=Math.min(w*.048,room/13.8),stop=Math.min(w*.083,room/7.48);
 portraitViews=[
  framing(.34,.673,Math.min(w/58,room/38),-.85,0,1.4),
  framing(.50,.597,campus,-15.4,-16.7,3.4),
  framing(.50,.597,campus,-17.45,16.21,3.4),
  framing(.50,.597,stop,14.4,12.1,1.83),
  framing(.50,.597,campus,16.65,-16.7,2.9)
 ];
 portraitPlans=plans.map((view,i)=>framing(0,1,i===0?Math.min(w/49,room/43):i===3?stop:campus*1.17,view[3],view[4]));
 $('#enter span').textContent=portrait||matchMedia('(pointer:coarse)').matches
  ?label(introText.touchButton,'Enter website')
  :label(introText.button,'Click or scroll to enter')
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.scrollTo(0,0);

// City Block 03 opens on the same live neighborhood as the profile.
let progress=0,keyboardEntry=false,prepared=false,entryRequest=null;
function viewAtStart(){
 const scale=portrait?Math.min(innerWidth*.956/61.73,innerHeight*.01275):Math.min(innerWidth*.78/61.73,innerHeight*.01593);
 return [.612,.486,scale/Math.min(innerWidth/65,innerHeight/41.4),0,0,.5,portrait?.505:.525]
}
function cue(p){
 const phase=(lo,hi)=>{const z=clamp((p-lo)/(hi-lo));return z*z*z*(10-15*z+6*z*z)};
 progress=p;
 body.style.setProperty('--copy',1-phase(0,.235));
 body.style.setProperty('--shade',phase(.30,.773));
 body.style.setProperty('--writing',phase(.548,.865));
 body.style.setProperty('--tools',phase(.653,.98));
 return phase
}
// Interpolate pitch in radians. The apparent height of each roof then eases
// out of zero, even when the camera starts exactly on the vertical axis.
function blend(a,b,t){
 const shot=mixShot(a,b,t);
 shot[1]=Math.cos(lerp(Math.acos(a[1]),Math.acos(b[1]),t));
 return shot
}
function launch(from,to,t){
 const stage=cue(t),move=stage(0,.984),shot=blend(from,to,move);
 shot[0]=lerp(from[0],to[0],stage(.035,.965));
 shot[2]*=1+.088*Math.sin(move*Math.PI);
 shot[5]=lerp(from[5],to[5],stage(.15,.96));
 return shot
}
// All four street-level destinations share Education's yaw and pitch.
// Only the focal point and distance change between these stops.
const streetShot=(zoom,x,y,dx,dy)=>[.50,.597,zoom,x,y,dx,dy];
const shots=[
 [.34,.673,.702,0,0,.713,.526],
 streetShot(1.57,-14.34,-12.8,.672,.605),
 streetShot(1.62,-17.45,16.21,.68,.57),
 streetShot(3.54,15.58,12.10,.731,.61),
 streetShot(1.59,16.65,-16.7,.68,.565)
];
const planShot=(zoom,x,y)=>[0,1,zoom,x,y,.688,.454];
const plans=[
 [0,1,.718,0,0,.691,.438],
 planShot(1.55,-15.4,-16.7),
 planShot(1.72,-17.45,16.21),
 planShot(2.67,15.58,12.10),
 planShot(1.61,16.65,-16.7)
];
// Fit the shelter across the map pane, with room for the controls below it.
function fitStop(){
 const unit=Math.min(innerWidth/65,innerHeight/41.4);
 const scale=Math.min(innerWidth*.0544,innerHeight*.095);
 shots[3][2]=scale/unit;
 // On a wide monitor leave the adjacent fairground outside the right edge.
 shots[3][5]=Math.min(.798,Math.max(.731,1.006-5.05*scale/innerWidth))
}
function target(){
 if(opening)return viewAtStart();
 const list=portrait&&!full?(overhead?portraitPlans:portraitViews):(overhead?plans:shots),p=slow?active:scrollK,i=Math.floor(p),f=ease(clamp((p-i-.066)/.868));
 let q=mixShot(list[i],list[Math.min(4,i+1)],f);
 if(full){
  q[5]=.5;q[6]=overhead?.474:.523;
  q[2]*=magnify*(overhead?1:.94);q[3]+=panX;q[4]+=panY
 }
 return q
}
function finish(){
 entering=false;body.classList.remove('entering','intro');gate.hidden=true;
 window.scrollTo({top:scrollK*limit()/4,behavior:'instant'});sync();
 if(keyboardEntry&&!document.hidden)$('header .brand').focus({preventScroll:true});
}
function enter(immediate=false){
 if(!opening)return;
 if(!prepared){entryRequest=immediate||entryRequest===true;gate.setAttribute('aria-busy','true');return}
 keyboardEntry=!!gate.querySelector('button:focus-visible');
 cancelPointer();cue(0);opening=false;entering=true;body.classList.replace('intro','entering');gate.inert=true;
 if(immediate||slow||!camera||!timing.intro){fly=null;camera=target();finish();return}
 fly={from:camera.slice(),start:performance.now(),duration:timing.intro,launch:true};dirty=true
}
function replay(){
 if(entering||opening)return;
 cancelPointer();resetPan();active=0;publications=false;full=false;scrollK=0;
 window.scrollTo({top:0,behavior:'instant'});opening=true;overhead=false;progress=0;fly=null;camera=viewAtStart();dirty=true;
 body.classList.add('intro');gate.hidden=false;gate.inert=false;updateAddress();sync();greet();$('#enter').focus({preventScroll:true})
}
function resetPan(){panX=panY=0;magnify=1;held=null;canvas.classList.remove('drag');dirty=true}
function startFly(duration=timing.camera){if(!slow&&camera)fly={from:camera.slice(),start:performance.now(),duration};dirty=true}
function switchSize(on){startFly(timing.view);full=on;resetPan();sync()}
function sync(){
 body.classList.toggle("night",night);
 for(const a of all('a[href^="journey.html"]')){
  const dest='journey.html'+(night?'?night=1':'')+a.hash;
  if(a.getAttribute('href')!==dest)a.setAttribute('href',dest)
 }
 const blocked=entering||opening;
 $('.controls').inert=blocked;
 $('header').inert=blocked||full;
 $('nav').inert=blocked||full;
 body.classList.toggle('full',full);
 chapters.forEach((s,i)=>{
  const j=publications?5:active;
  s.classList.toggle('on',i===j);s.classList.toggle('old',i<j);
  s.inert=blocked||full||j!==i
 });
 nav.forEach((b,i)=>{if(i===active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 $('#papers')?.setAttribute('aria-current',publications?'page':'false');
 if(!blocked)updateAddress();
 const chosen=nav[active],pad=chosen.offsetWidth*.12;
 $('#progress').style.left=chosen.offsetLeft+(active?pad:0)+'px';
 $('#progress').style.width=chosen.offsetWidth-2*pad+'px';
 lens.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.camera===Number(overhead))));
 $('#tracking').setAttribute('aria-pressed',tracking);
 for(let b of [$('#theme'),$('#introTheme')]){
  b.querySelector('use').setAttribute('href',night?'#sun':'#moon');
  b.title=night?'Day view':'Night view';b.setAttribute('aria-label',b.title)
 }
 for(let b of [$('#stop'),$('#hold')]){
  b.querySelector('use').setAttribute('href',paused?'#play':'#pause');b.title=paused?'Play traffic':'Pause traffic';b.setAttribute('aria-label',b.title)
 }
 $('#max').hidden=full;$('#restore').hidden=!full;
 $('#note').textContent=full?(portrait||matchMedia('(pointer:coarse)').matches?'Drag to move · Pinch to zoom':'Drag to move · Scroll to zoom · Double-click to reset'):'';
 if(pointer.strength)queueBirds();
 dirty=true
}
const limit=()=>Math.max(1,document.documentElement.scrollHeight-innerHeight);
function go(i){
 if(opening||entering)return;
 let change=active!==i||Math.abs(scrollK-i)>.0001||full;
 if(change)startFly();
 full=false;publications=false;resetPan();active=i;
 window.scrollTo({top:i*limit()/4,behavior:'instant'});scrollK=i;
 sync()
}
function scroll(){
 if(opening||entering||full)return;
 const nextK=4*clamp(window.scrollY/limit()),i=Math.round(nextK);
 if(Math.abs(nextK-scrollK)<.003)return;
 scrollK=nextK;fly=null;dirty=true;
 if(i!==active||publications){active=i;publications=false;sync()}
}
// A stable address for each section, including links opened from the CV.
function routeFromURL(){
 const key=location.hash.substring(1).toLowerCase();
 return key==='publications'?5:routes.indexOf(key)
}
function updateAddress(){
 const hash=opening||entering?'':'#'+(publications?'publications':routes[active]);
 if(hash===location.hash)return;
 try{history.replaceState(null,'',location.href.split('#')[0]+hash)}catch{}
}
function visitRoute(i){
 if(i<0){if(!opening)go(0);return}
 if(opening){
  active=i===5?3:i;publications=i===5;scrollK=active;
  enter(true);return
 }
 if(!entering){
  go(i===5?3:i);
  if(i===5){publications=true;sync()}
 }
}
window.addEventListener('hashchange',()=>visitRoute(routeFromURL()));
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-go],[data-papers]');
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 if(a.hasAttribute('data-go'))go(+a.dataset.go);
 else{publications=!publications;sync()}
});
lens.forEach(b=>b.onclick=()=>{
 const next=b.dataset.camera==='1';
 if(next===overhead)return;
 startFly();overhead=next;resetPan();sync()
});
$('#replay').onclick=replay;
$('#skip').onclick=e=>{e.stopPropagation();enter(true)};
gate.addEventListener('click',e=>{
 if(e.target.closest('.hitArea,.welcome'))enter()
});
let preferredNight=night;
$('#introTheme').onclick=$('#theme').onclick=async()=>{
 const want=preferredNight=!preferredNight;
 const wait=model.requestPalette(want);
 if(wait)await wait;
 if(want!==preferredNight||night===want)return;
 night=want;
 const url=new URL(location.href);
 if(night)url.searchParams.set('night','1');else url.searchParams.delete('night');
 try{history.replaceState(null,'',url)}catch{/* A local viewer may keep the original address. */}
 sync()
};
$('#tracking').onclick=()=>{tracking=!tracking;if(!tracking)clearTracking();sync()};
$('#stop').onclick=$('#hold').onclick=()=>{paused=!paused;sync()};
$('#max').onclick=()=>switchSize(true);$('#restore').onclick=()=>switchSize(false);

// Pointer effects are passive. Only the expanded view accepts drag and zoom.
canvas.addEventListener('pointerdown',e=>{
 if(!full||e.button||!view||!e.isPrimary)return;
 held={x:e.clientX,y:e.clientY,sx:panX,sy:panY,frame:view};canvas.setPointerCapture(e.pointerId)
});
function drop(){held=null;canvas.classList.remove('drag')}
canvas.addEventListener('pointerup',drop);canvas.addEventListener('pointercancel',drop);
canvas.addEventListener('pointermove',e=>{
 if(!held||Math.hypot(e.clientX-held.x,e.clientY-held.y)<3)return;
 fly=null;canvas.classList.add('drag');
 let a=held.frame.unproject(held.x,held.y),b=held.frame.unproject(e.clientX,e.clientY);
 const bound=16;
 panX=Math.max(-bound,Math.min(bound,held.sx+a[0]-b[0]));
 panY=Math.max(-bound,Math.min(bound,held.sy+a[1]-b[1]));dirty=true
});
canvas.addEventListener('dblclick',()=>{if(full){startFly();resetPan();sync()}});
// An overflowing list owns its wheel stream, including at its first and
// last item. Short lists leave the usual map and chapter gestures intact.
const overflowing=box=>box&&box.scrollHeight>box.clientHeight+1;
const scrollRegions=()=>all('section>.rows,section>.description');
function listAt(target){
 if(opening||entering||full||!target.closest)return null;
 const box=target.closest('section.on>.rows,section.on>.description');
 return overflowing(box)?box:null
}
function updateLists(){
 for(const box of scrollRegions()){
  if(overflowing(box))box.setAttribute('tabindex','0');
  else box.removeAttribute('tabindex')
 }
}
const watchList=new ResizeObserver(updateLists);
function observeLists(){
 watchList.disconnect();
 for(const box of scrollRegions()){
  watchList.observe(box);
  for(const row of box.children)watchList.observe(row)
 }
 updateLists()
}
observeLists();
// A swipe changes one section. Inside an overflowing panel the browser
// handles the entire gesture, including its momentum and boundary effects.
let swipe=null,pinch=null;
const separation=touches=>Math.hypot(touches[1].clientX-touches[0].clientX,touches[1].clientY-touches[0].clientY);
window.addEventListener('touchstart',e=>{
 swipe=null;
 if(full&&e.touches.length===2&&e.target===canvas){
  drop();pinch={initial:separation(e.touches),zoom:magnify};return
 }
 if(full||entering||e.touches.length!==1||listAt(e.target)||e.target.closest('button,a,.controls,nav,header,.mast'))return;
 const touch=e.touches[0];swipe={x:touch.clientX,y:touch.clientY}
},{passive:true});
window.addEventListener('touchmove',e=>{
 if(pinch&&full&&e.touches.length===2){
  magnify=Math.max(.82,Math.min(2.15,pinch.zoom*separation(e.touches)/Math.max(pinch.initial,1)));
  dirty=true;fly=null;
 }
},{passive:true});
window.addEventListener('touchend',e=>{
 if(e.touches.length<2)pinch=null;
 const start=swipe;swipe=null;
 if(!start||full||e.touches.length||entering)return;
 const touch=e.changedTouches[0],x=start.x-touch.clientX,y=start.y-touch.clientY;
 if(Math.max(Math.abs(x),Math.abs(y))<31)return;
 const direction=Math.sign(Math.abs(x)>Math.abs(y)?x:y);
 if(opening){if(direction>0)enter()}else advance(direction)
},{passive:true});
window.addEventListener('touchcancel',()=>{swipe=pinch=null;drop()},{passive:true});
// Convert a wheel detent or one continuous trackpad swipe into a single move.
// Ignore the decaying tail of a swipe, including one that started on the intro.
let wheelTime=-Infinity,wheelDir=0,wheelSum=0,wheelLocked=false,stepped=-Infinity;
function advance(dir){go(active===4&&dir>0?0:Math.max(0,Math.min(4,active+dir)))}
window.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey||!e.deltaY)return;
 if(listAt(e.target))return;
 e.preventDefault();
 const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
 if(full){
  fly=null;magnify=Math.min(2.15,Math.max(overhead?.93:.87,magnify*Math.exp(-dy*.00118)));
  dirty=true;return
 }
 const now=performance.now(),dir=Math.sign(dy),turn=dir!==wheelDir,gap=now-wheelTime;
 if(gap>155||turn){wheelSum=0;wheelLocked=false}
 wheelTime=now;wheelDir=dir;wheelSum+=Math.abs(dy);
 if(entering){wheelLocked=true;stepped=now;return}
 if(wheelLocked||wheelSum<8)return;
 if(!turn&&now-stepped<328)return;
 wheelLocked=true;stepped=now;
 if(opening){if(dir>0)enter();return}
 advance(dir)
},{passive:false});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const button=e.target.closest('button,a');
 if(entering){if(e.key==='Escape'){camera=target();fly=null;finish()}return}
 if(opening){
  if(e.key==='Escape'){enter(true);return}
  if(button&&(e.key==='Enter'||e.key===' '))return;
  if(['Enter',' ','ArrowDown','ArrowRight','PageDown'].includes(e.key)){e.preventDefault();enter()}
  return
 }
 if(e.key==='Escape'){if(full)switchSize(false);else if(publications){publications=false;sync()}return}
 const inside=listAt(e.target);
 if(inside&&['ArrowUp','ArrowDown','Home','End','PageUp','PageDown',' '].includes(e.key)){
  e.preventDefault();
  const step=Math.round(inside.clientHeight*.85);
  const distances={ArrowUp:-44,ArrowDown:44,Home:-inside.scrollHeight,End:inside.scrollHeight,PageUp:-step,PageDown:step,' ':e.shiftKey?-step:step};
  inside.scrollBy({top:distances[e.key],behavior:slow?'instant':'smooth'});
  return
 }
 if(full||button&&e.key===' ')return;
 if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:4);return}
 if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','PageDown','PageUp',' '].includes(e.key)){
  e.preventDefault();
  if(!e.repeat)advance(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)||e.shiftKey?-1:1)
 }
});
function resize(){
 fitPortrait();fitStop();model.resize(innerWidth,innerHeight);resizeEffects();
 if(!entering){fly=null;camera=target()}
 if(!opening&&!entering)window.scrollTo({top:scrollK*limit()/4,behavior:'instant'});
 sync()
}
window.addEventListener('scroll',scroll,{passive:true});let pendingSize=0;
window.addEventListener('resize',()=>{
 if(!pendingSize)pendingSize=requestAnimationFrame(()=>{pendingSize=0;resize()})
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelPointer()});

// Each road user retains the same identifier through a turn, a stop and a camera change.
function createTracker(){
 const seen=new Map(),now=new Map();
 function observe(list){
  now.clear();
  for(const v of list){now.set(v.id,v.kind);seen.set(v.id,v.kind)}
 }
 function reset(){seen.clear();now.clear()}
 return {observe,reset,seen,now}
}
const tracker=createTracker(),tags=new Map(),totals=$('#totals');
const kinds={car:['Vehicle','#ffbd73'],bus:['Bus','#ffe369'],walk:['Pedestrian','#cbff72'],bike:['Cyclist','#80f4ea']};
const group=k=>k==='suv'?'car':k;
const lines=all('.counterLine').map(row=>{
 const kind=row.dataset.kind;
 row.style.setProperty('--tone',kinds[kind][1]);
 return {kind,fields:row.querySelectorAll('b')}
});
function report(){
 const tally=m=>{const o={car:0,bus:0,walk:0,bike:0};for(const k of m.values())o[group(k)]++;return o};
 const current=tally(tracker.now),seen=tally(tracker.seen);
 for(const {kind,fields} of lines){
  const n=String(current[kind]),s=String(seen[kind]);
  if(fields[0].textContent!==n)fields[0].textContent=n;
  if(fields[1].textContent!==s)fields[1].textContent=s
 }
}

// Count every subject. Keep the small set of full captions separate from
// the IDs already tracked, so an uncaptioned car keeps its place in line.
const captioned=new Set(),waiting=new Map(),marks=new Map();
let lastSwap=-Infinity;
function forgetDisplay(){
 frame.replaceChildren();tags.clear();marks.clear();waiting.clear();lastSwap=-Infinity
}
function motor(v){return v.kind==='car'||v.kind==='suv'||v.kind==='bus'}
// A brief, unobtrusive registration dot covers a short sighting, even if
// the visitor changes cameras or pauses before a free caption is available.
function markFirst(s){
 const id=s.v.id,el=document.createElement('i');
 el.className='sample';el.dataset.id=id;
 el.style.background=kinds[group(s.v.kind)][1];frame.appendChild(el);marks.set(id,el);
 setTimeout(()=>{el.remove();if(marks.get(id)===el)marks.delete(id)},660)
}
function selectSubjects(subjects,W,H,x0,y0,x1,y1){
 const limit=full?7:5;
 const quota={car:full?5:3,bus:1,walk:2,bike:1};
 const selected=new Map(),count={car:0,bus:0,walk:0,bike:0};
 const add=s=>{selected.set(s.v.id,s);count[s.kind]++};
 const fresh=[],remaining=[];
 for(const s of subjects){
  const {v,box}=s,kind=group(v.kind);
  const prior=tags.get(v.id);
  s.kind=kind;
  if(!waiting.has(v.id))waiting.set(v.id,clock);
  const x=(box.l+box.r)*.5,y=(box.t+box.b)*.5;
  const distance=Math.hypot(x-W*((full||portrait)?.5:.69),y-H*(portrait&&!full?controlsY*.58:.46))/Math.min(W,H);
  // A moving vehicle about to leave gets precedence over a queued one.
  let left=Infinity;
  if(motor(v)&&v.speed>.1){
   const [a,b]=view.proj(v.x,v.y),[c,d]=view.proj(v.x+Math.cos(v.a)*v.speed,v.y+Math.sin(v.a)*v.speed);
   const vx=c-a,vy=d-b;
   if(Math.abs(vx)>.1)left=Math.min(left,((vx>0?x1:x0)-x)/vx);
   if(Math.abs(vy)>.1)left=Math.min(left,((vy>0?y1:y0)-y)/vy)
  }
  s.urgent=left<.95&&motor(v);
  s.score=(motor(v)?90:0)+(s.urgent?200:0)+(kind==='bus'?39:0)
    +Math.min(42,35/Math.max(.42,left))+(clock-waiting.get(v.id))*4-distance*40;
  if(prior&&selected.size<limit&&count[kind]<quota[kind]){
   s.since=prior.since;add(s)
  }else (captioned.has(v.id)?remaining:fresh).push(s)
 }
 for(const id of waiting.keys())if(!tracker.now.has(id))waiting.delete(id);
 fresh.sort((a,b)=>b.score-a.score);
 // Keep a pedestrian or cyclist in the mix. Stagger replacements instead
 // of redrawing all five labels together on every frame.
 for(const s of fresh){
  const kind=s.kind;
  if(selected.size<limit&&count[kind]<quota[kind]){add(s);continue}
  const urgent=s.urgent,vehicle=motor(s.v);
  if(clock-lastSwap<(urgent?.20:vehicle?.43:.85))continue;
  let oldest=null;
  for(const q of selected.values()){
   if(q.since===undefined)continue;
   if(count[kind]>=quota[kind]&&q.kind!==kind)continue;
   if(vehicle&&!motor(q.v)&&count.walk+count.bike<=1)continue;
   if(!vehicle&&motor(q.v)&&count.walk+count.bike>=1)continue;
   if(clock-q.since<(urgent?.46:vehicle?1.37:2.65))continue;
   if(!oldest||q.since<oldest.since||q.since===oldest.since&&q.score<oldest.score)oldest=q
  }
  if(!oldest)continue;
  count[oldest.kind]--;selected.delete(oldest.v.id);add(s);lastSwap=clock
 }
 // After every first turn, fill vacancies with the nearest crosswalk
 // traffic. No timer churn is needed when only the same queue remains.
 remaining.sort((a,b)=>b.score-a.score);
 for(const s of remaining)if(selected.size<limit&&count[s.kind]<quota[s.kind])add(s);
 for(const [id,tag] of tags)if(!selected.has(id)){tag.b.remove();tags.delete(id)}
 for(const [id,mark] of marks)if(!tracker.now.has(id)||selected.has(id)){mark.remove();marks.delete(id)}
 for(const s of subjects){
  const id=s.v.id;
  if(s.first&&motor(s.v)&&!selected.has(id))markFirst(s);
  const m=marks.get(id);
  if(m){
   const x=(s.box.l+s.box.r)*.5,y=(s.box.t+s.box.b)*.5;
   m.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)'
  }
 }
 return [...selected.values()]
}
function clearTracking(){
 tracker.reset();captioned.clear();forgetDisplay();report();totals.hidden=true;
 model.clearPaths()
}
function tagFor(v){
 const kind=group(v.kind),[name,tone]=kinds[kind];
 if(tags.has(v.id))return tags.get(v.id);
 const b=document.createElement('div'),caption=document.createElement('span'),leader=document.createElement('i');
 b.className='tag';b.dataset.kind=kind;b.dataset.id=String(v.id);caption.textContent=name;
 b.style.setProperty('--tone',tone);b.style.setProperty('--edge',tone+'98');
 b.append(leader,caption);frame.appendChild(b);
 const item={b,caption,leader,slot:0,since:clock};tags.set(v.id,item);captioned.add(v.id);return item
}
// Use the rendered font's widths for collision checks on proportional captions.
const textMeter=document.createElement('canvas').getContext('2d'),labelWidths={};
const labelFace=getComputedStyle(body).fontFamily;
let measuredSize=0;
function annotate(){
 if(!tracking||opening||entering){
  if(tags.size||marks.size)forgetDisplay();
  totals.hidden=true;return
 }
 totals.hidden=false;
 const W=innerWidth,H=innerHeight,px=Math.max(9,Math.min(13,W*.00683)),lh=Math.ceil(px*1.5);
 if(measuredSize!==px){
  measuredSize=px;
  textMeter.font='600 '+px+'px '+labelFace;
  for(const [key,[word]] of Object.entries(kinds))labelWidths[key]=Math.ceil(textMeter.measureText(word).width+.72*px)
 }
 const x0=full||portrait?2:W*.415,y0=full?2:portrait?H*.07:H*.081,x1=W-2,y1=full?H-2:portrait?H*controlsY:H*.90;
 const obstacles=[],ink=[];
 const block=el=>{const {left:l,top:t,right:r,bottom:b}=el.getBoundingClientRect();obstacles.push({l,t,r,b})};
 block(totals);block($('.controls'));
 if(full)block($('#note'));
 const avoid=[...obstacles];
 for(const corners of view.landmarks.values()){
  const pts=corners.map(p=>view.proj(...p)),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  avoid.push({l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys)})
 }
 for(const [x,y] of [[7.16,4.37],[-4.37,7.16],[-7.16,-4.37],[4.37,-7.16]]){
  const [sx,sy]=view.proj(x,y,4.17),u=view.unit;
  avoid.push({l:sx-.54*u,r:sx+.54*u,t:sy-1.12*u,b:sy+1.12*u})
 }
 // Clip only to the part of the map actually shown. A bus entering the frame
 // is eligible as soon as a piece of its body appears.
 const subjects=[];
 for(const o of view.objs){
  if(o.covered)continue;
  const w=Math.max(13,o.w),h=Math.max(16,o.h);
  const l=Math.max(x0,o.x-w/2),t=Math.max(y0,o.y-h/2),r=Math.min(x1,o.x+w/2),b=Math.min(y1,o.y+h/2);
  if(r-l<2||b-t<2||obstacles.some(a=>l>=a.l&&r<=a.r&&t>=a.t&&b<=a.b))continue;
  const box={l,r,t,b};avoid.push(box);subjects.push({v:o.v,box,first:!tracker.seen.has(o.v.id)})
 }
 tracker.observe(subjects.map(s=>s.v));report();
 const shown=selectSubjects(subjects,W,H,x0,y0,x1,y1);
 // Reuse positions wherever possible, keeping captions clear of signs and controls.
 const cost=(rect,list)=>{
  let area=0;
  for(const a of list){
   const x=Math.min(rect.r+2,a.r)-Math.max(rect.l-2,a.l);
   if(x>0)area+=x*Math.max(0,Math.min(rect.b+2,a.b)-Math.max(rect.t-2,a.t))
  }
  return area
 };
 shown.sort((a,b)=>a.v.id-b.v.id);
 for(const {v,box:{l,r,t,b}} of shown){
  const tag=tagFor(v),node=tag.b,w=r-l,h=b-t;
  const lw=labelWidths[group(v.kind)],x=(l+r)/2,y=(t+b)/2;
  const options=[[x-lw/2,t-lh-2],[x-lw/2,b+2],[r+3,y-lh/2],[l-lw-3,y-lh/2],
    [l,t-lh-2],[r-lw,t-lh-2],[l,b+2],[r-lw,b+2]];
  let best=Infinity,bounds,slot=0;
  for(let j=0;j<28;j++){
   let [ax,ay]=options[j]||[x-lw*.5+Math.cos(j*2.4)*(lw*.55+13+j*1.95),y-lh*.5+Math.sin(j*2.4)*(lh*.65+13+j*2.15)];
   const left=Math.round(Math.max(x0,Math.min(x1-lw,ax))),top=Math.round(Math.max(y0,Math.min(y1-lh,ay)));
   const rect={l:left,t:top,r:left+lw,b:top+lh};
   const score=cost(rect,ink)*18+cost(rect,obstacles)*23+cost(rect,avoid)*.6+
    Math.hypot(left-ax,top-ay)+j*.72+(j===tag.slot?-9:0)+(j>=8?23:0);
   if(score<best){slot=j;best=score;bounds=rect}
   if(j===7&&best<=6)break
  }
  ink.push(bounds);tag.slot=slot;
  node.style.transform='translate3d('+l.toFixed(2)+'px,'+t.toFixed(2)+'px,0)';
  node.style.width=w.toFixed(2)+'px';node.style.height=h.toFixed(2)+'px';
  tag.caption.style.transform='translate('+(bounds.l-l).toFixed(2)+'px,'+(bounds.t-t).toFixed(2)+'px)';
  const ax=Math.max(bounds.l,Math.min(bounds.r,x)),ay=Math.max(bounds.t,Math.min(bounds.b,y));
  const bx=Math.max(l,Math.min(r,ax)),by=Math.max(t,Math.min(b,ay)),dist=Math.hypot(ax-bx,ay-by);
  tag.leader.hidden=dist<5;
  if(dist>=5){
    tag.leader.style.width=dist+'px';
    tag.leader.style.transform='translate('+(bx-l)+'px,'+(by-t)+'px) rotate('+Math.atan2(ay-by,ax-bx)+'rad)'
  }
 }

}

// The three swifts have their own transparent layer. Input updates the
// target only. Flying over the map never invalidates the city or its clocks.
const pad=$('#effects'), pen=pad.getContext('2d');
const pointer={tx:0,ty:0,x:0,y:0,over:false,strength:0};
let birdFrame=0,birdTime=0,lastBird=0,touchUntil=0;
function resizeEffects(){
 const ratio=canvas.width/innerWidth;
 if(pad.width!==canvas.width||pad.height!==canvas.height){
  pad.width=canvas.width;pad.height=canvas.height
 }
 pen.setTransform(ratio,0,0,ratio,0,0);
 cancelPointer()
}
function clearBirds(){
 for(const b of birds){
  const r=b.radius;
  if(r)pen.clearRect(b.x-r,b.y-r,2*r,2*r)
 }
}
function cancelPointer(){
 if(birdFrame)cancelAnimationFrame(birdFrame);
 birdFrame=lastBird=touchUntil=0;
 pointer.over=false;pointer.strength=0;
 clearBirds();birds.length=0
}
function queueBirds(){
 if(!birdFrame)birdFrame=requestAnimationFrame(birdLoop)
}
function steer(e){
 const p=pointer,touch=e.pointerType==='touch';
 if(!e.isPrimary||entering||held||!view||!(opening?e.target.closest('.hitArea'):e.target===canvas)){
  if(p.over)leaveMap();
  return
 }
 touchUntil=touch?performance.now()+1150:0;
 p.tx=e.clientX;p.ty=e.clientY;
 if(!p.strength){p.x=p.tx;p.y=p.ty}
 p.over=true;queueBirds()
}
function leaveMap(){
 if(!pointer.over)return;
 pointer.over=false;touchUntil=0;queueBirds()
}
window.addEventListener('pointermove',steer,{passive:true});
window.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&!full)steer(e)
},{passive:true});
window.addEventListener('pointercancel',leaveMap);
document.documentElement.addEventListener('pointerleave',e=>{
 if(!touchUntil||e.pointerType!=='touch')leaveMap()
});
window.addEventListener('blur',cancelPointer);
canvas.addEventListener('pointerdown',()=>{if(full)leaveMap()});
function birdLoop(now){
 birdFrame=0;
 if(!view||entering||document.hidden){cancelPointer();return}
 if(lastBird&&now-lastBird<7.4){queueBirds();return}
 const p=pointer,dt=lastBird?Math.min(.05,Math.max(0,(now-lastBird)*.001)):1/60;
 lastBird=now;
 if(touchUntil&&now>=touchUntil){p.over=false;touchUntil=0}
 const visible=p.over&&!held;
 p.strength=lerp(p.strength,+visible,slow?1:1-Math.exp(-dt*(visible?17:9)));
 if(!visible&&p.strength<.005){cancelPointer();return}
 const chase=slow||paused?1:1-Math.exp(-dt*13);
 p.x=lerp(p.x,p.tx,chase);p.y=lerp(p.y,p.ty,chase);
 if(!slow&&!paused)birdTime+=dt;
 paintBirds(dt);
 if(!paused&&!slow||touchUntil||Math.abs(p.strength-Number(visible))>.001)queueBirds();
 else lastBird=0
}
const circle=(x,y,r,fill,stroke,l=1)=>{
 pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);
 if(fill){pen.fillStyle=fill;pen.fill()}
 if(stroke){pen.strokeStyle=stroke;pen.lineWidth=l;pen.stroke()}
};
function ink(points,color,width=1){
 pen.strokeStyle=color;pen.lineWidth=width;pen.beginPath();
 points.forEach(([x,y],i)=>i?pen.lineTo(x,y):pen.moveTo(x,y));pen.stroke()
}
// Each swift follows its own curving flight path, with hinged wings and a forked tail.
const birds=[];
function swifts(p,t,dt){
 const s=Math.max(1.14,Math.min(1.86,view.unit*.084));
 const count=3;
 for(let i=0;i<count;i++){
  const theta=i*Math.PI*2/count+t*.92+.16*Math.sin(i+t*.72),orbit=(37+i*10)*s;
  const tx=p.x+Math.cos(theta)*orbit,ty=p.y+Math.sin(theta)*orbit*.59+12*Math.cos(theta*1.9+i);
  let b=birds[i];
  if(!b)b=birds[i]={x:tx,y:ty,heading:theta+Math.PI*.5};
  const dx=tx-b.x,dy=ty-b.y;
  // Exponential follow avoids circling a stale target or overshooting
  // after a missed frame. Heading is independent of the wing beat.
  if(!slow&&!paused){
   const step=1-Math.exp(-dt*(7.8-i*.64));
   if(Math.abs(dx)+Math.abs(dy)>.12){
    const diff=Math.atan2(dy,dx)-b.heading;
    b.heading+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-12*dt))
   }
   b.x+=dx*step;b.y+=dy*step
  }else{b.x=tx;b.y=ty;b.heading=theta+Math.PI*.5}
  b.radius=Math.ceil(s*44)+3;
  const sz=s*(.85+.077*(i%4)),wing=Math.sin(t*(10.6+.57*i)+i*4.3);
  const flex=.5+.47*wing;
  for(let shadow of [true,false]){
   pen.save();pen.translate(b.x+(shadow?17*s:0),b.y+(shadow?25*s:0));pen.rotate(b.heading);pen.scale(sz,sz);
   if(shadow)pen.globalAlpha*=night?.17:.28;
   const outline=shadow?'#0b1911':(night?'#ecdaaa':'#1b3935'),breast=shadow?outline:'#fff8db';
   for(const side of [-1,1]){
    pen.save();pen.scale(1,side);const span=6+flex*9.7;
    pen.beginPath();pen.moveTo(4,0);pen.quadraticCurveTo(6,6+wing*2,1+wing*2,span*.7);
    pen.lineTo(-5+wing*2,span);pen.quadraticCurveTo(-1,span*.47,-4,.8);
    pen.closePath();pen.fillStyle=outline;pen.fill();
    if(!shadow){
     pen.fillStyle=side===1?'#efe4cc':'#fffbed';pen.beginPath();pen.moveTo(4,.6);pen.quadraticCurveTo(5,span*.36,1+wing,span*.7);pen.lineTo(-3,1);pen.fill()
    }
    pen.restore()
   }
   pen.beginPath();pen.moveTo(-3,0);pen.lineTo(-11,-4);pen.lineTo(-8,0);pen.lineTo(-11,4);pen.closePath();pen.fillStyle=outline;pen.fill();
   pen.beginPath();pen.ellipse(0,0,6.3,2.16,0,0,Math.PI*2);pen.fillStyle=breast;pen.fill();pen.strokeStyle=outline;pen.lineWidth=.8;pen.stroke();
   circle(5,0,1.98,outline);ink([[6.3,0],[8.5,0]],shadow?outline:'#e4a747',1.3);pen.restore()
  }
 }
}
function paintBirds(dt){
 clearBirds();
 pen.save();pen.lineJoin=pen.lineCap='round';pen.globalAlpha=pointer.strength;
 swifts(pointer,birdTime,dt);
 pen.restore()
}
// Map links use each roof's projected corners, including after a camera change.
const roofNav=$('#roofLinks'),roofs=['buet','indetechs','kalamazoo','wmu'].map((key,j)=>{
 const a=element('a');a.href='journey.html#'+key;
 a.setAttribute('aria-label',titles[j+1]+' in the journey');a.hidden=true;
 roofNav.append(a);return a
});
let roofKey='';
function syncRoofs(){
 const hide=opening||entering||full||portrait||!!fly;
 roofNav.hidden=hide;if(hide){roofKey='';return}
 const key=camera.join('|')+innerWidth+'x'+innerHeight+roofs.map((_,i)=>signFor(i+1)).join();
 if(key===roofKey)return;roofKey=key;
 roofs.forEach((a,i)=>{
  const pts=view.landmarks.get(signFor(i+1));a.hidden=true;
  if(!pts)return;
  const [[x,y],[r,s],[u,v]]=pts.map(p=>view.proj(...p));
  const w=Math.hypot(r-x,s-y),h=Math.hypot(u-x,v-y);
  if(w<10||h<4||x<innerWidth*.394||r>innerWidth+6||y<innerHeight*.09||s>innerHeight*.84)return;
  a.hidden=false;a.style.left=x+'px';a.style.top=y+'px';a.style.width=w+'px';a.style.height=h+'px';
  a.style.transform='matrix('+[(r-x)/w,(s-y)/w,(u-x)/h,(v-y)/h,0,0].join()+')'
 })
}
function loop(now){
 requestAnimationFrame(loop);
 let delta=Math.min(.086,(now-last)*.001);
 // Ignore duplicate high-refresh calls without skipping 60 Hz frames.
 if(!dirty&&paused||last&&delta<.014)return;
 last=now;dirty=false;
 const end=target();
 if(!camera||slow||opening)camera=end;
 else if(fly){
  // Pause the camera across long stalls (e.g. the first GPU upload).
  const gap=now-(fly.stamp??fly.start);
  if(gap>42)fly.start+=gap-42;
  fly.stamp=now;
  const t=fly.duration?clamp((now-fly.start)/fly.duration):1,w=ease(t);
  camera=fly.launch?launch(fly.from,end,t):blend(fly.from,end,w);
  if(t>=1){let launch=fly.launch;fly=null;if(launch)finish()}
  else dirty=true
 }else camera=camera.map((start,i)=>{
  const next=lerp(start,end[i],1-Math.exp(-delta*(held?36:11)));
  if(Math.abs(next-end[i])<.00035)return end[i];
  dirty=true;return next
 });
 if(!paused){clock+=delta;state=flow.step(delta,0)}

 const [a,v,zoom,x,y,dx,dy]=camera;
 const motion=(opening||entering)?{p:progress}:null;
 const pose={a,v,zoom,x,y,dx,dy,portrait:portrait&&!full,moving:!!fly||!!held||dirty,
  clip:portrait&&!full&&!opening&&(!entering||progress>=.775)?controlsY+.065:1};
 view=model.draw(state,pose,night?'night':'day',tracking&&!opening&&!entering,clock,motion);
 syncRoofs();
 annotate()
}
function grain(){
 const t=document.createElement('canvas');t.width=t.height=180;let g=t.getContext('2d'),a=g.createImageData(180,180);
 for(let j=0;j<a.data.length;j+=4){a.data[j]=a.data[j+1]=a.data[j+2]=Math.random()*191+32;a.data[j+3]=130}
 g.putImageData(a,0,0);let speck='url('+t.toDataURL()+')';$('#grain').style.backgroundImage=speck;body.style.setProperty('--speck',speck)
}
grain();resize();
// Keep the short rise and fade visible even on a cold start. Limit the
// progress of each animation frame if the renderer was waiting on the GPU.
function paceIntro(...nodes){
 if(slow||!opening||!gate.getAnimations)return;
 const moves=nodes.flatMap(n=>n.getAnimations()).filter(a=>a.animationName==='greet'||a.animationName==='arrive');
 if(!moves.length)return;
 let elapsed=0,lastFrame=performance.now();
 const duration=Math.max(...moves.map(a=>a.effect.getComputedTiming().endTime));
 for(const motion of moves){motion.pause();motion.currentTime=0}
 function play(time){
  if(!opening&&!entering)return;
  elapsed+=Math.min(38,Math.max(0,time-lastFrame));lastFrame=time;
  for(const motion of moves)motion.currentTime=elapsed;
  if(elapsed<duration)requestAnimationFrame(play);
  else for(const motion of moves)motion.finish()
 }
 requestAnimationFrame(play)
}
function greet(){
 body.classList.add('greeted');
 paceIntro($('.guide'),$('.entry'),canvas)
}
if(opening)requestAnimationFrame(()=>requestAnimationFrame(greet));
model.prepare(night).then(()=>{
 prepared=true;gate.removeAttribute('aria-busy');
 camera=target();body.classList.add('ready');
 if(body.classList.contains('greeted'))paceIntro(canvas);
 requestAnimationFrame(now=>{
  loop(now);
  if(entryRequest!==null&&opening)enter(entryRequest)
 })
});
})();

