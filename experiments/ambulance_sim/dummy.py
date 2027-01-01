from sim import *
import sys
a,b=365,728; x=calls(a,b); wk=(b-a)/7; K=FZ['K']
def rep(n,sh,P,**k):
    o=[]
    for sd in (3,4,5):
        r=go(x,sh,P,Q3=QF,seed=sd,**k); g=score(x,r,'call'); y=g[g.scored&g.rt.notna()]; o.append((y.rt<=10).mean())
    s,ov,mv=used(sh,r); p2=g[(g.p3==0)&g.rt.notna()].rt
    print(f"{n:34s} {np.mean(o):.4f} ±{np.std(o):.4f} med {y.rt.median():.2f} p90 {y.rt.quantile(.9):.2f} | P2 med {p2.median():.1f} p90 {p2.quantile(.9):.1f} | h/wk {s/wk:.0f}+{ov/wk:.0f} moves/wk {mv/wk:.0f}")
P=greedy_posts(0,365); B=baseline_shifts(a,b,FZ['pad'])
rep('today',B,P,**K)
rep('today roster, greedy posts',B,P,pavail=.4,sig=.15,plan=True)
rep('  + move up',B,P,pavail=.4,sig=.15,plan=True,moveup=True)
def S(*r): return [dict(start=q[0],hours=q[1],ambulances=q[2],days='all') for q in r]
flat=S((0,12,20),(12,12,20)); dem=S((6,12,9),(9,12,9),(11,12,9),(13,12,4),(18,12,10)); 
for nm,sh in (('flat',flat),('demand',dem)):
    print(nm,sum(q['hours']*q['ambulances'] for q in sh)*7); s=plan_shifts(sh,a,b)
    rep(nm+' greedy',s,P,pavail=.4,sig=.15,plan=True); rep(nm+' greedy moveup',s,P,pavail=.4,sig=.15,plan=True,moveup=True); rep(nm+' reserve4 mu',s,P,pavail=.4,sig=.15,plan=True,moveup=True,reserve=4)
one=np.full_like(P,-1); one[:,:,0]=PL[PL.name=='S49'].i.iloc[0]; rep('demand, all wait at S49/stay',plan_shifts(dem,a,b),one,pavail=.4,sig=.15,plan=True)
rnd=np.tile(np.random.default_rng(0).permutation(RND)[:43],(2,6,1)); rep('demand, random station list',plan_shifts(dem,a,b),rnd,pavail=.4,sig=.15,plan=True)
