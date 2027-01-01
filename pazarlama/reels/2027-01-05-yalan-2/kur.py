import cv2,numpy as np,sys,subprocess,math
from zaman import *
from yol import *
cv2.setNumThreads(1);FPS=30;rng=np.random.default_rng(6)
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))));mix=lambda a,b,k:a+(b-a)*k
A=cv2.imread('A.png');B=cv2.imread('B.png');K=cv2.imread('K.png',cv2.IMREAD_UNCHANGED).astype(np.float32)
K[:,:,:3]*=K[:,:,3:]/255;KA=864.;KM=np.array([[1/KA,0,-.3],[0,-1/KA,1.28]]) # piksel→kol koordinatı (uç 0,0)
Kg=np.zeros_like(K);Kg[:,:,3]=cv2.GaussianBlur(K[:,:,3],(0,0),16)
E_=cv2.imread('ekr.png');EK=[E_[i*320:(i+1)*320].astype(np.float32) for i in range(10)];DN=E_[3200:3320].astype(np.float32);DN2=E_[3320:3440].astype(np.float32);AT=E_[3440:3520].astype(np.float32);TE=E_[3520:5451,:916].astype(np.float32)
gl=lambda im,s=9:np.clip(im+cv2.GaussianBlur(im,(0,0),s)*.55,0,255)
MS=np.full(TE.shape[:2],0,np.float32);cv2.rectangle(MS,(125,4),(791,1926),1,-1);cv2.rectangle(MS,(4,125),(911,1805),1,-1);[cv2.circle(MS,p,121,1,-1,cv2.LINE_AA) for p in((125,125),(791,125),(125,1805),(791,1805))]
# --- kol açısı (menteşeli dönem), derece
AMP=[(SO[0],7),(SO[1],20),(SO[2],40),(SO[3],64)];YZ=[14,38,71,96]
def pul(t):
  v=0;z=0
  for n,(h,g) in enumerate(HA):
    x=(t-h)/.15
    if 0<x<1:v=g*math.sin(math.pi*x)*(-1)**n;z=math.sin(math.pi*x)*g/72
  return v,z
def aci(t):
  a=.7*math.sin(t*31)+.5*math.sin(t*47+1) if not KZ+.25<t<KAOS else 0
  if t<2.0:a+=(5*math.sin(t*26)+3*math.sin(t*41+.6))*(1-ss(.9,1.9,t))
  for s,g in AMP:
    x=t-s-.62
    if x>0:e=min(1,x/.10)*math.exp(-max(0,x-.55)*2.6);a+=g*e*(math.sin(x*2*math.pi*(3.4+g*.02))*.86+.22*math.sin(x*2*math.pi*8.1+1))
  for p in PF:
    x=(t-p)/.13
    if 0<x<1:a+=7*math.sin(math.pi*2*x)
  a+=pul(t)[0]
  return a
L=1.1;HY=.80
def uc_m(t):a=math.radians(aci(t));return np.array([L*math.sin(a),HY-L*math.cos(a)])
VK=.62;kay=lambda t:VK*min(t,KOP+.2)
# --- serbest dönem yolu: [(t0,t1,noktalar,mürekkep)]
S=[];p0=uc_m(KOP)
son=np.array([1.75,-2.75]);th=np.linspace(0,1,420);q_=np.array([p0,[1.55,-.9],[2.05,-1.9],son]);e_=th[:,None]
f=(1-e_)**3*q_[0]+3*(1-e_)**2*e_*q_[1]+3*(1-e_)*e_**2*q_[2]+e_**3*q_[3]
f[:,0]+=(.62*(1-th)**.6+.10)*np.sin(th*2*math.pi*9)*np.minimum(1,th/.08)*np.clip((1-th)/.06,0,1)
S.append((KOP,SAC,akit(f[::2],900)[0],1))
rad=math.radians(7);Rt=np.array([[math.cos(rad),-math.sin(rad)],[math.sin(rad),math.cos(rad)]]);TM=np.array([-1.733,-4.69])
tl=lambda u,v:TM+Rt@np.array([(u/916-.5)*2.12,(.5-v/1931)*4.47]) # telefon pikseli→dünya
a=np.linspace(-.3,-.3+2*math.pi*2.12,90);c=np.array([tl(458+ (500-6*i/9)*math.cos(q),488-(212-2*i/9)*math.sin(q)+6*math.sin(q*1.7)) for i,q in enumerate(a)])
S.append((TEL+.75,DAI,akit(np.array([son,son+[-.5,.9],c[0]]),60)[0],0));S.append((DAI,YAZ-.12,akit(c,500)[0],1))
YS=.92
def yaz(kel,x0,y0,s):
  P,x=kelime(kel);return [q*[s,s]+[x0,y0] +np.stack([q[:,1]*.10*s,np.zeros(len(q))],1) for q in P]
