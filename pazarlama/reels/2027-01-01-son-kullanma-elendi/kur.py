import sys,cv2,numpy as np,subprocess,glob,re
from zaman import *
O='/home/claude/is/stt/';W,H=1080,1920;cv2.setNumThreads(1)
def rd(n):
  im=cv2.imread(O+n+'.png',cv2.IMREAD_UNCHANGED)
  if im is None:raise SystemExit('yok '+n)
  return im if im.dtype==np.uint8 else (im>>8).astype(np.uint8)
# renk: hafif kontrast ve doygunluk
_e=np.clip((np.arange(256)/255.-.025)*1.10,0,1);LUT=(np.clip(_e-.035*np.sin(2*np.pi*_e),0,1)*255).astype(np.uint8)
def renk(im):
  im=cv2.LUT(im[...,:3],LUT);h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);h[...,1]=np.clip(h[...,1].astype(np.float32)*1.14,0,255).astype(np.uint8);return cv2.cvtColor(h,cv2.COLOR_HSV2BGR)
import os;Z=[renk(rd(f'z{i}')) if os.path.exists(O+f'z{i}.png') else np.zeros((H,W,3),np.uint8) for i in range(N)]
SER=np.zeros((H,SW,3),np.uint8)
for i in range(N):SER[:,ADIM*i:ADIM*i+1080]=Z[i]
for i in range(1,N):# 20 px üst üste: yumuşak ek
  a=np.linspace(0,1,20)[None,:,None];SER[:,ADIM*i:ADIM*i+20]=(Z[i-1][:,1060:]*(1-a)+Z[i][:,:20]*a).astype(np.uint8)
# üst ve alt raf alan derinliğinde kalsın
bl=cv2.GaussianBlur(SER,(0,0),7);m=np.zeros((H,1,1),np.float32);y=np.arange(H);m[:,0,0]=np.clip((385-y)/60,0,1)+np.clip((y-1500)/160,0,1)
for a in range(0,SW,2000):
  s=np.s_[:,a:a+2000];d=1-.32*m;SER[s]=((SER[s]*(1-m)+bl[s]*m)*d).astype(np.uint8)
UR={}
for f in glob.glob(O+'u?_*.png'):
  i,a=map(int,re.search(r'u(\d)_(\d+)',f).groups());UR.setdefault(i,{})[a]=renk(rd(f'u{i}_{a:03d}'))
UX,UY=540-320,985-400
km=np.zeros((800,640),np.float32);km[14:-14,14:-14]=1;km=cv2.GaussianBlur(km,(0,0),5)[...,None]
def ya(n):
  im=rd(n).astype(np.float32);a=im[...,3:]/255;return im[...,:3]*a,1-a
YZ={n:ya(n) for n in('son1','son2','son3')}
def bas(out,n,g,dy=0):
  if g<=0:return out
  c,a=YZ[n]
  if dy:M=np.float32([[1,0,0],[0,1,dy]]);c=cv2.warpAffine(c,M,(W,H));a=cv2.warpAffine(a,M,(W,H),borderValue=1)[...,None]
  return out*(1-g*(1-a))+c*g
# ön planda bulanık market arabası kolu: gözün arabanın arkasında durduğunu söyler
KOL=np.zeros((H,W+200,4),np.float32)
cv2.line(KOL,(-50,1800),(W+250,1800),(38,30,190,255),92,cv2.LINE_AA);cv2.line(KOL,(-50,1778),(W+250,1778),(120,115,240,255),14,cv2.LINE_AA)
KOL=cv2.GaussianBlur(KOL,(0,0),13)
def kare(t):
  x=kx(t);v=(kx(t+1/60)-kx(t-1/60))*30/30
  i=int(round(x/ADIM));yak=1+.045*float(ez((t-VAR[i]+.1)/1.2)) if i<N else 1
  if t>KAPAN:yak+=.05*float(ez((t-KAPAN)/6))
  bob=2.2*np.sin(t*9)*min(1,abs(v)/25)
  # şeritten pencere (kenara taşma yok)
  xi=int(np.floor(x));fr=x-xi;win=SER[:,xi:xi+1081]
  if win.shape[1]<1081:win=np.concatenate([win,win[:,-1:]],1)
  win=win.copy()
  for j in(i-1,i,i+1):
    if 0<=j<N:
      a=aci(j,t)
      if a>0:
        k=min(UR[j],key=lambda q:abs(q-a))
        if abs(k-a)>a:continue
        sx=ADIM*j-xi+UX;X0,X1=max(0,sx),min(1081,sx+640)
        if X1>X0:
          r=win[UY:UY+800,X0:X1];mm=km[:,X0-sx:X1-sx];win[UY:UY+800,X0:X1]=(r*(1-mm)+UR[j][k][:,X0-sx:X1-sx]*mm).astype(np.uint8)
  # bombeli konserve: yanına gelince tıkırdar
  M=np.float32([[yak,0,540-(540+fr)*yak],[0,yak,1000-1000*yak+bob]])
  out=cv2.warpAffine(win,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
  if abs(v)>6:kk=int(min(41,abs(v)*.45))|1;out=cv2.blur(out,(kk,1))
  out=out.astype(np.float32)
  kd=int(14*np.sin(t*.9)-min(60,v*.9));kl=KOL[:,100-kd:100-kd+W];kk_=1-float(ez((t-KAPAN)/1.2))
  a=kl[...,3:]/255*kk_;out=out*(1-a)+kl[...,:3]*kk_
  if t>KAPAN:
    o=float(ez((t-KAPAN)/1.5));yy,xx=np.mgrid[0:H,0:W].astype(np.float32);d=np.sqrt(((xx-540)/620)**2+((yy-1010)/640)**2) if not hasattr(kare,'v') else None
    if d is not None:kare.v=np.clip(1.0-.55*np.clip(1-d,0,1),0,1)[...,None]
    out*=1-o*(.86*kare.v+.0);
    out=bas(out,'son1',float(ez((t-30.3)/.7))*float(1-ez((t-32.9)/.5)))
    g2=float(ez((t-33.1)/.7))
    if g2>0:out=(out*(1-g2)+cv2.GaussianBlur(out,(0,0),16)*g2)*(1-.58*g2)
    out=bas(out,'son2',g2);out=bas(out,'son3',float(ez((t-37.4)/.7)))
  if t>SURE-.5:out*=max(0,(SURE-t)/.5)
  return np.clip(out,0,255).astype(np.uint8)
if __name__=='__main__':
  if sys.argv[1]=='k':cv2.imwrite(sys.argv[3],np.hstack([cv2.resize(kare(float(t)),(432,768),interpolation=cv2.INTER_AREA) for t in sys.argv[2].split(',')]))
  else:
    p,n=int(sys.argv[1]),int(sys.argv[2]);T=int(SURE*30);a,b=T*p//n,T*(p+1)//n
    f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',O+f'p{p}.mp4'],stdin=subprocess.PIPE)
    for i in range(a,b):f.stdin.write(kare(i/30).tobytes())
    f.stdin.close();f.wait()
