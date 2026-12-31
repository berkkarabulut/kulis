import cv2,numpy as np,sys,subprocess,math,os,glob,json
sys.path.insert(0,'/home/claude/is/ortak')
from yuz import ciz
from zaman import *
cv2.setNumThreads(1);FPS=30;O='/home/claude/is/buz/';W,H=1080,1920;f32=np.float32
def rd(n):return cv2.imread(O+n+'.png',-1).astype(f32)
def renk(a,s=1.35,k=1.10):  # doygunluk + kontrast
  c=a[...,:3];g=c.mean(2,keepdims=True);c=g+(c-g)*s;c=(c-118)*k+118;a=a.copy();a[...,:3]=np.clip(c,0,255);return a
def carp(a):al=a[...,3:]/255;return np.dstack([a[...,:3]*al,al])
def olcek(a,s):return cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
DN=sorted(glob.glob(O+'d[0-9]*.png'));DZ=[renk(cv2.imread(p).astype(f32),1.18,1.06).astype(np.uint8) for p in DN];L=len(DZ);DY=H-DZ[0].shape[0]
def deniz(t):
  n=min(L-8,L) if L>16 else L;p=(t*12)%max(1,n);i=int(p);k=p-i;a=DZ[i].astype(f32);b=DZ[(i+1)%L].astype(f32);o=a*(1-k)+b*k
  if L>16 and p>=0 and i<8:q=1-p/8;j=min(L-1,n+i);o=o*(1-q)+DZ[j].astype(f32)*q  # döngü eki
  return o
rng=np.random.default_rng(5)
def fbm(h,w,s0,n=5):
  o=np.zeros((h,w),f32);a=1
  for i in range(n):s=s0/2**i;o+=a*cv2.resize(rng.standard_normal((max(2,int(h/s*2)),max(2,int(w/s)))).astype(f32),(w,h),interpolation=cv2.INTER_CUBIC);a*=.52
  return (o-o.min())/(o.max()-o.min())
UF=cv2.imread(DN[0])[2:8].mean((0,1)) # ufuk rengi
_y=np.linspace(0,1,1000)[:,None,None];GK=np.array([205,132,44],f32)*(1-_y**1.5)+np.array([222,216,214] if 1 else renk(np.dstack([UF[None,None],[[255]]]).astype(f32),1.18,1.06)[0,0,:3],f32)*_y**1.5
GK=np.repeat(GK,1500,1).astype(f32);bl=fbm(1000,1500,520);bm=np.clip((bl-.52)/.22,0,1)*np.clip(np.linspace(1.15,.35,1000),0,1)[:,None];bs=np.roll(bm,-14,0);GK=GK*(1-.86*bm[...,None])+(np.array([250,246,244],f32)*(1-.16*np.clip(bs-bm*.5,0,1)[...,None]))*.86*bm[...,None]
BZ=rd('buz');BU=carp(renk(BZ,1.5,1.16));TK=carp(olcek(renk(rd('tekne'),1.42,1.15),.56));TG=TK[:,::-1].copy();BL=carp(olcek(renk(rd('balik'),1.3,1.1),.62))
gx,gy=np.meshgrid(np.arange(W,dtype=f32),np.arange(H,dtype=f32))
Y={}
for k in json.load(open('y.json')):Y[k]=carp(rd('y_'+k))
def kon(t,q):
  for a,b,p,n in SZ:
    if p==q and a+.05<=t<a+.05+.15*HECE[n]:return .5-.5*math.cos((t-a-.05)/.15*2*math.pi)
  return 0
def kirp(t,P):return max([0]+[max(0,1-abs(t-p)/.09) for p in P])
def yum(f,t):
  s=[f(max(0,t-d)) for d in(0,.03,.06,.09,.12)];return dict(b=(sum(q['b'][0] for q in s)/5,sum(q['b'][1] for q in s)/5),k=sum(q['k'] for q in s)/5,s=sum(q['s'] for q in s)/5,ag=s[1]['ag'])
