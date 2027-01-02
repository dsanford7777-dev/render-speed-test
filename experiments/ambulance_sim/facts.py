"""Prints the 2025 facts the four AIs read into <folder>/ambulance.json. Nothing from 2026 goes in, except the hours limit (today's level of service)."""
from sim import *
import sys
out=sys.argv[1]; Y=365*1440; W=365/7
r=pd.read_pickle('real.pkl'); r=r[r.ct<Y]; N='neighborhoods_analysis_boundaries'; r['b']=((r.ct//240)%6).astype(int); r['we']=((r.ct//1440+2)%7>=5); r['h']=((r.ct//60)%24).astype(int)
s=r[r.scored&r.rt.between(.01,120)].assign(ok=lambda x:x.rt<=10)
nb=[]
drive_=lambda d:np.where(d<.02,1.,(QF[0]+QF[1]*d)*QF[5+3])       # noon-4 PM, middle luck
mid={}
for n,x in r[r.p3==1].groupby(N):
    if len(x)<30: continue
    y=s[s[N]==n]; mid[n]=x.i.values
    nb.append(dict(name=n,urgent=round(len(x)/W,1),other=round(((r[N]==n)&(r.p3==0)).sum()/W,1),blocks=[round((x.b==b).sum()/W,1) for b in range(6)],pct10=round(100*y.ok.mean(),0),median=round(y.rt.median(),1)))
nb.sort(key=lambda q:-q['urgent'])
near=r[[N,"i"]].dropna().drop_duplicates("i"); pl=[]
for _,p in PL.iterrows():
    d=D[p.i,near.i.values]; e=near[N].values[np.argsort(d)[:15]]; v,c=np.unique(e.astype(str),return_counts=True)
    pl.append(dict(code=p['name'] if p.kind=='station' else {'ZSFG':'H-General','St. Francis':'H-StFrancis','CPMC Van Ness':'H-VanNess','UCSF Parnassus':'H-Parnassus','CPMC Mission Bernal':'H-MissionBernal','Kaiser':'H-Kaiser',"St. Mary's":'H-StMarys','CPMC Davies':'H-Davies','Chinese':'H-Chinese','UCSF Mission Bay':'H-MissionBay','VA':'H-VA'}[p['name']],
        kind='fire station' if p.kind=='station' else 'hospital',area=str(v[c.argmax()]),i=int(p.i),minutes=[round(float(np.mean(drive_(D[p.i,mid[q['name']]]))),0) for q in nb]))
hr=[]
def onduty(ty):
    b=SH[SH.ty==ty]; t=np.arange(0,364*24)*60+30; c=np.array([((b.s<=k)&(b.e>k)).sum() for k in t]); return c,((t//1440+2)%7>=5),(t//60)%24
cm=onduty('MEDIC'); cp=onduty('PRIVATE')
jb=J[(J.ct<Y)&(J.unit_type=='MEDIC')]
hb=np.zeros((2,24))
for t,d in zip(jb.ct.values,jb.dur.values+7):
    k=int(t//60); e=t+d
    while k*60<e: hb[int((k//24+2)%7>=5),k%24]+=(min(e,k*60+60)-max(t,k*60))/60; k+=1
nd=[sum((d+2)%7<5 for d in range(365)),sum((d+2)%7>=5 for d in range(365))]
for w in (0,1):
    q=r[r.we==bool(w)]
    hr.append([dict(hour=h,urgent=round(((q.h==h)&(q.p3==1)).sum()/nd[w],1),other=round(((q.h==h)&(q.p3==0)).sum()/nd[w],1),busy=round(hb[w,h]/nd[w],1),duty=round(float(cm[0][(cm[1]==bool(w))&(cm[2]==h)].mean()),1),private=round(float(cp[0][(cp[1]==bool(w))&(cp[2]==h)].mean()),1)) for h in range(24)])
j0=J[(J.ct<Y)&(J.k==0)&(J.kind==1)]
f=dict(source='data.sf.gov nuek-vuh3, calls of 2025',calls=int(len(r)),urgent=int((r.p3==1).sum()),pct10=round(100*s.ok.mean(),1),median=round(s.rt.median(),1),p90=round(s.rt.quantile(.9),1),
  job_minutes=int(j0.dur.median()),taken_to_hospital=int(round(100*(j0.end!=j0.i).mean())),neighborhoods=nb,places=pl,hours=hr)
P=json.load(open(out)) if __import__('os').path.exists(out) else {}
P['facts']=f; json.dump(P,open(out,'w'),indent=1,ensure_ascii=False)
print({k:v for k,v in f.items() if k not in('neighborhoods','places','hours')}); print(nb[:3]); print(pl[0],pl[20]); print(hr[0][13],hr[0][4],hr[1][13])
