import pandas as pd
d=pd.read_pickle('all.pkl')
amb=d[d.unit_type.isin(['MEDIC','BLS','PRIVATE'])]
print(amb.groupby(['year','unit_type']).size().unstack())
print(amb.groupby(['unit_type','final_priority']).size().unstack())
print(d.groupby('call_type_group').size()); print(d.call_type.value_counts().head(12))
for t in ['MEDIC','BLS','PRIVATE']:
  u=amb[amb.unit_type==t]; print(t,u.unit_id.nunique(),u.unit_id.value_counts().head(60).to_dict())
# city measure: first ambulance on scene, final priority 3, medical
m=amb[(amb.final_priority=='3')]
g=m.groupby('call_number').agg(year=('year','first'),disp=('dispatch','min'),os=('on_scene','min'),orig=('original_priority','first'))
g=g[g.os.notna()]; g['r']=(g.os-g.disp).dt.total_seconds()/60; g=g[(g.r>0)&(g.r<120)]
print(g.groupby('year').r.describe(percentiles=[.5,.9])); print(g.groupby('year').r.apply(lambda s:(s<=10).mean()))
print(g[g.orig=='3'].groupby('year').r.apply(lambda s:(s<=10).mean()))
g['h']=g.disp.dt.hour; print(g.groupby('h').r.apply(lambda s:round((s<=10).mean(),3)).to_dict())
a=amb[amb.on_scene.notna()]
for n,x,y in [('turnout','dispatch','response'),('travel','response','on_scene'),('scene','on_scene','transport'),('drive','transport','hospital'),('wall','hospital','available'),('noTx','on_scene','available')]:
  s=(a[y]-a[x]).dt.total_seconds()/60
  if n=='noTx': s=s[a.transport.isna()]
  print(n,s.describe(percentiles=[.1,.5,.9]).round(2).to_dict())
print('transport share',a.transport.notna().mean())
print(amb.isna().mean().round(3).to_dict())
