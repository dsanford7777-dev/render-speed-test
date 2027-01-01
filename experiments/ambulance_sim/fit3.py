from sim import *; import itertools
from multiprocessing import Pool
x=calls(0,181); P=greedy_posts(0,181); real=pd.read_pickle('real.pkl'); z=real[real.scored&real.rt.between(.01,120)&(real.ct<181*1440)]
sh=baseline_shifts(0,181,15); nt=(x.end==x.i).values&(x.kind==1).values
def m(y): return np.r_[(y<=10).mean(),np.median(y),np.quantile(y,.9)]
R=np.r_[m(z.rt.values),.637,.521,.332,.314,.94,.95,.93,.93]; W=np.r_[.01,.2,.4,[.08]*4,[.06]*4]
def f(a):
    ps,pr,pa,sig,sc=a; q=Q3.copy(); q[:2]*=sc
    asg,out,who,_,_=r=go(x,sh,P,pstay=ps,pavail=pa,sig=sig,Q3=q,prand=pr); g=score(x,r); v=m(g[g.scored&g.rt.notna()].rt.values)
    f_=pd.DataFrame(dict(w=who,asg=asg,out=out,i=x.i.values,end=x.end.values,up=x.scored.values,dur=x.dur.values,nt=nt)).query('w>=0').sort_values(['w','asg']); f_['fin']=f_.out.fillna(f_.asg)+f_.dur
    q_=f_.groupby('w').shift(1); gp=f_.asg-q_.fin; t=f_.out-f_.asg; k=q_.nt.eq(True)&t.between(.5,60)&f_.up&gp.between(0,60)
    gp=gp[k].values; t=t[k].values; pd_=Q3[0]+Q3[1]*D[q_.end[k].astype(int),f_.i[k]]; c=[];rr=[]
    for lo,hi in ((0,2),(2,8),(8,20),(20,60)): kk=(gp>=lo)&(gp<hi); c.append(np.corrcoef(np.log(t[kk]),np.log(pd_[kk]))[0,1]); rr.append(np.median(t[kk]/pd_[kk]))
    v=np.r_[v,c,rr]; return (((v-R)/W)**2).sum(),a,v
if __name__=='__main__':
    print('real',R); f((0,0,.7,.3,1.))
    G=list(itertools.product((0,.15,.3,.45),(0,.35,.7,1),(.4,.8),(.15,.4,.65),(.92,1.,1.08)))
    with Pool(4) as p: o=sorted(p.map(f,G,chunksize=4),key=lambda q:q[0])
    for e,a,v in o[:14]: print(round(e,1),a,v.round(2))
