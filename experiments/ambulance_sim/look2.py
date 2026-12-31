import pandas as pd, numpy as np
d=pd.read_pickle('all.pkl'); T=['MEDIC','BLS','PRIVATE']
d25=d[d.year==2025]; a=d25[d25.unit_type.isin(T)].copy()
first=d25.groupby('call_number').dispatch.min(); a['anyd']=a.call_number.map(first)
g=a.groupby('call_number').agg(p=('final_priority','first'),op=('original_priority','first'),e=('entry','min'),any=('anyd','first'),ad=('dispatch','min'),os=('on_scene','min'),n=('unit_id','size'),nos=('on_scene','count'),grp=('call_type_group','first'),r=('received','min'))
q=lambda s:(s.dt.total_seconds()/60).describe(percentiles=[.5,.9,.99]).round(2).to_dict()
for p in '23':
  h=g[g.p==p]; print(p,len(h)); print(' entry-any',q(h['any']-h.e)); print(' any-amb',q(h.ad-h['any'])); print(' recv-entry',q(h.e-h.r)); print(' n',h.n.value_counts().head(6).to_dict(),'nos',h.nos.value_counts().head(5).to_dict())
  o=h[h.os.notna()]; print(' any->os',q(o.os-o['any']), ((o.os-o['any']).dt.total_seconds()<=600).mean())
  print(' grp',h.grp.value_counts().to_dict())
# on duty by hour from inferred shifts
rows=[]
for (t,u),x in a.sort_values('dispatch').groupby(['unit_type','unit_id']):
  s=x.dispatch.values; e=np.maximum.accumulate(x.available.values)
  st=s[0]; en=e[0]
  for i in range(1,len(s)):
    if (s[i]-en)/np.timedelta64(1,'h')>5: rows.append((t,u,st,en)); st=s[i]
    en=e[i]
  rows.append((t,u,st,en))
S=pd.DataFrame(rows,columns=['t','u','s','e']); S['h']=(S.e-S.s).dt.total_seconds()/3600
print(S.groupby('t').h.describe().round(1))
for t in T:
  x=S[S.t==t]; idx=pd.date_range('2025-03-03','2025-04-28',freq='h',inclusive='left')
  c=np.array([((x.s<=i)&(x.e>=i)).sum() for i in idx]).reshape(-1,24).mean(0); print(t,c.round(1).tolist())
b=pd.date_range('2025-03-03','2025-04-28',freq='30min',inclusive='left')
c=np.array([((a.dispatch<=i)&(a.available>=i)).sum() for i in b]).reshape(-1,48).mean(0)[::2]; print('busy',c.round(1).tolist())
# known-origin legs
a=a.sort_values(['unit_id','dispatch']); p=a.groupby('unit_id').shift(1)
gap=(a.dispatch-p.available).dt.total_seconds()/60
print('gap<=2 after transport',((gap>=0)&(gap<=2)&p.hospital.notna()).sum(),'after no transport on scene',((gap>=0)&(gap<=2)&p.hospital.isna()&p.on_scene.notna()).sum())
