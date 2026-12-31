"""Replays 2026 (days 365-727 from Jan 1 2025) for every plan of a run: python3 replay.py <run folder> <out.json>. Rules: README-ambulance.md."""
from sim import *
import sys, glob
A,B_=365,728; WK=(B_-A)/7; K=FZ['K']; SEEDS=(3,4,5); OBEY=dict(pavail=K['pavail'],sig=K['sig'],plan=True)
x0=calls(A,B_).reset_index(drop=True); rl=pd.read_pickle('real.pkl').set_index('call_number'); NH=rl.neighborhoods_analysis_boundaries; BASE=greedy_posts(0,365)
H=PL[PL.kind=='hospital'].set_index('name').i; 
code={'ZSFG':'H-General','St. Francis':'H-StFrancis','CPMC Van Ness':'H-VanNess','UCSF Parnassus':'H-Parnassus','CPMC Mission Bernal':'H-MissionBernal','Kaiser':'H-Kaiser',"St. Mary's":'H-StMarys','CPMC Davies':'H-Davies','Chinese':'H-Chinese','UCSF Mission Bay':'H-MissionBay','VA':'H-VA'}
CI={code.get(n,n):i for n,i in zip(PL.name,PL.i)}
def posts(p):
    L=[[CI[c] for c in p['posts'][f'b{b:02d}']] for b in (0,4,8,12,16,20)]; m=max(map(len,L)); P=np.full((2,6,m),-1,np.int64)
    for k,l in enumerate(L): P[:,k,:len(l)]=l
    return P
def closed(x):          # hospitals are slow: every patient handed over at a hospital keeps the crew 20 minutes longer
    x=x.copy(); x['dur']=x.dur.values+20.*(x.end.values!=x.i.values); return x
ld=pd.read_pickle('loc.pkl'); SPOT=int(ld.i.values[((ld.lon+122.4078)**2+(ld.lat-37.7844)**2).values.argmin()])      # Market and Powell
FRI=[d for d in range(A,B_) if (d+2)%7==4]
def mass(x):            # every Friday at 7 PM, 20 life-threatening patients in 10 minutes at Market and Powell
    near=H.values[np.argsort(D[SPOT,H.values])[:6]]
    r=[dict(call_number=-(d*100+q),ct=d*1440+1140+q*.5,k=0,i=SPOT,p3=1,dp3=1,scored=True,kind=1,dur=67.,end=int(near[q%6]),unit_type='MEDIC') for d in FRI for q in range(20)]
    return pd.concat([x,pd.DataFrame(r)]).sort_values(['ct','call_number','k']).reset_index(drop=True)
XC,XM=closed(x0),mass(x0)
def missing(sh,seed): k=(sh[2]!=0)|(np.random.default_rng(seed).random(len(sh[0]))>=.15); return tuple(a[k] for a in sh)
def ev(sh,P,kw,full=True):
    S=[];nb=None;out={}
    G=[]
    for sd in SEEDS:
        r=go(x0,sh,P,Q3=QF,seed=sd,**kw); g=score(x0,r,'call'); G.append(g[g.scored&g.rt.notna()]); S.append((G[-1].rt<=10).mean())
    y=pd.concat(G); s,ov,mv=used(sh,r); o2=g[(g.p3==0)&g.rt.notna()].rt; k=sh[2]==0
    bk=(y.rt<=10).groupby((y.ct//240)%6).mean(); nh=y.index.map(NH); n=(y.rt<=10).groupby(nh).agg(['mean','size']); n=n[n['size']>=200*len(SEEDS)]
    out=dict(pct10=100*np.mean(S),seeds=[100*v for v in S],median=y.rt.median(),p90=y.rt.quantile(.9),other_median=o2.median(),other_p90=o2.quantile(.9),hours=s/WK,overtime=ov/WK,moves=mv/WK,busy=100*r[3][k].sum()/60/s,
             blocks=[100*v for v in bk],worst=[n['mean'].idxmin(),100*n['mean'].min()],best=[n['mean'].idxmax(),100*n['mean'].max()],areas={a:100*v for a,v in n['mean'].items()},n=len(G[0]),unreached=int((g.scored&g.rt.isna()).sum()))
    if full:
        f=lambda x,s_,kk=kw:[score(x,go(x,s_,P,Q3=QF,seed=sd,**kk),'call') for sd in SEEDS]
        p=lambda gs,m=lambda g:g.scored:100*np.mean([(g[m(g)&g.rt.notna()].rt<=10).mean() for g in gs])
        out['slow_hospitals']=p(f(XC,sh)); out['crews_missing']=100*np.mean([(lambda g:(g[g.scored&g.rt.notna()].rt<=10).mean())(score(x0,go(x0,missing(sh,sd),P,Q3=QF,seed=sd,**kw),'call')) for sd in SEEDS])
        ev_=lambda g:g.scored&((g.ct//1440+2)%7==4)&(g.ct%1440>=1140)&(g.ct%1440<1380)
        gm=f(XM,sh); out['mass']=p(gm,ev_); out['mass_normal']=p(f(x0,sh),ev_)
        if kw.get('plan'): out['half_follow']=p(f(x0,sh,{**kw,'pstay':.5}))
    return json.loads(json.dumps(out,default=float))
def show(n,o): print(f"{n:42s} {o['pct10']:.2f} med {o['median']:.2f} p90 {o['p90']:.1f} | other {o['other_median']:.1f}/{o['other_p90']:.0f} | h {o['hours']:.0f}+{o['overtime']:.0f} busy {o['busy']:.0f}% | worst {o['worst'][0]} {o['worst'][1]:.0f} | "+' '.join(f"{k} {o[k]:.1f}" for k in('slow_hospitals','crews_missing','mass','mass_normal','half_follow') if k in o),flush=True)
if __name__=='__main__':
    run=json.load(open(sys.argv[1]+'/summary.json')); R={'today':ev(baseline_shifts(A,B_,FZ['pad']),BASE,K)}; show('today (modelled)',R['today'])
    y=rl[rl.ct.between(A*1440,B_*1440)&rl.scored&rl.rt.between(.01,120)].rt; R['real']=dict(pct10=100*(y<=10).mean(),median=y.median(),p90=y.quantile(.9),n=len(y)); print('real',R['real'])
    from multiprocessing import get_context
    keys=[(i,who,w) for i,t in enumerate(run['tries']) for who,v in t['plans'].items() for w in('first','final','no_limit') if v[w]]
    def job(k):
        v=run['tries'][k[0]]['plans'][k[1]][k[2]]; return ev(plan_shifts(v['shifts'],A,B_),posts(v),{**OBEY,'reserve':v['reserve'],'moveup':v['move_up']},full=k[2]!='no_limit')
    globals()['job']=job; job.__qualname__='job'
    R['tries']=[{} for _ in run['tries']]
    with get_context('fork').Pool() as p:
        for k,o in zip(keys,p.imap(job,keys)): R['tries'][k[0]].setdefault(k[1],{})[k[2]]=o; show(f"{k[0]+1} {k[1][:14]} {k[2]}",o)
    json.dump(R,open(sys.argv[2],'w'),indent=1)
