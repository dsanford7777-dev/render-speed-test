from sim import *; import sys
F=json.load(open('frozen.json')); a,b=int(sys.argv[1]),int(sys.argv[2])
x=calls(a,b); P=greedy_posts(0,181); real=pd.read_pickle('real.pkl'); z=real[real.scored&real.rt.between(.01,120)&real.ct.between(a*1440,b*1440)]
q=np.array(F['Q3']); m=lambda y:np.array([(y<=10).mean(),y.median(),y.quantile(.9)])
def one(scale=1.,seed=3): 
    g=score(x,go(x,baseline_shifts(a,b,F['pad'],scale),P,Q3=q,seed=seed,**F['K'])); return g[g.scored&g.rt.notna()]
G=[one(seed=s) for s in (3,4,5)]; g=pd.concat(G); R,S=m(z.rt),m(g.rt)
print('real',R.round(4),'sim',S.round(4),'seeds',[round((y.rt<=10).mean(),4) for y in G])
ok=[abs(R[0]-S[0])<=.02,abs(R[1]-S[1])<=.5,abs(R[2]-S[2])<=1.5]
bl=lambda y:(y.rt<=10).groupby((y.ct//240)%6).mean(); rb,sb=bl(z),bl(g); print('blocks',rb.round(3).tolist(),sb.round(3).tolist()); ok.append((rb-sb).abs().max()<=.05)
nh=z.set_index('call_number').neighborhoods_analysis_boundaries; A=z.assign(k=z.rt<=10).groupby('neighborhoods_analysis_boundaries').k.agg(['mean','size']); A=A[A['size']>=200]
g['nh']=g.index.map(nh); B=(g.rt<=10).groupby(g.nh).mean(); A['sim']=B; r=np.corrcoef(A['mean'],A.sim)[0,1]; print(A.sort_values('mean').round(3).to_string()); print('nbhd corr',round(r,3)); ok.append(r>=.6)
lo,hi=(one(.85).rt<=10).mean(),(one(1.15).rt<=10).mean(); print('-15%',round(lo,4),'+15%',round(hi,4)); ok.append(lo<S[0]<hi)
print('GATE',ok,'PASS' if all(ok) else 'FAIL')
