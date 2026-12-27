const $=id=>document.getElementById(id), audio=$('player'), sr=22050, cache=new Map();
let currentURL,version=0,playingTrack;
audio.volume=.4;
function draw(samples){
 const N=512, canvas=$('spec'),ctx=canvas.getContext('2d'),w=canvas.width,h=N/2;
 const data=ctx.createImageData(w,h),mag=new Float32Array(w*h),re=new Float64Array(N),im=new Float64Array(N);
 const win=Float64Array.from(re,(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(N-1)));
 let peak=1e-12;
 for(let x=0;x<w;x++){
  const start=Math.round((samples.length-1)*x/(w-1))-N/2;
  im.fill(0);
  for(let i=0,j=0;i<N;i++){
   re[j]=(samples[start+i]||0)*win[i];
   let b=N>>1;while(b&&(j&b)){j^=b;b>>=1}j^=b;
  }
  for(let n=2;n<=N;n*=2){
   for(let k=0;k<n/2;k++){
    const c=Math.cos(-2*Math.PI*k/n),s=Math.sin(-2*Math.PI*k/n);
    for(let i=k;i<N;i+=n){
     const j=i+n/2,a=re[j]*c-im[j]*s,b=re[j]*s+im[j]*c;
     re[j]=re[i]-a;im[j]=im[i]-b;re[i]+=a;im[i]+=b;
    }
   }
  }
  for(let i=0;i<h;i++){
   const v=re[i]**2+im[i]**2;peak=Math.max(peak,v);mag[(h-1-i)*w+x]=v;
  }
 }
 for(let i=0;i<mag.length;i++){
  const v=Math.max(0,1+10*Math.log10(mag[i]/peak+1e-12)/75);
  data.data.set([6+248*v**2.8,13+203*v,19+135*Math.sin(v*2.35),255],4*i);
 }
 ctx.putImageData(data,0,0);
}
function wav(y){
 const bytes=new ArrayBuffer(44+y.length*2),d=new DataView(bytes);
 const str=(n,s)=>[...s].forEach((c,i)=>d.setUint8(i+n,c.charCodeAt(0)));
 str(0,'RIFF');str(8,'WAVEfmt ');str(36,'data');
 for(const [i,v] of [[4,bytes.byteLength-8],[16,16],[24,sr],[28,sr*2],[40,y.length*2]])d.setUint32(i,v,true);
 for(const [i,v] of [[20,1],[22,1],[32,2],[34,16]])d.setUint16(i,v,true);
 let peak=0;for(const v of y)peak=Math.max(peak,Math.abs(v));
 const gain=Math.min(4,.75/Math.max(peak,1e-6));
 for(let i=0;i<y.length;i++)d.setInt16(44+2*i,y[i]*gain*32767,true);
 return new Blob([bytes],{type:'audio/wav'});
}
async function update(){
 const key=++version,track=$('track').value,band=$('band').value,mix=$('mix').value;
 const back=$('direction').value==='Reverse',resume=!audio.paused;
 const previous=playingTrack===track?audio.currentTime:0;
 audio.pause();$('report').value='Preparing audio…';
 const decoder=new OfflineAudioContext(2,1,sr);
 if(!cache.has(track)){
  const resp=await fetch('radio'+track+'.mp3');if(!resp.ok)throw Error(resp.status);
  cache.set(track,await decoder.decodeAudioData(await resp.arrayBuffer()));
 }
 if(key!==version)return;
 const buf=cache.get(track),left=buf.getChannelData(0),right=buf.getChannelData(1);
 const render=new OfflineAudioContext(1,buf.length,sr),input=render.createBuffer(1,buf.length,sr);
 const x=input.getChannelData(0);
 for(let i=0;i<x.length;i++)x[i]=mix==='l'?left[i]:mix==='r'?right[i]:.5*(left[i]+(mix==='side'?-1:1)*right[i]);
 const source=render.createBufferSource();source.buffer=input;
 let tail=source;
 function filter(type,hz){
  const node=render.createBiquadFilter();node.type=type;node.frequency.value=hz;node.Q.value=-3;
  tail.connect(node);tail=node;
 }
 if(band==='lo'||band==='voice')filter('lowpass',band==='lo'?300:3400);
 if(band==='hi'||band==='voice')filter('highpass',band==='hi'?3400:300);
 tail.connect(render.destination);source.start();
 const samples=(await render.startRendering()).getChannelData(0);
 if(key!==version)return;
 if(back)samples.reverse();
 draw(samples);
 if(currentURL)URL.revokeObjectURL(currentURL);
 currentURL=URL.createObjectURL(wav(samples));
 playingTrack=track;
 audio.onloadedmetadata=()=>{
  if(key!==version)return;
  audio.currentTime=Math.min(previous,audio.duration);audio.playbackRate=+$('rate').value;
  $('end').textContent=audio.duration.toFixed(3)+' s';
  $('report').value='Radio '+track+' · '+mix+' · '+(back?'reversed':'forward')+' · 22.05 kHz';
  if(resume)audio.play().catch(()=>{});
 };
 audio.src=currentURL;
}
function refresh(){update().catch(()=>{$('report').value='Could not decode track. Open through HTTP in a browser supporting Web Audio.'})}
for(const id of ['track','mix','band','direction'])$(id).onchange=refresh;
$('rate').onchange=()=>audio.playbackRate=+$('rate').value;
audio.ontimeupdate=()=>$('cursor').style.left=(100*audio.currentTime/audio.duration||0)+'%';
$('spec').onclick=e=>{if(audio.duration)audio.currentTime=e.offsetX/$('spec').clientWidth*audio.duration};
refresh();
for(const b of document.querySelectorAll('[data-cue]'))b.onclick=async()=>{
 audio.pause();
 $('track').value=b.dataset.cue;$('direction').value='Forward';$('mix').value='mid';$('band').value='all';$('rate').value='1';
 const t=b.dataset.cue==='2'?2.65:6.95;
 try{
  await update();
  const expected=version;
  const jump=()=>{if(expected===version){audio.currentTime=t;audio.scrollIntoView({block:'center'})}};
  if(audio.readyState>=1)jump();else audio.addEventListener('loadedmetadata',jump,{once:true});
 }catch{$('report').value='Unable to prepare cue.'}
};
