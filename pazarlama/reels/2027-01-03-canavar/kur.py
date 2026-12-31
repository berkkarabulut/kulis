import cv2,numpy as np,sys,subprocess,math,os,json
sys.path.insert(0,'/home/claude/is/ortak')
from yuz import ciz
from zaman import *
cv2.setNumThreads(1);FPS=30;O='/home/claude/is/canavar/';D=os.environ.get('DEN');W,H=1080,1920;f32=np.float32;LI=('ay','tel','sabah')
def yuk(n):a=np.maximum(np.load(O+('dus/' if D else '')+n+'.npy').astype(f32),0);return cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC) if a.shape[0]!=H else a
AR={k:np.maximum(yuk('arka_'+k)[...,:3],0) for k in LI};SP={}
for n in('canavar','yorgan'):
  L={k:yuk(f'{n}_{k}') for k in LI};al=np.clip(L['ay'][...,3],0,1);ys,xs=np.where(al>.05);x0,x1,y0,y1=max(0,xs.min()-4),min(W,xs.max()+4),max(0,ys.min()-4),min(H,ys.max()+4);SP[n]=(x0,y0,al[y0:y1,x0:x1,None],{k:np.maximum(L[k][y0:y1,x0:x1,:3],0).copy() for k in LI})
def ton(x):x=np.maximum(x*.95,0);y=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return np.clip(y,0,1)**(1/2.2)*255
Y={}
for k in json.load(open('y.json')):a=cv2.imread(O+f'y_{k}.png',-1).astype(f32);al=a[...,3:]/255;Y[k]=(a[...,:3]*al,al)
def isik(t):
  g=ss(*GUN,t);fl=.90+.10*math.sin(t*7.3)*math.sin(t*3.1)+.06*math.sin(t*17);return dict(ay=1.55*(1-g)+.05,tel=.62*fl*(1-.45*g),sabah=.95*g)
def kon(t,q):
  for a,b,p,n,h in SZ:
    if p==q and a+.05<=t<a+.05+.15*h:return .5-.5*math.cos((t-a-.05)/.15*2*math.pi)
  return 0
def yy_(t):  # yorgandaki
  d=dict(b=(math.sin(t*1.3)*.25,.75),k=.38,s=0,ag='duz')
  if 2.6<t<4.4:d.update(b=(0,.75))
  if 10.2<t<12.9:d.update(b=(-.85,.2) if 11.4<t<12.6 else (0,.7))
  if 17.4<t<20.2:d.update(b=(-.8,.0),k=.22,s=-.5)
  if 20.6<t<22.4:d.update(b=(-.8,.1),k=.18)
  if 23<t<26.2:d.update(b=(0,.75) if t<25.2 else (-.9,0),k=.2)
  if 26.2<t<28.2:d.update(b=(-.9,-.1),k=0,s=1.0,ag='o')
  if 28.2<t:d.update(b=(.1*math.sin(t*2),.75),k=.52,s=0)
  if t>34.1:d.update(b=(-.5,-.8),k=.25,ag='o')
  return d
def cc(t):
  d=dict(b=(.8,-.5),k=.10,s=0,ag='duz')
  if t<10.3:d.update(b=(.7,-.6),k=.05)
  if 10.3<t<12.9:d.update(b=(.85,-.55),k=.30,s=.5)
  if 12.9<t<15.4:d.update(b=(0,.2),k=.55,s=-.6,ag='uz')
  if 15.4<t<17.4:d.update(b=(.85,-.6),k=.08)
  if 17.4<t<20.2:d.update(b=(.85,-.6),k=0,ag='o' if t>19.2 else 'duz')
  if 20.2<t<22.4:d.update(b=(.85,-.4),k=.30,s=.7)
  if 22.4<t<24.0:d.update(b=(.85,.1),k=.05,ag='gul')
  if 24.0<t<26.3:d.update(b=(.85,.55) if t<25 else (.9,0),k=0)
  if 26.3<t<28.2:d.update(b=(.9,0),k=0,ag='gul')
  if 28.2<t:d.update(b=(.85,.55),k=.50,ag='duz')
  if t>34.1:d.update(b=(-.1,-.85),k=.25,ag='o')
  return d
def yum(f,t):
  s=[f(max(0,t-d)) for d in(0,.03,.06,.09,.12)];return [sum(q['b'][j] for q in s)/5 for j in(0,1)],sum(q['k'] for q in s)/5,sum(q['s'] for q in s)/5,s[1]['ag']
def kirp(t,P):return max([0]+[max(0,1-abs(t-p)/.10) for p in P])
CV,YV=SP['canavar'],SP['yorgan'];cb=(CV[0]+CV[2].shape[1]*.44,CV[1]+CV[2].shape[0]-6)   # canavarın ayak noktası
def bas(o,sp,M,w):
  x0,y0,al,L=sp;c=np.zeros_like(L['ay'])
  for k,v in w.items():cv2.scaleAdd(L[k],float(v),c,c)
  Mf=M.astype(f32).copy();Mf[:,2]=M[:,:2]@np.array([x0,y0])+M[:,2];a=cv2.warpAffine(al,Mf,(W,H))[...,None];c=cv2.warpAffine(c,Mf,(W,H),flags=cv2.INTER_LINEAR);o[:]=o*(1-a)+c;return a
