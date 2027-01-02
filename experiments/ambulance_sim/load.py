import pandas as pd, glob
C=['received','entry','dispatch','response','on_scene','transport','hospital','available']
d=pd.concat([pd.read_csv(f,dtype=str) for f in sorted(glob.glob('data/20*.csv'))])
for c in C: d[c]=pd.to_datetime(d.pop(c+'_dttm'),errors='coerce')
xy=d.pop('case_location').str.extract(r'POINT \((\S+) (\S+)\)').astype(float); d['lon']=xy[0]; d['lat']=xy[1]
d['year']=d.received.dt.year
d.to_pickle('all.pkl'); print(d.shape, d.duplicated(['call_number','unit_id']).sum())
