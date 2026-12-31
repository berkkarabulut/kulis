import cv2,numpy as np,sys,subprocess,math,os
from zaman import *
cv2.setNumThreads(1);FPS=30;O='/home/claude/is/merve/';D=os.environ.get('DEN');W,H=1080,1920
LI=('gunes','tavan','gece','kapi')
def yuk(n):
  f=O+('dus/' if D else '')+n+'.npy'
  if not os.path.exists(f):n=n.replace('bos','arka');f=O+('dus/' if D else '')+n+'.npy'
  a=np.load(f).astype(np.float32);return cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC) if a.shape[0]!=H else a
AR={k:np.maximum(yuk('arka_'+k)[...,:3],0) for k in LI};BO={k:np.maximum(yuk('bos_'+k)[...,:3],0) for k in('gunes','tavan')}
RX=dict(u=(0,620),y=(520,1080));RY=(660,1500);KR={};ALF={}
for q,n in(('u','usta'),('y','yeni')):
  for k in LI:
    a=yuk(f'{n}_{k}')[RY[0]:RY[1],RX[q][0]:RX[q][1]];KR[q,k]=np.maximum(a[...,:3],0).copy()
    if k=='tavan':ALF[q]=np.clip(a[...,3:],0,1).copy()
rng=np.random.default_rng(4)
def gur(sh,s):return cv2.resize(rng.standard_normal((int(sh[0]/s)+2,int(sh[1]/s)+2)).astype(np.float32),(sh[1],sh[0]),interpolation=cv2.INTER_CUBIC)
TOZ={}
for q in('u','y'):
  al=ALF[q][...,0];h,w=al.shape;ust=np.zeros_like(al)
  # yukarı bakan yüzler: alfanın üst kenarına yakın yer
  k=al>.5;ust=np.zeros_like(al)
  for d in range(4,44,4):s=np.zeros_like(k);s[d:]=k[:-d];ust+=(k&~s).astype(np.float32)/10
  n=np.clip(gur((h,w),5)*.35+gur((h,w),26)*.4+.62,0,1);TOZ[q]=(cv2.GaussianBlur(ust,(0,0),6)*n)[...,None]
  yy=(np.arange(h)[:,None]+RY[0]);cx,cy,R=(300,1195,248) if q=='u' else (800,1268,192);xx=np.arange(w)[None]+RX[q][0];gz=np.clip(1-np.hypot((xx-cx)/(R*.80),(yy-(cy-R*.93))/(R*.42)),0,1);TOZ[q]=np.clip(TOZ[q]*.8+(gz*n)[...,None]*1.1,0,1).astype(np.float32)*ALF[q]
def isik(t):
  g1,g2,g3=[ss(a-.35,a+.45,t) for a,_ in G[1:]]
  w=dict(gunes=.95+(.60-.95)*g1+(.10-.60)*g2-.10*g3,tavan=.62+(.50-.62)*g1+(.43-.50)*g2+(.05-.43)*g3,gece=2.1*g3)
  # gün geçişinde kısa kararma
  for a,_ in G[1:]:w={k:v*(1-.55*math.exp(-((t-a)/.22)**2)) for k,v in w.items()}
  w['kapi']=.72*ss(KP[0],KP[0]+.55,t)*(1-ss(KP[1],KP[1]+.7,t));return {k:v for k,v in w.items() if v>.004}
# --- duvardaki gölgeler (çeyrek boy)
def kisi(m,x,y0,b,faz,yuru=1,kuyruk=False,canta=False,yon=-1):
  p=lambda a,c:(int((x+a*b)/4),int((y0+c*b)/4));L=lambda a,c,k:cv2.line(m,p(*a),p(*c),255,max(1,int(k*b/4)),cv2.LINE_AA)
  s=math.sin(faz)*yuru;cv2.circle(m,p(yon*.01,-.92),int(.075*b/4),255,-1,cv2.LINE_AA);L((0,-.84),(0,-.78),.06);cv2.ellipse(m,p(0,-.63),(int(.105*b/4),int(.20*b/4)),0,0,360,255,-1,cv2.LINE_AA);L((0,-.52),(0,-.44),.17)
  L((.02,-.46),(.17*s,-.23),.085);L((.17*s,-.23),(.24*s+.03,0),.065);L((-.02,-.46),(-.17*s,-.23),.085);L((-.17*s,-.23),(-.24*s+.03,0),.065)
  L((0,-.74),(-.13*s-.03,-.55),.055);L((-.13*s-.03,-.55),(-.15*s+yon*.07,-.40),.045);L((0,-.74),(.13*s+.03,-.55),.055);L((.13*s+.03,-.55),(.15*s+yon*.07,-.40),.045)
  if kuyruk:
    q=.03*math.sin(faz*.9);cv2.ellipse(m,p(-yon*.095+q*.5,-.865),(int(.028*b/4),int(.080*b/4)),-yon*-24,0,360,255,-1,cv2.LINE_AA)
  if canta:cv2.ellipse(m,p(-yon*.13,-.45),(int(.13*b/4),int(.07*b/4)),0,0,360,255,-1,cv2.LINE_AA)
