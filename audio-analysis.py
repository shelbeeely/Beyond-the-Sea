from scipy.signal import correlate
import numpy as np, itertools,subprocess
def read(i):
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f'docs/radio{i}.mp3','-ac','1','-ar','8000','-f','f32le','-']),dtype='f').astype(float)
 return (x-x.mean())/np.linalg.norm(x-x.mean())
for (a,x),(b,y) in itertools.combinations([(i,read(i)) for i in range(1,5)],2):
 print(a,b,round(max(abs(correlate(x,y))),4),round(max(abs(correlate(x,y[::-1]))),4))
for a,b in [(1,3),(2,4),(1,4)]:
 x,y=read(a),read(b)
 r=correlate(x,y);k=np.argmax(abs(r))-len(y)+1
 print(a,b,k/8000,r[k+len(y)-1])
 u=x[max(k,0):];v=y[max(-k,0):]
 print([round(float(np.corrcoef(u[i:i+2000],v[i:i+2000])[0,1]),2) for i in range(0,min(len(u),len(v))-1999,2000)])
import wave
x,y=read(2),read(4)
x=x[3152:3152+len(y)]
def fit(x,y):
 return x-y*(x@y)/(y@y)
for name,s in [('aligned2',x),('aligned4',y),('residual2',fit(x,y)),('residual4',fit(y,x))]:
 with wave.open('docs/'+name+'.wav','wb') as w:
  w.setparams((1,2,8000,0,'NONE','NONE'))
  w.writeframes((s*26000/np.max(np.abs(s))).astype('<i2').tobytes())
