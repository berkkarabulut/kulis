import os;os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np,sys,subprocess,json
from zaman import p,Zb,Zs,J,BIT
cv2.setNumThreads(1);FPS=30
KP=1000/2.2
T=cv2.imread('metin.png',0).astype(np.float32)/255;H1=T.shape[0]-390*0
T=cv2.GaussianBlur(T,(0,0),.6);rng=np.random.default_rng(1);T=np.clip(T+ (rng.random(T.shape)<.02)*(1-T)*.35,0,1)
YH=T.shape[0];TT=np.vstack([T,T[:3]])
def yukle(ad,w=None):
  a=cv2.imread(ad+'.png')[:,:,:3].astype(np.float32);u=np.load(ad+'u.npy') if os.path.exists(ad+'u.npy') else None
  return a,u
A1,Au=yukle('A1');A0,_=yukle('A0');B,Bu=yukle('B')
# UV: BGR kanal sırası → R=u,G=s,B=1
def hazir(u):
  m=cv2.erode((u[:,:,2]>.5).astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32);return m,(u[:,:,0]*999).astype(np.float32),(u[:,:,1]*KP).astype(np.float32)
Am,Ax,As=hazir(Au);Bm,Bx,Bs=hazir(Bu);Am=cv2.GaussianBlur(Am,(0,0),.8);Bm=cv2.GaussianBlur(Bm,(0,0),.8)
def murek(P,m,x,s,ana=True):
  y=P-s;yy=np.mod(y,YH).astype(np.float32);t=cv2.remap(TT,x,yy,cv2.INTER_LINEAR);return 1-(1-t)*m*.93
def yazi(k):
  a=cv2.imread(f'y_{k}.png',cv2.IMREAD_UNCHANGED).astype(np.float32);return a[:,:,:3],a[:,:,3:]/255
Y={k:yazi(k) for k in('kanca','son','logo','var')}
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))))
def bas(f,k,o):
  if o>0:c,a=Y[k];a=a*o;f*=1-a;f+=c*a
def kirp(im,z,cx,cy,W=1080,H=1920):
  h,w=im.shape[:2];q=w/z/W;M=np.array([[q,0,cx*w-q*W/2],[0,q,cy*h-q*H/2]],np.float32)
  if q>1.35:im=cv2.GaussianBlur(im,(0,0),.32*q)
  return cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
def kare(t):
  P=p(t);q=ss(Zb,Zs,t);z=3.4**(1-q)*(1+.045*ss(0,Zb,t)*(1-q));f=None
  if z>2.6:
    a=A1*murek(P,Am,Ax,As)[:,:,None]
    if P<As[Am>.5].max()+40:
      r=np.argmin(np.abs(np.where(Am[:,648]>.5,As[:,648],1e9)-P));v=np.clip((r-np.arange(A1.shape[0],dtype=np.float32))/1.5+.5,0,1)[:,None,None];a=a*(1-v)+A0*v
    f=kirp(a,z/3.4,.5,.5) if z>=3.4 else None
    if f is None:
      # A penceresi B'nin ortasında
      f=kirp(a,max(z/3.4,.001),.5,.5)
  if z<3.4:
    b=B*murek(P,Bm,Bx,Bs)[:,:,None];g=kirp(b,z,.5,.5+.0*q)
    if f is None:f=g
    else:
      k=ss(2.6,3.25,z)
      # A dışı alan B'den
      s=z/3.4;mw=int(1080*s)//2-6;mh=int(1920*s)//2-6;m=np.zeros((1920,1080),np.float32);m[960-mh:960+mh,540-mw:540+mw]=1;m=cv2.GaussianBlur(m,(0,0),14)*k;f=g+(f-g)*m[:,:,None]
  f=f.copy();f*=1-.42*ss(Zs-.2,J+.6,t)
  bas(f,'kanca',(1-ss(2.5,3.0,t)));bas(f,'son',ss(Zs-1.0,Zs-.3,t)*(1-ss(J+.75,J+1.2,t)));bas(f,'logo',ss(J+1.25,J+1.95,t)*(1-ss(J+5.75,J+6.1,t)));bas(f,'var',ss(J+6.1,J+6.6,t))
  return np.clip(f,0,255).astype(np.uint8)
if __name__=='__main__':
  if sys.argv[1]=='k':
    L=[float(x) for x in sys.argv[2].split(',')];n=6;W=np.zeros((640*((len(L)+n-1)//n),360*n,3),np.uint8)
    for i,t in enumerate(L):
      f=kare(t)
      if len(sys.argv)>4:
        r=f.copy();r[:320]=(0,0,255);r[1520:]=(0,0,255);r[1050:1520,860:]=(0,0,255);f=cv2.addWeighted(f,.82,r,.18,0)
      W[i//n*640:i//n*640+640,i%n*360:i%n*360+360]=cv2.resize(f,(360,640),interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[3],W)
  else:
    I,N=int(sys.argv[1]),int(sys.argv[2]);tot=int(BIT*FPS);a=tot*I//N;b=tot*(I+1)//N
    ff=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r {FPS} -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset faster -crf 13 -maxrate 4600k -bufsize 10M -aq-mode 3 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv p{I}.mp4'.split(),stdin=subprocess.PIPE)
    for k in range(a,b):ff.stdin.write(cv2.cvtColor(kare(k/FPS),cv2.COLOR_BGR2RGB).tobytes())
    ff.stdin.close();ff.wait()
