"""Replay real calls against a set of shifts and waiting posts. Minutes from Jan 1 2025. Pre-drawn dice: every plan meets the same luck."""
import numpy as np, pandas as pd, json
from numba import njit
D=np.load('D.npy'); T=json.load(open('travel.json')); J=pd.read_pickle('jobs.pkl'); PL=pd.read_pickle('place.pkl'); SH=pd.read_pickle('shifts.pkl')
Q3=np.r_[T['p3'],np.ones(6)]; Q2=np.r_[T['p2'],np.ones(6)]

@njit(cache=True)
def drive(d,t,q,z,scale):
    b=int(t//240)%6
    f=(np.exp(q[2]) if b in(3,4) else (np.exp(q[3]) if b in(0,5) else 1.))*q[5+b]
    return max(.05,(q[0]*scale+q[1]*scale*d*f)*np.exp(q[4]*z))

@njit(cache=True)
def run(ct,site,p3,kind,dur,end,call,z,u, ss,se,styp,sloc, posts,npost, D,Q3,Q2, reserve,pstay,pavail,sig, blsok, prand, rnd, plan, moveup):
    # posts[w,b,r]: r-th post to cover in block b (w=1 weekend). reserve: a non-urgent call waits while free ambulances <= reserve
    n=len(ct); m=len(ss); INF=1e18
    free=ss.copy(); loc=sloc.copy(); org=sloc.copy(); left=ss.copy(); arr=ss.copy(); post=np.full(m,-1)
    out=np.full(n,np.nan); asg=np.full(n,np.nan); who=np.full(n,-1); busy=np.zeros(m); over=np.zeros(m)
    todo=np.zeros(m,np.int64)   # 1 = needs a post when it comes free
    todo[:]=1
    wait=np.empty(4000,np.int64); nw=0; ptr=0; lo=0; ret=np.zeros(m,np.int8)
    t=ct[0]; lastb=-1; moves=np.zeros(m); extra=np.zeros(m)
    idx=np.empty(400,np.int64); taken=-1.*np.ones(n)
    while ptr<n or nw>0:
        # next event: a new call, or (if anyone waits) the next minute
        if ptr<n and (nw==0 or ct[ptr]<=t+.5): t=max(t,ct[ptr]); wait[nw]=ptr; nw+=1; ptr+=1
        else: t=t+.5
        if nw>3900: break
        while lo<m and se[lo]<t-600: lo+=1
        # on-duty and free
        k=0
        for j in range(lo,m):
            if ss[j]>t: break
            if se[j]>t and free[j]<=t: 
                idx[k]=j; k+=1
        wd=int(t//1440); w=1 if (wd+2)%7>=5 else 0; b=int(t//240)%6     # Jan 1 2025 = Wednesday
        if plan and w*6+b!=lastb:                      # a new list starts: whoever waits at a post the new list does not want is sent on
            lastb=w*6+b
            for a in range(k):
                j=idx[a]; keep=False
                for r in range(min(k,npost)):
                    if posts[w,b,r]==post[j]: keep=True
                if not keep: todo[j]=1; post[j]=-1
        # give a post to everyone who came free since last time, in the order they came free
        for a in range(k):
            j=idx[a]
            if todo[j]:
                todo[j]=0
                h=(j*7919+int(free[j]*7)%100000)
                if u[h%len(u)]<pstay: post[j]=-1; continue
                best=-1
                if u[(h+50021)%len(u)]<prand:
                    best=rnd[int(u[(h+77003)%len(u)]*len(rnd))]; org[j]=loc[j]; left[j]=free[j]; arr[j]=free[j]+1.6*D[loc[j],best]+1; post[j]=best; loc[j]=best; continue
                for r in range(npost):
                    p=posts[w,b,r]
                    if p<0: break
                    cov=0; need=1
                    for r2 in range(r):
                        if posts[w,b,r2]==p: need+=1
                    for c in range(k):
                        if idx[c]!=j and post[idx[c]]==p: cov+=1
                    if cov<need: best=p; break
                if best>=0:
                    t0=max(free[j],t) if plan else free[j]
                    if plan and arr[j]>t: loc[j]=org[j] if (t-left[j])*2<(arr[j]-left[j]) else loc[j]
                    if loc[j]!=best: moves[j]+=1
                    org[j]=loc[j]; left[j]=t0; arr[j]=t0+1.6*D[loc[j],best]+1; post[j]=best; loc[j]=best
        # serve waiting, urgent first
        nofree=False
        for pas in (1,0):
            i=0
            while i<nw:
                c=wait[i]
                if p3[c]!=pas: i+=1; continue
                if nofree: break                       # speed only: nobody is free, so no waiting call can be served
                nf=0
                for a in range(k):
                    if free[idx[a]]<=t: nf+=1
                if nf==0: nofree=True; break
                if (pas==0 and nf<=reserve and t-ct[c]<30): i+=1; continue
                best=-1; bd=INF
                for a in range(k):
                    j=idx[a]
                    if free[j]>t: continue
                    if styp[j]==2 and pas==1: continue               # basic crews do not take life-threatening calls
                    if styp[j]==1 and u[(c*13+j*101)%len(u)]>pavail: continue
                    if arr[j]>t:
                        fr=(t-left[j])/(arr[j]-left[j]); dd=(1-fr)*D[org[j],site[c]]+fr*D[loc[j],site[c]]
                    else: dd=D[loc[j],site[c]]
                    x=dd*np.exp(sig*z[(c*17+j*29)%len(z)])
                    if styp[j]==2: x-=blsok
                    if x<bd: bd=x; best=j; bdd=dd
                if best<0: i+=1; continue
                j=best
                if plan and moveup and post[j]>=0:      # refill the emptied post from the least important one
                    rk=-1; low=-1; lr=-1
                    for r in range(npost):
                        if posts[w,b,r]==post[j]: rk=r; break
                    for a in range(k):
                        q=idx[a]
                        if q==j or free[q]>t or post[q]<0 or todo[q]: continue
                        r1=npost
                        for r in range(npost):
                            if posts[w,b,r]==post[q]: r1=r
                        if r1>lr: lr=r1; low=q
                    if low>=0 and rk>=0 and lr>rk: todo[low]=1; post[low]=-1
                tt=drive(bdd,t,Q3 if pas else Q2,z[c],1.)
                asg[c]=t; who[c]=j
                if kind[c]==1: out[c]=t+tt; f=t+tt+dur[c]
                else: f=t+dur[c]
                busy[j]+=f-t; free[j]=f; loc[j]=end[c]; post[j]=-1; todo[j]=1
                if f>se[j]: over[j]=f-se[j]
                for q in range(i,nw-1): wait[q]=wait[q+1]
                nw-=1
    return asg,out,who,busy,over,moves

def calls(a,b):
    x=J[(J.ct>=a*1440)&(J.ct<b*1440)].sort_values(['ct','call_number','k']); return x
def baseline_shifts(a,b,pad,scale=1.,seed=5):
    s=SH[(SH.e>=a*1440-600)&(SH.s<b*1440)&(SH.n>1)].sort_values('s').copy(); rng=np.random.default_rng(seed)
    if scale<1: s=s[rng.random(len(s))<scale]
    if scale>1: s=pd.concat([s,s[rng.random(len(s))<scale-1]])
    ss=s.s.values-pad*rng.random(len(s))*2; se=s.e.values+pad*rng.random(len(s))
    o=np.argsort(ss); ty=s.ty.map({'MEDIC':0,'PRIVATE':1,'BLS':2}).values.astype(np.int64)
    st=np.where(ty==0,int(PL[PL.name=='S49'].i.iloc[0]),0)
    al=PL[PL.name=='S25'].i.iloc[0]; st=np.where(ty==0,st,al)
    return ss[o],se[o],ty[o],st[o].astype(np.int64)
RND=PL[PL.kind=='station'].i.values.astype(np.int64)
def go(x,shifts,posts,reserve=0,pstay=0.,pavail=1.,sig=.25,blsok=6.,seed=3,Q3=Q3,Q2=Q2,prand=0.,plan=False,moveup=False):
    rng=np.random.default_rng(seed); z=rng.standard_normal(200003); u=rng.random(100003)
    zz=np.r_[z]; n=len(x)
    if n>len(zz): zz=rng.standard_normal(n+7)
    return run(x.ct.values.astype(float),x.i.values.astype(np.int64),x.dp3.values.astype(np.int64),x.kind.values.astype(np.int64),x.dur.values.astype(float),x.end.values.astype(np.int64),x.k.values.astype(np.int64),zz,u,*shifts,posts,posts.shape[2],D,Q3,Q2,reserve,pstay,pavail,sig,blsok,prand,RND,plan,moveup)
def score(x,r,clock='assign'):
    asg,out=r[0],r[1]; y=x[['call_number','ct','scored','p3','i']].copy(); y['asg']=asg; y['out']=out
    g=y.groupby('call_number',sort=False).agg(ct=('ct','first'),scored=('scored','first'),p3=('p3','first'),i=('i','first'),a=('asg','min'),o=('out','min'))
    g['rt']=g.o-(g.a if clock=='assign' else g.ct)
    if clock=='call': g.loc[g.a.isna(),'rt']=1e9        # never served before the replay stopped: a miss
    return g
def greedy_posts(a,b,n=45,cover=6.,decay=.45):
    """posts that cover the past life-threatening calls best, one block at a time (used for today's setup, whose real posts are not published)"""
    c=PL.i.values; x=J[(J.ct>=a*1440)&(J.ct<b*1440)&(J.k==0)&(J.dp3==1)]; day=(x.ct//1440).astype(int); we=((day+2)%7>=5).astype(int); bl=((x.ct//240)%6).astype(int)
    P=np.full((2,6,n),-1,np.int64)
    for w in (0,1):
        for k in range(6):
            s=x.i.values[(we==w)&(bl==k)]; W=np.ones(len(s)); C=np.exp(-(D[c][:,s]/cover)**2)
            for r in range(n): j=(C*W).sum(1).argmax(); P[w,k,r]=c[j]; W*=1-C[j]*(1-decay)
    return P

def plan_shifts(rows,a,b,seed=5):
    """rows: start hour, hours, ambulances, days. City ambulances only; the private and basic crews are the real ones of those days."""
    ss=[];se=[]
    for d in range(a-1,b):
        we=(d+2)%7>=5
        for r in rows:
            if r['days']=='all' or (r['days']=='weekend')==we:
                for _ in range(int(r['ambulances'])): ss.append(d*1440+r['start']*60.); se.append(d*1440+r['start']*60.+r['hours']*60.)
    s2,e2,t2,l2=baseline_shifts(a,b,FZ['pad']); k=t2!=0; st=PL[PL.name=='S49'].i.iloc[0]
    ss=np.r_[ss,s2[k]];se=np.r_[se,e2[k]];ty=np.r_[np.zeros(len(ss)-k.sum(),np.int64),t2[k]];lo=np.r_[np.full(len(ss)-k.sum(),st),l2[k]]
    o=np.argsort(ss,kind='stable'); return ss[o],se[o],ty[o],lo[o].astype(np.int64)
FZ=json.load(open('frozen.json')) if __import__('os').path.exists('frozen.json') else dict(pad=15)
QF=np.array(FZ['Q3']) if 'Q3' in FZ else Q3
def used(sh,r):
    k=sh[2]==0; return (sh[1]-sh[0])[k].sum()/60, r[4][k].sum()/60, r[5][k].sum()
