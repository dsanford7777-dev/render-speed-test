"""Writes src/videos/ambulance/data.ts from the run's own files (posts lists, neighborhood scores, hours on duty).
usage: python3 video_data.py <repo root> <greedy posts json>"""
import json,sys
R=sys.argv[1]; run=f'{R}/experiments/runs/ambulance-1/'; j=lambda f:json.load(open(run+f))
ID=dict(claude='claude-haiku-5-5',gpt='gpt-6-1-terra',grok='grok-4-7',gemini='gemini-4-hydrogen'); r=j('replay-2026.json'); geo=json.load(open(f'{R}/src/videos/ambulance/geo.json'))
import re; FACTS={m[1]:int(m[2]) for l in open(run+'prompt.txt') if (m:=re.match(r'N\d+ (.+?) \|.*\| *(\d+)%',l))}
def plan(a,t,w): return next(e['plan'] for e in j(f'try{t}-{w}.json') if e['who']==ID[a])
ded=lambda l:list(dict.fromkeys(l))
P={'claude':plan('claude',1,'3-final'),'claude1':plan('claude',1,'1-plan'),'grok':plan('grok',2,'3-final'),'grok3a':plan('grok',3,'1-plan'),'grok3b':plan('grok',3,'3-final'),'gemini':plan('gemini',1,'3-final'),'gpt1':plan('gpt',1,'1-plan'),'gpt2':plan('gpt',1,'3-final'),'lean':plan('claude',2,'4-no-limit'),'gem940':plan('gemini',1,'4-no-limit')}
posts={k:ded(v['posts']['b12'])[:24] for k,v in P.items()}
g=json.load(open(sys.argv[2])); posts['ours']=ded(g['b12'] if isinstance(g,dict) else g)[:24]
def duty(p,day):
    o=[0]*24
    for s in p['shifts']:
        for d in range(7):
            wk=d<5
            if s['days']!='all' and (s['days']=='weekday')!=wk: continue
            for h in range(s['hours']):
                x=d*24+s['start']+h; x%=168
                if x//24==day: o[x%24]+=s['ambulances']
    return o
mean=lambda k,w:{a:round(sum(t[ID[k]][w]['areas'][a] for t in r['tries'])/3,1) for a in r['today']['areas']}
A={'today':{a:round(v,1) for a,v in r['today']['areas'].items()},**{k:mean(k,'final') for k in ID}}
A['ours']={a:round(v,1) for a,v in j('replay-2026-simple-list.json')['areas'].items()}
cen={}
for n in geo['nb']:
    q=max(n['p'],key=len); q=[(q[i],q[i+1]) for i in range(0,len(q),2)]; s=cx=cy=0
    for (x0,y0),(x1,y1) in zip(q,q[1:]+q[:1]): c=x0*y1-x1*y0; s+=c; cx+=(x0+x1)*c; cy+=(y0+y1)*c
    cen[n['n']]=[round(cx/(3*s),2),round(cy/(3*s),2)]
out=['// Written by experiments/ambulance_sim/video_data.py from experiments/runs/ambulance-1. Do not edit by hand.',
'/** places where free ambulances wait, noon to 4 PM, first to last (repeats dropped) */','export const POSTS: Record<string, string[]> = '+json.dumps(posts)+';',
'/** share of life-threatening calls reached in 10 minutes, per neighborhood, in the 2026 replay (each AI: mean of its three final plans) */','export const AREAS: Record<string, Record<string, number>> = '+json.dumps({'facts':FACTS,**A})+';',
'/** scheduled ambulances per hour of a Saturday, GPT try 1, before and after its rewrite; and a Tuesday */','export const DUTY = '+json.dumps({'gpt1Sat':duty(P['gpt1'],5),'gpt2Sat':duty(P['gpt2'],5),'gpt1Tue':duty(P['gpt1'],1),'gpt2Tue':duty(P['gpt2'],1)})+';',
'/** the middle of each neighborhood, km from the map centre (east, north) */','export const MID: Record<string, [number, number]> = '+json.dumps(cen)+';',
'/** stations and hospitals, km from the map centre */','export const SPOT: Record<string, [number, number]> = '+json.dumps({k:[round(v['xy'][0],2),round(v['xy'][1],2)] for k,v in geo['places'].items()})+';']
open(f'{R}/src/videos/ambulance/data.ts','w').write('\n'.join(out)+'\n'); print({k:v[:8] for k,v in posts.items()}); print(P['gem940']['plan_name'],P['grok3a']['posts']['b12'],P['grok3b']['posts']['b12']); print(duty(P['gpt1'],5),duty(P['gpt2'],5),duty(P['gpt1'],1),duty(P['gpt2'],1)); print(cen)
