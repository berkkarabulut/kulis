import numpy as np
from scipy.interpolate import CubicSpline
# el yazısı: her harf için nokta dizisi (taban 0, küçük harf 1, uzun harf 2)
HF={
'h':[(0,.1),(.30,1.0),(.46,1.75),(.36,2.1),(.20,1.7),(.16,.9),(.14,0),(.20,.5),(.45,.95),(.68,.92),(.74,.5),(.78,.08),(1.0,.12)],
'a':[(.68,.88),(.44,1.02),(.10,.60),(.20,.08),(.50,.18),(.68,.85),(.70,.35),(.82,.03),(1.02,.18)],
'd':[(.70,.86),(.44,1.0),(.10,.58),(.20,.08),(.50,.18),(.70,.95),(.80,2.0),(.74,1.0),(.72,.35),(.84,.03),(1.04,.18)],
'i':[(.22,.95),(.20,.40),(.30,.04),(.50,.18)],
'o':[(.50,.95),(.30,1.0),(.08,.55),(.24,.04),(.55,.18),(.62,.70),(.44,1.0),(.55,.86),(.86,.92)],
'r':[(.05,1.02),(.14,1.12),(.30,.98),(.42,.95),(.36,.45),(.44,.04),(.64,.16)],
'n':[(.16,.95),(.18,.45),(.16,.0),(.24,.55),(.48,.98),(.68,.85),(.70,.35),(.82,.03),(1.10,.25)]}
GN={'h':.92,'a':.86,'d':.90,'i':.42,'o':.74,'r':.60,'n':1.0}
def kelime(k,nokta=True):
  S=[];x=0;son=None
  for c in k:
    p=[(x+a,b) for a,b in HF[c]]
    if c in 'ado' or not S:S.append([])
    S[-1]+=p
    if c=='i':son=[(x+.24,1.42),(x+.25,1.40),(x+.26,1.38)]
    x+=GN[c]
  if son:S.append(son)
  return [np.array(q,float) for q in S],x
def akit(P,n):  # eşit aralıklı yumuşak eğri
  P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.maximum(1e-3,np.hypot(*np.diff(P,axis=0).T))**.6)];c=CubicSpline(d,P);q=c(np.linspace(0,d[-1],n*6));L=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];return np.stack([np.interp(np.linspace(0,L[-1],n),L,q[:,k]) for k in(0,1)],1),L[-1]
