import sys;sys.path.insert(0,'/home/claude/is/ortak')
from orkestra import *
from zaman import *
o=Ork(BIT,11);n=o.nota
# konuşmalar: muz = fagot, avokado = klarnet. her hece bir nota
MEL=dict(m1=[50,52,53,57],a1=[69,67,66,64,62],m2=[52,57],a2=[70,69,67,66,65,62],m3=[50,55],a3=[69,71,72,71,69,67,69,67,65,64],a4=[69,69,67,67,65,65,64,62,60],a5=[69,71,72,76],a6=[74],m7=[45,45,46,48],a7=[62,62,64,64,62,60,60,59,59,57,57,55],a8=[60,57,55,50])
for a,b,k,q in SZ:
  for i,m in enumerate(MEL[q]):
    t=a+.05+i*.16;v=.62 if q not in('a5','a6') else .42
    if k=='m':n('BassoonStac',m,t,.12,v+.08,.62,-.35,.4,.05)
    else:n('ClarinetStac',m,t,.12 if q!='a6' else .3,v,.52,.35,.4,.05)
# gündüz müziği: pizzicato
bt=.30
def pizz(a,b,v=.42):
  t=a;i=0;H=[(48,(55,60,64)),(48,(55,60,64)),(41,(57,60,65)),(43,(55,59,62))]
  while t<b-.1:
    bas,ak=H[(i//4)%4]
    if i%4==0:n('ContrabassPizz',bas,t,.5,v,.40,.2)
    elif i%4==2:n('ContrabassPizz',bas+(7 if bas<43 else -5),t,.4,v*.9,.32,.2)
    else:
      for p in ak:n('ViolaEnsPizz',p,t,.25,v*.8,.13,-.1)
    if i%8==6:n('Glockenspiel',[84,88,81,83][(i//4)%4],t,.6,.25,.07,.2,.8)
    t+=bt;i+=1
pizz(0,L1[0]);pizz(L1[1],L2[0]);pizz(L2[1],L3[0]);pizz(L3[1],GB[0],.36)
def glis(a,b,asag=False,g=.22):
  S=[60,62,64,67,69,72,74,76,79,81,84,86,88]
  if asag:S=S[::-1]
  for i,m in enumerate(S):n('Harp',m,a+(b-a)*i/len(S),.8,.5,g,-.3+.6*i/len(S),.8,.3)
for a,b in(L1,L2,L3):glis(a,b-.1);n('Glockenspiel',84,b-.05,1,.3,.12)
glis(GB[0],GB[1],True)
# gece: çok hafif yaylı, arp damlaları
for t in np.arange(GB[1]-.1,GS[0]-.6,1.55):
  for p in(57,64,69):n('ViolaEnsSusVib',p,t,1.7,.25,.10,.0,.8,.35)
for i,m in enumerate((81,76,72,76,79,72,69,76)):n('Harp',m,GB[1]+.1+i*.66,1.2,.3,.22,.2,1,.3)
for p in(60,64,67,72):n('ViolinEnsSusVib',p,SZ[9][0]-.05,1.5,.4,.12,-.2,.8,.4)
n('BassoonStac',41,18.9,.25,.35,.30,-.3,.6)
glis(GS[0],GS[1])
# sabah: gerçek
n('TubaSus',36,GS[1]-.05,.7,.55,.42,0,.6,.2);n('TromboneSus',48,GS[1]-.05,.7,.5,.25,0,.6,.2);n('TromboneSus',51,GS[1]-.05,.7,.5,.25,0,.6,.2)
for t,m in((25.95,48),(26.35,47)):n('ContrabassPizz',m-0,t,.6,.5,.5);n('CelloEnsPizz',m,t,.6,.5,.4)
for t,ps in((28.35,(43,50,59)),(28.75,(48,52,60))):
  for p in ps:n('CelloEnsPizz' if p<55 else 'ViolaEnsPizz',p,t,.6,.8,.5)
n('Timpani',48,28.75,.6,.5,.3)
mu=o.cikar(.28,.42);M=Mix(BIT);r=np.sqrt(np.convolve((mu**2).mean(1),np.ones(9600)/9600,'same')).max();M.m+=mu/r*.20
M.add(load(JNG),J,.95);M.yaz('ses.wav')
