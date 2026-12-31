import cv2,numpy as np,sys,subprocess,math,os,json
from zaman import *
from isikplan import NBK
cv2.setNumThreads(1);FPS=30;W,H=1188,2112;OB=W/1080
def yazi(q):a=cv2.imread(f'y_{q}.png',cv2.IMREAD_UNCHANGED).astype(np.float32);return a[:,:,:3],a[:,:,3:]/255
Y={q:yazi(q) for q in json.load(open('y.json')) if q!='rk'}
RK=cv2.imread('y_rk.png',cv2.IMREAD_UNCHANGED).astype(np.float32);RK=[RK[90:190,40+i*90:130+i*90] for i in range(11)]
DIZ=[[(0,'0'),(.33,'03'),(.66,'06'),(1,'1')],[(1,'1T'),(1.33,'13'),(1.66,'16'),(2,'2')],[(2,'2E'),(2.5,'25'),(3,'3')],[(3,'3S'),(4,'4')],[(4,'4I'),(5,'5')],[(5,'5o'),(6,'6')]]
_a={};KZ={'1T':('T',1.75),'13':('T',1.65),'16':('T',1.4),'5o':('TESIo',1.25),'6':('TESIo',1.75)}
def A(n):
  if n not in _a:
    if len(_a)>4:_a.pop(next(iter(_a)))
    _a[n]=cv2.resize(cv2.imread(f'a_{n}.png'),(W,H),interpolation=cv2.INTER_CUBIC)
    if n in KZ:
      m=np.zeros((H,W),np.float32)
      for ch in KZ[n][0]:m=np.maximum(m,BL['TESIo'.index(ch)][:,:,3]/255)
      _a[n]=np.clip(_a[n]*(1+(KZ[n][1]-1)*m[:,:,None]),0,255).astype(np.uint8)
  return _a[n]
def arka(b,s):
  D=DIZ[b];s=min(max(s,D[0][0]),D[-1][0])
  for (p,x),(q,y) in zip(D,D[1:]):
    if s<=q:k=(s-p)/(q-p);return A(x) if k<.002 else A(y) if k>.998 else cv2.addWeighted(A(x),1-k,A(y),k,0)
_b={}
def B(i):
  if i not in _b:
    if len(_b)>3:_b.pop(next(iter(_b)))
    a=cv2.imread(f'b_{i:03d}.png',cv2.IMREAD_UNCHANGED).astype(np.float32);a[:,:,:3]*=a[:,:,3:]/255;a[:,:,:3]=np.minimum(a[:,:,:3]*1.22,a[:,:,3:]);_b[i]=cv2.resize(a,(W,440),interpolation=cv2.INTER_LINEAR)
  return _b[i]
Y0=580;PIN=cv2 and 1056-(2.9-1.02)*W/5.0
def K(n):a=cv2.imread(f'k_{n}.png',cv2.IMREAD_UNCHANGED).astype(np.float32);a[:,:,:3]*=a[:,:,3:]/255;b=np.zeros((H,W,4),np.float32);b[840:1330]=cv2.resize(a,(W,490),interpolation=cv2.INTER_LINEAR);return b
BL=[K(n) for n in 'TESIo'];BL[0][:,:,:3]=np.minimum(BL[0][:,:,:3]*1.75,BL[0][:,:,3:]);BL[4][:,:,:3]=np.minimum(BL[4][:,:,:3]*1.25,BL[4][:,:,3:]);TAB=1056+1.02*W/5.0
KUT=[]
for a in BL:ys,xs=np.where(a[:,:,3]>40);KUT.append((xs.min(),xs.max(),ys.min(),ys.max()))
bx,by=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(B(0).shape[0],dtype=np.float32));HH=np.clip((by+Y0-PIN)/266,0,1.6)
gx,gy=np.meshgrid(np.arange(1080,dtype=np.float32),np.arange(1920,dtype=np.float32));VIN=((1-.34*np.clip(np.hypot((gx-540)/900,(gy-860)/1250),0,1.2)**2.2)*(1-.40*np.clip((gy-1250)/420,0,1))*(1-.16*np.clip((600-gy)/300,0,1)))[:,:,None]
rng=np.random.default_rng(4);TITR=np.interp(np.arange(0,40,1/30),np.arange(0,40,.13),rng.random(308))
def yer(k,t):
  """bloğun sağdan gelişi: (dx,dy)"""
  h=TH[k]
  if k==0:
    if t<3.55:q=ss(1.45,1.72,t);return 1150-(1150-850)*q+4*math.sin(t*60)*(0<q<1),0
    q=(t-3.55)/(h-3.55);return 850*(1-q**1.7),-46*math.sin(math.pi*min(1,q))**.8*(1-.0*q)
  q=max(0,(t-(h-.5))/.5);g=[0,900,640,420][k];return g*(1-q**1.5),-46*math.sin(math.pi*min(1,q))**.8