def tek(t):  # tekne yüzü
  d=dict(b=(-.8,-.1),k=.0,s=0,ag='gul')
  if 3.0<t<4.3:d.update(ag='duz',b=(-.85,0))
  if 4.3<t<6.6:d.update(k=.12,s=-.4,ag='duz')
  if 6.6<t<8.2:d.update(b=(-.8,-.1),ag='gul')
  if 9.4<t<12.5:d.update(b=(.7,-.2),ag='gul')
  if 28<t<33.2:d.update(b=(-.8,-.1),k=.08,s=-.5,ag='duz')
  if 33.0<t<33.6:d.update(ag='gul',k=0,s=0)
  if t>=33.6:d.update(b=(-.5,-.6),k=0,s=-.8,ag='o')
  if t>34.6:d.update(b=(-.35,-1),ag='o')
  if t>39.1:d.update(b=(-.35,-1),ag='uz')
  return d
def uc(t):  # buzdağının ucu
  d=dict(b=(.0,.1),k=.45,s=.2,ag='duz')
  if t<2.6:d.update(b=(.75,.1),k=.42)
  if 2.6<t<4.2:d.update(b=(-.8,-.2),k=.46,s=.35)
  if 4.2<t<6.2:d.update(b=(.85,.1),k=.5,s=.5)
  if 6.2<t<8.2:d.update(b=(-.85,-.3),k=.5,s=.5)
  if 8.2<t<9.9:d.update(b=(.85,.1),k=.38,s=.6)
  if 9.9<t<14:d.update(b=(.95,.05),k=.40,s=.95,ag='uz')
  if 28<t:d.update(b=(.85,.1),k=.48,s=.7,ag='uz')
  if 31.6<t:d.update(b=(-.7,-.2),k=.5,s=.9)
  if 33.1<t:d.update(b=(.9,.1),k=.38,s=1.1)
  return d
def dip(t):  # dipteki asıl yüz
  d=dict(b=(0,0),k=1.,s=.9,ag='uz')
  if t>AC:d.update(k=.30,b=(0,0))
  if 21.2<t<23.3:d.update(b=(.35,.75),k=.34)
  if 23.3<t<26.2:d.update(b=(0,-.1),k=.26,s=1.2)
  if 26.2<t<28.6:d.update(b=(.35,.75),k=.40,s=.8)
  if t>30:d.update(b=(.62,.85),k=.30,s=1.15)
  if t>39.1:d.update(b=(.62,.85),k=.40,s=1.0)
  return d
def koy(o,sp,M):
  h,w=sp.shape[:2];c=np.array([[0,0,1],[w,0,1],[0,h,1],[w,h,1]]).T;p=M@c;x0,x1=int(max(0,p[0].min()-2)),int(min(W,p[0].max()+2));y0,y1=int(max(0,p[1].min()-2)),int(min(H,p[1].max()+2))
  if x1<=x0 or y1<=y0:return None
  Mm=M.astype(f32).copy();Mm[0,2]-=x0;Mm[1,2]-=y0;r=cv2.warpAffine(sp,Mm,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR);R=o[y0:y1,x0:x1];R[:]=R*(1-r[...,3:])+r[...,:3];return x0,y0,x1,y1,r
def mtr(ax,ay,x,y,s=1,r=0,sy=1):  # sprite'ın (ax,ay) noktası ekranda (x,y)
  c,n=math.cos(math.radians(r)),math.sin(math.radians(r));return np.array([[c*s,-n*s*sy,0],[n*s,c*s*sy,0]])@np.array([[1,0,-ax],[0,1,-ay],[0,0,1]])+np.array([[0,0,x],[0,0,y]])
