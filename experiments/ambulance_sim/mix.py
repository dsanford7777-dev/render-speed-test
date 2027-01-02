"""Which half of a plan mattered: every final plan's waiting list on the city's own shifts, and every plan's shifts with our simple list."""
from replay import *
run=json.load(open('/home/user/render-speed-test/experiments/runs/ambulance-1/summary.json')); B=baseline_shifts(A,B_,FZ['pad'])
keys=[(i,w,h) for i in range(3) for w in run['tries'][0]['plans'] for h in('list_on_city_shifts','shifts_with_simple_list')]
def job(k):
    v=run['tries'][k[0]]['plans'][k[1]]['final']
    if k[2][0]=='l': return ev(B,posts(v),{**OBEY,'reserve':v['reserve'],'moveup':v['move_up']},full=False)['pct10']
    return ev(plan_shifts(v['shifts'],A,B_),BASE,{**OBEY},full=False)['pct10']
from multiprocessing import get_context
with get_context('fork').Pool() as p: o=p.map(job,keys)
R={}
for k,x in zip(keys,o): R.setdefault(k[2],{}).setdefault(k[1],[]).append(round(x,2))
json.dump(R,open('mix.json','w'),indent=1); print(json.dumps(R,indent=0))
