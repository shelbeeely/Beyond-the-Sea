// 4× separable Keys cubic interpolation. Premultiply to protect transparent edges.
onmessage=({data:im})=>{
 const {width:w,height:h,data:p}=im,W=w*4,H=h*4;
 const edge=(n,max)=>Math.min(max-1,Math.max(0,n));
 const source=new Float32Array(p.length);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4,a=p[i+3]/255;
   source[i+3]=p[i+3];
   for(let c=0;c<3;c++){
    const k=i+c,v=p[k];
    const avg=(p[k+(x? -4:0)]+p[k+(x<w-1?4:0)]+p[k+(y?-w*4:0)]+p[k+(y<h-1?w*4:0)])/4;
    source[k]=a*(v+(a===1?Math.max(-9,Math.min(9,(v-avg)*.32)):0));
   }
 }
 function cubic(a,b,c,d,t){
   const v=b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
   return Math.max(Math.min(b,c)-2,Math.min(Math.max(b,c)+2,v));
 }
 const mid=new Float32Array(W*h*4);
 for(let x=0;x<W;x++){
  const u=(x+.5)/4-.5,j=Math.floor(u),t=u-j;
  const inds=[-1,0,1,2].map(k=>edge(j+k,w)*4);
  for(let y=0;y<h;y++)for(let c=0;c<4;c++){
   const i=y*w*4+c;
   mid[(y*W+x)*4+c]=cubic(source[i+inds[0]],source[i+inds[1]],source[i+inds[2]],source[i+inds[3]],t);
  }
 }
 const out=new Uint8ClampedArray(W*H*4);
 for(let y=0;y<H;y++){
  const u=(y+.5)/4-.5,j=Math.floor(u),t=u-j;
  const [a,b,c,d]=[-1,0,1,2].map(k=>edge(j+k,h)*W*4);
  for(let x=0;x<W*4;x+=4){
   const i=y*W*4+x;
   out[i+3]=cubic(mid[a+x+3],mid[b+x+3],mid[c+x+3],mid[d+x+3],t);
   if(out[i+3])for(let n=0;n<3;n++){
    const k=x+n;
    out[i+n]=cubic(mid[a+k],mid[b+k],mid[c+k],mid[d+k],t)*255/out[i+3];
   }
  }
 }
 postMessage({out,W,H},[out.buffer]);
};