Y=yaz('yarın',-.36,-4.72,.62);Y.append(np.array([[2.30,-4.68],[2.33,-4.71],[2.30,-4.73]]))
uz=[akit(q,220) for q in Y];bos=.045;top=(YSON-YAZ)-bos*(len(Y)-1);LT=sum(u[1]+.25 for u in uz);t=YAZ;son_=c[-1]
for i,(q,l) in enumerate(uz):
  a0=t if i else YAZ-.12;S.append((a0,t+(bos if i else 0),akit(np.array([son_,(son_+q[0])/2+[0,.12],q[0]]),30)[0],0));t+=bos if i else 0
  d=top*(l+.25)/LT;S.append((t,t+d,q,1));t+=d;son_=q[-1]
alt=np.array([[-.15,-5.62],[.8,-5.52],[1.6,-5.60],[2.2,-5.52]]);S.append((t,YSON+.12,akit(np.array([son_,(son_+alt[0])/2,alt[0]]),30)[0],0));S.append((YSON+.12,ALT,akit(alt,100)[0],1));cik=np.array([[2.2,-5.52],[2.8,-5.2],[3.2,-4.9]]);S.append((ALT,ALT+.5,akit(cik,40)[0],0))
def uc_s(t):
  for a0,b0,q,m in S:
    if t<=b0:
      k=min(1,max(0,(t-a0)/(b0-a0)));k=mix(k,k*k*(3-2*k),.45 if m else 1);x=k*(len(q)-1);i=min(int(x),len(q)-2);return q[i]*(1-x+i)+q[i+1]*(x-i),m and t>=a0
  return S[-1][2][-1],0
# --- mürekkep tuvalleri
PK=432.;PW=int(1.9*PK);TOP=.74;ALTk=-1.90;PT=int((VK*18+3.2)*PK) # kâğıt: satır v = (y + kay)*... (yukarı=yeni)
KG=np.full((PT,PW),255,np.uint8);IN=np.zeros((PT,PW),np.uint8)
kv=lambda y,t:(kay(t)+0-(y-TOP))*0+((-(y-TOP))-0+(-0))*PK  # yer tutucu
def satir(y,t):return PT-1-((kay(t)-(TOP-y))*PK+ (TOP-ALTk+.1)*PK)  # kâğıt satırı: ekranda sabit y, t arttıkça yukarı (daha yeni) satır
for i in range(0,int(PT/PK/.19)+1):
  y=int(PT-1-i*.19*PK);cv2.line(KG,(0,y),(PW,y),205 if i%5 else 168,1 if i%5 else 2)
for i in range(1,10):x=int(i*.19*PK);cv2.line(KG,(x,0),(x,PT),212 if i!=5 else 170,1 if i!=5 else 2)
SX0,SY0=-3.9,5.06;SK=300.;SM=np.zeros((int(13.87*SK),int(7.8*SK)),np.uint8)
SUB=24;ink_t=0.;onc=None
def ilerle(t):
  global ink_t,onc
  while ink_t<t-1e-6:
    ink_t+=1/FPS/SUB
    if ink_t<KOP:q,m=uc_m(ink_t),1
    elif ink_t<ALT+.6:q,m=uc_s(ink_t)
    else:break
    if m:
      ic=abs(q[0])<.95 and ALTk<q[1]<TOP and ink_t<KOP+.0
      if onc is not None and onc[1]==ic:
        o=onc[0]
        if ic:cv2.line(IN,(int((o[0]+.95)*PK*16),int(onc[2]*16)),(int((q[0]+.95)*PK*16),int(satir(q[1],ink_t)*16)),255,7,cv2.LINE_AA,4)
        else:cv2.line(SM,(int((o[0]-SX0)*SK*16),int((SY0-o[1])*SK*16)),(int((q[0]-SX0)*SK*16),int((SY0-q[1])*SK*16)),255,8 if ink_t<DAI else 13,cv2.LINE_AA,4)
      onc=(q,ic,satir(q[1],ink_t))
    else:onc=None
