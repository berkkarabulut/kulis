import json,numpy as np
PL=json.load(open('pl.json'))['PL'];FPS=30
t=1.15;K=[(0,390)];OL=[]   # (t,p) kırık çizgi; OL: baskı aralıkları
son=390
for i,(y,p) in enumerate(PL[1:]):
  n=max(3,round((y-son)/78));d=.17*n
  if i==len(PL)-2:t+=0
  for k in range(n):
    a=t+k*d/n;K+=[(a,son+(y-son)*k/n),(a+d/n*.72,son+(y-son)*(k+1)/n)];OL.append((a,d/n*.72))
  t+=d+p+.12;son=y
Zb=t-.25;Zs=Zb+2.7           # uzaklaşma
hiz=520
def p(x):
  if x<Zb+.2:
    T=[a for a,_ in K];return float(np.interp(x,T,[b for _,b in K]))
  return son+hiz*(x-Zb-.2)
J=Zs+1.35;BIT=J+8.45
json.dump(dict(K=K,OL=OL,Zb=Zb,Zs=Zs,j=J,dur=BIT),open('z.json','w'));
if __name__=='__main__':print(Zb,Zs,J,BIT)
