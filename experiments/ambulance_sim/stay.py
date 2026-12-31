from sim import *
# how well does the place an ambulance last finished predict its next urgent drive, by minutes since it came free? real v simulated
d=pd.read_pickle('all.pkl'); loc=pd.read_pickle('loc.pkl'); a=d[d.unit_type.isin(['MEDIC','PRIVATE'])&(d.received<'2025-07-01')].merge(loc[['lon','lat','i']],on=['lon','lat'])
a=a.sort_values(['unit_id','dispatch']).reset_index(drop=True); p=a.groupby('unit_id').shift(1)
gap=(a.dispatch-p.available).dt.total_seconds()/60; tt=(a.on_scene-a.dispatch).dt.total_seconds()/60
up=~a.original_priority.isin(['1','2','A','B','C','I'])&(a.final_priority=='3')
def st(gap,tt,dd,lab):
    o=[]
    for lo,hi in ((0,2),(2,8),(8,20),(20,60)):
        k=(gap>=lo)&(gap<hi); o.append((int(k.sum()),round(np.corrcoef(np.log(tt[k]),np.log(Q3[0]+Q3[1]*dd[k]))[0,1],3),round(np.median(tt[k]/(Q3[0]+Q3[1]*dd[k])),2)))
    print(lab,o)
k=p.on_scene.notna()&p.transport.isna()&tt.between(.5,60)&up&gap.between(0,60); st(gap[k].values,tt[k].values,D[p.i[k].astype(int),a.i[k]],'real')
x=calls(0,181); P=greedy_posts(0,181); sh=baseline_shifts(0,181,15)
nt=(x.end==x.i).values&(x.kind==1).values
for ps,pa,sg,sc in ((0,.7,.15,1.24),(0,1,.15,1.24),(.25,.4,.15,1.16),(.5,.7,.15,1.16),(.75,.4,.15,1.08),(1,.4,.15,1.)):
    q=Q3.copy(); q[:2]*=sc; asg,out,who,_,_=go(x,sh,P,pstay=ps,pavail=pa,sig=sg,Q3=q)
    f=pd.DataFrame(dict(w=who,asg=asg,out=out,i=x.i.values,end=x.end.values,up=x.scored.values,dur=x.dur.values,nt=nt)).query('w>=0').sort_values(['w','asg']); f['fin']=f.out.fillna(f.asg)+f.dur
    q_=f.groupby('w').shift(1); g=f.asg-q_.fin; t=f.out-f.asg; k=q_.nt.eq(True)&t.between(.5,60)&f.up&g.between(0,60)
    st(g[k].values,t[k].values,D[q_.end[k].astype(int),f.i[k]],f'{ps},{pa},{sg},{sc}')
