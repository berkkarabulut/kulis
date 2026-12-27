# VSCO-2-CE (CC0) gerçek enstrüman kayıtlarıyla nota çalar.
import sys;sys.path.insert(0,'/home/claude/is/ortak')
from sesort import *
import json,re
O='/home/claude/is/orkestra/';INS=json.load(open(O+'ins.json'));_c={}
def yuk(p):
  if p not in _c:_c[p]=load(p)
  return _c[p]
_N={'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11}
def no(s):
  try:return int(s)
  except:m=re.match(r'([a-gA-G])(#|b)?(-?\d)',s);return _N[m[1].lower()]+{'#':1,'b':-1,None:0}[m[2]]+12*(int(m[3])+1)
class Ork:
  def __init__(s,dur,seed=5):s.N=int(SR*dur);s.k=np.zeros((s.N+SR*5,2),np.float32);s.i=s.k.copy();s.r=np.random.default_rng(seed)
  def nota(s,ins,m,t,dur,vel=.6,g=1.,pan=0,islak=.35,rel=.12):
    R=[]
    for r in INS[ins]:
      k=no(r.get('pitch_keycenter',r.get('key','60')));lo=no(r.get('lokey',r.get('key',str(k))));hi=no(r.get('hikey',r.get('key',str(k))));d=max(lo-m,m-hi,0);v=vel*127;dv=max(int(r.get('lovel',0))-v,v-int(r.get('hivel',127)),0);R.append((d*100+dv,s.r.random(),k,r))
    R.sort(key=lambda x:x[:2]);_,_,k,r=R[0];x=yuk(O+'s/'+r['path']);pk=np.abs(x).max(1);b=int(np.argmax(pk>pk.max()*.06));x=x[max(0,b-int(.004*SR)):]
    m={'ClarinetStac':m+.5,'Timpani':m+(.3 if m<45 else -.6)}.get(ins,m);o=2**((m-k)/12);n=int(min(len(x)/o,(dur+rel*4)*SR));ix=np.arange(n)*o;y=np.stack([np.interp(ix,np.arange(len(x)),x[:,c]) for c in(0,1)],1);y/=np.abs(y).max()+1e-9
    e=np.ones(n);q=int(dur*SR)
    if q<n:e[q:]=np.exp(-np.arange(n-q)/(rel*SR))
    y=y*e[:,None]*(.25+.75*vel)*g*np.array([min(1,1-pan),min(1,1+pan)]);i=max(0,int((t+s.r.normal(0,.003))*SR));y=y[:len(s.k)-i];s.k[i:i+len(y)]+=y;s.i[i:i+len(y)]+=y*islak
  def cikar(s,yanki=.33,ton=.5):
    L=int(1.7*SR);tt=np.arange(L)/SR;ir=s.r.standard_normal((L,2))*np.exp(-tt/yanki)[:,None];ir=sg.sosfilt(sg.butter(2,[180,5200],'band',fs=SR,output='sos'),ir,axis=0);ir[:int(.018*SR)]=0;ir/=np.sqrt((ir**2).sum(0));return (s.k+np.stack([sg.fftconvolve(s.i[:,c],ir[:,c])[:len(s.k)] for c in(0,1)],1)*ton)[:s.N].astype(np.float32)
