const $=id=>document.getElementById(id),view=$('view'),art=$('art'),ctx=art.getContext('2d'),marks={};
let src,hd,worker,scale=1,dx=0,dy=0,token=0,download,frame=0;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
for(let n=1;n<=10;n++){
 $('day').add(new Option('Day '+n,n));
 if(layers[n]){let img=marks[n]=new Image();img.onload=draw;img.src=layers[n][3]}
}
function size(){return Math.min(view.clientWidth/src.width,view.clientHeight/src.height)*scale}
function draw(){
 if(frame)return;
 frame=requestAnimationFrame(()=>{
 frame=0;if(!src?.width)return;
 const w=view.clientWidth,h=view.clientHeight,d=Math.min(devicePixelRatio,2),s=size(),iw=s*src.width,ih=s*src.height;
 dx=clamp(dx,-Math.max(0,iw-w)/2,Math.max(0,iw-w)/2);dy=clamp(dy,-Math.max(0,ih-h)/2,Math.max(0,ih-h)/2);
 const x=(w-iw)/2+dx,y=(h-ih)/2+dy;
 if(art.width!==Math.round(w*d)||art.height!==Math.round(h*d)){art.width=Math.round(w*d);art.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 const pct=+$('split').value,cut=w*pct/100;
 for(const [image,start,len] of [[src,0,cut],[hd||src,cut,w-cut]]){
 ctx.save();ctx.beginPath();ctx.rect(start,0,len,h);ctx.clip();ctx.imageSmoothingQuality=image===hd?'high':'low';ctx.drawImage(image,x,y,iw,ih);ctx.restore();
 }
 if(!$('pins').hidden)for(const [n,[id,a,b]] of Object.entries(layers)){
 if((+$('day').value===11||+$('day').value===+n)&&marks[n].naturalWidth)ctx.drawImage(marks[n],x+a*s,y+b*s,marks[n].width*s,marks[n].height*s);
 }
 $('zoom').value=Math.round(scale*100)+'%';
 $('rail').style.left=pct+'%';$('left').hidden=cut<105;$('right').hidden=w-cut<90||!hd;
 });
}
function fit(){scale=1;dx=dy=0;draw()}
function zoom(f,x=0,y=0){const prev=scale;scale=clamp(scale*f,1,20);dx=x+(dx-x)*scale/prev;dy=y+(dy-y)*scale/prev;draw()}
$('plus').onclick=()=>zoom(1.6);$('minus').onclick=()=>zoom(1/1.6);$('fit').onclick=fit;
$('split').oninput=draw;new ResizeObserver(draw).observe(view);
function choose(){
 const n=+$('day').value,m=layers[n];$('focus').disabled=!m;$('detail').hidden=!m;
 $('layerInfo').textContent=m?'Day '+n+' · Bitmap '+m[0]+' · Position '+m[1]+', '+m[2]+' in the original 1100 × 800 map.':n===2?'There is no mapStuff_day2 instance in this movie. Day 2 can still have its own evidence.':n===11?'All nine surviving layers, in their original stacking order.':'Select a day to isolate its handwriting.';
 if(m)$('detail').src=m[3];fit();
}
$('day').onchange=choose;choose();
$('focus').onclick=()=>{const n=$('day').value,[id,x,y]=layers[n],img=marks[n];$('split').value=10;scale=5;dx=(550-x-img.width/2)*size();dy=(400-y-img.height/2)*size();draw();view.scrollIntoView({block:'center'})};
const points=new Map();let drag=null;
function split(x){$('split').value=100*(x-view.getBoundingClientRect().left)/view.clientWidth;draw()}
function gesture(){const [a,b]=points.values();return [(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y)||1]}
view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===1&&e.target.closest('#rail'))drag=e.pointerId;else drag=null};
view.onpointermove=e=>{
 const last=points.get(e.pointerId);if(!last)return;
 const prev=points.size===2?gesture():null;points.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(prev){const [x,y,d]=gesture(),r=view.getBoundingClientRect();dx+=x-prev[0];dy+=y-prev[1];zoom(d/prev[2],x-r.left-r.width/2,y-r.top-r.height/2)}
 else if(drag===e.pointerId)split(e.clientX);else{dx+=e.clientX-last.x;dy+=e.clientY-last.y;draw()}
};
view.onlostpointercapture=view.onpointercancel=view.onpointerup=e=>{points.delete(e.pointerId);if(drag===e.pointerId)drag=null};
view.onwheel=e=>{e.preventDefault();const r=view.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)};
view.onkeydown=e=>{const f={ArrowLeft:[35,0],ArrowRight:[-35,0],ArrowUp:[0,35],ArrowDown:[0,-35]}[e.key];if(f){e.preventDefault();dx+=f[0];dy+=f[1];draw()}else if('+-='.includes(e.key))zoom(e.key==='-'?.75:1.333)};
async function load(map){
 const k=++token;worker?.terminate();hd=null;src=null;
 if(download)URL.revokeObjectURL(download);
 $('save').hidden=true;$('status').value='Preparing 4× image…';$('pins').hidden=!map;
 $('map').setAttribute('aria-pressed',map);$('paper').setAttribute('aria-pressed',!map);
 const img=new Image();img.src=map?'map.jpg':'clipping.png';
 try{
 await img.decode();if(k!==token)return;src=img;fit();
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
 const g=c.getContext('2d');g.drawImage(img,0,0);const pixels=g.getImageData(0,0,c.width,c.height);
 worker=new Worker('enlarge.js');
 worker.onerror=()=>{$('status').value='Could not enlarge this image. Original shown.'};
 worker.onmessage=({data:{out,W,H}})=>{
 if(k!==token)return;worker.terminate();
 c.width=W;c.height=H;g.putImageData(new ImageData(out,W,H),0,0);hd=c;draw();
 $('status').value=img.width+' × '+img.height+' → '+W+' × '+H;
 c.toBlob(blob=>{if(k!==token||!blob)return;download=URL.createObjectURL(blob);$('save').href=download;$('save').download=map?'Beyond-the-Sea-Map-4x.png':'Beyond-the-Sea-Clipping-4x.png';$('save').hidden=false});
 };
 worker.postMessage(pixels,[pixels.data.buffer]);
 }catch{if(k===token)$('status').value='Could not load this image. Reload to retry.'}
}
$('map').onclick=()=>load(true);$('paper').onclick=()=>load(false);load(true);
const sound=$('sound');
sound.volume=.5;
$('speed').onchange=()=>sound.playbackRate=+$('speed').value;
$('repeat').onclick=()=>{$('repeat').setAttribute('aria-pressed',sound.loop=!sound.loop)};
$('track').onchange=()=>{
 const next=$('track').value,wasPlaying=!sound.paused;
 const offset=sound.src.endsWith('.wav')&&next.endsWith('.wav')?sound.currentTime:0;
 sound.onloadedmetadata=()=>{sound.currentTime=offset;$('speed').onchange();if(wasPlaying)sound.play().catch(()=>{})};
 sound.src=next;
};
