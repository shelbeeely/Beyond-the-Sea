import zlib,struct,pathlib
d=zlib.decompress(open('docs/somethinginthesea.swf','rb').read()[8:])
header=d[:(5+4*(d[0]>>3)+7)//8+2]+b'\1\0'
def movie(name,a):
 b=header+struct.pack('<HI',831,len(a))+a+b'\x40\0\0\0'
 pathlib.Path('docs/'+name+'.swf').write_bytes(b'FWS\x08'+struct.pack('<I',8+len(b))+b)
for n in range(1,11):
 a=b'\x96\x0a\0\0day\0\x07'+struct.pack('<I',n)+b'\x1d\x07\0'
 movie('day'+str(n)+('pm' if n==10 else ''),a)
 if n==10:movie('day10am',a)
movie('top',b'\x07\0')
