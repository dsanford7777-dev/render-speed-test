from sim import *; import itertools, sys
from multiprocessing import Pool
x=calls(0,181); P=greedy_posts(0,181); real=pd.read_pickle('real.pkl'); z=real[real.scored&real.rt.between(.01,120)&(real.ct<181*1440)]
sh={p:baseline_shifts(0,181,p) for p in (15,)}
def m(y,t): 
    b=((t//240)%6).astype(int); return np.r_[(y<=10).mean(),np.median(y),np.quantile(y,.9),[(y[b==k]<=10).mean() for k in range(6)]]
R=m(z.rt.values,z.ct.values)
def f(a):
    ps,pa,sig,sc=a; q=Q3.copy(); q[1]*=sc; q[0]*=sc; o=[]
    r=go(x,sh[15],P,pstay=ps,pavail=pa,sig=sig,Q3=q); g=score(x,r); g=g[g.scored&g.rt.notna()]
    v=m(g.rt.values,g.ct.values); e=(v-R)/np.r_[.01,.25,.6,[.04]*6]; return (e**2).sum(),a,v
if __name__=='__main__':
    print('real',R.round(3)); f((0,.7,.3,1.))
    G=list(itertools.product((0,.25,.5,.75,1),(.4,.7,1),(.15,.4),(1.,1.08,1.16,1.24)))
    with Pool(4) as p: o=sorted(p.map(f,G),key=lambda q:q[0])
    for e,a,v in o[:14]: print(round(e,2),a,v.round(3))
