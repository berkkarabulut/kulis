import cv2,numpy as np,sys,subprocess,math,os,json
sys.path.insert(0,'/home/claude/is/ortak')
from yuz import ciz
from zaman import *
cv2.setNumThreads(1);FPS=30;O='/home/claude/is/fal/';W,H=1080,1920;f32=np.float32
rd=lambda n,m=-1:cv2.imread(O+n+'.png',m)
def renk(a):a=a[...,:3].astype(f32);g=a.mean(2,keepdims=True);return np.clip((g+(a-g)*1.10-118)*1.06+118,0,255)
AC=renk(rd('acik'));KP=renk(rd('kapali'))
Y={}
for k in json.load(open('y.json')):a=rd('y_'+k).astype(f32);al=a[...,3:]/255;Y[k]=(a[...,:3]*al,al)
rng=np.random.default_rng(8);N=620   # telve dokusu N x N, fincan içine oturur
def fbm(s0,n=5):
  o=np.zeros((N,N),f32);a=1
  for i in range(n):s=s0/2**i;q=max(2,int(N/s)+2);o+=a*cv2.resize(rng.standard_normal((q,q)).astype(f32),(N,N),interpolation=cv2.INTER_CUBIC);a*=.55
  return (o-o.mean())/o.std()
gx,gy=np.meshgrid(np.arange(N,dtype=f32),np.arange(N,dtype=f32));rr=np.hypot(gx-N/2,gy-N/2)/(N/2)
n1,n2,n3,gr=fbm(170),fbm(60),fbm(22,4),rng.standard_normal((N,N)).astype(f32)
def sdf(k):
  a=rd('s_'+k)[...,3];m=np.zeros((N,N),np.uint8);q=int(N*.76);m[(N-q)//2:(N-q)//2+q,(N-q)//2:(N-q)//2+q]=cv2.resize(a,(q,q),interpolation=cv2.INTER_AREA);b=(m>110).astype(np.uint8)
  if b.sum()==0:return np.full((N,N),-46,f32)
  return cv2.GaussianBlur(np.clip(cv2.distanceTransform(b,cv2.DIST_L2,5)-cv2.distanceTransform(1-b,cv2.DIST_L2,5),-46,30).astype(f32),(0,0),1.6)
SD={k:sdf(k) for k in('bos','yol','kisi','telefon','kalp','salyangoz','E','M','R','emre','goz','logo')}
# kenarda kalan telve halkası ve akıntılar
an=np.arctan2(gy-N/2,gx-N/2);ak=np.zeros((N,N),f32)
for a0,g,u in((.5,.10,.52),(1.9,.07,.60),(2.8,.12,.50),(4.1,.08,.58),(5.3,.10,.55)):
  d=np.abs((an-a0+np.pi*1)%(2*np.pi)-np.pi);ak=np.maximum(ak,(1-np.clip(d/g,0,1))*np.clip((rr-u-.10*n2*.3)/.25,0,1))
HAL=np.clip((rr-.905+.035*n2+.03*n1)/.05,0,1);TAB=np.maximum(HAL,np.clip(ak*1.3-.25,0,1)*.9)
def telve(t):
  a,b='bos','bos';q=1.
  for i,(t0,k,s) in enumerate(SK):
    if t>=t0:a=SK[i-1][1] if i else 'bos';b=k;q=ss(t0,t0+s,t)
  L=0
  if t>LG-1.0:a,b,q='bos','logo',ss(LG-1.0,LG+.7,t)
  F=SD[a]*(1-q)+SD[b]*q;am=4+34*math.sin(math.pi*q)**1.2;F=F+n2*(1.5+am*.45)+n1*am*.55+n3*1.3
  if 0<q<1:F+=16*math.sin(math.pi*q)*(1-np.clip(rr*1.25,0,1))
  y=np.clip(F/5+.55,0,1);y=np.maximum(y*np.clip((.93-rr)/.05,0,1),TAB);ince=np.clip(F/22+.45,0,1);ince=np.maximum(ince,HAL*.8)
  return y,ince
CX,CY,CR=540,985,322   # fincan içi (acik.png pikseli)
MK=np.clip((CR-np.hypot(np.arange(W)[None]-CX,np.arange(H)[:,None]-CY))/2,0,1)[CY-N//2:CY+N//2,CX-N//2:CX+N//2,None].astype(f32)
def dok(o,t):
  y,i=telve(t);R=o[CY-N//2:CY+N//2,CX-N//2:CX+N//2];iş=R/235.;ko=np.array([16,24,44],f32)*(.75+.5*i[...,None]*0);ac=np.array([44,82,132],f32)
  c=ac*(1-i[...,None])+ko*i[...,None];c=c*(1+.10*gr[...,None]*(.4+.6*i[...,None]))+np.clip(n3,0,3)[...,None]*3.5;c=c*np.clip(iş,.25,1.1);a=(y*(.80+.20*i))[...,None]*MK
  # hafif kabartı ışığı
  hx=cv2.Sobel(cv2.GaussianBlur(y,(0,0),1.6),cv2.CV_32F,1,1,ksize=3)[...,None]*16;R[:]=R*(1-a)+(c+hx)*a
LK=[dict(c=(172,1470),dx=24,rx=19,ry=22,ag=(172,1512),aw=13),dict(c=(352,1498),dx=24,rx=19,ry=22,ag=(352,1540),aw=13)]
def kon(t):
  for a,b,q,n,h in SZ:
    if a+.05<=t<a+.05+.15*h:return .5-.5*math.cos((t-a-.05)/.15*2*math.pi)
  return 0
def yz(t,i):
  d=dict(b=(.55,-.95),k=.06,s=0,ag='gul')
  if t<CEV[0]:d.update(b=(.5,-.95))
  if CEV[0]<t<4.6:d.update(ag='o',k=0)
  if 8<t<9.8:d.update(ag='o' if i else 'gul',k=0)
  if 9.8<t<12.6:d.update(ag='duz',k=.05,b=(.55,-.95))
  if 12.6<t<15.3:d.update(ag='gul',k=0);
  if 13.4<t<14.6:d.update(b=(.9,0) if i==0 else (-.9,0))
  if 15.3<t<18.2:d.update(ag='duz',k=.42)
  if 16.9<t<18.0:d.update(b=(.9,0) if i==0 else (-.9,0))
  if 18.2<t<21.4:d.update(ag='o',k=0,b=(.55,-.95))
  if 21.4<t<24.4:d.update(ag='uz',k=.12,s=-.8)
  if 24.4<t<27.4:d.update(ag='uz',k=.38,s=.7)
  if 27.4<t:d.update(ag='uz',k=.5,s=-.5,b=(0,.7) if t>28.6 else ((.9,0) if i==0 else (-.9,0)))
  return d
def yum(t,i):
  s=[yz(max(0,t-d),i) for d in(0,.03,.06,.09,.12)];return [sum(q['b'][j] for q in s)/5 for j in(0,1)],sum(q['k'] for q in s)/5,sum(q['s'] for q in s)/5,s[1]['ag']
KIR=([1.4,4.9,7.4,11.2,17.2,22.6,26.2,29.4],[.9,2.4,6.1,10.7,16.3,20.9,23.4,28.9])
_x,_y=np.meshgrid(np.arange(W,dtype=f32),np.arange(H,dtype=f32));VIN=(1-.42*np.clip(np.hypot((_x-540)/900,(_y-1000)/1250),0,1.2)**2.2)[...,None]
def daire(img,s,r):return cv2.warpAffine(img,cv2.getRotationMatrix2D((CX,CY),r,s),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def maske(R,s=1.):return np.clip((R*s-np.hypot((_x-CX),(_y-CY)))/3,0,1)[...,None]
def kare(t):
  if t<CEV[0]:o=KP.copy()
  else:
    o=AC.copy();dok(o,t)
    if t<CEV[1]:  # fincan kalkıp dönüyor: iki resim yükselen bir daire içinde değişir
      q=ss(*CEV,t);s=1+.34*math.sin(math.pi*q);ka=o if q>.5 else KP;d=daire(ka,s,(-160*(1-q) if q>.5 else 95*q));kz=KP if q<.5 else o;m=maske(338,s);bos=AC.copy()
      ds=cv2.GaussianBlur(np.roll(m,(int(60*math.sin(math.pi*q)),int(40*math.sin(math.pi*q))),(0,1)),(0,0),18)[...,None]*.5*math.sin(math.pi*q);o=kz*(1-ds)*(1-m)+cv2.blur(d,(1+int(16*math.sin(math.pi*q)),)*2)*m
  # lokumlar
  for i,y in enumerate(LK):
    b,k,s,ag=yum(t,i);k=max(k,max([0]+[max(0,1-abs(t-p)/.09) for p in KIR[i]]));zp=0
    if 12.7<t<14.8:zp=-7*abs(math.sin((t-12.7)*9+i*.8))
    ten=np.median(o[int(y['c'][1])-46:int(y['c'][1])-36,int(y['c'][0])-10:int(y['c'][0])+10].reshape(-1,3),0);M=np.array([[1,0,0],[0,1,zp]],float);r=math.radians(-9 if i==0 else 7);c,n=math.cos(r),math.sin(r);cx,cy=y['c'];M=np.array([[c,-n,cx-c*cx+n*cy],[n,c,cy-n*cx-c*cy+zp]]);ciz(o,y,M,b,k,s,ag,0,ten,(.96,.97,1),None,5)
  # buhar
  if 3.4<t<31:
    a=np.zeros((H//4,W//4),f32)
    for i in range(5):
      p=np.array([[(CX+(i-2)*60+38*math.sin(u*5+t*1.1+i*1.7)*u)/4,(CY-60-u*620)/4] for u in np.linspace(0,1,22)],np.int32);cv2.polylines(a,[p],False,.6,9,cv2.LINE_AA)
    a=cv2.resize(cv2.GaussianBlur(a,(0,0),11),(W,H))[...,None]*np.clip((CY-_y)/160,0,1)[...,None]*np.clip((_y-430)/320,0,1)[...,None]*.16;o=o*(1-a)+np.array([240,238,236],f32)*a
  z=1+.10*ss(4,27,t)+.05*ss(J,LG,t)
  o=cv2.warpAffine(o,np.float32([[z,0,(1-z)*300],[0,z,(1-z)*1230]]),(W,H),flags=cv2.INTER_LINEAR)
  o*=VIN
  for a,b,q,n,h in SZ:
    if a<=t<b+.15:g=ss(a,a+.14,t)*(1-ss(b,b+.14,t));dy=int((1-ss(a,a+.2,t))*14);c,al=Y[n];c=np.roll(c,dy,0);al=np.roll(al,dy,0);o=o*(1-al*g)+c*g
  dd=ss(J-.2,J+.9,t)
  if dd>0:  # kapanışta yalnız fincan aydınlık kalır
    m=np.clip(1.25-np.hypot((_x-CX+0),(_y-(CY-28)))/430,0,1)[...,None]**.8;o=o*(1-dd*(1-m)*.93)
    ust=np.clip((640-_y)/90,0,1)[...,None];alt=np.clip((_y-1280)/70,0,1)[...,None];o=o*(1-.55*dd*np.maximum(ust,alt))
  for k,g in(('s1',ss(J+.4,J+1.0,t)*(1-ss(LG-.5,LG-.1,t))),('s2',ss(LG+.1,LG+.7,t)*(1-ss(JNG+5.6,JNG+6.0,t) if 0 else 1)*(1 if t<JNG+5.9 else 1)),):
    if g>0:c,al=Y[k];o=o*(1-al*g)+c*g
  if t>BIT-.5:o*=max(0,(BIT-t)/.5)
  return np.clip(o,0,255).astype(np.uint8)
if __name__=='__main__':
  if sys.argv[1]=='k':
    T=[float(x) for x in sys.argv[2].split(',')];n=6;W_=np.zeros((768*((len(T)+n-1)//n),432*n,3),np.uint8)
    for i,t in enumerate(T):W_[i//n*768:i//n*768+768,i%n*432:i%n*432+432]=cv2.resize(kare(t),(432,768),interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[3],W_)
  else:
    I,n=int(sys.argv[1]),int(sys.argv[2]);tot=int(BIT*FPS);a=tot*I//n;b=tot*(I+1)//n;p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',O+f'p{I}.mp4'],stdin=subprocess.PIPE)
    for k in range(a,b):p.stdin.write(kare(k/FPS).tobytes())
    p.stdin.close();p.wait()
