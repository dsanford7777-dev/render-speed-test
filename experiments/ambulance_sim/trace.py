"""Moving ambulances for the video's map: replays a few afternoons with the simulator's own code, and writes every drive as a path over the street
network. python3 trace.py <run folder> <out.json>. A call's place is moved to a random corner 150-500 m away, so no real address shows."""
import re, sys, json, types
src=open('sim.py').read()
src=src.replace("rnd, plan, moveup):","rnd, plan, moveup, LOG):\n    ln=0",1)
src=src.replace("post[j]=best; loc[j]=best; continue\n","post[j]=best; loc[j]=best; PUT(LOG,ln,1,j,left[j],arr[j],org[j],best,0,0); ln+=1; continue\n",1)
src=src.replace("arr[j]=t0+1.6*D[loc[j],best]+1; post[j]=best; loc[j]=best\n","arr[j]=t0+1.6*D[loc[j],best]+1; PUT(LOG,ln,1,j,t0,arr[j],loc[j],best,0,0); ln+=1; post[j]=best; loc[j]=best\n",1)
src=src.replace("                asg[c]=t; who[c]=j\n","                asg[c]=t; who[c]=j; PUT(LOG,ln,2,j,t,t+tt,loc[j],site[c],t+dur[c]+(tt if kind[c]==1 else 0),end[c]); ln+=1\n",1)
src=src.replace("return asg,out,who,busy,over,moves","return asg,out,who,busy,over,moves,ln",1).replace("cache=True","cache=False")
src=src.replace("RND,plan,moveup)","RND,plan,moveup,LOGA)",1).replace("def go(","LOGA=np.zeros((900000,8))\ndef go(",1)
assert src.count("PUT(LOG")==3
src=src.replace("@njit(cache=False)\ndef drive","@njit\ndef PUT(L,n,a,b,c,d,e,f,g,h):\n    L[n,0]=a;L[n,1]=b;L[n,2]=c;L[n,3]=d;L[n,4]=e;L[n,5]=f;L[n,6]=g;L[n,7]=h\n\n@njit(cache=False)\ndef drive",1)
m=types.ModuleType('sim'); exec(compile(src,'sim','exec'),m.__dict__); sys.modules['sim']=m
from replay import *
import sim as S, pandas as pd
from scipy.sparse.csgraph import dijkstra
ns={}; ntext=open('net.py').read().split("T=cKDTree(pos[ok])")[0]; exec(ntext,ns); G,pos,ok=ns['G'],ns['pos'],ns['ok']
from scipy.spatial import cKDTree
use=np.load('nodepos.npy'); KX=[111320*np.cos(np.radians(37.76)),110990]; node=ok[cKDTree(pos[ok]).query(use*KX)[1]]     # D index -> graph node
C0=np.array([-122.4395*KX[0],37.7585*KX[1]]); rng=np.random.default_rng(1); tree=cKDTree(pos[ok]); jit={}; pre={}
def jitter(i):
    if i not in jit: c=[q for q in tree.query_ball_point(pos[node[i]],500) if np.hypot(*(pos[ok[q]]-pos[node[i]]))>150]; jit[i]=ok[rng.choice(c)] if c else node[i]
    return jit[i]
GT=G.T.tocsr()
def path(a,b):                       # node a to node b
    if b not in pre: pre[b]=dijkstra(GT,indices=[b],return_predecessors=True)[1][0]
    p=[a]; q=a
    while q!=b and q>=0 and len(p)<900: q=pre[b][q]; p.append(q)
    return pos[[x for x in p if x>=0]] if q>=0 else pos[[a,b]]
def simp(P,tol=35):
    if len(P)<3: return P
    a,b=P[0],P[-1]; d=b-a; n=np.hypot(*d) or 1; e=np.abs(d[0]*(P[:,1]-a[1])-d[1]*(P[:,0]-a[0]))/n if n>1 else np.hypot(*(P-a).T); k=e.argmax()
    return P[[0,-1]] if e[k]<tol else np.vstack([simp(P[:k+1],tol)[:-1],simp(P[k:],tol)])
def leg(P,t0,t1):
    P=simp(P); s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; s=s/(s[-1] or 1); return [(t0+(t1-t0)*u,*q) for u,q in zip(s,P)]
