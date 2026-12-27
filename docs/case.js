'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),world=$('world');
const keys=['map','office','boat'],names=['Map','Office','Boat'];
const chapters=['A trail of red lights','Mark’s office in Montauk','Aboard the Nellie Bly'];
const places=['Liscannor, Ireland','Lehinch Beach, Ireland','England & France','Belgium & France','Spain & Portugal','Caribbean','Florida','New Jersey','Atlantic coast','New Brunswick'];
const titles=['The missing girl','Tracks in the sand','A flare beneath the water','Two disappearances','A pattern emerges','Across the Atlantic','The witness','A photograph in print','The intelligence files','Three nights on watch'];
const notes=['The newspaper dates the report two nights after the attack. Read the recovered clipping below.','No new ink survives for Day 2. The first mark stays in view while Lynch examines the same stretch of coast.','Two dates share one layer. Look for the two crosses.','Both April dates appeared in the same update.','Three marks overlap along the Iberian coast.','The northern cross has no date beside it.','June and July appear together on a single layer.','This is the smallest recovered handwriting layer, only 56 × 30 pixels.','The month is hard to read. The original ink appears overdrawn.','The September 29 mark falls between Mark’s September 28 letter and his October 1 note.'];
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
let part=0,day=1,scale=1,x=0,y=0,overview=false,frame=0;
const ink={};
for(const [n,[id,a,b,url]] of Object.entries(layers)){
 const img=ink[n]=new Image();img.alt='Day '+n+' marking';img.src=url;
 img.style.left=a+'px';img.style.top=b+'px';world.append(img);
}
function paint(){
 const w=stage.clientWidth,h=stage.clientHeight;
 x=scale*1100<w?(w-scale*1100)/2:clamp(x,w-scale*1100,0);
 y=scale*800<h?(h-scale*800)/2:clamp(y,h-scale*800,0);
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;world.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'});
}
const fit=()=>Math.min(stage.clientWidth/1100,stage.clientHeight/800);
function focusDay(){
 if(part)return;
 const k=day===2?1:day,[,a,b]=layers[k],m=ink[k],w=stage.clientWidth,h=stage.clientHeight;
 scale=overview?fit():Math.min(3.6,Math.max(w/1100,h/800,Math.min(w/255,h/190)));
 x=w/2-(a+m.naturalWidth/2)*scale;y=h*.42-(b+m.naturalHeight/2)*scale;
 $('overview').textContent=overview?'Find mark':'Full map';paint();
}
function zoom(f,cx=stage.clientWidth/2,cy=stage.clientHeight/2){
 const next=clamp(scale*f,fit(),9);
 x=cx+(x-cx)*next/scale;y=cy+(y-cy)*next/scale;scale=next;
 overview=scale<=fit()+.001;$('overview').textContent='Find mark';paint();
}
$('overview').onclick=()=>{overview=$('overview').textContent==='Full map';focusDay()};
$('less').onclick=()=>zoom(.68);$('more').onclick=()=>zoom(1.48);
const points=new Map();
function geometry(){
 const [a,b]=points.values();
 return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])||1]:[...a,1];
}
function pos(e){const r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
stage.onpointerdown=e=>{
 if(e.target!==stage)return;
 points.set(e.pointerId,pos(e));stage.setPointerCapture(e.pointerId);
};
stage.onpointermove=e=>{
 if(!points.has(e.pointerId))return;
 const [a,b,c]=geometry();points.set(e.pointerId,pos(e));const [u,v,d]=geometry();
 x+=u-a;y+=v-b;zoom(d/c,u,v);
};
stage.onpointercancel=stage.onpointerup=stage.onlostpointercapture=e=>points.delete(e.pointerId);
stage.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),...pos(e))};
stage.onkeydown=e=>{
 const move={ArrowRight:[-48,0],ArrowLeft:[48,0],ArrowDown:[0,-48],ArrowUp:[0,48]}[e.key];
 if(move){e.preventDefault();x+=move[0];y+=move[1];zoom(1)}
 if(['+','=','-'].includes(e.key))zoom(e.key==='-'?.7:1.45);
};
function go(p,n){location.hash=keys[p]+'-'+n}
function render(){
 const match=location.hash.match(/^#(map|office|boat)-(\d+)$/);
 part=match?keys.indexOf(match[1]):0;const group=records[part];
 day=clamp(match?Number(match[2]):1,1,group.length);
 const [date,note,tags,url]=group[day-1];
 document.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',part===i));
 $('day').replaceChildren(...group.map((r,i)=>new Option('Day '+(i+1)+' of '+group.length,i+1)));
 $('day').value=day;$('prev').disabled=part===0&&day===1;$('next').disabled=part===2&&day===group.length;
 $('track').firstElementChild.style.width=100*day/group.length+'%';
 stage.hidden=part!==0;$('paper').hidden=part!==0;$('file').hidden=part===0;
 $('place').textContent=part?names[part]+' · Day '+day:'Day '+day+' · '+places[day-1];
 $('title').textContent=part?date||'Day '+day:titles[day-1];
 $('desc').textContent=note;$('source').href=url;
 $('context').textContent=part?(tags.length?'Index · '+tags.join(' · '):'') : notes[day-1];
 $('fileLabel').textContent='Chapter '+(part+1)+' · Reading edition';$('fileTitle').textContent=chapters[part];
 $('fileNote').textContent=part===1?'Follow Mark’s investigation through letters, phone calls and puzzle boxes.':'Trace the voyage through the cabin log, transmissions and objects on Mark’s desk.';
 for(const [n,img] of Object.entries(ink)){img.hidden=+n>day;img.classList.toggle('current',+n===(day===2?1:day));img.style.opacity=img.classList.contains('current')?'1':'.55'}
 overview=false;focusDay();
 document.title=$('title').textContent+' · Beyond the Sea';
}
$('prev').onclick=()=>day===1?go(part-1,records[part-1].length):go(part,day-1);
$('next').onclick=()=>day===records[part].length?go(part+1,1):go(part,day+1);
$('day').onchange=e=>go(part,e.target.value);
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>go(i,1));
$('menu').onclick=()=>$('archive').showModal();
function scan(on){$('text').hidden=on;$('scan').hidden=!on;$('mode').textContent=on?'Read text':'View scan';$('reader').scrollTop=0}
$('paper').onclick=()=>{$('reader').showModal();scan(false)};
$('mode').onclick=()=>scan($('scan').hidden);
$('close').onclick=()=>$('reader').close();
onhashchange=render;render();
new ResizeObserver(focusDay).observe(stage);
Promise.all(Object.values(ink).map(m=>m.decode())).then(focusDay);