def dalga(x,t,h=1,z=0):return h*(5*np.sin(x*.013+t*1.9+z)+3.2*np.sin(x*.031-t*2.6+z*2)+1.6*np.sin(x*.067+t*3.7))
KF=fbm(260,1500,60,4)
def su_ustu(o,dz,x0,x1,yw,t,guc=1.,kopuk=1.,der=520,yans=None):
  """x0-x1 arasında yw çizgisinin altını deniz kaplar; çizgide köpük"""
  x0,x1=int(max(0,x0)),int(min(W,x1))
  if x1<=x0:return
  xs=np.arange(x0,x1,dtype=f32);wl=yw+dalga(xs,t,guc);y0=int(max(DY,yw-70));y1=int(min(H,yw+der));yy=np.arange(y0,y1,dtype=f32)[:,None];m=np.clip((yy-wl[None])/3,0,1)[...,None];kn=np.minimum(np.clip((xs-x0)/60,0,1),np.clip((x1-xs)/60,0,1)) if x0>0 or x1<W else 1
  R=o[y0:y1,x0:x1];s=dz[y0-DY:y1-DY,x0:x1];hk=(np.clip((xs-x0)/110,0,1)*np.clip((x1-xs)/110,0,1))[None] if (x0>0 or x1<W) else np.ones((1,len(xs)),f32);g=1-(.40*np.exp(-np.clip(yy-wl[None],0,None)/60)*hk)[...,None];R[:]=R*(1-m)+s*g*m
  d=(yy-wl[None]);kp=np.exp(-((d-3)/(9*guc**.5))**2);n=KF[(np.arange(y0,y1)-y0)%260][:,((xs*1.2+t*24).astype(int))%1500];kp=np.clip(kp*(.45+1.1*n),0,1)[...,None]*kopuk*(kn[None,:,None] if not np.isscalar(kn) else 1);R[:]=R*(1-kp)+np.array([252,248,242],f32)*kp
