from replay import *
P=BASE; o=ev(baseline_shifts(A,B_,FZ['pad']),P,{**OBEY}); show('today roster + simple list',o)
json.dump(o,open('simple.json','w'),indent=1)
