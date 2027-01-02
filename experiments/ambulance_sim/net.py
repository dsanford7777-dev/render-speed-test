import pandas as pd, numpy as np, time
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra, connected_components
from scipy.spatial import cKDTree
s=pd.read_csv('data/streets.csv'); s=s[s.active&s.line.notna()&s.f_node_cnn.notna()&s.t_node_cnn.notna()]
V={1:50,6:30,2:32,3:26,4:22,5:17,0:15}   # mph before calibration
pts=s.line.str.replace('LINESTRING (','',regex=False).str.rstrip(')').str.split(', ')
K=111320*np.cos(np.radians(37.76)); xy=lambda p:(float(p.split()[0])*K, float(p.split()[1])*110990)
P=[np.array([xy(q) for q in p]) for p in pts]
L=np.array([np.hypot(*np.diff(p,axis=0).T).sum() for p in P])
nid={}; pos=[]
def node(c,p):
    if c not in nid: nid[c]=len(pos); pos.append(p)
    return nid[c]
f=np.array([node(int(c),p[0]) for c,p in zip(s.f_node_cnn,P)]); t=np.array([node(int(c),p[-1]) for c,p in zip(s.t_node_cnn,P)])
w=L/(s.classcode.fillna(5).map(V).fillna(17).values*0.44704)/60+0.04
o=s.oneway.values; r=[];c=[];d=[]
m=o!='T'; r+=[f[m]];c+=[t[m]];d+=[w[m]]; m=o!='F'; r+=[t[m]];c+=[f[m]];d+=[w[m]]
pos=np.array(pos); n=len(pos)
tr=cKDTree(pos); pr=np.array(list(tr.query_pairs(12)))
if len(pr): r+=[pr[:,0],pr[:,1]];c+=[pr[:,1],pr[:,0]];d+=[np.full(len(pr),.02)]*2
r,c,d=map(np.concatenate,(r,c,d)); k=pd.DataFrame(dict(r=r,c=c,d=d)).groupby(['r','c']).d.min().reset_index()
G=coo_matrix((k.d,(k.r,k.c)),shape=(n,n)).tocsr()
_,lab=connected_components(G,connection='strong'); big=np.bincount(lab).argmax(); ok=np.where(lab==big)[0]; print('nodes',n,'main',len(ok))
T=cKDTree(pos[ok])
snap=lambda lon,lat: ok[T.query(np.c_[np.asarray(lon)*K,np.asarray(lat)*110990])[1]]
a=pd.read_pickle('all.pkl'); a=a[a.unit_type.isin(['MEDIC','BLS','PRIVATE'])]
u=a[['lon','lat']].drop_duplicates(); u=u[u.lat.between(37.69,37.84)&u.lon.between(-122.52,-122.35)]; dist,_=T.query(np.c_[u.lon*K,u.lat*110990]); print('snap m',np.percentile(dist,[50,99,100]))
H={'ZSFG':(-122.4049,37.7557,15371),'St. Francis':(-122.4170,37.7896,12458),'CPMC Van Ness':(-122.4211,37.7860,11905),'UCSF Parnassus':(-122.4577,37.7631,11177),'CPMC Mission Bernal':(-122.4207,37.7478,9374),'Kaiser':(-122.4430,37.7826,7869),"St. Mary's":(-122.4540,37.7738,7076),'CPMC Davies':(-122.4353,37.7690,4688),'Chinese':(-122.4092,37.7955,1640),'UCSF Mission Bay':(-122.3903,37.7653,1371),'VA':(-122.5046,37.7823,1344)}
fc=pd.read_csv('data/fac.csv'); st=fc[fc.common_name.str.contains('Fire Station #|Station 49')&~fc.common_name.str.contains('DOT-2|Old')].copy()
st['name']=st.common_name.str.extract(r'Station #?(\d+)')[0].radd('S'); st=st[~st.name.isin(['S48'])]
place=pd.concat([pd.DataFrame([(k,v[0],v[1],'hospital',v[2]) for k,v in H.items()],columns=['name','lon','lat','kind','w']),pd.DataFrame(dict(name=st.name,lon=st.longitude,lat=st.latitude,kind='station',w=0))],ignore_index=True)
place['node']=snap(place.lon,place.lat); u['node']=snap(u.lon,u.lat)
use=np.unique(np.r_[place.node,u.node]); ix={x:i for i,x in enumerate(use)}
t0=time.time(); D=dijkstra(G,indices=use)[:,use].astype(np.float32); print(D.shape,time.time()-t0,np.isinf(D).sum(),np.percentile(D,[50,99,100]))
np.save('D.npy',D); np.save('nodepos.npy',pos[use]/[K,110990]); place['i']=place.node.map(ix); u['i']=u.node.map(ix)
place.to_pickle('place.pkl'); u.to_pickle('loc.pkl'); print(place.to_string())