KAL_=[(-.9,1.0,1060,0),(-.35,1.12,980,1),(.25,.95,1100,0),(.8,1.05,1010,1),(1.25,1.2,1080,0),(1.9,.9,1030,1),(2.5,1.1,1120,0),(3.3,1.0,990,0),(4.0,1.15,1060,1)]
def golge(t):
  m=np.zeros((H//4,W//4),np.uint8);var=False
  if t<7:
    for t0,hz,b,c in KAL_:
      x=1300-(t-t0)*430*hz
      if -300<x<1300:kisi(m,x,1330,b,(t-t0)*6.2*hz,1,c==1,c==0);var=True
  if 13.2<t<16:x=1300-(t-13.2)*520;kisi(m,x,1330,1040,(t-13.2)*6,1,False,True);var=True
  if 5.2<t<8.2:kisi(m,860,1420,1340*(ss(5.2,5.6,t)*(1-ss(7.8,8.2,t))+.001),0,.25,True);var=True
  return cv2.resize(cv2.GaussianBlur(m,(0,0),4.2),(W,H))[...,None].astype(np.float32)/255 if var else None
def golgek(t):
  if not KP[0]+.2<t<KP[1]+.8:return None
  m=np.zeros((H//4,W//4),np.uint8);x=1250-690*ss(KP[0]+.2,KP[0]+1.5,t);kisi(m,x,1390,1010,(t-KP[0])*6.5,1-ss(KP[0]+1.1,KP[0]+1.6,t)*.82,True);return cv2.resize(cv2.GaussianBlur(m,(0,0),1.7),(W,H))[...,None].astype(np.float32)/255
def ton(x):x=np.maximum(x*.90,0);y=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return np.clip(y,0,1)**(1/2.2)*255
Y={}
import json
for k in json.load(open('y.json')):a=cv2.imread(O+f'y_{k}.png',cv2.IMREAD_UNCHANGED).astype(np.float32);Y[k]=(a[...,:3],a[...,3:]/255)
def konus(t,kim):
  for a,b,q,n in SZ:
    if q==kim and a+.05<=t<a+.05+.15*HECE[n]:return .5-.5*math.cos((t-a-.05)/.15*2*math.pi)
  return 0
def kirp(t,q):
  P=[1.7,2.9,9.5,11.6,14.6,17.9,21.7,26.6,33.9] if q=='y' else [.9,2.6,8.1,12.0,15.0,19.0,22.6,25.2,30.6];return max(max(0,1-abs(t-p)/.09) for p in P)
YUZ=dict(u=dict(c=(322,1148),dx=62,rx=38,ry=42,ag=(326,1258)),y=dict(c=(782,1232),dx=52,rx=42,ry=50,ag=(782,1318)))
def durum(t):
  """b bakış, k kapak, a ağız, s kaş (iç uç: + çatık, - üzgün)"""
  u=dict(b=(.1,.05),k=.44,a='duz',s=.35);y=dict(b=(.8,-.1),k=0,a='gul',s=0)
  if t<2.9:u.update(b=(.15,.1));
  if 1.6<t<2.9:y.update(b=(-.75,-.1))
  if 2.9<t<5.5:u.update(b=(.85,.1),k=.36);y.update(b=(-.85,-.1),a='o' if t>3.9 else 'gul')
  if 5.5<t<7.3:y.update(b=(0,.3),a='o');u.update(b=(.75,-.95),k=.18,a='o' if 5.8<t<6.6 else 'duz',s=-.2)
  if 7.3<t<8.2:y.update(b=(0,0),k=.0,a='o');u.update(b=(.85,.05),k=.25)
  if 8.2<t<12.6:y.update(b=(-.8,-.1),a='gul');u.update(b=(.85,.05),k=.42)
  if 11.0<t<12.9:u.update(b=(0,.05),k=.52,s=.1);y.update(b=(.8,-.15) if t>11.7 else (-.8,-.1))
  if 12.9<t<16.2:y.update(b=(.9,-.1) if t<14.3 else (-.75,-.1),k=.08,a='duz');u.update(b=(.0,.1) if t<14.6 else (.8,.05),k=.48)
  if 16.2<t<19.6:y.update(b=(.9,-.1) if t<17.6 else (-.7,0),k=.20,a='uz',s=-.7);u.update(b=(.8,.05) if t<18 else (0,.2),k=.50)
  if 19.6<t<28.3:
    y.update(b=(.7,.3),k=.32,a='uz',s=-1);u.update(b=(0,.15),k=.50)
    if 22.2<t<23.2:u.update(b=(.85,.05),k=.40)
    if 23.0<t<24.5:u.update(b=(.7,.1),k=.40,s=-.1);y.update(b=(-.8,-.2),k=.2)
    if 24.5<t:u.update(b=(-.35,-.55),k=.36,a='uz',s=-.9);y.update(b=(-.85,-.1),k=.16)
    if t>27.2:u.update(b=(-.35,.5),k=.55)
  if 28.3<t<31.2:y.update(b=(.95,-.25),k=0,a='gul',s=0);u.update(b=(.95,-.2),k=0,a='o' if t<29.4 else 'gul',s=-.4)
  if 31.2<=t<32.3:y.update(b=(.95,-.25),k=0,a='duz');u.update(b=(.95,-.2),k=.1,a='duz',s=0)
  if 32.3<=t:y.update(b=(-.85,0) if t<33.5 else (0,.5),k=.30,a='uz',s=-1);u.update(b=(.85,.05) if t<33.5 else (0,.4),k=.50,a='uz',s=-.3)
  return dict(u=u,y=y)
def yumus(t,q):
  s=[durum(max(0,t-d))[q] for d in(0,.03,.06,.09,.12)];return [sum(z['b'][i] for z in s)/5 for i in(0,1)],sum(z['k'] for z in s)/5,sum(z['s'] for z in s)/5,s[1]['a']
def yuz(f,t,q,M,ten,isk):
  y=YUZ[q];S=3;R_=150;x0,y0=int(M[0,0]*y['c'][0]+M[0,1]*y['c'][1]+M[0,2])-R_,int(M[1,0]*y['c'][0]+M[1,1]*y['c'][1]+M[1,2])-130;w_,h_=2*R_,310
  if y0<0 or y0+h_>H:return
  R=f[y0:y0+h_,x0:x0+w_];big=cv2.resize(R,(w_*S,h_*S),interpolation=cv2.INTER_CUBIC)
  T=lambda p:tuple(int(round(v)) for v in((M[0,0]*p[0]+M[0,1]*p[1]+M[0,2]-x0)*S,(M[1,0]*p[0]+M[1,1]*p[1]+M[1,2]-y0)*S))
  ac=math.degrees(math.atan2(M[1,0],M[0,0]));(bx,by),kap,kas,ag=yumus(t,q);kap=max(kap,kirp(t,q));koyu=np.array([14,14,22],np.float32)*max(.4,isk.max())
  for s in(-1,1):
    cx,cy=y['c'][0]+s*y['dx'],y['c'][1];rx,ry=y['rx'],y['ry'];c=T((cx,cy))
    go=np.zeros(big.shape[:2],np.uint8);cv2.ellipse(go,(c[0],c[1]+3*S),(int((rx+4)*S),int((ry+4)*S)),ac,0,360,255,-1,cv2.LINE_AA);g=cv2.GaussianBlur(go,(0,0),4*S)[...,None].astype(np.float32)/255*.45;big[:]=big*(1-g)+ten*.2*g
    if kap>=.93:cv2.ellipse(big,T((cx,cy+4)),(int(rx*S*.85),int(ry*S*.32)),ac,15,165,tuple(map(float,koyu)),int(5*S),cv2.LINE_AA)
    else:
      m=np.zeros(big.shape[:2],np.uint8);cv2.ellipse(m,c,(int(rx*S),int(ry*S)),ac,0,360,255,-1,cv2.LINE_AA)
      ey=np.empty_like(big);ey[:]=np.array([228,240,248],np.float32)*isk;yk=(np.arange(h_*S)-c[1])/(ry*S);xk=(np.arange(w_*S)-c[0])/(rx*S);sh=1-.30*np.clip(-yk,0,1)[:,None]**1.5-.16*np.clip(np.hypot(yk[:,None],xk[None]),0,1)**4;ey*=sh[...,None].astype(np.float32)
      p=T((cx+bx*rx*.40,cy+by*ry*.42));pr=int(rx*.62*S);cv2.circle(ey,p,pr,tuple(map(float,np.array([30,46,78],np.float32)*isk)),-1,cv2.LINE_AA);cv2.circle(ey,p,int(pr*.74),tuple(map(float,np.array([10,12,18],np.float32))),-1,cv2.LINE_AA);v=float(252*max(.6,isk.max()));cv2.circle(ey,(p[0]-int(pr*.34),p[1]-int(pr*.40)),int(pr*.27),(v,)*3,-1,cv2.LINE_AA);cv2.circle(ey,(p[0]+int(pr*.36),p[1]+int(pr*.36)),int(pr*.12),(v*.6,)*3,-1,cv2.LINE_AA)
      ly=c[1]-ry*S+2*ry*S*kap;yy=np.arange(h_*S)[:,None];xx=np.arange(w_*S)[None];eg=math.tan(math.radians(ac))-s*.30*kas;kb=(xx-c[0])*eg-.12*ry*S*(1-((xx-c[0])/(rx*S))**2);lm=np.clip((ly+kb-yy)/1.5+.5,0,1)[...,None].astype(np.float32)*(1 if kap>.02 else 0);ln=np.clip(1-np.abs(ly+kb-yy)/(2.4*S),0,1)[...,None].astype(np.float32)*(1 if kap>.02 else 0);ey=ey*(1-lm)+ten*lm;ey=ey*(1-ln)+ten*.35*ln
      m=m[...,None].astype(np.float32)/255;big[:]=big*(1-m)+ey*m
    # kaş
    if q=='u' or abs(kas)>.15:
      kl=13 if q=='u' else 7;yk=cy-ry-(18 if q=='u' else 20)+(kap*10 if q=='u' else 0);ic=T((cx-s*rx*.80,yk+kas*13));di=T((cx+s*rx*.98,yk-kas*9+3));or_=T((cx,yk-7+kas*2));renk=np.array([118,124,132],np.float32)*isk*.95 if q=='u' else ten*.32
      cv2.polylines(big,[np.array([[(1-a)**2*ic[0]+2*a*(1-a)*or_[0]+a*a*di[0],(1-a)**2*ic[1]+2*a*(1-a)*or_[1]+a*a*di[1]] for a in np.linspace(0,1,14)],np.int32)],False,tuple(map(float,renk)),kl*S,cv2.LINE_AA)
      if q=='u':
        r=np.random.default_rng(9+s)
        for a in np.linspace(.02,.98,26):
          px=(1-a)**2*ic[0]+2*a*(1-a)*or_[0]+a*a*di[0];py=(1-a)**2*ic[1]+2*a*(1-a)*or_[1]+a*a*di[1];dx=s*r.uniform(3,9)*S;dy=-r.uniform(2,11)*S;cv2.line(big,(int(px),int(py+r.uniform(-4,5)*S)),(int(px+dx),int(py+dy)),tuple(map(float,renk*r.uniform(.8,1.25))),int(2.0*S),cv2.LINE_AA)
  k=konus(t,q);a=T(y['ag']);w=y['rx']*(.68 if q=='y' else .86);kr=tuple(map(float,koyu if q=='y' else np.array([6,6,9],np.float32)))
  if q=='u' and k<=.12 and ag!='o':  # demirde ağız çizgisi: altına ince ışık
    kk=tuple(map(float,ten*1.0+70*isk));o_=3*S
    if ag=='uz':cv2.ellipse(big,(a[0],a[1]+9*S+o_),(int(w*S*.9),int(10*S)),ac,200,340,kk,int(6*S),cv2.LINE_AA)
    elif ag=='gul':cv2.ellipse(big,(a[0],a[1]-10*S+o_),(int(w*S*1.15),int(17*S)),ac,15,165,kk,int(6*S),cv2.LINE_AA)
    else:cv2.line(big,(a[0]-int(w*.75*S),a[1]+o_),(a[0]+int(w*.75*S),a[1]+o_),kk,int(6*S),cv2.LINE_AA)
  if k>.12 or ag=='o':
    if k<=.12:k=.55
    cv2.ellipse(big,a,(int(w*S*(.95-.2*k)),int((5+17*k)*S)),ac,0,360,(float(22*isk[0]),float(16*isk[0]),float((60 if q=='y' else 40)*isk[0])),-1,cv2.LINE_AA)
    if k>.4:cv2.ellipse(big,(a[0],a[1]+int((5+17*k)*S*.55)),(int(w*S*.52),int(6.5*k*S)),ac,0,360,tuple(map(float,np.array([96,92,214],np.float32)*isk)),-1,cv2.LINE_AA)
  elif ag=='gul':cv2.ellipse(big,(a[0],a[1]-10*S),(int(w*S*1.15),int(17*S)),ac,15,165,kr,int(5.5*S),cv2.LINE_AA)
  elif ag=='uz':cv2.ellipse(big,(a[0],a[1]+9*S),(int(w*S*.9),int(10*S)),ac,200,340,kr,int(5.5*S),cv2.LINE_AA)
  else:cv2.line(big,T((y['ag'][0]-w*.75,y['ag'][1])),T((y['ag'][0]+w*.75,y['ag'][1])),kr,int(5.5*S),cv2.LINE_AA)
  f[y0:y0+h_,x0:x0+w_]=cv2.resize(big,(w_,h_),interpolation=cv2.INTER_AREA)
def zip_(t,a,hz,h):  # a anından başlayan, sönen zıplama
  x=t-a
  if x<0:return 0,0
  n=int(x*hz);g=h*(.55**n);p=x*hz-n
  return (4*g*p*(1-p),(.07*(1-abs(2*p-1)**6)-.05*(max(0,1-p*9)+max(0,1-(1-p)*9)))*min(1,g/30)) if g>4 else (0,0)
def govde(t,q):
  k=konus(t,q);ay=(300,1432) if q=='u' else (800,1448);r=0;dy=0;sy=1+.007*math.sin(t*2.1+(1 if q=='y' else 0));dx=0
  for a,b,p,n in SZ:
    if p==q:
      d=.15*HECE[n];x=t-a
      if 0<=x<d+.3:e=min(1,x/.08)*(1-ss(d,d+.3,x))*(1 if q=='y' else .6);r+=e*2.6*math.sin(x*2*math.pi/.45);sy+=e*.020*math.sin(x*2*math.pi/.225)
  if q=='y':
    if t<2.9:z=abs(math.sin(t*math.pi/.42));dy+=-46*z*(1-ss(2.3,2.9,t));sy+=(.06*z-.05*(1-z)**3)*(1-ss(2.3,2.9,t))
    dy-=1150*ss(*KAL,t)*(1-(ss(IN[0],IN[1],t)**2 if t>IN[0] else 0)) if t<IN[1] else 0
    if KAL[0]-.25<t<KAL[1]:sy+=.10*ss(KAL[0]-.2,KAL[0]+.2,t);r+=5*math.sin(t*22)*ss(KAL[0]-.2,KAL[0],t)
    x=t-IN[1]
    if x>=0:sy-=.20*math.exp(-x*7)*math.cos(x*22);r+=7*math.exp(-x*2.6)*math.sin(x*9)
    if 8.3<t<12.4:z=abs(math.sin((t-8.3)*math.pi/.5));dy-=26*z*(1-ss(11.6,12.2,t))
    if t>16.2:sy-=.03*ss(16.2,17,t)*(1-ss(28.3,28.45,t));r+=2.5*ss(19.6,20.4,t)*(1-ss(28.3,28.45,t))
    if t>28.4:z,s_=zip_(t,28.45,2.1,110);dy-=z;sy+=s_
    if 29.0<t<31:z=abs(math.sin((t-29.4)*math.pi/.36));dy-=(40*z if t>29.4 else 0)*(1-ss(30.6,31.0,t))
    if t>32.3:sy-=.07*ss(32.3,33.0,t);r+=3*ss(32.3,33,t)
  else:
    if 0<=t-IN[1]<.6:x=t-IN[1];dy-=14*math.exp(-x*8)*abs(math.sin(x*18))
    if t>28.5:z,s_=zip_(t,28.55,2.0,64);dy-=z;sy+=s_*.7
    if t>32.5:sy-=.045*ss(32.5,33.2,t)
    r+=3.0*(ss(24.4,25,t)-ss(27.9,28.3,t))*-1
  r=math.radians(r);A=np.array([[1,0,ay[0]+dx],[0,1,ay[1]+dy],[0,0,1]])@np.array([[math.cos(r),-math.sin(r),0],[math.sin(r),math.cos(r),0],[0,0,1]])@np.diag([1/math.sqrt(sy),sy,1])@np.array([[1,0,-ay[0]],[0,1,-ay[1]],[0,0,1]]);return A[:2],dy
gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32));VIN=(1-.40*np.clip(np.hypot((gx-540)/900,(gy-1050)/1250),0,1.2)**2.2)[...,None]
TS=[(rng.uniform(0,W),rng.uniform(300,1300),rng.uniform(.6,2.2),rng.uniform(0,6),rng.uniform(4,15)) for _ in range(60)]
def kare(t):
  w=isik(t);o=np.zeros((H,W,3),np.float32);My,dyy=govde(t,'y');kay=min(1,max(0,-dyy/260))
  for k,v in w.items():
    a=AR[k]
    if kay>.01 and k in BO:a=a*(1-kay)+BO[k]*kay
    if k=='kapi':
      g=golgek(t);a=a if g is None else a*(1-.88*g)
    cv2.scaleAdd(a.astype(np.float32),float(v),o,o)
  gg=golge(t)
  if gg is not None:o*=1-.62*gg*np.clip((1330-gy)/90,0,1)[...,None]
  toz=dict(u=.30+.35*ss(12.9,13.3,t)+.30*ss(19.4,19.9,t),y=0+.45*ss(16,16.6,t)+.50*ss(19.4,19.9,t));
  if t>28.45:toz={k:v*(1-.75*ss(28.45,28.7,t)) for k,v in toz.items()}
  yz=[]
  for q in('u','y'):
    x0,x1=RX[q];c=np.zeros_like(KR[q,'tavan'])
    for k,v in w.items():cv2.scaleAdd(KR[q,k],float(v),c,c)
    if gg is not None:c*=1-.30*gg[RY[0]:RY[1],x0:x1]
    if toz[q]>0:m=TOZ[q]*min(1,toz[q]*1.15);l=cv2.blur(c.max(2),(41,41))[...,None];c=c*(1-m)+(l*.62+.006)*np.array([.86,.94,1.],np.float32)*m
    M,dy=(My,dyy) if q=='y' else govde(t,q);al=ALF[q];h_,w_=al.shape[:2]
    # taşma olmasın diye tam kareye bas
    Mf=M.astype(np.float32).copy();Mf[:,2]=M[:,:2]@np.array([x0,RY[0]])+M[:,2];cy_=cv2.warpAffine(c,Mf,(W,H),flags=cv2.INTER_LINEAR);a_=cv2.warpAffine(al,Mf,(W,H))[...,None];o=o*(1-a_)+cy_
    p=YUZ[q]['c'];q0,q1=int(p[0]-x0),int(p[1]-RY[0]);b=c[q1-10:q1+10,q0-8:q0+8].reshape(-1,3);yz.append((q,M,np.median(b,0)))
  f=ton(o)
  for q,M,b in yz:
    ten=ton(b).astype(np.float32);L=sum(v*dict(gunes=.62,tavan=.55,gece=.17,kapi=.85)[k] for k,v in w.items());gc=w.get('gece',0)>.6 and w.get('kapi',0)<.2;isk=np.clip(np.array([1.12,.92,.80] if gc else [.93,.98,1.0],np.float32)*float(np.clip(L**.5,.34,1.0)),0,1.05);yuz(f,t,q,M,ten,isk)
  # örümcek ağı: 20 Ocak'ta iki sap arasında
  ag=ss(19.7,20.3,t)*(1-ss(28.40,28.55,t))
  if ag>0:
    kt=np.zeros((H,W),np.uint8);A_=[(478,800),(492,870),(486,940)];B_=[(664,940),(668,1000),(690,905)]
    def ip(a,b,s,al):
      pts=[[int((a[0]+(b[0]-a[0])*u)*8),int((a[1]+(b[1]-a[1])*u+4*s*u*(1-u)+2*math.sin(t*1.3)*u*(1-u))*8)] for u in np.linspace(0,1,20)];cv2.polylines(kt,[np.array(pts,np.int32)],False,al,1,cv2.LINE_AA,3)
    for i in range(3):ip(A_[i],B_[(i+0)%3],18+14*i,230)
    for u in(.2,.36,.52,.68,.84):
      P=[(A_[i][0]+(B_[i][0]-A_[i][0])*u,A_[i][1]+(B_[i][1]-A_[i][1])*u+4*(18+14*i)*u*(1-u)) for i in range(3)];P.sort(key=lambda z:z[1]);ip(P[0],P[1],5,190);ip(P[1],P[2],5,190)
    kt=(kt.astype(np.float32)/255*.55*ag)[...,None];f=f*(1-kt)+np.array([215,190,165],np.float32)*kt
  # havada toz
  for x,y,hz,fz,r in TS:
    X=(x+14*math.sin(t*.4*hz+fz)+t*6*hz)%W;Yy=300+(y-300-t*9*hz)%1000;par=.10+.10*math.sin(t*hz+fz)
    r=int(r*.45)+1;X,Yy=int(X),int(Yy);x0,x1,y0,y1=max(0,X-3*r),min(W,X+3*r),max(0,Yy-3*r),min(H,Yy+3*r)
    if x1>x0:s=np.exp(-((gx[y0:y1,x0:x1]-X)**2+(gy[y0:y1,x0:x1]-Yy)**2)/(r*r))[...,None]*max(0,par)*60*(w.get('gunes',0)+w.get('kapi',0)*1.3);f[y0:y1,x0:x1]+=s*np.array([.7,.85,1.],np.float32)
  def bas(k,a_,dy=0,tint=None):
    if a_>0:
      c,a=Y[k]
      if dy:c=np.roll(c,int(dy),0);a=np.roll(a,int(dy),0)
      a=a*a_;f[:]=f*(1-a)+(c if tint is None else c*tint)*a
  for i,(a,k) in enumerate(G):
    b=G[i+1][0] if i+1<len(G) else 99;bas(k,(1 if i==0 else ss(a,a+.12,t))*(1-ss(b-.12,b,t)))
  f*=VIN
  for a,b,q,n in SZ:
    if a<=t<b+.15:bas(n,ss(a,a+.14,t)*(1-ss(b,b+.14,t)),(1-ss(a,a+.2,t))*14,np.array([.95,.86,.80],np.float32) if 19.6<t<28.2 else None)
  dd=ss(J-.2,J+.9,t)
  if dd>0:f=(f*(1-dd)+cv2.GaussianBlur(f,(0,0),14)*dd)*(1-.80*dd)
  bas('s1',ss(J+.5,J+1.1,t)*(1-ss(J+3.1,J+3.5,t)));bas('s2',ss(J+3.6,J+4.2,t));bas('s3',ss(JNG+6.2,JNG+6.8,t))
  # kamera: yavaş yaklaşma, düşünce sarsıntı
  x=t-IN[1];sh=(9*math.exp(-x*9)*math.sin(x*70)) if 0<=x<.6 else 0;z=1+.05*ss(20,27.5,t)-.05*ss(28.1,28.7,t)+.012;f=cv2.warpAffine(f,np.float32([[z,0,540*(1-z)],[0,z,1080*(1-z)+sh]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
  if t>BIT-.5:f*=max(0,(BIT-t)/.5)
  return np.clip(f,0,255).astype(np.uint8)
if __name__=='__main__':
  if sys.argv[1]=='k':
    T=[float(x) for x in sys.argv[2].split(',')];n=6;W_=np.zeros((768*((len(T)+n-1)//n),432*n,3),np.uint8)
    for i,t in enumerate(T):W_[i//n*768:i//n*768+768,i%n*432:i%n*432+432]=cv2.resize(kare(t),(432,768),interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[3],W_)
  else:
    I,N=int(sys.argv[1]),int(sys.argv[2]);tot=int(BIT*FPS);a=tot*I//N;b=tot*(I+1)//N;p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','16','-pix_fmt','yuv420p',O+f'p{I}.mp4'],stdin=subprocess.PIPE)
    for k in range(a,b):p.stdin.write(kare(k/FPS).tobytes())
    p.stdin.close();p.wait()
