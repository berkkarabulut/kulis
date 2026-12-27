import sys;sys.path.insert(0,'/home/claude/is/ortak')
from orkestra import *
from zaman import *
o=Ork(BIT,9);n=o.nota
def rulo(a,b,v0,v1): # gerçek trampet rulosu
  t=a
  while t<b-.03:k=(t-a)/(b-a);n('GM-StylePerc',41,t,min(.55,b-t),v0+(v1-v0)*k,.22+.42*(v0+(v1-v0)*k),.05,.35,.05);t+=.5
def zil(m,t,v,g,d=3):n('GM-StylePerc',m,t,d,v,g,0,.5,.8)
def akor(t,ps,d,v,g,ins):
  for i,w in ins:
    for p in ps:n(i,p+w,t,d,v,g,{'T':-.1,'F':.25,'V':-.3,'C':.25}.get(i[0],0),.45,.15)
# 1: koca rulo, minicik ting
rulo(0,IS[0],.45,.7);n('Glockenspiel',96,IS[0]+.05,2,.45,.5,.0,1,.6);n('GM-StylePerc',40,IS[0],.2,.5,.3)
for a,m in((.95,67),(1.2,71),(1.45,72)):n('ClarinetStac',m,IS[0]+a,.16,.5,.32);n('ViolaEnsPizz',m-12,IS[0]+a,.3,.5,.3)
n('BassoonStac',48,IS[0]+1.45,.2,.5,.35)
# 2: küçük takım
rulo(KR[1],IS[1],.5,.75);t=IS[1];n('GM-StylePerc',40,t,.2,.7,.4)
for a,ps in((0,(60,64,67)),(.22,(60,64,67)),(.44,(62,65,69)),(.78,(64,67,72))):
  for p in ps:n('ClarinetStac',p,t+a,.16,.65,.24,-.1);n('ViolaEnsPizz',p,t+a,.35,.65,.26,.1);n('OboeStac',p+12,t+a,.14,.55,.13,.15)
  n('CelloEnsPizz',48 if a<.4 else 43 if a<.7 else 48,t+a,.4,.7,.5,.2)
n('Glockenspiel',84,t+.78,1.4,.5,.3,0,.8,.5)
# 3: yaylılar ve kornolar
rulo(KR[2],IS[2],.55,.85);t=IS[2];zil(49,t,.5,.22,1.8);n('Timpani',48,t,.8,.7,.45)
for a,ps,d in((0,(60,65,69),.2),(.24,(60,65,69),.2),(.48,(62,65,70),.2),(.72,(64,67,72),.2),(1.0,(65,69,72),1.15)):
  akor(t+a,ps,d,.75,.22,[('FHornStac' if d<1 else 'FHornSus',0),('ViolinEnsSpic' if d<1 else 'ViolinEnsSusVib',12)]);n('CelloEnsSpic' if d<1 else 'CelloEnsSusVib',41 if a in(0,.24,1.0) else 43 if a==.48 else 48,t+a,d,.75,.5,.2)
n('Timpani',41,t+1.0,.9,.7,.5)
# 4: tam bando
rulo(KR[3],IS[3],.6,1);zil(47,IS[3]-1.1,.8,.45,1.4);t=IS[3];zil(49,t,.8,.38,2.5);n('Timpani',43,t,.9,.9,.6)
for a,ps,d in((0,(67,71,74),.14),(.16,(67,71,74),.14),(.32,(67,71,74),.14),(.48,(67,72,76),.42),(.96,(69,72,77),.42),(1.42,(71,74,79),1.05)):
  akor(t+a,ps,d,.9,.24,[('TrumpetStac' if d<.4 else 'TrumpetSus',0)]);akor(t+a,ps,d,.85,.22,[('FHornStac' if d<.4 else 'FHornSus',-12),('TromboneStac' if d<.4 else 'TromboneSus',-12)])
  if d>.4:akor(t+a,ps,d,.85,.20,[('ViolinEnsSusVib',12)])
  n('TubaStac' if d<.4 else 'TubaSus',{0:43,.16:43,.32:43,.48:36,.96:41,1.42:43}[a],t+a,d,.9,.5,.2)
n('Timpani',43,t+1.42,1,.9,.6)
# 5: uzun rulo, dev final
rulo(KR[4],IS[4],.35,1);zil(50,IS[4]-1.95,1,.55,2.2);x=KR[4]+.6
while x<IS[4]-.04:k=(x-KR[4])/(IS[4]-KR[4]);n('Timpani',43,x,.2,.3+.65*k,.10+.38*k,.1,.4,.1);x+=.08
t=IS[4];zil(49,t,1,.5,4);n('Timpani',36+12,t,1.5,1,.8)
for a,ps,b,d in((0,(60,64,67,72),36,.95),(1.0,(65,69,72,77),41,.95),(2.0,(67,71,74,79),43,.95),(3.0,(67,72,76,84),36,1.45)):
  akor(t+a,ps,d,1,.20,[('TrumpetSus',0),('TromboneSus',-12),('FHornSus',-12),('ViolinEnsSusVib',12)]);n('TubaSus',b if b>=36 else b+12,t+a,d,1,.6,.2);n('CelloEnsSusVib',b+12,t+a,d,1,.5,.2);n('Timpani',b+12 if b<41 else b,t+a,.9,1,.7)
zil(47,t+1.9,.9,.45,1.4);zil(49,t+3.0,1,.42,3)
# kimse çıkmadı: yalnız fagot
u=UZS+.65
for a,m,d in((0,55,.22),(.34,54,.22),(.68,53,.22),(1.02,48,.5)):n('BassoonStac',m,u+a,d,.6,.55,.1,.8,.2)
mu=o.cikar(.55,.6);M=Mix(BIT);p=np.sqrt(np.convolve((mu**2).mean(1),np.ones(9600)/9600,'same')).max();M.m+=mu/p*.24*np.interp(M.t,[0,J-.1,J+.8],[1,1,0])[:,None].astype(np.float32)
# spot anahtarı "tak": büyük davul + tahta
P=[r for r in INS['GM-StylePerc'] if no(r.get('key',r.get('lokey')))==36];k=yuk(O+'s/'+P[-1]['path']);k=k/np.abs(k).max()
for i,a in enumerate(IS):M.add(k[:int(.8*SR)]*np.exp(-np.arange(int(.8*SR))/SR/.18)[:,None].astype(np.float32),a,.30+.09*i)
for a in KR[1:]:M.add(bant(k[:int(.25*SR)],200,3000)*np.exp(-np.arange(int(.25*SR))/SR/.03)[:,None].astype(np.float32),a-.09,.35)
M.add(load(U+'Downloads/Ses efektleri/Soft_airy_whoosh_tra_#1-1796416568314.mp3'),UZ+.1,.35)
M.add(load(JNG),J,.95);M.yaz('ses.wav')
