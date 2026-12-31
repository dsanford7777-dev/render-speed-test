"""The map's shapes for the video: neighborhoods, streets, stations, hospitals, as km east/north of the middle of the city."""
import json,numpy as np,pandas as pd
K=111320*np.cos(np.radians(37.76)); C=(-122.4395*K,37.7585*110990)
xy=lambda p:((p[0]*K-C[0])/1000,(p[1]*110990-C[1])/1000)
def simp(P,tol):
    if len(P)<3: return P
    a,b=P[0],P[-1]; d=b-a; n=np.hypot(*d); e=np.abs(d[0]*(P[:,1]-a[1])-d[1]*(P[:,0]-a[0]))/n if n>1e-9 else np.hypot(*(P-a).T); k=e.argmax()
    return P[[0,-1]] if e[k]<tol else np.vstack([simp(P[:k+1],tol)[:-1],simp(P[k:],tol)])
nb=[]
for f in json.load(open('geo/nb.geojson'))['features']:
    n=f['properties'].get('nhood') or f['properties'].get('name'); polys=[]
    for poly in f['geometry']['coordinates']:
        P=np.array([xy(p) for p in poly[0]]); ar=abs(np.sum(P[:-1,0]*P[1:,1]-P[1:,0]*P[:-1,1]))/2
        if ar<.02 or P[:,0].min()<-9: continue
        k=len(P)//2; polys.append((ar,np.vstack([simp(P[:k+1],.012)[:-1],simp(P[k:],.012)])))
    polys.sort(key=lambda q:-q[0]); 
    if polys: nb.append(dict(n=n,p=[[round(v,3) for q in P for v in q] for _,P in polys]))
s=pd.read_csv('data/streets.csv'); s=s[s.active&s.line.notna()]; st=[[],[]]
for l,c in zip(s.line,s.classcode):
    P=np.array([xy([float(v) for v in p.split()]) for p in l.replace('LINESTRING (','').rstrip(')').split(', ')]); st[0 if c in(1,2,3,6) else 1].append([round(v,2) for q in simp(P,.02) for v in q])
pl=pd.read_pickle('place.pkl'); A=json.load(open('/home/user/render-speed-test/experiments/cfp/ambulance-sf/ambulance.json'))['facts']['places']; from replay import CI
P={q['code']:dict(k=q['kind'][0],area=q['area'],xy=[round(v,3) for v in xy((float(pl[pl.i==CI[q['code']]].lon.iloc[0]),float(pl[pl.i==CI[q['code']]].lat.iloc[0])))]) for q in A}
out=dict(nb=nb,major=st[0],minor=st[1],places=P); json.dump(out,open('geo.json','w'),separators=(',',':')); print(len(nb),[len(x) for x in st],[ (q['n'],len(q['p'][0])//2) for q in nb][:45]); print({k:v for k,v in list(P.items())[:12]})
import itertools; a=np.array([v for q in nb for p in q['p'] for v in zip(p[::2],p[1::2])]); print(a.min(0),a.max(0))
