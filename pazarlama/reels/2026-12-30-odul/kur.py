import cv2,numpy as np,sys,subprocess,math
from zaman import *
cv2.setNumThreads(1);FPS=30
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))));mix=lambda a,b,k:a+(b-a)*k
import os
PRE=os.environ.get('PRE','');oku=lambda f:cv2.imread(PRE+f).astype(np.float32)
A=[oku(f'A{k}.png') for k in range(1,6)];B=oku('B.png');PL=cv2.imread('pl.png',0).astype(np.float32)/255
def yazi(k):a=cv2.imread(f'y_{k}.png',cv2.IMREAD_UNCHANGED).astype(np.float32);return a[:,:,:3],a[:,:,3:]/255
Y={k:yazi(k) for k in('b1','b2','b3','b4','b5','son','logo','var','acilis')}
gx,gy=np.meshgrid(np.arange(1080,dtype=np.float32),np.arange(1920,dtype=np.float32));VIN=(1-.45*np.clip(np.hypot((gx-540)/900,(gy-900)/1250),0,1.2)**2.2)[:,:,None]
def huzme(x0,x1,w0,w1): # yukarıdan inen ışık hüzmesi
  k=np.clip(gy/1250,0,1);c=x0+(x1-x0)*k;w=w0+(w1-w0)*k;d=np.abs(gx-c)/w;return (np.exp(-d**2*2.2)*(1-k*.75)*np.clip(gy/60,0,1)*np.clip((1250-gy)/250,0,1))[:,:,None]
HZ=huzme(150,520,40,300)*np.array([120,190,255],np.float32)*.24+huzme(960,560,40,300)*np.array([95,150,235],np.float32)*.17
def kare(t):
  i=max(j for j in range(5) if t>=KR[j]);li=IS[i];ac=ss(li,li+.10,t);
  if t>=li:ac=1-.22*math.exp(-(t-li)*9)*math.cos((t-li)*38) if t<li+.6 else 1
  if i<4:ac*=1-ss(KR[i+1]-.10,KR[i+1]-.02,t)
  q=ss(UZ,UZS,t) if i==4 else 0;yk=1+.05*ss(KR[i],(KR+[UZ])[i+1],t);s=216*yk*math.exp(q*math.log(67.5*1.0/(216*yk)))*(1+.03*ss(UZS,J+3,t));p0=mix(1180.3+(yk-1)*20,1405.5,q)
  if i==3:p0+=48
  if i==4 and li<t<li+.5:g=7*math.exp(-(t-li)*9);p0+=g*math.sin(t*75)
  def w(im,k,mz):h,wd=im.shape[:2];return cv2.warpAffine(im,np.float32([[s/k,0,540-wd/2*s/k],[0,s/k,p0-(h/2+mz*k)*s/k]]),(1080,1920),flags=cv2.INTER_AREA if s<k*.98 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
  if i==4 and s<214:
    f=w(B,101.25,6.6)
    if s>84:
      a=w(A[4],259.2,1.02);m=np.zeros((1920,1080),np.float32);cv2.rectangle(m,(int(540-2.46*s),int(p0-5.40*s)),(int(540+2.46*s),int(p0+3.36*s)),1,-1);m=cv2.GaussianBlur(m,(0,0),10)*ss(84,110,s);f=f+(a-f)*m[:,:,None]
  else:f=w(A[i],259.2,1.02)
  # levha yazısı: x -1.5..1.5, z -.86 merkez
  P=PL[i*440:(i+1)*440];k=440/1.06;h=cv2.warpAffine(P,np.float32([[s/k,0,540-620*s/k],[0,s/k,p0+.86*s-220*s/k]]),(1080,1920),flags=cv2.INTER_AREA,borderValue=1)[:,:,None];h=.13+.87*h;f=f*np.concatenate([h**.75,h**.9,h],2)
  kar=f*np.array([.10,.06,.055],np.float32)*(2.6 if i==0 else 1);f=kar+(f-kar)*ac;f=f+HZ*ac*(1-.55*q)
  bl=cv2.GaussianBlur(cv2.resize(np.maximum(f-190,0),(270,480),interpolation=cv2.INTER_AREA),(0,0),10);f=(f+cv2.resize(bl,(1080,1920))*.55)*VIN
  d=ss(J-.1,J+1.0,t);f*=1-.80*d
  def yz(k,o):
    if o>0:c,a=Y[k];a=a*o;f[:]=f*(1-a)+c*a
  yz(f'b{i+1}',(1 if i==0 else ss(KR[i]+.05,KR[i]+.35,t))*(1-ss(KR[i+1]-.12,KR[i+1]-.02,t) if i<4 else 1-ss(li-.05,li+.12,t)))
  if i==0:yz('acilis',1-ss(2.4,2.9,t))
  yz('son',ss(UZS-.1,UZS+.5,t)*(1-ss(J+.5,J+1.0,t)));yz('logo',ss(J+1.2,J+1.9,t)*(1-ss(J+5.75,J+6.1,t)));yz('var',ss(J+6.1,J+6.6,t))
  return np.clip(f,0,255).astype(np.uint8)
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
