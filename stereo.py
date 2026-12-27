import numpy as np,subprocess
from scipy.signal import correlate,welch,find_peaks
from itertools import combinations
from scipy.signal import spectrogram
tracks=[]
for i in range(1,5):
 b=subprocess.check_output(['ffmpeg','-v','error','-i',f'docs/radio{i}.mp3','-f','f32le','-'])
 l,r=np.frombuffer(b,np.float32).reshape(-1,2).T.astype(float)
 print(i,len(l),np.corrcoef(l,r)[0,1],np.std(l-r)/np.std(l+r))
 tracks.append([(l+r)/2,(l-r)/2])
for ch in range(2):
 for i,j in combinations(range(4),2):
  x,y=tracks[i][ch],tracks[j][ch]
  if not np.std(x)*np.std(y):continue
  c=correlate(x,y)/(np.linalg.norm(x)*np.linalg.norm(y))
  ix=find_peaks(abs(c),distance=2205)[0]
  print(ch,i+1,j+1,[(round((k-len(y)+1)/22050,5),round(c[k],3)) for k in sorted(ix,key=lambda k:-abs(c[k]))[:3]])
from scipy.signal import spectrogram
for n, (x,y) in enumerate(tracks):
 f,t,z=spectrogram(x,22050,nperseg=4096,noverlap=3600,nfft=8192,window='hann')
 def peaks(a):
  ix=find_peaks(a,distance=7)[0];return [(round(float(f[i]),1),round(10*float(np.log10(a[i]/np.median(a[:1300]))))) for i in sorted(ix,key=lambda i:-a[i])[:4]]
 print(n+1,'all',peaks(z.mean(axis=1)))
 for i in range(0,len(t),18):
  v=peaks(z[:,i:i+18].mean(axis=1))
  if v[0][1]>20:print(round(float(t[i]),2),v)
for n,targets,lo,hi in [(2,[514,910],2.2,3.9),(4,[646,242],6.9,8.45)]:
 x=tracks[n-1][0]
 f,t,z=spectrogram(x,22050,nperseg=2048,noverlap=1800,nfft=4096,window='hann')
 for tg in targets:
  v=z[np.abs(f-tg)<9].max(axis=0)
  ratio=10*np.log10(v/(np.median(z[(f>=tg-110)&(f<=tg+110)],axis=0)+1e-20)+1e-20)
  print(n,tg,[(round(float(t[i]),2),round(float(np.median(ratio[i:i+9])))) for i in range(0,len(t)-8,9) if lo<t[i]<hi])
