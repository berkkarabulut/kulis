TH=[4.0,7.2,10.2,13.2,16.75]   # T E S I nokta
GEC=[(1.9,3.3),(4.7,6.3),(7.9,9.3),(10.9,12.2),(13.9,15.1),(17.05,18.35)]
KAP=[('a0',.0,1.95),('a1',3.05,4.85),('a2',5.95,8.0),('a3',9.0,11.0),('a4',11.95,14.0),('a6',18.5,20.35)]
AL=18.45;KR=20.45;J=23.1;BIT=J+8.45
def ss(a,b,x):q=min(1,max(0,(x-a)/(b-a)));return q*q*(3-2*q)
def S(t):return sum(ss(a,b,t) for a,b in GEC)
SA=[11*60,14*60,17*60,20*60,23*60,24*60,31*60]
def saat(t):s=S(t);i=min(5,int(s));m=SA[i]+(SA[i+1]-SA[i])*(s-i);m=int(round(m/10)*10) if abs(s-round(s))>1e-6 else int(m);return m//60%24,m%60