ZO=lambda t:math.exp(mix(math.log(360*(1+.03*ss(0,KZ,t)+.04*ss(KZ,KAOS,t))),math.log(138.46),ss(KOP-.05,SAC-.05,t)))*(1+.035*ss(SAC,J,t))
FY=1.174
def kare(t):
  ilerle(t);s=ZO(t);py0=537.4;sx=sy=0
  z=pul(t)[1];sy=-26*z;sx=7*z*math.sin(t*40)
  k=ss(TEL-.05,TEL+.65,t)*(1-ss(DAI+.75,YAZ+.45,t))
  if k>0:
    c_=tl(458,470);e0=np.array([540+c_[0]*s,py0+(FY-c_[1])*s]);s2=s*(255/s)**k;e1=e0+(np.array([505,860])-e0)*k;sx+=e1[0]-540-c_[0]*s2;sy+=e1[1]-py0-(FY-c_[1])*s2;s=s2
  W2S=np.array([[s,0,540+sx],[0,-s,py0+sy+FY*s]]) # dünya→ekran
  def warp(im,I2W,ek=cv2.INTER_LINEAR,bm=cv2.BORDER_CONSTANT):
    M=W2S[:,:2]@I2W[:,:2];o=W2S[:,:2]@I2W[:,2]+W2S[:,2];return cv2.warpAffine(im,np.c_[M,o].astype(np.float32),(1080,1920),flags=ek,borderMode=bm)
  kB=1620/7.8;bB=s/kB
  im=B if bB>.8 else B;f=warp(im,np.array([[1/kB,0,-3.9],[0,-1/kB,-1.878+2880/2/kB]]),cv2.INTER_CUBIC if bB>1 else cv2.INTER_AREA,cv2.BORDER_REPLICATE).astype(np.float32)
  if s>170 and t<SAC:
    kA=432.;a=warp(A,np.array([[1/kA,0,-1.5],[0,-1/kA,1152/kA]]),cv2.INTER_AREA,cv2.BORDER_REPLICATE).astype(np.float32);m=np.zeros((1920,1080),np.float32);x0,x1=540-1.47*s,540+1.47*s;y0,y1=py0+(FY-2.6)*s,py0+(FY+2.6)*s
    if x0<=-20:f=a
    else:cv2.rectangle(m,(int(x0),int(y0)),(int(x1),int(y1)),1,-1);m=cv2.GaussianBlur(m,(0,0),9)*ss(170,240,s);f=f+(a-f)*m[:,:,None]
  # kâğıt
  u=np.array([[1/PK,0,-.95],[0,-1/PK,0]]);r0=satir(0,t);u[1,2]=r0/PK
  g=warp(KG,u,cv2.INTER_AREA,cv2.BORDER_REPLICATE).astype(np.float32)/255;ik=warp(IN,u).astype(np.float32)/255
  X0,X1,Y0,Y1=540+sx-.95*s,540+sx+.95*s,py0+sy+(FY-.70)*s,py0+sy+(FY+1.87)*s;xx=np.arange(1080);yy=np.arange(1920);pm=(np.clip(xx-X0,0,1)*np.clip(X1-xx,0,1))[None]*(np.clip(yy-Y0,0,1)*np.clip(Y1-yy,0,1))[:,None]
  gm=1-(1-g)*pm*.8;f*=np.stack([gm**.75,gm**.95,gm],2);ik=(ik*pm)[:,:,None];isk=f.mean(2,keepdims=True)/200;f=f*(1-ik)+ik*np.array([38,40,205],np.float32)*np.clip(isk+.15,0,1.1)
  # masa/gövde üstündeki çizgi
  if t>SO[3]:
    q=warp(SM,np.array([[1/SK,0,SX0],[0,-1/SK,SY0]]),cv2.INTER_AREA if s<SK else cv2.INTER_LINEAR).astype(np.float32)/255;gol=cv2.GaussianBlur(q,(0,0),7)*.35;f*=1-gol[:,:,None];q=q[:,:,None]*.96;f=f*(1-q)+q*np.array([70,92,250],np.float32)
  # makine ekranı
  B_=[0,*[x-.1 for x in SO],KZ-.1,HA[0][0],HA[3][0],HA[8][0],ALT+.15];i=sum(t>=x for x in B_)-1
  bas_=B_[i];g_=1-ss(KOP+.5,SAC,t) if i==8 else 1;o=(ss(bas_,bas_+.12,t) if i else 1)*(1-ss(J-.1,J+1,t))*g_*((.72+.5*z) if 6<=i<=8 else 1)
  def ekr(im,cx,cy,g):  # 432 px/birim
    h,w=im.shape[:2];return warp(gl(im),np.array([[1/PK,0,cx-w/2/PK],[0,-1/PK,cy+h/2/PK]]),cv2.INTER_AREA)*g
  f+=ekr(EK[i],0,1.38+(0 if 6<=i<=8 else .13),o)
  if i==0:f+=ekr(DN,0,1.38-.21,.75)
  elif i==9:f+=ekr(DN2,0,1.38-.21,.85*o)
  elif i<6:
    if i<5:v=YZ[i-1]*ss(bas_+.7,bas_+1.2,t)
    else:v=0
    tx='YALAN ORANI %'+str(int(v))
    cw=AT.shape[1] and 56*.6;im=np.zeros((80,int(cw*len(tx))+4,3),np.float32);al='YALAN ORANI %0123456789'
    for n,ch in enumerate(tx):k=al.index(ch);a0=int(round(k*cw));b0=int(round(n*cw));wd=int(cw);im[:,b0:b0+wd]=AT[:,a0:a0+wd]
    f+=ekr(im,0,1.38-.21,.8)
  # lambalar
  for k,(x,c) in enumerate(((-.5,(90,255,120)),(0,(60,190,255)),(.5,(70,60,255)))):
    v=0
    if i in(1,2):v=k==0
    elif i==3:v=k==1
    elif i==4:v=k==2
    elif i==5:v=(k==0)*.6
    elif i in(6,7,8):v=z*1.25*g_+.05
    elif i==0:v=.5+.5*math.sin(t*9-k*1.4)
    elif i==9:v=(.5+.5*math.sin(t*9-k*1.4))*o
    if v>.02:
      cx,cy=540+sx+x*s,py0+sy+(FY-2.06)*s;r=.34*s;x0,x1,y0,y1=int(max(0,cx-r)),int(min(1080,cx+r)),int(max(0,cy-r)),int(min(1920,cy+r))
      if x1>x0 and y1>y0:Yg,Xg=np.mgrid[y0:y1,x0:x1];d=np.hypot(Xg-cx,Yg-cy)/(.075*s);f[y0:y1,x0:x1]+=(np.exp(-d**2*.9)*1.1+.28*np.exp(-d*.95))[:,:,None]*np.array(c,np.float32)*float(v)*np.clip(1-d/4.4,0,1)[:,:,None]
  # telefon
  if t>TEL:
    o=ss(TEL,TEL+.18,t);x0=tl(0,0);dx=(tl(916,0)-x0)/916;dy=(tl(0,1931)-x0)/1931;sh=.012*math.sin(t*170)*(t<TEL+.45);M=np.array([[dx[0],dy[0],x0[0]+sh],[dx[1],dy[1],x0[1]]]);e=warp(TE,M,cv2.INTER_AREA);m=warp(MS,M,cv2.INTER_AREA)[:,:,None]*o;f=f*(1-m)+e*m;c=np.array([95,50,70],np.float32);cx,cy=(W2S[:,:2]@TM+W2S[:,2]);h=cv2.GaussianBlur(cv2.resize(m[:,:,0] if m.ndim==3 else m,(135,240)),(0,0),16);f+=cv2.resize(h,(1080,1920))[:,:,None]*c*.45*(1-m)
    # telefonun üstüne çizilen halka: çizgiyi tekrar bas
    q=warp(SM,np.array([[1/SK,0,SX0],[0,-1/SK,SY0]]),cv2.INTER_AREA).astype(np.float32)[:,:,None]/255*(m if t<DAI else 1);f=f*(1-q)+q*np.array([70,92,250],np.float32)
  # kol
  def kol(uc,yon,kal,g):  # yon: ucun menteşeye göre yönü (0=menteşe yukarıda), kal=kalkıklık
    R_=np.array([[math.cos(yon),-math.sin(yon)],[math.sin(yon),math.cos(yon)]])
    def I(o):return np.c_[R_@KM[:,:2],R_@KM[:,2]+uc+o]
    gs=warp(Kg,I(np.array([.10+.16*kal,-.12-.20*kal])),cv2.INTER_AREA)[:,:,3:]/255*.55*g;f[:]=f*(1-gs);k=warp(K,I(np.array([0,.05*kal])),cv2.INTER_AREA)*g;f[:]=f*(1-k[:,:,3:]/255)+k[:,:,:3]
  if t<KOP:
    hiz=abs(aci(t)-aci(t-1/60));n=1 if hiz<1.5 else int(min(14,max(5,hiz*1.1)));top=np.zeros_like(f);tf=f
    for j in range(n):
      f=tf.copy();u_=t-j/(n*60);kol(uc_m(u_),math.radians(-0)+math.radians(aci(u_)),0,1);top+=f
    f=top/n
  else:
    q,m=uc_s(t);q2,_=uc_s(t-.05);v=(q-q2)/.05;el=-.62+.05*math.sin(t*3)-np.clip(v[0]*.012,-.25,.25);y=mix(math.radians(aci(KOP)),el,ss(KOP,KOP+.5,t));o=1-ss(ALT+.1,ALT+.5,t)
    if o>0:kol(q,y,0 if m else .8,o)
  # ışık, son
  f*=VIN;d=ss(J-.1,J+1.0,t);f*=1-.80*d
  for k,o in(('logo',ss(J+1.25,J+1.95,t)*(1-ss(J+5.75,J+6.1,t))),('var',ss(J+6.1,J+6.6,t))):
    if o>0:c,a=YZI[k];a=a*o;f=f*(1-a)+c*a
  return np.clip(f,0,255).astype(np.uint8)