def aff(ax,ay,x,y,s=1,r=0,sy=1,sx=1):
  c,n=math.cos(math.radians(r)),math.sin(math.radians(r));R=np.array([[c*s*sx,-n*s*sy],[n*s*sx,c*s*sy]]);return np.hstack([R,(np.array([x,y])-R@np.array([ax,ay]))[:,None]])
CF=dict(c=(cb[0]-6,cb[1]-366),dx=66,rx=46,ry=52,ag=(cb[0]-6,cb[1]-272),aw=30)
YF=dict(c=(0,0),dx=0,rx=0,ry=0,ag=(0,0))
def yf_kur():
  x0,y0,al,_=YV;h,w=al.shape[:2];cx=x0+w*.505;cy=y0+h*.365;return dict(c=(cx,cy),dx=36,rx=27,ry=31,ag=(cx,cy+54),aw=16)
YF=yf_kur()
gx,gy=np.meshgrid(np.arange(W,dtype=f32),np.arange(H,dtype=f32));VIN=(1-.38*np.clip(np.hypot((gx-540)/900,(gy-1000)/1250),0,1.2)**2.2)[...,None]
def kare(t):
  w=isik(t);o=np.zeros((H,W,3),f32)
  for k,v in w.items():cv2.scaleAdd(AR[k].astype(f32),float(v),o,o)
  for i,(a,k) in enumerate(SA):
    b=SA[i+1][0] if i+1<len(SA) else 99
    v=(1 if i==0 else ss(a,a+.1,t))*(1-ss(b-.1,b,t))*(1 if t<34 or math.sin((t-34)*12)>-.3 else .25)
    if v>0:c,al=Y[k];o+=(c/255)**2.2*v*1.6
  # yatak altı gözleri
  g=ss(.4,.75,t)*(1-ss(CIK[0]-.05,CIK[0]+.15,t));gz=[]
  if g>0:
    x=690+(26*math.sin(t*31) if .9<t<2.2 else 6*math.sin(t*.9));y=1318;kp=1-g;kp=max(kp,kirp(t,[2.7,4.4,6.8,8.0]));b=(.0,-.2) if t<2.6 else (.35,-.9) if t<4.6 else (0,-.1) if t<6.6 else (.35,-.9);gz=[(x,y,kp,b)]
    for s in(-1,1):
      R=70;o[int(y-3*R):int(y+3*R),int(x+s*52-3*R):int(x+s*52+3*R)]+=np.exp(-((gx-x-s*52)**2+(gy-y)**2)/(R*R))[int(y-3*R):int(y+3*R),int(x+s*52-3*R):int(x+s*52+3*R),None]*np.array([.01,.055,.075],f32)*(1-kp)
  # yorgan
  def ses_sal(q,a=1.):
    r=0
    for p0,b,p,n,h in SZ:
      if p==q:
        d=.15*h;x=t-p0
        if 0<=x<d+.3:e=min(1,x/.08)*(1-ss(d,d+.3,x));r+=e*2.2*a*math.sin(x*14)
    return r
  yo=0;ys=1+.010*math.sin(t*1.7)
  if t>ZIP[1]:q=t-ZIP[1];yo=-26*math.exp(-q*3.4)*abs(math.sin(q*9));
  x0,y0,al,_=YV;ax,ay=x0+al.shape[1]/2,y0+al.shape[0]-4;yk=34*ss(21.6,22.6,t);bn=(3*math.sin(t*60) if 26.4<t<27.5 else 0)
  My=aff(ax,ay,ax+yk+bn,ay+yo,1,ses_sal('y',.8)+2.4*ss(22.2,23,t),ys);bas(o,YV,My,w)
  # canavar
  if t>CIK[0]:
    q=ss(*CIK,t);z=ss(*ZIP,t);n=3;hp=abs(math.sin(q*math.pi*n))*(1-q*.35)*60 if q<1 else 0
    x=700+(cb[0]-700)*q;y=1330+(cb[1]-1330)*q-hp;s=.42+.58*q;sy=1+.014*math.sin(t*2.0);r=ses_sal('c',.7)+(5*math.sin(q*math.pi*n*2) if q<1 else 0)
    if 13.0<t<15.0:sy+=.05*math.sin(math.pi*min(1,max(0,(t-13.0)/2)))
    if t>ZIP[0]-.25 and z<=0:sy-=.10*ss(ZIP[0]-.25,ZIP[0],t)
    if z>0:x=x+(338-x)*z;y=y+(1128-y)*z-190*math.sin(math.pi*z);s=1+(.80-1)*z
    if z>=1:u=t-ZIP[1];sy-=.16*math.exp(-u*6)*math.cos(u*19);r+=3*ss(23.3,24,t)
    # yerdeki gölge
    if z<1:
      a=np.exp(-(((gx-x)/(250*s))**2+((gy-(cb[1]*q+1330*(1-q))+6)/(34*s))**2)**1.3)[...,None]*.72*(1-z)*min(1,q*3);o*=1-a
    else:a=np.exp(-(((gx-x)/(190))**2+((gy-1118)/(26))**2)**1.3)[...,None]*.5;o*=1-a
    Mc=aff(cb[0],cb[1],x,y,s,r,sy,1/math.sqrt(sy));al_=min(1,q*5);bas(o,CV,Mc,w)
  f=ton(o);L=w['ay']*.17+w['sabah']*.62
  for x,y,kp,b in gz:
    if kp<.95:ciz(f,dict(c=(x,y),dx=52,rx=34,ry=36,ag=(x,y+70),aw=20),np.array([[1.,0,0],[0,1.,0]]),b,kp,0,'yok',0,(10,6,8),(1,1,1),None,4,False,(20,120,230),(90,215,250))
  gu=ss(*GUN,t)
  b,k,s,ag=yum(yy_,t);k=max(k,kirp(t,[1.6,5.6,9.2,14.4,18.9,23.8,25.6,29.6,32.4]));c=(My@np.array([YF['c'][0],YF['c'][1]-46,1])).astype(int);ten=np.median(f[c[1]-6:c[1]+6,c[0]-8:c[0]+8].reshape(-1,3),0);ik=np.array([1.0,.97,.92],f32);ciz(f,YF,My,b,k,s,ag,kon(t,'y'),ten,ik,None,5,abs(s)>.1,(24,44,70),(200,205,246) if t>28.3 else (240,244,248))
  if t>CIK[0]:
    b,k,s,ag=yum(cc,t);k=max(k,kirp(t,[10.0,12.1,16.4,18.4,21.7,23.7,25.4,27.4,30.4,32.9]));c=(Mc@np.array([CF['c'][0],CF['c'][1]+34,1])).astype(int);ten=np.median(f[c[1]-6:c[1]+6,c[0]-8:c[0]+8].reshape(-1,3),0)
    esn=0
    if 14.6<t<15.4:esn=math.sin((t-14.6)/.8*math.pi)
    ciz(f,CF,Mc,b,max(k,esn),s,ag,max(kon(t,'c'),esn),np.maximum(ten,(26,14,20)),np.array([1.0,.94,.86],f32)*(.72+.28*gu if ZIP[0]>t else .86+.14*gu),None,9,True,(20,120,230),(214,210,250) if t>28.3 else (226,240,250))
    # iki diş
    if ag!='o' and kon(t,'c')<.2 and esn<.1:
      for g_ in(-1,1):
        p=[(Mc@np.array([CF['ag'][0]+g_*14+d,CF['ag'][1]+e,1])) for d,e in((-6,1),(6,1),(0,15))];cv2.fillPoly(f,[(np.array(p)*8).astype(np.int32)],(214,232,240),cv2.LINE_AA,3)
  f*=VIN
  for a,b,q,n,h in SZ:
    if a<=t<b+.15:g=ss(a,a+.14,t)*(1-ss(b,b+.14,t));dy=int((1-ss(a,a+.2,t))*14);dx=int(5*math.sin(t*48)) if n in('c1','y4') else 0;c,al=Y[n];c=np.roll(c,(dy,dx),(0,1));al=np.roll(al,(dy,dx),(0,1));f=f*(1-al*g)+c*g
  dd=ss(J-.2,J+.9,t)
  if dd>0:f=(f*(1-dd)+cv2.GaussianBlur(f,(0,0),14)*dd)*(1-.82*dd)
  for k,g in(('s1',ss(J+.5,J+1.1,t)*(1-ss(J+2.9,J+3.3,t))),('s2',ss(J+3.4,J+4.0,t)),('s3',ss(JNG+6.2,JNG+6.8,t))):
    if g>0:c,al=Y[k];f=f*(1-al*g)+c*g
  z=1.0+.05*ss(0,8.5,t)*(1-ss(8.5,9.5,t))+.05*ss(23.4,28,t);py=1230 if t<12 else 820;f=cv2.warpAffine(f,np.float32([[z,0,540*(1-z)],[0,z,py*(1-z)]]),(W,H),borderMode=cv2.BORDER_REPLICATE) if z>1.0005 else f
  if t>BIT-.5:f*=max(0,(BIT-t)/.5)
  return np.clip(f,0,255).astype(np.uint8)
if __name__=='__main__':
  if sys.argv[1]=='k':
    T=[float(x) for x in sys.argv[2].split(',')];n=6;W_=np.zeros((768*((len(T)+n-1)//n),432*n,3),np.uint8)
    for i,t in enumerate(T):W_[i//n*768:i//n*768+768,i%n*432:i%n*432+432]=cv2.resize(kare(t),(432,768),interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[3],W_)
  else:
    I,n=int(sys.argv[1]),int(sys.argv[2]);tot=int(BIT*FPS);a=tot*I//n;b=tot*(I+1)//n;p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',O+f'p{I}.mp4'],stdin=subprocess.PIPE)
    for k in range(a,b):p.stdin.write(kare(k/FPS).tobytes())
    p.stdin.close();p.wait()
