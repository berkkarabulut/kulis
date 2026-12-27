import cv2,numpy as np,sys,subprocess,math,os,json
from zaman import *
cv2.setNumThreads(1);FPS=30;PRE=os.environ.get('PRE','S')
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))));mix=lambda a,b,k:a+(b-a)*k
def oku(n):a=cv2.imread(f'{PRE}{n}.png');return cv2.resize(a,(1188,2112),interpolation=cv2.INTER_CUBIC) if a.shape[1]!=1188 else a
R=[oku(10-i) for i in range(11)]
def yazi(q):a=cv2.imread(f'y_{q}.png',cv2.IMREAD_UNCHANGED).astype(np.float32);return a[:,:,:3],a[:,:,3:]/255
Y={q:yazi(q) for q in json.load(open('y.json'))}
gx,gy=np.meshgrid(np.arange(1080,dtype=np.float32),np.arange(1920,dtype=np.float32));VIN=((1-.40*np.clip(np.hypot((gx-540)/900,(gy-820)/1250),0,1.2)**2.2)*(1-.46*np.clip((gy-1130)/300,0,1)*(1-.0)))[:,:,None]
DX,DY=np.meshgrid(np.arange(1080,dtype=np.float32),np.arange(1920,dtype=np.float32))
def kare(t):
  i=max(j for j in range(11) if t>=T[j]);n=10-i;x=t-T[i];sr=(D+[3.1+8.45])[i];z=(1080/1188)*(1.0+.050*min(1,x/sr)+.012*math.exp(-x*9)) if i<10 else (1080/1188)*(1.0+.05*ss(0,6,x))
  im=R[i];ax,ay=594,2112*(960/1920)
  if n==2: # jöle titremesi
    g=.040*math.exp(-x*2.1)*math.cos(x*2*math.pi*4.4);taban=1187;h=np.clip((taban-DY)/740,0,1.3);sy=1+g*np.clip((DY-380)/60,0,1)*np.clip((1230-DY)/40,0,1);X=(DX-540-g*150*h**1.4*np.sin(x*9))/(1-g*.55*np.clip(1-np.abs(DX-540)/520,0,1)*(h>0))+540;Yy=taban-(taban-DY)/sy
    mx=(X-540)/z+594;my=(Yy-960)/z+1056;f=cv2.remap(im,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
  elif n==1: # köpük salınıyor
    X=DX+4.5*np.sin(DY/150+t*2.6)*np.clip((1190-DY)/300,0,1);Yy=DY+7*math.sin(t*2.1)*np.clip((1230-DY)/160,0,1)+3*np.sin(DX/130+t*2.2);mx=(X-540)/z+594;my=(Yy-960)/z+1056;f=cv2.remap(im,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
  else:f=cv2.warpAffine(im,np.float32([[z,0,540-594*z],[0,z,960-1056*z]]),(1080,1920),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
  if n==0:
    o=ss(0,.35,x);f*=o*(1+.04*math.sin(t*5));bl=cv2.GaussianBlur(cv2.resize(np.maximum(f-120,0),(270,480),interpolation=cv2.INTER_AREA),(0,0),22);f=f+cv2.resize(bl,(1080,1920))*.55
  f*=VIN;dd=ss(J-.1,J+1,t)
  def yz(q,o):
    if o>0:c,a=Y[q];a=a*o;f[:]=f*(1-a)+c*a
  if t<J+1:yz(f's{n}',1-dd)
  yz(f'a{n}',ss(.05 if i else -.3,.25 if i else 0,x)*(1 if i<10 else 1-ss(J+.3,J+.9,t)))
  f*=1-(.82 if n else .95)*dd
  yz('logo',ss(J+1.2,J+1.9,t)*(1-ss(J+5.75,J+6.1,t)));yz('var',ss(J+6.1,J+6.6,t))
  return np.clip(f,0,255).astype(np.uint8)
if __name__=='__main__':
  if sys.argv[1]=='k':
    TT=[float(x) for x in sys.argv[2].split(',')];n=7;W=np.zeros((640*((len(TT)+n-1)//n),360*n,3),np.uint8)
    for i,t in enumerate(TT):
      f=kare(t)
      if len(sys.argv)>4:r=f.copy();r[:320]=(0,0,255);r[1520:]=(0,0,255);r[1050:1520,860:]=(0,0,255);f=cv2.addWeighted(f,.86,r,.14,0)
      W[i//n*640:i//n*640+640,i%n*360:i%n*360+360]=cv2.resize(f,(360,640),interpolation=cv2.INTER_AREA)
    cv2.imwrite(sys.argv[3],W,[1,92])
  else:
    I,N=int(sys.argv[1]),int(sys.argv[2]);tot=int(BIT*FPS);a=tot*I//N;b=tot*(I+1)//N
    ff=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r {FPS} -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset faster -crf 13 -maxrate 4600k -bufsize 9M -aq-mode 3 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv p{I}.mp4'.split(),stdin=subprocess.PIPE)
    for k in range(a,b):ff.stdin.write(cv2.cvtColor(kare(k/FPS),cv2.COLOR_BGR2RGB).tobytes())
    ff.stdin.close();ff.wait()
