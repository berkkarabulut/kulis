import cv2,numpy as np,sys,subprocess,math,os,json
from zaman import *
cv2.setNumThreads(1);FPS=30;PRE=os.environ.get('PRE','')
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))));mix=lambda a,b,k:a+(b-a)*k
A=cv2.imread(PRE+'A.png');
if PRE:A=cv2.resize(A,(1296,2304),interpolation=cv2.INTER_CUBIC)
def rg(f):a=cv2.imread(PRE+f,cv2.IMREAD_UNCHANGED).astype(np.float32);a[:,:,:3]*=a[:,:,3:]/255;return a
F=[rg(f'F{i}.png') for i in range(3)];P=rg('P.png')
def golge(a,s):g=np.zeros_like(a[:,:,3]);g=cv2.copyMakeBorder(a[:,:,3],80,80,80,80,cv2.BORDER_CONSTANT);return cv2.GaussianBlur(g,(0,0),s)
Fg=[golge(a,9) for a in F];Pg=golge(P,14);Fg2=[golge(a,24) for a in F];Pg2=golge(P,34)
K=1296/5.6 # A px/birim
# karta baskı
kr=cv2.imread('kart.png').astype(np.float32)/255;x0=int(round(648-2.16*K));y0=int(round(1152-(1.32+2.01)*K));w=int(round(4.32*K));h=int(round(4.02*K));k=cv2.resize(kr,(w,h),interpolation=cv2.INTER_AREA);R=A[y0:y0+h,x0:x0+w].astype(np.float32)
A=A.astype(np.float32);A[y0:y0+h,x0:x0+w]=R*(.10+.90*k)
def hucre(r,c): # dünya koordinatı (kart içi) merkez ve kutu
  X0=-2.16+4.32*(34+7)/1666;X1=2.16-4.32*(34+7)/1666;Y0=3.33-4.02*(226+7)/1550;Y1=-.69+4.02*(34+7)/1550;W=(X1-X0)/3;H=(Y0-Y1)/3;return X0+W*(c+.5),Y0-H*(r+.5),W,H
def yazi(q):a=cv2.imread(f'y_{q}.png',cv2.IMREAD_UNCHANGED).astype(np.float32);return a[:,:,:3],a[:,:,3:]/255
Y={q:yazi(q) for q in json.load(open('y.json'))}
# pul numaraları
import subprocess as sp
NB={}
def numara(n):
  if n not in NB:
    from PIL import Image,ImageDraw,ImageFont
    import io
    im=Image.new('L',(600,600),0);d=ImageDraw.Draw(im);f=ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/ofl/dmsans/DMSans[opsz,wght].ttf',250);f.set_variation_by_axes([14,800]);b=d.textbbox((0,0),str(n),font=f);d.text((300-(b[0]+b[2])/2,300-(b[1]+b[3])/2),str(n),font=f,fill=255)
    if n in(6,9,66,99):d.rectangle((230,440,370,454),fill=255)
    NB[n]=np.array(im).astype(np.float32)/255
  return NB[n]
gx,gy=np.meshgrid(np.arange(1080,dtype=np.float32),np.arange(1920,dtype=np.float32));VIN=(1-.36*np.clip(np.hypot((gx-520)/900,(gy-880)/1250),0,1.2)**2.2)[:,:,None]
def koy(f,a,g,g2,px,py,ol,ac,yuk,o=1,nm=None):  # ol: ekran px / kaynak px ; yuk: yükseklik 0..1
  h=a.shape[0];c,s=math.cos(ac)*ol,math.sin(ac)*ol
  gg=g*(1-yuk)+g2*yuk*.8;H=gg.shape[0];ox,oy=px+(10+70*yuk)*ol*2.2,py+(12+90*yuk)*ol*2.2;r=int(H*ol*.75)+4;X0,Y0=int(ox-r),int(oy-r);M=np.float32([[ol,0,ox-X0-H/2*ol],[0,ol,oy-Y0-H/2*ol]]);q=cv2.warpAffine(gg,M,(2*r,2*r),flags=cv2.INTER_AREA)/255*.62*o
  def alan(X0,Y0,r):a0,b0=max(0,X0),max(0,Y0);a1,b1=min(1080,X0+2*r),min(1920,Y0+2*r);return (a0,b0,a1,b1,a0-X0,b0-Y0) if a1>a0 and b1>b0 else None
  z=alan(X0,Y0,r)
  if z:a0,b0,a1,b1,u,v=z;f[b0:b1,a0:a1]*=1-q[v:v+b1-b0,u:u+a1-a0,None]
  r=int(h*ol*.75)+4;X0,Y0=int(px-r),int(py-r);M=np.float32([[ol,0,px-X0-h/2*ol],[0,ol,py-Y0-h/2*ol]]);im=cv2.warpAffine(a,M,(2*r,2*r),flags=cv2.INTER_AREA)
  if nm is not None:N=nm.shape[0];M=np.float32([[c,-s,px-X0-(c-s)*N/2],[s,c,py-Y0-(s+c)*N/2]]);n=cv2.warpAffine(nm,M,(2*r,2*r),flags=cv2.INTER_AREA)[:,:,None]*.92;im[:,:,:3]=im[:,:,:3]*(1-n)+n*np.array([22,20,120],np.float32)*(im[:,:,1:2]/150)
  z=alan(X0,Y0,r)
  if z:a0,b0,a1,b1,u,v=z;q=im[v:v+b1-b0,u:u+a1-a0]*o;f[b0:b1,a0:a1]=f[b0:b1,a0:a1]*(1-q[:,:,3:]/255)+q[:,:,:3]