def koy(f,a,dx,dy,kut,g=1):
  x0,x1,y0,y1=kut;x0-=6;x1+=7;y0-=6;y1+=7;s=a[y0:y1,x0:x1];h,w=s.shape[:2];M=np.float32([[1,0,dx-int(dx)],[0,1,dy-math.floor(dy)]]);s=cv2.warpAffine(s,M,(w+1,h+1));X=x0+int(dx);Yy=y0+math.floor(dy);a0=max(0,-X);b0=max(0,-Yy);a1=min(w+1,W-X);b1=min(h+1,H-Yy)
  if a1<=a0 or b1<=b0:return
  s=s[b0:b1,a0:a1];r=f[Yy+b0:Yy+b1,X+a0:X+a1];r[:]=r*(1-s[:,:,3:]/255*g)+s[:,:,:3]*g
def golge(f,k,dx,dy):
  x0,x1,y0,y1=KUT[k];cx=(x0+x1)/2+dx;w=(x1-x0)/2+14
  X0=int(max(0,cx-w*1.5));X1=int(min(W,cx+w*1.5));
  if X1-X0<4:return
  Yb=int(TAB);q=f[Yb-30:Yb+70,X0:X1];gxx,gyy=np.meshgrid(np.arange(X0,X1),np.arange(Yb-30,Yb+70));e=np.exp(-(np.abs((gxx-cx)/w)**6))*np.exp(-((gyy-Yb-8)/22.)**2);q*=(1-.62*e*(1+dy/90))[:,:,None]
