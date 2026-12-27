const $=id=>document.getElementById(id),view=$('view'),art=$('art'),ctx=art.getContext('2d'),marks={};
let src,scale=1,dx=0,dy=0,frame=0,paper=false,ready=false,day=10,photo,base,saved,hit;
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
function size(){return scale*Math.min(view.clientWidth/(paper?509:1100),view.clientHeight/(paper?707:800))}
function scene(g,n){
 g.drawImage(base,0,0,1100,800);
 for(const [k,[id,x,y]] of Object.entries(layers)){
  if(+k>n)continue;
  const m=marks[k];g.drawImage(m.hd||m,x,y,m.width,m.height);
 }
 g.save();g.translate(172,559);g.rotate(-8*Math.PI/180);
 g.shadowColor='#000b';g.shadowBlur=14*g.getTransform().a;g.shadowOffsetY=5*g.getTransform().a;
 g.drawImage(photo,-101.8,-141.4,203.6,282.8);g.restore();
}
function draw(){
 if(frame)return;
 frame=requestAnimationFrame(()=>{
 frame=0;if(!base)return;
 const w=view.clientWidth,h=view.clientHeight,d=Math.min(devicePixelRatio,2.5),s=size(),iw=s*(paper?509:1100),ih=s*(paper?707:800);
 dx=clamp(dx,-Math.max(0,iw-w)/2,Math.max(0,iw-w)/2);dy=clamp(dy,-Math.max(0,ih-h)/2,Math.max(0,ih-h)/2);
 const x=(w-iw)/2+dx,y=(h-ih)/2+dy;
 if(art.width!==Math.round(w*d)||art.height!==Math.round(h*d)){art.width=Math.round(w*d);art.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);ctx.translate(x,y);ctx.scale(s,s);ctx.imageSmoothingQuality='high';
 if(paper)ctx.drawImage(photo,0,0,509,707);else scene(ctx,day);
 hit={x,y,s};$('zoom').value=Math.round(scale*100)+'%';
 });
}
function fit(){scale=1;dx=dy=0;draw()}
function zoom(f,x=0,y=0){const prev=scale;scale=clamp(scale*f,1,20);dx=x+(dx-x)*scale/prev;dy=y+(dy-y)*scale/prev;draw()}
$('plus').onclick=()=>zoom(1.6);$('minus').onclick=()=>zoom(1/1.6);$('fit').onclick=fit;new ResizeObserver(draw).observe(view);
function read(on){
 if(!base||paper===on)return;
 if(on){saved=[scale,dx,dy];fit()}else{[scale,dx,dy]=saved;draw()}
 paper=on;$('back').hidden=!on;$('read').textContent=on?'Return to map':'Read clipping';
 $('save').textContent=on?'Save clipping PNG':'Save scene PNG';
}
$('back').onclick=()=>read(false);$('read').onclick=()=>read(!paper);
$('date').onclick=()=>{read(true);scale=Math.max(1.25,view.clientWidth/(size()/scale*225));dx=1e5;dy=1e5;draw();view.scrollIntoView({block:'center'})};
$('full').hidden=!document.fullscreenEnabled;$('full').onclick=()=>view.requestFullscreen();
document.addEventListener('keydown',e=>{if(e.key==='Escape')read(false)});
for(let i=1;i<=10;i++)$('day').add(new Option('Day '+i,i));
function choose(n){
 day=clamp(n,1,10);$('day').value=day;read(false);fit();
 $('prev').disabled=day===1;$('next').disabled=day===10;
 $('title').textContent='Day '+day+' · '+['The Irish coast','Footprints','A light at sea','Two disappearances','Red thread','Across the Atlantic','Witnesses','The tabloid','Intelligence files','The stakeout'][day-1];
 $('summary').textContent=records[0][day-1][1];$('source').href=records[0][day-1][3];
 const l=layers[day];$('stamp').hidden=!l;$('stamp').style.display=l?'block':'none';$('locate').disabled=!l;
 if(l)$('stamp').src=l[3];
 $('tag').textContent='02 · DAY '+day+(l?' / BITMAP '+l[0]:'');
 $('ink').textContent=['The handwritten date is consistent with the issue date. The article itself places the attack two nights earlier.','The original display list jumps from Day 1 to Day 3. The previous ink stays visible here.','Two crosses and two March dates share one bitmap.','Two April dates and faint flecks above the ink share the same transparent layer.','Three marks overlap in one graphic. They cannot be toggled separately in the loader.','The upper right cross has no date beside it. The date near the lower left belongs to the same bitmap.','June and July appear together. One update can describe multiple dates.','The August marking is especially small. Its source is 56 × 30 pixels.','The first digit is heavily overdrawn. Enlarging it does not settle the month.','One cross sits below and left of the larger dated cross. Both belong to bitmap 51. The September 29 label does not establish the date of Cindy’s disappearance.'][day-1];
}
$('prev').onclick=()=>choose(day-1);$('next').onclick=()=>choose(day+1);$('day').onchange=()=>choose(+$('day').value);
$('locate').onclick=()=>{read(false);const [id,x,y]=layers[day],img=marks[day];if(!img)return;scale=5;dx=(550-x-img.width/2)*size();dy=(400-y-img.height/2)*size();draw()};
const points=new Map();let drag=null;
function gesture(){const [a,b]=points.values();return [(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y)||1]}
view.onpointerdown=e=>{if(e.target!==art)return;view.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});drag=null};
view.onpointermove=e=>{
 const last=points.get(e.pointerId);if(!last)return;
 const prev=points.size===2?gesture():null;points.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(prev){const [x,y,d]=gesture(),r=view.getBoundingClientRect();dx+=x-prev[0];dy+=y-prev[1];zoom(d/prev[2],x-r.left-r.width/2,y-r.top-r.height/2)}
 else{dx+=e.clientX-last.x;dy+=e.clientY-last.y;draw()}
};
view.onlostpointercapture=view.onpointercancel=view.onpointerup=e=>{points.delete(e.pointerId);if(drag===e.pointerId)drag=null};
view.onwheel=e=>{e.preventDefault();const r=view.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)};
view.onkeydown=e=>{const f={ArrowLeft:[35,0],ArrowRight:[-35,0],ArrowUp:[0,35],ArrowDown:[0,-35]}[e.key];if(f){e.preventDefault();dx+=f[0];dy+=f[1];draw()}else if('+-='.includes(e.key))zoom(e.key==='-'?.75:1.333)};
let tap=null;
view.addEventListener('pointerdown',e=>{tap=points.size===1&&e.target===art?[e.clientX,e.clientY]:null});
view.addEventListener('pointermove',e=>{if(tap&&Math.hypot(tap[0]-e.clientX,tap[1]-e.clientY)>8)tap=null});
view.addEventListener('pointerup',e=>{
 if(!tap||paper||!hit)return;
 tap=null;const r=art.getBoundingClientRect(),x=(e.clientX-r.left-hit.x)/hit.s,y=(e.clientY-r.top-hit.y)/hit.s;
 if(Math.abs(x-172)<111&&Math.abs(y-559)<144)read(true);
});
$('save').onclick=()=>{
 if(!ready)return;
 const target=document.createElement('canvas'),name=paper?'Clipping':'Map-Day-'+day;
 target.width=paper?2036:4400;target.height=paper?2828:3200;
 const g=target.getContext('2d');g.scale(4,4);if(paper)g.drawImage(photo,0,0,509,707);else scene(g,day);
 $('save').disabled=true;
 target.toBlob(blob=>{
 $('save').disabled=false;target.width=0;
 if(!blob){$('status').value='Export failed. Close other tabs and retry.';return}
 const a=document.createElement('a');a.download='Beyond-the-Sea-'+name+'-HD.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 });
};
async function image(url){const img=new Image();img.src=url;await img.decode();return img}
async function start(){
 choose(10);
 for(const [k,l] of Object.entries(layers))marks[k]=await image(l[3]);
 photo=await image('clipping.png');base=await image('map.jpg');draw();
 const worker=new Worker('enlarge.js');
 async function hd(img){
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
  const g=c.getContext('2d');g.drawImage(img,0,0);
  const p=g.getImageData(0,0,c.width,c.height);
  return new Promise((resolve,reject)=>{
   worker.onerror=reject;
   worker.onmessage=({data:{W,H,out}})=>{c.width=W;c.height=H;g.putImageData(new ImageData(out,W,H),0,0);resolve(c)};
   worker.postMessage(p,[p.data.buffer]);
  });
 }
 $('status').value='Preparing 4× map and evidence…';
 photo=await hd(photo);draw();
 for(const m of Object.values(marks))m.hd=await hd(m);
 base=await hd(base);worker.terminate();ready=true;draw();
 $('status').value='4× ready · 4400 × 3200 map';$('save').disabled=false;
}
start().catch(()=>{$('status').value=base?'HD unavailable · showing source images':'Unable to load map. Serve this folder over HTTP.'});