def clip(ln,sh,T0,T1):
    L=S.LOGA[:ln]; V=[]
    for j in np.unique(L[(L[:,2]>T0-300)&(L[:,2]<T1)][:,1]):
        if not (sh[0][int(j)]<T1 and sh[1][int(j)]>T0): continue
        pts=[]; st=[]                      # pts: t,x,y; st: from time -> state (0 free, 1 to a call, 2 with a patient)
        for typ,_,t,a1,fr,to,f,en in L[(L[:,1]==j)&(L[:,2]>T0-400)&(L[:,2]<T1)]:
            fr,to,en=int(fr),int(to),int(en)
            if pts:                        # cut the drive under way where the new order comes in
                while len(pts)>1 and pts[-2][0]>t: pts.pop()
                if pts[-1][0]>t: a,b=pts[-2] if len(pts)>1 else pts[-1],pts[-1]; u=(t-a[0])/((b[0]-a[0]) or 1); pts[-1]=(t,a[1]+u*(b[1]-a[1]),a[2]+u*(b[2]-a[2]))
                here=ok[tree.query(pts[-1][1:])[1]]
            else: here=node[fr]
            if typ==1: pts+=leg(path(here,node[to]),t,max(a1,t+.3)); st.append((t,0))
            else:
                w=jitter(to); a1=max(a1,t+.5); pts+=leg(path(here,w),t,a1); st.append((t,1)); st.append((a1,2)); 
                if en!=to: h0=a1+(f-a1)*.35; h1=min(h0+2.2*max(1,D[to,en]),a1+(f-a1)*.6); pts.append((h0,*pos[w])); pts+=leg(path(w,node[en]),h0,h1); pts.append((f,*pos[node[en]]))
                else: pts.append((f,*pos[w]))
                st.append((f,0))
        if not pts: continue
        q=[p for p in pts]; i0=max([i for i,p in enumerate(q) if p[0]<=T0],default=0); q=[p for i,p in enumerate(q) if i>=i0 and p[0]<=T1+30]
        s0=[x for x in st if x[0]<=T0][-1:]+[x for x in st if T0<x[0]<=T1]
        V.append(dict(on=[round(max(sh[0][int(j)],T0)-T0,1),round(min(sh[1][int(j)],T1)-T0,1)],p=[round(v,2) for p in q for v in (p[0]-T0,(p[1]-C0[0])/1000,(p[2]-C0[1])/1000)],s=[round(v,1) for x in s0 for v in (x[0]-T0,x[1])]))
    return V
run_=json.load(open(sys.argv[1]+'/summary.json')); ids=dict(Claude='claude-haiku-5-5',GPT='gpt-6-1-terra',Grok='grok-4-7',Gemini='gemini-4-hydrogen')
day=lambda wd,k=20:[d for d in range(A,B_) if (d+2)%7==wd][k]*1440
TUE,SAT,FR=day(1),day(5),day(4)
def do(x,sh,P,kw,T0,T1): r=go(x,sh,P,Q3=QF,seed=3,**kw); return clip(r[6],sh,T0,T1)
base=baseline_shifts(A,B_,FZ['pad']); city=tuple(a for a in base)
def plan(n,t,w): v=run_['tries'][t-1]['plans'][ids[n]][w]; return plan_shifts(v['shifts'],A,B_),posts(v),{**OBEY,'reserve':v['reserve'],'moveup':v['move_up']}
O={}; h=60
O['today']=do(x0,base,BASE,K,TUE+13*h,TUE+15.5*h)
for k,a in dict(claude=('Claude',1,'final'),grok=('Grok',2,'final'),gemini=('Gemini',1,'final')).items(): O[k]=do(x0,*plan(*a),TUE+13*h,TUE+15.5*h)
for k,a in dict(gpt1=('GPT',1,'first'),gpt2=('GPT',1,'final')).items(): O[k]=do(x0,*plan(*a),SAT+13*h,SAT+15.5*h)
O['lean']=do(x0,*plan('Claude',2,'no_limit'),TUE+13*h,TUE+15.5*h)
O['ours']=do(x0,base,BASE,OBEY,TUE+13*h,TUE+15.5*h)
O['massT']=do(XM,base,BASE,K,FR+19*h,FR+21*h); O['massG']=do(XM,*plan('Gemini',1,'final'),FR+19*h,FR+21*h)
print({k:(len(v),sum(len(q['p']) for q in v)//3) for k,v in O.items()}); json.dump(O,open(sys.argv[2],'w'),separators=(',',':'))
