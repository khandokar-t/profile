/* Illustration keys and native durations stay fixed when the copy changes. */
(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const plain=value=>typeof value==='string'?value.trim():'';
const list=value=>Array.isArray(value)?value:[];
const profile=window.profileContent?.[0]||{};
const content=window.journeyContent||{},header=content.header||{};
const name=plain(profile.heading)||plain(content.chapters?.[0]?.title);
function mailbox(value){
 const address=plain(value).replace(/^mailto:/i,'');
 return /^[^\s@?#,&<>:]+@[^\s@?#,&<>:]+$/u.test(address)?address:''
}
const homeEmail=list(profile.links).map(item=>plain(item?.target)).find(href=>/^mailto:/i.test(href)&&mailbox(href));
const emailAddress=mailbox(content.email)||mailbox(homeEmail);
const {origin,water,field,lesson,academic,safety}=window.storyArt;
const shot=(key,duration,draw,still=3)=>({key,duration,draw,still});
const choice=(key,group,letter)=>{
 const opt=options[group]['ABCDE'.indexOf(letter)];
 return shot(key,opt.duration,opt.draw,opt.preview)
};
const spanning=window.channelMoves.find(move=>move.label==='Spanning the channel');
const wheel=window.moves.wheel;
const filmLength=i=>safety.segments[i].reduce((s,p)=>s+p.duration,0);
const films={
 'dhaka':[
  shot('Bangladesh',8,origin.map,6.8),
  shot('Dhaka',Infinity,origin.dhaka)
 ],
 'buet':[
  choice('Truss bridge','buet','C')
 ],
 'forecast':[
  shot('Annual crashes',Infinity,origin.forecast,6)
 ],
 'capstone':[
  shot('Current channel',10,water.current),
  shot('Proposed channel',14,water.proposal)
 ],
 'waterbus':[
  shot('Four stops',24,water.waterbus),
  shot('Rider preferences',17,water.waterbus),
  shot('Proposed loop',20,water.waterbus)
 ],
 'indetechs':[
  shot('Evidence to agenda',24,academic.climate,22)
 ],
 'teaching':[
  shot('Classroom',20,academic.presidency,8)
 ],
 'wmu':[
  shot('Flight',Infinity,origin.flight,6)
 ],
 'ta':[
  shot('Traffic Design',16,academic.design,4),
  shot('Transportation Engineering',16,academic.transport[1],5.5)
 ],
 'work-zones':[
  shot('Michigan',10,field.michigan,4.3),
  choice('Camera','work-zones','A'),
  shot('Bluetooth',15,field.bluetooth,7.6),
  choice('Lane closure','work-zones','C'),
  shot('Speeds',15,field.speeds,6.7)
 ],
 'ite':[
  shot('Student chapter',12,field.leadership,3.5),
  choice('Traffic Bowl','ite','E')
 ],
 'ssa':[
  shot('2025 video',filmLength(0),safety.first,6),
  shot('2026 video',filmLength(1),safety.second,18.2)
 ],
 'design':[
  shot('Crash history',16,field.crashes,3.6),
  shot('Conflicts',7.9,field.conflict,1.8),
  choice('Proposal','design','A'),
  shot('Results',16,field.results,1.6)
 ],
 'kalamazoo':[
  choice('Camera view','kalamazoo','A'),
  shot('Overhead tracking',22.8,field.overhead,7.3)
 ],
 'contact':[
  shot('Pedestrian signal',16,lesson.signal)
 ]
};
const chapters=Object.entries(films).map(([slug,views])=>{
 const data=list(content.chapters).find(item=>item?.slug===slug)||{};
 const nav=plain(data.nav)||slug;
 const shots=views.map((view,i)=>{
  const copy=data.shots?.[i];
  return {...view,label:plain(copy?.label)||view.key,heading:plain(copy?.heading),detail:plain(copy?.detail)}
 });
 return {slug,nav,year:plain(data.year),location:plain(data.location),
  title:plain(data.title)||(slug==='dhaka'?name:nav),intro:plain(data.intro),
  fact:data.fact,reference:data.reference,next:plain(data.next),shots,continuous:slug==='waterbus'}
});
document.body.classList.toggle('night',new URLSearchParams(location.search).get('night')==='1');
const canvas=$('#scene'),g=canvas.getContext('2d');
let art=journeyArt(g),contexts=new WeakMap([[g,art]]);
let transition=null,elapsed=0,sceneClock=0,entry=0;
function artFor(ctx){
 if(!contexts.has(ctx))contexts.set(ctx,journeyArt(ctx));
 const drawing=contexts.get(ctx);
 drawing.ambientTime=sceneClock;
 return drawing
}
const nav=$('nav'),dialog=$('dialog'),modes=$('.modes'),facts=$('.facts');
const full=$('#fullScene'),pan=$('.pan'),tools=$('.tools'),expand=$('#expandScene');
const compact=matchMedia('(max-width:1023px), (max-height:640px), (orientation:portrait)');
const portrait=matchMedia('(orientation:portrait)');
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let index=-1,mode=0,current,chapter,t=0,paused=reduced,last=null,painted=false;

function homeURL(hash='#overview'){return 'index.html'+(document.body.classList.contains('night')?'?night=1':'')+hash}
function styleHomeLinks(){
 for(const a of all('a[href^="index.html"]'))a.href=homeURL(a.hash);
 const dark=document.body.classList.contains('night');
 changeIcon($('#theme'),dark?'sun':'moon',dark?'Day view':'Night view')
}
function node(tag,txt,cls){const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e}
function icon(id){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),use=document.createElementNS(svg.namespaceURI,'use');
 use.setAttribute('href','#'+id);svg.append(use);return svg
}
function changeIcon(btn,id,label){
 btn.querySelector('use').setAttribute('href','#'+id);btn.setAttribute('aria-label',label);btn.title=label
}
function safeTarget(value){
 const href=plain(value);
 if(!href||/[\u0000-\u001f\u007f\\]/.test(href))return '';
 if(/^mailto:/i.test(href))return mailbox(href)?'mailto:'+mailbox(href):'';
 if(/^https?:\/\//i.test(href)){
  try{return new URL(href).href}catch{return ''}
 }
 // Keep local links relative to the site, including when opened from disk.
 if(/^(?:\/|[a-z][\w+.-]*:)/i.test(href))return '';
 try{
  const path=decodeURIComponent(href.split(/[?#]/)[0]);
  if(/[:\\]|(?:^|\/)\.\.(?:\/|$)/.test(path)||path.startsWith('/'))return ''
 }catch{return ''}
 return href
}
function link(host,label,target,cls){
 const href=safeTarget(target),text=plain(label);
 if(!text||!href)return null;
 const a=node('a',text,cls);a.href=href;
 if(/^(?:https?:|(?:\.\/)?assets\/)/i.test(href)){a.target='_blank';a.rel='noopener noreferrer'}
 host.append(a);return a
}
function animate(el){
 el.classList.remove('arrive');void el.offsetWidth;el.classList.add('arrive')
}
function emailLink(addr){
 const email=node('div','','email');
 link(email,addr,'mailto:'+addr);
 const copy=node('button','','circle');copy.append(icon('copy'));copy.title='Copy email';copy.setAttribute('aria-label',copy.title);email.append(copy);facts.append(email);
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(addr)}
  catch{
   const text=node('textarea');text.value=addr;text.style='position:fixed;opacity:0';document.body.append(text);
   text.select();const ok=document.execCommand('copy');text.remove();
   if(!ok){const r=document.createRange();r.selectNodeContents(email.firstChild);getSelection().removeAllRanges();getSelection().addRange(r);return}
  }
  copy.textContent='✓';copy.setAttribute('aria-label','Copied');setTimeout(()=>{copy.replaceChildren(icon('copy'));copy.setAttribute('aria-label','Copy email')},1700)
 };
}
function contact(){
 if(emailAddress)emailLink(emailAddress);
 const listEl=node('div','','profiles');
 for(const item of list(content.contacts))link(listEl,item?.label,item?.target)?.append(icon('arrow'));
 if(listEl.childElementCount)facts.append(listEl)
}
function fact(head,detail){
 const el=node('div','','fact');
 if(head)el.append(node('b',head));
 if(detail)el.append(node('span',detail));
 el.hidden=!el.childElementCount;
 return el
}
function details(){
 facts.replaceChildren();
 if(chapter.slug==='contact')contact();
 if(chapter.slug==='teaching'){
  const courses=node('ol','','courses');
  for(const course of list(content.courses)){
   const item=node('li'),type=plain(course?.type);
   if(type)item.append(node('span',type+' ·'),' ');
   item.append(plain(course?.name));courses.append(item)
  }
  if(courses.childElementCount)facts.append(courses)
 }
 const summary=fact(plain(chapter.fact?.heading),plain(chapter.fact?.detail));
 if(!summary.hidden)facts.append(summary);
 if(chapter.shots.some(shot=>shot.heading||shot.detail)){
  const stack=node('div','','stack');
  for(const shot of chapter.shots)stack.append(fact(shot.heading,shot.detail));
  facts.append(stack)
 }
}
function findMove(c,i,j){
 const slug=c.slug;
 if(i===j)return null;
 if(slug==='dhaka'&&i===0)return wheel;
 if(slug==='capstone'){
  if(i===0)return spanning;
  return {duration:spanning.duration,draw(g,u,v){
   spanning.draw(g,1-u,{...v,before:v.after,after:v.before})
  }}
 }
 return window.journeyMoves[slug+':'+i+':'+j]||null
}
function restart(){
 paused=false;playback();sceneClock=0;phase(0,true)
}
// Keep short choices directly tappable. Longer sets use the device's
// native menu, with the current selection and total visible outside it.
const picker=$('.scenePicker'),sceneSelect=picker.querySelector('select');
const hasMenuState=CSS.supports('selector(select:open)');
sceneSelect.onchange=()=>phase(sceneSelect.selectedIndex);
function chooseMode(n){
 sceneSelect.selectedIndex=n;
 picker.querySelector('span').textContent=current.label;
 picker.querySelector('small').textContent=(n+1)+'/'+chapter.shots.length;
 picker.style.setProperty('--progress',0);
 [...modes.children].forEach((b,i)=>{b.setAttribute('aria-pressed',i===n);b.style.setProperty('--progress',0)});
 all('.stack .fact').forEach((el,i)=>{
  if(i===n&&chapter.shots.length>1)el.setAttribute('aria-current','step');
  else el.removeAttribute('aria-current')
 });
 canvas.setAttribute('aria-label',[chapter.title,current.label,current.detail].filter(Boolean).join('. '))
}
function setTime(){
 const shot=timing.plan.shots[mode];
 // Live river traffic does not restart with the scene clock.
 if(chapter.slug==='capstone')t=sceneClock;
 else if(elapsed>=shot.length&&Number.isFinite(current.duration))t=shot.native-.001;
 else t=timing.sample(mode,elapsed,entry)
}
function phase(n,first=false){
 if(!first&&n===mode&&transition)return;
 const move=!first&&mode!==n&&!reduced&&!paused;
 const source=mode,clip=move?findMove(chapter,source,n):null;
 const jump=timing.plan.shots[source]?.jump;
 const duration=move?(jump?.target===n?jump.time:(clip?.duration??(chapter.continuous?1.7:1.14))):0;
 const lead=clip===wheel&&t<6.15?Math.min(1.45,(6.15-t)*.39):0;
 transition=duration?{move:clip,mode:source,t,shot:current,duration,lead,clock:0}:null;
 mode=n;current=chapter.shots[n];elapsed=0;entry=0;t=paused?current.still:0;last=null;
 if(!paused)setTime();
 else if(chapter.slug==='capstone')t=sceneClock;
 chooseMode(n);paint()
}
const timing=createJourneyTiming(chapters,findMove);
const reading=$('.reading'),readMode=$('#readMode');
function readingMode(on){
 document.body.classList.toggle('text-only',on);
 readMode.setAttribute('aria-expanded',String(on));
 changeIcon(readMode,on?'pictureIcon':'bookIcon',on?'View illustration':'Read chapter in expanded view');
 readMode.querySelector('span').textContent=on?'View':'Read';
 last=null
}
readMode.onclick=()=>{
 readingMode(!document.body.classList.contains('text-only'));
 resize()
};
function fitReading(){
 reading.classList.toggle('more',reading.scrollHeight>reading.clientHeight+reading.scrollTop+2);
 if(reading.scrollHeight>reading.clientHeight+1)reading.tabIndex=0;
 else reading.removeAttribute('tabindex')
}
reading.addEventListener('scroll',fitReading,{passive:true});
const readingObserver=new ResizeObserver(fitReading);
[reading,facts,$('.intro')].forEach(el=>readingObserver.observe(el));
function show(n){
 readingMode(false);
 if(full.open)full.close();
 index=n;chapter=chapters[n];const {slug,title,location,intro,reference,shots}=chapter;
 document.title=slug==='dhaka'?title+' · '+plain(header.journey):title+' · '+name;
 document.body.dataset.chapter=slug;
 $('h1').textContent=title;$('.date span').textContent=location;$('.intro').textContent=intro;
 details();sceneClock=0;timing.set(n);
 const actions=$('.actions');actions.replaceChildren();
 const forward=chapters[n+1];
 if(forward)link(actions,chapter.next||forward.nav,'#'+forward.slug,'primary')?.append(icon('arrow'));
 if(reference)link(actions,reference.label,reference.target,'secondary');
 if(slug==='dhaka')link(actions,header.viewCV,'cv.html','secondary');
 if(slug==='contact')link(actions,header.overview,homeURL(),'secondary');

 if(slug!=='contact')actions.append(readMode);
 reading.scrollTop=0;$('main').scrollTop=0;fitReading();
 if(compact.matches)window.scrollTo(0,0);
 $('#prevChapter').disabled=n===0;$('#nextChapter').disabled=n===chapters.length-1;
 modes.replaceChildren();sceneSelect.replaceChildren();
 if(shots.length>1)shots.forEach(({label},m)=>{
  const b=node('button',label);b.title=label;b.onclick=()=>phase(m);
  b.append(node('i'));modes.append(b);
  sceneSelect.append(new Option(label,String(m)))
 });
 modes.dataset.count=shots.length;
 modes.scrollLeft=0;
 fitControls();
 phase(0,true);animate($('article'));animate($('.scene'));styleHomeLinks();
 Strip.go(n,chapters.map((_,i)=>i<n),!painted||startStrip);
 startStrip=false;
 for(const selector of ['nav a','.chapters a'])all(selector).forEach((a,i)=>{
  if(i===n)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');
  a.classList.toggle('past',i<n)
 });
 $('.contact').setAttribute('aria-current',slug==='contact'?'page':'false')
}
let startStrip=true;
// The timeline uses SVG templates. Supply trusted route IDs only, then
// put all user-written labels into text nodes on the finished signs.
Strip.build(nav,chapters.map(({slug})=>({slug,gap:slug==='wmu',title:'',year:'',nav:''})));
all('nav .post').forEach((post,i)=>{
 const {title,year,nav}=chapters[i];
 post.querySelector('title').textContent=title;
 post.querySelectorAll('text').forEach((label,j)=>{
  label.textContent=j?nav:year;
  if(label.getComputedTextLength()>110){
   label.setAttribute('textLength',110);label.setAttribute('lengthAdjust','spacingAndGlyphs')
  }
 })
});
$('.chapters').style.setProperty('--rows',Math.ceil(chapters.length/2));
chapters.forEach(({slug,year,nav:label,title},i)=>{
 const row=link($('.chapters'),title||label,'#'+slug);row.prepend(node('span',year));row.onclick=()=>dialog.close()
});
function locate(){
 const key=location.hash.slice(1);
 const n=chapters.findIndex(({slug},i)=>key===slug||key==='s'+(i+1));show(n<0?0:n)
}
function navigate(d){
 const n=index+d;
 if(n<0||n>=chapters.length)return
 history.replaceState(null,'','#'+chapters[n].slug);show(n)
}
window.addEventListener('hashchange',locate);
$('.brand span').textContent=name;$('.brand').setAttribute('aria-label',name+' · '+plain(header.home));
for(const label of all('[data-header]'))label.textContent=plain(header[label.dataset.header]);
$('#catalog').onclick=()=>{
 dialog.showModal();
 $('.chapters [aria-current]')?.scrollIntoView({block:'nearest'})
};
$('.dialog-title button').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
function playback(){
 changeIcon($('#hold'),paused?'play':'pause',paused?'Play illustration':'Pause illustration')
}

$('#hold').onclick=()=>{
 paused=!paused;last=null;playback();
};
$('#again').onclick=restart;
// Use the same live canvas and controls at both sizes. Enlarging a view
// keeps its playhead and lets visitors pan without changing chapters.
let enlarged=false;
function fitCanvas(){
 const visible=Math.min(pan.clientWidth,pan.clientHeight*900/680);
 const width=enlarged?Math.min(Math.max(740,visible*1.8),1240):visible;
 canvas.style.width=width+'px';
 pan.scrollLeft=(pan.scrollWidth-pan.clientWidth)/2;
 pan.scrollTop=(pan.scrollHeight-pan.clientHeight)/2
}
function viewSize(large){
 enlarged=large;
 changeIcon(expand,large?'fitIcon':'expandIcon',large?'Fit illustration':'Enlarge illustration');
 resize()
}
function openScene(){
 if(!compact.matches||full.open||chapter.slug==='contact')return;
 $('#sceneHeading').textContent=chapter.title;
 pan.append(canvas);full.append(tools);full.showModal();
 viewSize(true)
}
$('.scene').onclick=openScene;
expand.onclick=()=>full.open?viewSize(!enlarged):openScene();
$('#closeScene').onclick=()=>full.close();
full.onclose=()=>{
 $('.scene').append(canvas);$('figure').append(tools);
 canvas.style.removeProperty('width');viewSize(false);
 if(compact.matches)expand.focus({preventScroll:true})
};
$('#prevChapter').onclick=()=>navigate(-1);
$('#nextChapter').onclick=()=>navigate(1);
$('#theme').onclick=()=>{
 const dark=document.body.classList.toggle('night');
 const url=new URL(location.href);
 if(dark)url.searchParams.set('night','1');else url.searchParams.delete('night');
 try{history.replaceState(null,'',url)}catch{/* Some file viewers restrict address changes. */}
 // Rebind the drawing helpers for both live and intermediate canvases.
 // The playhead, selected view, transition and reading position stay intact.
 art=journeyArt(g);contexts=new WeakMap([[g,art]]);
 styleHomeLinks();paint();last=null
};
document.addEventListener('keydown',e=>{
 if(full.open&&e.code!=='Space')return;
 if(dialog.open||e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.target.matches('input,select,textarea'))return;
 if(e.target.closest('.reading[tabindex]')&&!['ArrowLeft','ArrowRight'].includes(e.key))return;
 if(e.code==='Space'&&!e.target.closest('button,a')){
  e.preventDefault();$('#hold').click();return
 }
 if(e.target.closest('.modes')&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();const b=all('.modes button'),i=(mode+(e.key==='ArrowRight'?1:-1)+b.length)%b.length;
  b[i].focus();phase(i);return
 }
 if(['ArrowRight','ArrowDown','PageDown','ArrowLeft','ArrowUp','PageUp'].includes(e.key)){
  e.preventDefault();navigate(['ArrowRight','ArrowDown','PageDown'].includes(e.key)?1:-1)
 }
 if(e.key==='Home'||e.key==='End'){e.preventDefault();navigate(e.key==='Home'?-index:chapters.length-1-index)}
});
let lastWheel=0,stepTime=-1000,dir=0,total=0,used=false;
window.addEventListener('wheel',e=>{
 if(full.open||compact.matches||e.ctrlKey||e.metaKey||dialog.open||!e.deltaY)return;
 if(e.target.closest('.reading[tabindex]'))return;
 e.preventDefault();
 const now=performance.now(),d=Math.sign(e.deltaY);
 if(now-lastWheel>150||d!==dir){total=0;used=false}
 total+=Math.abs(e.deltaY)*(e.deltaMode?18:1);lastWheel=now;dir=d;
 if(used||total<9||now-stepTime<340)return;
 used=true;stepTime=now;navigate(d)
},{passive:false});

function fitControls(){
 const row=$('.tools');
 row.classList.remove('tight','split','use-picker');
 if(portrait.matches){
  if(modes.children.length>2||modes.scrollWidth>modes.clientWidth+1)row.classList.add('use-picker');
  return
 }
 if(modes.scrollWidth>modes.clientWidth+1)row.classList.add('tight');
 if(modes.scrollWidth>modes.clientWidth+1)row.classList.add('split');
 if(!full.open)$('figure').style.setProperty('--tools-height',row.offsetHeight+'px')
}
function resize(){
 if(!portrait.matches&&document.body.classList.contains('text-only'))readingMode(false);
 fitControls();fitReading();if(full.open)fitCanvas();
 const w=Math.max(900,Math.min(1620,Math.round(canvas.clientWidth*devicePixelRatio*1.24)));
 if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*680/900)}
 if(current)paint()
}
// All views use logical coordinates of 900 × 680. Drawing helpers are
// bound to their own canvas for lens and perspective changes.
function renderView(ctx,shot,sec,idx,alpha=1,spans=true){
 ctx.save();
 try{
  ctx.lineCap=ctx.lineJoin='round';ctx.beginPath();
  const a=artFor(ctx);
  if(chapter.slug==='contact')ctx.clearRect(0,0,900,680);
  else a.rect(0,0,900,680,a.paper);
  shot.draw(ctx,sec,a,idx,idx,1,alpha,alpha,spans)
 }finally{ctx.restore()}
}
const smooth=q=>q*q*q*(10+q*(6*q-15));
let overlay;
function drawTransition(state){
 const {move,clock,lead}=state;
 if(move===wheel&&clock<lead){
  origin.map(g,state.t+(6.15-state.t)*clock/lead,art);return
 }
 const u=art.clamp((clock-lead)/state.duration);
 if(move===wheel){
  renderMove(g,'wheel',u,art,Math.max(state.t,6.15));return
 }
 if(chapter.continuous){
  current.draw(g,t,art,mode,state.mode,smooth(u));return
 }
 const river=chapter.slug==='capstone';
 const end=Number.isFinite(state.shot.duration)?timing.plan.shots[state.mode].native-.001:Infinity;
 const beforeTime=river?sceneClock:Math.min(state.t+clock,end);
 const v={
  before:(ctx=g,sec=beforeTime,spans=true)=>renderView(ctx,state.shot,sec,state.mode,river?1-art.ease(u/.15):1,spans),
  after:(ctx=g,sec=t,spans=true)=>renderView(ctx,current,sec,mode,river?art.ease((u-.85)/.15):1,spans),
  time:clock,beforeTime,afterTime:t,art
 };
 if(move){move.draw(g,u,v);return}
 // Direct jumps between nonadjacent views share a short soft dissolve.
 if(!overlay){const el=document.createElement('canvas');el.width=900;el.height=680;overlay=el.getContext('2d')}
 v.before();v.after(overlay);
 g.save();g.globalAlpha=smooth(u);g.drawImage(overlay.canvas,0,0);g.restore()
}
function paint(){
 art.ambientTime=sceneClock;
 g.save();
 try{
  g.setTransform(canvas.width/900,0,0,canvas.height/680,0,0);
  g.lineCap=g.lineJoin='round';g.beginPath();
  if(transition)drawTransition(transition);
  else renderView(g,current,t,mode);
  painted=true
 }finally{g.restore()}
 if(chapter.slug==='teaching'){
  const active=Math.min(4,Math.floor((t-2.4)/3.2));
  all('.courses li').forEach((el,i)=>el.classList.toggle('active',i===active))
 }
 if(modes.children[mode]){
  const progress=String(Math.min(1,elapsed/timing.plan.shots[mode].length));
  modes.children[mode].style.setProperty('--progress',progress);
  if(tools.classList.contains('use-picker'))picker.style.setProperty('--progress',progress)
 }
}
function loop(time){
 requestAnimationFrame(loop);
 if(paused||document.hidden||dialog.open||document.body.classList.contains('text-only')||
    (hasMenuState&&document.activeElement===sceneSelect&&sceneSelect.matches(':open'))){last=null;return}
 const dt=last===null?0:Math.min(.105,Math.max(0,(time-last)/1000));
 if(last!==null&&dt<.012)return;
 last=time;sceneClock+=dt;
 if(transition){
  const state=transition;
  state.clock+=dt;
  const amount=art.clamp((state.clock-state.lead)/state.duration);
  // Incoming illustrations have a small head start under the reveal.
  // The independent viewing interval starts only after the move completes.
  entry=state.move===wheel||mode===0&&chapter.slug==='dhaka'?0:Math.min(.5,timing.plan.shots[mode].steps[0].native*.12,state.duration*.46)*amount;
  if(state.clock>=state.duration+state.lead){
   elapsed=state.clock-state.duration-state.lead;
   transition=null
  }
  setTime();paint();return
 }
 elapsed+=dt;
 const length=timing.plan.shots[mode].length;
 setTime();
 if(elapsed>=length){
  const next=(mode+1)%chapter.shots.length;
  if(next!==0||timing.plan.repeat){
   if(next===mode){
    elapsed%=length;entry=0;setTime()
   }else{
    // Keep precise hold lengths over many loops even on slower displays.
    const remainder=elapsed-length;
    phase(next);
    last=time;
    if(transition)transition.clock=remainder;
    else elapsed=remainder;
    return
   }
  }
 }
 paint()
}
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>last=null);
resize();locate();playback();requestAnimationFrame(loop)
})();
