from sim import *; import time, itertools
x=calls(0,181); P=greedy_posts(0,181); real=pd.read_pickle('real.pkl'); z=real[real.scored&real.rt.between(.01,120)&(real.ct<181*1440)]
t=time.time(); r=go(x,baseline_shifts(0,181,20),P); g=score(x,r); print('sec',time.time()-t)
def m(g):
    y=g[g.scored&g.rt.notna()].rt; return round((y<=10).mean(),4),round(y.median(),2),round(y.quantile(.9),2)
print('real',m(z))
for pad,ps,pa in itertools.product((10,30),(0,.5,1),(.4,1.)):
    r=go(x,baseline_shifts(0,181,pad),P,pstay=ps,pavail=pa); g=score(x,r); w=g.a-g.ct; print(pad,ps,pa,m(g),'waited',round((w[g.scored]>1).mean(),3),'P2 med',round(g[g.p3==0].rt.median(),1), 'busy h/wk',round(np.nansum(r[3])/60/(181/7)))
