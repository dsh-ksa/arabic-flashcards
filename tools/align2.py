import sys,json,wave,numpy as np
wav,start,end,first,last,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
w=wave.open(wav);sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
x=x[int(start*sr):int(end*sr)];hop=int(sr*.01)
db=20*np.log10(np.array([np.sqrt(np.mean(x[i:i+hop]**2)) for i in range(0,len(x)-hop,hop)])+1e-9)
sm=np.convolve(db,np.ones(5)/5,'same');med=np.median(db)
# candidates: local minima in 15-frame window below med-8
C=[]
for i in range(8,len(sm)-8):
  if sm[i]==sm[i-8:i+9].min() and sm[i]<med-8:
    if C and i-C[-1][0]<10:
      if sm[i]<C[-1][1]:C[-1]=(i,sm[i])
      continue
    C.append((i,sm[i]))
items=[it for c in json.load(open('/home/user/build/audio_script.json')) for it in c if first<=it[0]<=last]
L=np.array([len(t.replace(' ','').replace('،','')) for _,_,t in items],float);K=np.array([t.count('،') for _,_,t in items],float);n=len(items);T=len(sm)
P=[0]+[c[0] for c in C]+[T];V=[-99]+[c[1] for c in C]+[-99];m=len(P)
deep=np.array([1]+[int(v<-65) for v in V[1:-1]]+[1]);cd=np.cumsum(deep)
rew=np.array([0]+[min(1.0,(med-v)/40) for v in V[1:-1]]+[0])
DR=float(sys.argv[7]) if len(sys.argv)>7 else 3;a=40.0;cc=30.0;b=(T-n*a-cc*K.sum())/L.sum()
for it in range(3):
  E=a+b*L+cc*K;INF=1e18;dp=np.full((n+1,m),INF);bk=np.zeros((n+1,m),int);dp[0,0]=0
  for k in range(1,n+1):
    for j in range(1,m):
      best=INF;bi=0
      for i2 in range(max(0,j-30),j):
        if dp[k-1,i2]>=INF:continue
        d=P[j]-P[i2]
        if d<20:continue
        c=dp[k-1,i2]+((d-E[k-1])/E[k-1])**2*6-2*rew[j]-(DR if deep[j] and j<m-1 else 0)+8*max(0,(cd[j-1]-cd[i2])-K[k-1])
        if c<best:best,bi=c,i2
      dp[k,j]=best;bk[k,j]=bi
  path=[m-1];k=n
  while k>0:path.append(bk[k,path[-1]]);k-=1
  path=path[::-1];D=np.array([P[path[k+1]]-P[path[k]] for k in range(n)],float)
  a,b,cc=np.linalg.lstsq(np.vstack([np.ones(n),L,K]).T,D,rcond=None)[0];cc=max(cc,0)
print("cands",len(C),"deep",int(deep.sum())-2,"corr",round(np.corrcoef(L,D)[0,1],3),"deep skipped inside segs",int(sum(cd[path[k+1]-1]-cd[path[k]] for k in range(n))))
Ex=a+b*L+cc*K;res=(D-Ex)/Ex;print('fit a,b,c',round(a),round(b,1),round(cc));print('corr pred',round(np.corrcoef(Ex,D)[0,1],3))
for k in np.argsort(-abs(res))[:5]:print("worst",items[k][0],items[k][2],round(D[k]/100,2),"exp",round(Ex[k]/100,2))
json.dump([[it[0],it[1],start+P[path[k]]*.01,start+P[path[k+1]]*.01] for k,it in enumerate(items)],open(out,'w'))