WY=1236 # suyun buzdağına değdiği satır
def ustte(t):
  o=np.zeros((H,W,3),f32);dz=deniz(t);sx=int(40+t*5)%420;o[:1000]=GK[:,sx:sx+W];uf=np.clip((np.arange(DY,H,dtype=f32)-944)/5,0,1)[:,None,None];o[DY:]=o[DY:]*(1-uf)+dz*uf
  yk=ss(*YUK,t);kar=1-.20*ss(YUK[0]+.3,YUK[1],t)
  sal=3*math.sin(t*1.5)
  # buzdağı: s ölçek, su çizgisi sprite'ta 458
  s=.96+.10*yk;by=458+yk*1790+ (6*math.sin(t*38)*(1-abs(2*yk-1)) if 0<yk<1 else 0);bx=345+(165*yk);M=mtr(950,by,bx+(4*math.sin(t*61)*(1-yk) if 0<yk<1 else 0),WY+sal,s,.5*math.sin(t*1.1));koy(o,BU[:min(len(BU),int(by)+70)],M)
  if yk<.5:
    d=yum(uc,t);kp=max(d['k'],kirp(t,[1.5,5.2,7.9,11.3,29.0,30.6,32.7]));f=o;ciz(f,dict(c=(950,300),dx=64,rx=40,ry=44,ag=(950,392)),M,d['b'],kp,d['s'],d['ag'],kon(t,'i'),(214,196,176),(1,1,1),(150,112,84),11,True,iris=(120,84,40))
  if yk>.25:
    d=yum(dip,t);kp=max(d['k'],kirp(t,[36.4,38.4]));ciz(o,dict(c=(950,1700),dx=205,rx=128,ry=140,ag=(950,1985),aw=120),M,d['b'],kp,d['s'],d['ag'],kon(t,'d'),(205,180,158),(1,1,1),(140,96,66),34,True,iris=(120,84,40))
  if 0<yk and t<YUK[1]+3:  # üstünden akan sular
    g=max(0,1-max(0,t-YUK[1]+.6)/2.6)*min(1,yk*4)
    for i in range(46):
      r=np.random.default_rng(i);x=bx+r.uniform(-560,560);u=((t*r.uniform(1.1,1.9)+r.random())%1);y=WY-r.uniform(100,900)*(1-u*.4)+u*300;l=r.uniform(60,210);k=np.zeros((H//2,W//2),np.uint8) if i==0 else k
      cv2.line(k,(int(x/2),int(y/2)),(int((x+r.uniform(-6,6))/2),int((y+l)/2)),int(r.uniform(90,220)),int(r.uniform(1,5)),cv2.LINE_AA)
    k=cv2.resize(cv2.GaussianBlur(k,(0,0),1.4),(W,H)).astype(f32)[...,None]/255*g*.7;k[WY+20:]=0;k=k*cv2.warpAffine(BU[...,3],M.astype(f32),(W,H))[...,None];o=o*(1-k)+np.array([255,250,244],f32)*k
  gen=(300 if yk==0 else 300+640*ss(0,.5,yk));coz=1+3.2*(1-abs(2*yk-1) if 0<yk<1 else 0)
  su_ustu(o,dz,bx-gen*s,bx+gen*s,WY+sal,t,coz,.62+.38*min(1,coz-1),700)
  if 0<yk<1:  # yükselirken kabaran köpük
    a=(1-abs(2*yk-1))**.6;yy=np.clip(1-np.abs(gy-(WY+6))/(110*a+1),0,1)[...,None];n=KF[(np.arange(H)*2)%260][:,(np.arange(W)*2+int(t*300))%1500][...,None];k=np.clip(yy*1.5*n-.25,0,1)*a;o=o*(1-k)+np.array([255,252,248],f32)*k
  if kar<1:o*=kar+(1-kar)*np.clip((gx-200)/1500,0,1)[...,None]*.25
  # tekne
  gel=1-ss(-1.2,.9,t);git=ss(*GIT,t)**1.4 if t<14 else 0;don=1-ss(28.0,29.2,t) if t>20 else 0;x=800+520*gel*0+620*(gel+git+don)+60*yk;yb=WY+86+40*yk;yv=TG if (t<GIT[0]+.25 or t>20) else TK
  ck=0
  if YUK[0]<t:q=t-YUK[0];ck=34*math.sin(q*3.4)*math.exp(-q*.42)*min(1,q*2)
  r=2.6*math.sin(t*1.9)+(5 if git>0 or don>0 else 0)*math.sin(t*7)*.3+ck*.42;yz_=yb+4*math.sin(t*1.9+1)-ck*1.5
  for a_,b_,p,n in SZ:
    if p=='b':
      d=.15*HECE[n];q=t-a_
      if 0<=q<d+.3:e=min(1,q/.08)*(1-ss(d,d+.3,q));r+=e*2.4*math.sin(q*14);yz_-=e*5*abs(math.sin(q*21))
  M=mtr(252,318,x,yz_,.94-.14*yk,r);koy(o,yv,M);d=yum(tek,t);kp=max(d['k'],kirp(t,[1.9,3.7,6.2,8.6,29.7,31.5,38.2]))
  gz=dict(c=(504-248,198) if yv is TG else (248,198),dx=35,rx=26,ry=29,ag=(504-250 if yv is TG else 250,243),aw=15)
  ciz(o,gz,M,d['b'],kp,d['s'],d['ag'],kon(t,'b'),(206,216,222),(kar,)*3,(60,48,150),6,False)
  # duman
  for i in range(7):
    u=((t*.55+i/7)%1);px,py=M@np.array([(504-300 if yv is TG else 300),30,1]);px+=(30 if yv is TG else -30)*u*3+10*math.sin(i*5+t);py-=20+150*u;R=int(12+38*u);a=.42*(1-u)*min(1,u*6)
    x0,x1,y0,y1=max(0,int(px-2*R)),min(W,int(px+2*R)),max(0,int(py-2*R)),min(H,int(py+2*R))
    if x1>x0 and y1>y0:k=np.exp(-((gx[y0:y1,x0:x1]-px)**2+(gy[y0:y1,x0:x1]-py)**2)/(R*R*.7))[...,None]*a;o[y0:y1,x0:x1]=o[y0:y1,x0:x1]*(1-k)+np.array([250,246,244],f32)*kar*k
  su_ustu(o,dz*(kar if yk>0 else 1),x-265,x+265,yb+4,t+3,1.2+abs(ck)*.05,.55,260)
  return o
# --- su altı
IS=[(rng.uniform(0,W),rng.uniform(0,6000),rng.uniform(.4,1.6),rng.uniform(1.5,5),rng.uniform(0,6)) for _ in range(170)]
FR=fbm(1400,1100,240,5)
def altta(t):
  d=ss(*IN,t);d=d*d*(3-2*d)*.35+d*.65;s=.84;cam=-150+d*(1720*s-760-458*s+150)  # su çizgisinin ekrandaki yeri = -cam
  der=np.clip((gy+cam)/1250,0,1)[...,None]**.75;o=np.array([196,158,58],f32)*(1-der)+np.array([58,30,8],f32)*der
  # ışık demetleri
  g=(1-ss(.25,.85,d))
  if g>0:
    a=np.zeros((H//4,W//4),f32)
    for i in range(9):
      x=(60+i*135+40*math.sin(t*.5+i))/4;w=(26+14*math.sin(i*3+t*.7))/4;cv2.fillPoly(a,[np.array([[x-w,-cam/4-10],[x+w,-cam/4-10],[x+w*3+62,460],[x-w*2+38,460]],np.int32)],.5+.35*math.sin(t*.9+i*2))
    a=cv2.resize(cv2.GaussianBlur(a,(0,0),7),(W,H))[...,None]*np.clip(1-(gy+cam)/1500,0,1)[...,None];o+=a*np.array([120,110,60],f32)*g
  M=mtr(950,458,540+6*math.sin(t*.5),-cam,s,.3*math.sin(t*.6))
  Mm=M.astype(f32);r=cv2.warpAffine(BU,Mm,(W,H),flags=cv2.INTER_LINEAR);al=r[...,3:];c=r[...,:3];tin=np.array([1.0,.86,.52],f32)*(1-der*.55)+np.array([.62,.42,.20],f32)*der*.55
  cc=((c/255)**1.55*255)*tin*(1.06-.34*der);o=o*(1-al)+cc
  # buzun içinde donmuş şeyler
  for k,bz,bx,ro in(('n1',740,770,-9),('n2',1010,1130,8),('n3',1290,760,-6)):
    p=M@np.array([bx,bz,1])
    if -400<p[1]<H+400:
      Q=mtr(540,915,p[0],p[1],.66,ro);n=cv2.warpAffine(Y[k],Q.astype(f32),(W,H));a=n[...,3:]*.86;f=cv2.warpAffine(FR,np.float32([[1,0,0],[0,1,-(cam*.99)%1400-1400]]),(W,H),borderMode=cv2.BORDER_WRAP)[...,None];k_=np.clip((f-.46)*1.2,0,.42);nn=n[...,:3]/np.maximum(n[...,3:],1e-3);nn=nn*(1-k_)+np.array([250,232,205],f32)*k_;o=o*(1-a)+nn*np.array([.98,.86,.62],f32)*(1-.30*der)*a
  if d>.6:
    D=yum(dip,t);kp=D['k'] if D['k']>.9 else max(D['k'],kirp(t,[22.4,25.0,27.0]));tr=3*math.sin(t*50)*(1-ss(AC,AC+.7,t))*ss(AC-.3,AC,t);M2=M.copy();M2[0,2]+=tr
    ciz(o,dict(c=(950,1830-110),dx=200,rx=122,ry=134,ag=(950,1990),aw=115),M2,D['b'],kp,D['s'],D['ag'],kon(t,'d'),(150,112,62),(.95,.90,.74),(96,56,26),32,True,iris=(120,84,40),goz=(240,238,214))
  # balık
  if 20.5<t<28.6:
    q=ss(20.7,21.4,t);x=-260+q*880*0+q*(885+260)-ss(27.75,28.3,t)*0;fx=1300-q*560;fy=1490+12*math.sin(t*2.1);M=mtr(230,174,fx,fy,.94,3*math.sin(t*2.4)+(4*math.sin(t*14) if kon(t,'f')>0 else 0));SPR=BL[:,::-1];koy(o,SPR.copy(),M)
    b=(-.55,-.85);k=.0
    if 26.1<t<27.8:b=(-.2,-.1);k=.42
    ciz(o,dict(c=(434-300,150),dx=34,rx=30,ry=34,ag=(434-300,214),aw=18),M,b,max(k,kirp(t,[22.6,24.6])),0,'duz' if t<26 or t>27.7 else 'duz',kon(t,'f'),(20,92,214),(.95,.92,.80),None,6)
  for x,y,hz,rr,fz in IS:
    yy=(y-t*26*hz-cam*(.6+.5*hz))%(H+200)-100;xx=x+14*math.sin(t*hz+fz);a=.20+.18*math.sin(t*1.3+fz);R=rr*(1+hz*.6);x0,x1,y0,y1=int(max(0,xx-3*R)),int(min(W,xx+3*R)),int(max(0,yy-3*R)),int(min(H,yy+3*R))
    if x1>x0 and y1>y0 and a>0:o[y0:y1,x0:x1]+=np.exp(-((gx[y0:y1,x0:x1]-xx)**2+(gy[y0:y1,x0:x1]-yy)**2)/(R*R))[...,None]*a*np.array([210,200,150],f32)
  return o
VIN=(1-.30*np.clip(np.hypot((gx-540)/950,(gy-960)/1300),0,1.2)**2.2)[...,None]
def kare(t):
  # merceğin suya batması / çıkması
  if t<DAL[0]:o=ustte(t)
  elif t<DAL[1] or CIK[0]<t<CIK[1]:
    q=ss(*DAL,t) if t<20 else 1-ss(*CIK,t);u=ustte(t);a=altta(t);e=H+90-(H+260)*q+dalga(gx,t*1.6,3.6)+26*np.sin(gx*.0052+t*3);m=np.clip((gy-e)/5,0,1)[...,None];b=np.exp(-np.clip(gy-e,0,None)/46)[...,None]*m;o=u*(1-m)+a*m;o=o*(1-.55*b)+np.array([240,214,150],f32)*.55*b;h=np.exp(-((gy-e)/7)**2)[...,None]*.8;o=o*(1-h)+np.array([255,250,240],f32)*h
  elif t<CIK[1]:o=altta(t)
  else:o=ustte(t)
  # yükselirken sarsıntı
  if YUK[0]-.2<t<YUK[1]+.6:g=7*(ss(YUK[0]-.2,YUK[0]+.4,t)-ss(YUK[1]-.2,YUK[1]+.6,t));o=cv2.warpAffine(o,np.float32([[1.02,0,-10.8+g*math.sin(t*47)],[0,1.02,-19+g*math.sin(t*59)]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
  o*=VIN
  for a,b,q,n in SZ:
    if a<=t<b+.15:
      g=ss(a,a+.14,t)*(1-ss(b,b+.14,t));dy=int((1-ss(a,a+.2,t))*14);c=np.roll(Y[n],dy,0) if dy else Y[n];o=o*(1-c[...,3:]*g)+c[...,:3]*g
  dd=ss(J-.2,J+.9,t)
  if dd>0:o=(o*(1-dd)+cv2.GaussianBlur(o,(0,0),14)*dd)*(1-.80*dd)
  for k,g in(('s1',ss(J+.5,J+1.1,t)*(1-ss(J+2.9,J+3.3,t))),('s2',ss(J+3.4,J+4.0,t)),('s3',ss(JNG+6.2,JNG+6.8,t))):
    if g>0:c=Y[k];o=o*(1-c[...,3:]*g)+c[...,:3]*g
  if t>BIT-.5:o*=max(0,(BIT-t)/.5)
  return np.clip(o,0,255).astype(np.uint8)
if __name__=='__main__':
  if sys.argv[1]=='k':
    T=[float(x) for x in sys.argv[2].split(',')];n=6;W_=np.zeros((768*((len(T)+n-1)//n),432*n,3),np.uint8)
    for i,t in enumerate(T):W_[i//n*768:i//n*768+768,i%n*432:i%n*432+432]=cv2.resize(kare(t),(432,768),interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[3],W_)
  else:
    I,N=int(sys.argv[1]),int(sys.argv[2]);tot=int(BIT*FPS);a=tot*I//N;b=tot*(I+1)//N;p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',O+f'p{I}.mp4'],stdin=subprocess.PIPE)
    for k in range(a,b):p.stdin.write(kare(k/FPS).tobytes())
    p.stdin.close();p.wait()