yy,xx=np.mgrid[0:1920,0:1080];VIN=(1-.38*np.clip(np.hypot((xx-540)/900,(yy-820)/1250),0,1.2)**2.2)[:,:,None].astype(np.float32)
def yazi(k):a=cv2.imread(f'y_{k}.png',cv2.IMREAD_UNCHANGED).astype(np.float32);return a[:,:,:3],a[:,:,3:]/255
YZI={k:yazi(k) for k in('logo','var')}
if __name__=='__main__':
  if sys.argv[1]=='k':
    T=[float(x) for x in sys.argv[2].split(',')];n=7;W=np.zeros((640*((len(T)+n-1)//n),360*n,3),np.uint8)
    for i,t in enumerate(T):
      f=kare(t)
      if len(sys.argv)>4:r=f.copy();r[:320]=(0,0,255);r[1520:]=(0,0,255);r[1050:1520,860:]=(0,0,255);f=cv2.addWeighted(f,.86,r,.14,0)
      W[i//n*640:i//n*640+640,i%n*360:i%n*360+360]=cv2.resize(f,(360,640),interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[3],W,[1,92])
  else:
    I,N=int(sys.argv[1]),int(sys.argv[2]);tot=int(BIT*FPS);a=tot*I//N;b=tot*(I+1)//N
    ff=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r {FPS} -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset faster -crf 13 -maxrate 4600k -bufsize 9M -aq-mode 3 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv p{I}.mp4'.split(),stdin=subprocess.PIPE)
    for k in range(a,b):ff.stdin.write(cv2.cvtColor(kare(k/FPS),cv2.COLOR_BGR2RGB).tobytes())
    ff.stdin.close();ff.wait()
