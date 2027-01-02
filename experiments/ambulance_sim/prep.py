import pandas as pd, numpy as np
rng=np.random.default_rng(1)
D=np.load('D.npy'); place=pd.read_pickle('place.pkl'); loc=pd.read_pickle('loc.pkl')
d=pd.read_pickle('all.pkl'); a=d[d.unit_type.isin(['MEDIC','BLS','PRIVATE'])].merge(loc[['lon','lat','i']],on=['lon','lat'],how='inner')
M=lambda x,y:(a[y]-a[x]).dt.total_seconds()/60
a['tt']=M('dispatch','on_scene'); a['drive']=M('transport','hospital'); a['busy']=M('dispatch','available'); a['after']=M('on_scene','available')
a['p3']=(a.final_priority=='3').astype(int)
# life-threatening from the start: upgrades on the way are not scored (city's own rule)
a['scored']=(a.p3==1)&~a.original_priority.isin(['1','2','A','B','C','I'])
a['blk']=a.dispatch.dt.hour//4
a=a.sort_values(['unit_id','dispatch']).reset_index(drop=True); p=a.groupby('unit_id').shift(1)
gap=(a.dispatch-p.available).dt.total_seconds()/60
k=(gap>=0)&(gap<=2)&p.transport.isna()&p.on_scene.notna()&a.on_scene.notna()&a.tt.between(.5,60)&(a.received<'2025-07-01')
L=a[k].copy(); L['o']=p.i[k].astype(int); L['d']=D[L.o,L.i]
T={}
for v,n in ((1,'p3'),(0,'p2')):
    x=L[(L.p3==v)&(L.d>.5)]
    from scipy.optimize import least_squares
    f=lambda q:np.log(q[0]+q[1]*x.d*np.exp(q[2]*((x.blk>=3)&(x.blk<=4))+q[3]*((x.blk==0)|(x.blk==5))))-np.log(x.tt)
    r=least_squares(f,[1,1,0,0],loss='soft_l1',bounds=([.1,.2,-1,-1],[6,4,1,1])); T[n]=[*r.x,1.4826*np.median(np.abs(r.fun-np.median(r.fun)))]
    print(n,len(x),np.round(T[n],3),'fit median',np.exp(np.median(-r.fun)),'sd',r.fun.std())
# hospital guess: real drive time + city's published hospital shares; expected drive about 2x lights time
H=place[place.kind=='hospital']; tr=a.transport.notna()&a.hospital.notna(); hi=H.i.values
lw=np.log(H.w.values/H.w.sum()); dh=D[a.i.values][:,hi]
sc=1.6; bias=np.zeros(len(hi)); tgt=H.w.values/H.w.sum()
for it in range(30):
    mu=np.log(1.5+sc*dh); e=np.log(a.drive.clip(1,90).fillna(10).values)[:,None]-mu
    lp=lw+bias-e**2/(2*.35**2); q=np.exp(lp-lp.max(1,keepdims=True)); q/=q.sum(1,keepdims=True)
    q3=q[tr.values]; sc*=np.exp((q3*e[tr.values]).sum()/len(q3)); bias+=np.log(tgt/q3.mean(0))
print('hospital drive scale',round(sc,2))
c=q.cumsum(1); a['h']=hi[(rng.random(len(a))[:,None]>c).sum(1).clip(0,len(hi)-1)]
a['end']=np.where(tr,a.h,a.i)
a['kind']=np.where(a.on_scene.notna(),1,0)
a['dur']=np.where(a.kind==1,a.after,a.busy); a['dur']=a.dur.clip(.5,300).fillna(20)
t0=pd.Timestamp('2025-01-01'); a['t']=(a.dispatch-t0).dt.total_seconds()/60
g=a.groupby('call_number'); a['ct']=g.t.transform('min')
a=a.sort_values(['ct','call_number','kind','tt'],ascending=[True,True,False,True])
a['k']=a.groupby('call_number').cumcount()
cs=a.groupby('call_number').agg(scored=('scored','first'),nh=('neighborhoods_analysis_boundaries','first'))
real=a[(a.k==0)][['call_number','ct','i','p3','scored','on_scene','original_priority','neighborhoods_analysis_boundaries']].copy()
fo=a[a.kind==1].groupby('call_number').on_scene.min(); real['rt']=(real.call_number.map(fo)-t0).dt.total_seconds()/60-real.ct
a['dp3']=(~a.original_priority.isin(['1','2','A','B','C','I'])).astype(int)
a[['call_number','ct','k','i','p3','dp3','scored','kind','dur','end','unit_type']].to_pickle('jobs.pkl'); real.to_pickle('real.pkl')
# shifts
rows=[]
for (ty,u),x in a.sort_values('t').groupby(['unit_type','unit_id']):
    s=x.t.values; e=np.maximum.accumulate(s+np.clip(x.busy.fillna(20).values,0,400)); cut=np.r_[0,np.where((s[1:]-e[:-1])>300)[0]+1,len(s)]
    for i,j in zip(cut[:-1],cut[1:]): rows.append((ty,u,s[i],e[j-1],j-i))
S=pd.DataFrame(rows,columns=['ty','u','s','e','n']); S.to_pickle('shifts.pkl')
print(S.groupby('ty').agg(n=('n','size'),calls=('n','median'))); print('hours/week',S.assign(h=(S.e-S.s)/60).groupby('ty').h.sum()/104)
z=real[real.scored&real.rt.between(0.01,120)]
for n,lo,hi_ in (('H1',0,181),('H2',181,365),('2026',365,730)):
    y=z[z.ct.between(lo*1440,hi_*1440)].rt; print(n,len(y),round((y<=10).mean(),4),y.median().round(2),y.quantile(.9).round(2))
import json; json.dump(T,open('travel.json','w'))
