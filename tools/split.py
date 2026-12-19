import sys,json,wave,numpy as np
wav,start,end,first,last=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
w=wave.open(wav);sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
x=x[int(start*sr):int(end*sr)];hop=int(sr*.01)
rms=np.array([np.sqrt(np.mean(x[i:i+hop]**2)) for i in range(0,len(x)-hop,hop)])
db=20*np.log10(rms+1e-9);thr=np.percentile(db,20)+6
quiet=db<thr
gaps=[];i=0
while i<len(quiet):
  if quiet[i]:
    j=i
    while j<len(quiet) and quiet[j]:j+=1
    if i>0 and j<len(quiet):gaps.append((j-i,i,j))
    i=j
  else:i+=1
n=last-first+1
# pick n-1 longest gaps, then ensure segment min length
gaps.sort(reverse=True);sel=sorted(gaps[:n-1],key=lambda g:g[1])
cuts=[0]+[(g[1]+g[2])//2 for g in sel]+[len(quiet)]
segs=[(cuts[k]*0.01+start,cuts[k+1]*0.01+start) for k in range(n)]
chunks=json.load(open('/home/user/build/audio_script.json'))
items=[it for c in chunks for it in c if first<=it[0]<=last]
L=np.array([len(t) for _,_,t in items]);D=np.array([b-a for a,b in segs])
print("gaps found",len(gaps),"thr",round(thr,1),"smallest chosen gap",min(g[0] for g in sel)*10,"ms, next unchosen",gaps[n-1][0]*10 if len(gaps)>=n else None,"ms")
print("corr len vs dur",round(np.corrcoef(L,D)[0,1],3))
for (i,id_,t),(a,b) in zip(items,segs):
  if (b-a)/len(t)>0.2 or (b-a)/len(t)<0.04: print("odd",i,t,round(b-a,2))
json.dump([[i,id_,a,b] for (i,id_,t),(a,b) in zip(items,segs)],open(sys.argv[6],'w'))