def kare(t):
  s=S(t);n=sum(t>=h for h in TH);f=arka(n,s).astype(np.float32)
  for k in range(5):
    if k==n and k<4 and t>(1.4 if k==0 else TH[k]-.5):dx,dy=yer(k,t);golge(f,k,dx,dy);koy(f,BL[k],dx,dy,KUT[k])
  # balonlar
  i=s/6*(NBK-1);a=int(i);k=i-a;b=B(a) if k<.003 or a>=NBK-1 else cv2.addWeighted(B(a),1-k,B(a+1),k,0)
  sis=1-.62*s/6;dx=5.5*sis*np.sin(bx/210+t*1.9)*HH;dyy=0;
  for j,h in enumerate(TH):
    u=t-h
    if u>0:g=(1 if j<4 else .45)*math.exp(-u*3.4);dyy=dyy+15*g*np.sin(u*17-bx/420)*HH;dx=dx+11*g*np.sin(u*13+bx/170)*HH
  u=t-(TH[4]-.13)
  if u>0:dx=dx+20*math.exp(-u*3)*math.sin(u*12)*HH*np.exp(-((bx-975)/120)**2)
  if GEC[5][0]<t<GEC[5][1]+.2:q=math.sin(math.pi*min(1,(t-GEC[5][0])/1.45));dx=dx+q*5*np.sin(t*88+bx/60)*HH
  b=cv2.remap(b,(bx-dx).astype(np.float32),(by-dyy).astype(np.float32),cv2.INTER_LINEAR) if True else b
  r=f[Y0:Y0+b.shape[0]];r[:]=r*(1-b[:,:,3:]/255)+b[:,:,:3]
  # nokta
  if 16.25<t:
    h=TH[4]
    if t<h:koy(f,BL[4],0,-1500*(1-((t-16.25)/(h-16.25))**2),KUT[4])
    else:
      u=t-h;z=0
      for a0,d,yk in((0,.20,26),(.20,.12,9)):
        if a0<=u<a0+d:z=yk*4*((u-a0)/d)*(1-(u-a0)/d)
      if z:f=arka(4,5).astype(np.float32)*0+f;
      if u<.32:
        x0,x1,y0,y1=KUT[4];g=arka(4,5)[y0-60:y1+4,x0-20:x1+20].astype(np.float32);R=f[y0-60:y1+4,x0-20:x1+20];ba=b[y0-60-Y0:y1+4-Y0,x0-20:x1+20]
        m=np.zeros(R.shape[:2],np.float32);m[56:,12:-12]=1;m=cv2.GaussianBlur(m,(0,0),3)[:,:,None];g=g*(1-ba[:,:,3:]/255)+ba[:,:,:3];R[:]=R*(1-m)+g*m;koy(f,BL[4],0,-z,KUT[4])
  if 3.3<s<4.8:g=(TITR[int(t*30)]-.5)*.20*min(1,(s-3.3)/.7,(4.8-s)/.8);f*=np.float32([1+g*1.3,1+g,1+g*.75])
  z=1080/W*(1.0+.045*ss(0,KR,t));X=Q=0.
  for j,h in enumerate(TH[:4]+[TH[4]]):
    u=t-h
    if 0<u<.6:g=(9+2*j if j<4 else 2.5)*math.exp(-u*9);X+=g*math.sin(u*75)*.5;Q+=g*math.cos(u*62)
  f=cv2.warpAffine(f,np.float32([[z,0,540-W/2*z+X],[0,z,960-(1010)*z-(1056-1010)*1080/W+Q]]),(1080,1920),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)*VIN
  def yz(q,o,dy=0):
    if o>0:
      c,a=Y[q];a=a*o
      if dy:M=np.float32([[1,0,0],[0,1,dy]]);c=cv2.warpAffine(c,M,(1080,1920));a=cv2.warpAffine(a,M,(1080,1920))[:,:,None]
      f[:]=f*(1-a)+c*a
  dd=ss(KR-.15,KR+.6,t)
  for q,a0,a1 in KAP:yz(q,ss(a0-(.3 if a0==0 else 0),a0+(.0001 if a0==0 else .22),t)*(1-ss(a1-.2,a1,t)))
  if dd<1:
    h,m=saat(t);cs=[RK[int(c)] if c!=':' else RK[10] for c in f'{h:02d}:{m:02d}'];ws=[36,36,20,36,36];x=540-sum(ws)//2
    for c,w in zip(cs,ws):
      o=(1-dd)*c[:,:,3:]/255;X0=x+w//2-45;r=f[326:426,X0:X0+90];r[:]=r*(1-o)+c[:,:,:3]*o;x+=w
  if dd:bl=cv2.resize(cv2.GaussianBlur(cv2.resize(f,(270,480),interpolation=cv2.INTER_AREA),(0,0),7),(1080,1920));f=f*(1-dd)+bl*dd;f*=1-.80*dd
  yz('s1',ss(KR+.25,KR+.7,t)*(1-ss(J-.35,J-.02,t)))
  yz('logo',ss(J+.15,J+.8,t)*(1-ss(J+5.75,J+6.1,t)));yz('var',ss(J+6.1,J+6.6,t))
  return np.clip(f,0,255).astype(np.uint8)
if __name__=='__main__':
  if sys.argv[1]=='k':
    TT=[float(x) for x in sys.argv[2].split(',')];n=7;PP=np.zeros((640*((len(TT)+n-1)//n),360*n,3),np.uint8)
    for i,t in enumerate(TT):
      f=kare(t)
      if len(sys.argv)>4:r=f.copy();r[:320]=(0,0,255);r[1520:]=(0,0,255);r[1050:1520,860:]=(0,0,255);f=cv2.addWeighted(f,.86,r,.14,0)
      PP[i//n*640:i//n*640+640,i%n*360:i%n*360+360]=cv2.resize(f,(360,640),interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[3],PP,[1,92])
  else:
    I,N=int(sys.argv[1]),int(sys.argv[2]);tot=int(BIT*FPS);a=tot*I//N;b=tot*(I+1)//N
    ff=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r {FPS} -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset faster -crf 13 -maxrate 4600k -bufsize 9M -aq-mode 3 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv p{I}.mp4'.split(),stdin=subprocess.PIPE)
    for k in range(a,b):ff.stdin.write(cv2.cvtColor(kare(k/FPS),cv2.COLOR_BGR2RGB).tobytes())
    ff.stdin.close();ff.wait()
