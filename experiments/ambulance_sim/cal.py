from sim import *
x=calls(0,181); P=greedy_posts(0,181); real=pd.read_pickle('real.pkl'); z=real[real.scored&real.rt.between(.01,120)&(real.ct<181*1440)]
sh=baseline_shifts(0,181,15); K=dict(pstay=.45,prand=1.,pavail=.4,sig=.15)
b=lambda t:((t//240)%6).astype(int); lg=lambda y,t:np.array([np.log(y[b(t)==k]).mean() for k in range(6)]); R=lg(z.rt.values,z.ct.values); q=Q3.copy()
for it in range(6):
    g=score(x,go(x,sh,P,Q3=q,**K)); g=g[g.scored&g.rt.notna()]; q[5:]*=np.exp((R-lg(g.rt.values,g.ct.values))*1.1)
    print(q[5:].round(3),[round((g.rt[b(g.ct)==k]<=10).mean(),3) for k in range(6)],round((g.rt<=10).mean(),4),round(g.rt.median(),2),round(g.rt.quantile(.9),2))
json.dump(dict(K=K,Q3=q.tolist(),Q2=Q2.tolist(),pad=15),open('frozen.json','w'))
