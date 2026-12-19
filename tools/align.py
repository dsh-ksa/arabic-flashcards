import sys,json,wave,numpy as np
wav,start,end,first,last,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
w=wave.open(wav);sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
x=x[int(start*sr):int(end*sr)];hop=int(sr*.01)
db=20*np.log10(np.array([np.sqrt(np.mean(x[i:i+hop]**2)) for i in range(0,len(x)-hop,hop)])+1e-9)
thr=np.percentile(db,20)+6;q=db<thr
gaps=[];i=0
while i<len(q):
  if q[i]:
    j=i
    while j<len(q) and q[j]:j+=1
    if i>0 and j<len(q) and j-i>=5:gaps.append(((i+j)/2,j-i))
    i=j
  else:i+=1
items=[it for c in json.load(open('/home/user/build/audio_script.json')) for it in c if first<=it[0]<=last]
L=np.array([len(t.replace(' ','')) for _,_,t in items],float);n=len(items)
T=len(q);P=[0.0]+[g[0] for g in gaps]+[T];G=[99]+[g[1] for g in gaps]+[99];m=len(P)
# fit speech rate: total = n*a + b*sum(L); assume a = 35 frames pause/onset
a=35.0;b=(T-n*a)/L.sum()
for it in range(3):
  E=a+b*L
  INF=1e18;dp=np.full((n+1,m),INF);bk=np.zeros((n+1,m),int);dp[0,0]=0
  for k in range(1,n+1):
    for j in range(1,m):
      best=INF;bi=0
      for i2 in range(max(0,j-12),j):
        if dp[k-1,i2]>=INF:continue
        d=P[j]-P[i2];c=dp[k-1,i2]+((d-E[k-1])/E[k-1])**2*10 - (min(G[j],60)/60 if j<m-1 else 0)
        if c<best:best,bi=c,i2
      dp[k,j]=best;bk[k,j]=bi
  path=[m-1];k=n
  while k>0:path.append(bk[k,path[-1]]);k-=1
  path=path[::-1];D=np.array([P[path[k+1]]-P[path[k]] for k in range(n)])
  A=np.vstack([np.ones(n),L]).T;a,b=np.linalg.lstsq(A,D,rcond=None)[0]
  print("iter",it,"cost",round(dp[n,m-1],2),"a",round(a,1),"b",round(b,2),"corr",round(np.corrcoef(L,D)[0,1],3))
segs=[(start+P[path[k]]*.01,start+P[path[k+1]]*.01) for k in range(n)]
res=(D-(a+b*L))/(a+b*L)
for k in np.argsort(-abs(res))[:6]:print("worst",items[k][0],items[k][2],round(D[k]/100,2),"exp",round((a+b*L[k])/100,2))
json.dump([[it[0],it[1],s,e] for it,(s,e) in zip(items,segs)],open(out,'w'))