def kare(t):
  z=(1080/5.6)*(1+.035*ss(0,J,t));Px=lambda x,y:(540+x*z,960-20*ss(0,J,t)*0-(y-1.0*(z/(1080/5.6)-1))*z)
  s=z/K;cy=960+1.0*(z/(1080/5.6)-1)*z;f=cv2.warpAffine(A,np.float32([[s,0,540-648*s],[0,s,cy-1152*s]]),(1080,1920),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
  S=lambda x,y:(540+x*z,cy-y*z)
  for i,(r,c) in enumerate(YER): # hücre rengi
    o=ss(FD[i]-.5,FD[i]-.2,t)
    if o>0:X,Yy,W,H=hucre(r,c);a,b=S(X-W/2+.02,Yy+H/2-.02),S(X+W/2-.02,Yy-H/2+.02);q=f[int(a[1]):int(b[1]),int(a[0]):int(b[0])];q*=1-o*np.array([.30,.20,.02],np.float32)
  for (a,b),r in((C1,0),(C2,2)): # çinko çizgisi
    k=ss(a,a+.45,t)
    if k>0:X,Yy,W,H=hucre(r,0);p=S(X-W*.40,Yy+H*.295);q=S(X+W*2.40,Yy+H*.295);cv2.line(f,(int(p[0]*16),int(p[1]*16)),(int(mix(p[0],q[0],k)*16),int(p[1]*16)),(58,82,232),9,cv2.LINE_AA,4)
  for i,(r,c) in enumerate(YER):
    x=t-FD[i]+.24
    if x>0:X,Yy,W,H=hucre(r,c);px,py=S(X,Yy+H*.295);k=1-min(1,x/.24)**2;koy(f,F[i%3],Fg[i%3],Fg2[i%3],px-30*k,py-150*k,z*.62/300*.98*(1+.55*k),0,k,min(1,x/.08))
  for i,t0 in enumerate(T): # pul
    son=(T+[99])[i+1]-.05 if i<8 else 99
    if i==2:son=C1[0]-.1
    if i==7:son=C2[0]-.1
    if i==8:son=TB-.05
    if t0<=t<son+.5:
      a=min(1,(t-t0)/.5);k=1-(1-a)**3;px,py=mix(215,248,k),mix(1830,1275,k);ac=mix(-3.4,-.10,k);b=ss(son,son+.45,t);px-=460*b*b;ac-=2.2*b;koy(f,P,Pg,Pg2,px,py,z*1.2/600*1.22,ac,0,1,numara(NO[i]))
  f*=VIN;dd=ss(J-.1,J+1,t)
  def yz(q,o):
    if o>0:c,a=Y[q];a=a*o;f[:]=f*(1-a)+c*a
  for i,t0 in enumerate(T):
    son=(T+[99])[i+1]-.12
    if i==2:son=C1[0]-.05
    if i==7:son=C2[0]-.05
    if i==8:son=TB-.05
    yz(f'q{i}',ss(t0+.28,t0+.55,t)*(1-ss(son-.18,son,t)))
  yz('c1',ss(C1[0]+.05,C1[0]+.35,t)*(1-ss(C1[1]-.2,C1[1],t)));yz('c2',ss(C2[0]+.05,C2[0]+.35,t)*(1-ss(C2[1]-.2,C2[1],t)));yz('tb',ss(TB+.05,TB+.45,t)*(1-ss(J+.4,J+.9,t)))
  f*=1;f=f*(1-.80*dd) if dd<1 else f*.20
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
