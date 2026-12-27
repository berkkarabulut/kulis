import cv2,numpy as np,sys,subprocess,math
from zaman import *
cv2.setNumThreads(1);FPS=30
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))));mix=lambda a,b,k:a+(b-a)*k
K=" ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZ0123456789:.'";ix={c:i for i,c in enumerate(K)}
H_=cv2.imread('harf.png')[:,:,1];CW,CH=94,148
RK=dict(b=(214,230,240),k=(74,84,250),s=(84,188,255),y=(150,214,120),m=(101,138,255))
yy=np.linspace(0,1,CH)[:,None];yarim=np.where(yy<.5,1.0+.30*(yy/.5-.5),.80+.34*((yy-.5)/.5))
ZEM=(np.array([40,34,33],np.float32)*yarim[:,:,None])*np.ones((CH,CW,1),np.float32)
def yuvar(im):
  m=np.zeros((CH,CW),np.float32);cv2.rectangle(m,(7,0),(CW-8,CH-1),1,-1);cv2.rectangle(m,(0,7),(CW-1,CH-8),1,-1);[cv2.circle(m,p,7,1,-1,cv2.LINE_AA) for p in((7,7),(CW-8,7),(7,CH-8),(CW-8,CH-8))];return im*m[:,:,None]
_h={}
def huc(c,r):
  if (c,r) not in _h:
    g=H_[4:152,ix[c]*100+3:ix[c]*100+97].astype(np.float32)[:,:,None]/255;_h[c,r]=yuvar(ZEM*(1-g)+g*np.array(RK[r],np.float32)*(yarim[:,:,None]*.25+.75))
  return _h[c,r]
M2=CH//2
def ciz(dst,x,y,a,b,f):  # a→b geçişi, f 0..1
  if f<=0:im=a
  elif f>=1:im=b
  else:
    im=np.vstack([b[:M2],a[M2:]]).copy()
    if f<.5:
      h=max(1,int(round(M2*math.cos(f*math.pi))));k=cv2.resize(a[:M2],(CW,h),interpolation=cv2.INTER_AREA)*(1-.55*f*2);im[:M2]*=.45+.55*f*2;im[M2-h:M2]=k
    else:
      h=max(1,int(round(M2*math.sin((f-.5)*math.pi))));k=cv2.resize(b[M2:],(CW,h),interpolation=cv2.INTER_AREA)*(1.18-.18*(f-.5)*2);im[M2:]*=1-.45*(1-(f-.5)*2)*1;im[M2:M2+h]=np.minimum(k,255)
  im=im.copy();im[M2-1:M2+1]*=.25;im[M2-9:M2+9,:4]*=.2;im[M2-9:M2+9,-4:]*=.2;dst[y:y+CH,x:x+CW]=im
ADIM=.062;rng=np.random.default_rng(12);DZ="ABCDEFGHIKLMNOPRSTUVYZ0123456789"
HUC=[[[] for _ in range(G)] for _ in range(10)];SC=[[] for _ in range(5)];TIK=[]
def ekle(L,t,c,r,n):  # son karakterden c'ye n adım
  s=(L[-1][1],L[-1][2]) if L else (' ','b')
  if L and s==(c,r) and rng.random()<.6:return
  if L and t<L[-1][0]+ADIM:t=L[-1][0]+ADIM
  for j in range(n):
    if j==n-1:q=(c,r)
    else:q=(DZ[rng.integers(len(DZ))],r)
    L.append((t+j*ADIM,*q));TIK.append(t+j*ADIM+ADIM)
for r in range(10):
  for c in range(G):
    L=HUC[r][c];t=-.5
    for j in range(int(rng.integers(12,20)) if r>1 else 7):L.append((t+j*ADIM,DZ[rng.integers(len(DZ))],'b'));TIK.append(t+j*ADIM+ADIM)
    if r>1:t=L[-1][0]+ADIM+r*.05;L.append((t,' ','b'));TIK.append(t+ADIM)
for t,sr,mt,rk in O:
  for c in range(G):
    hizli=SEL[0]<=t<SIL;ekle(HUC[sr][c],t+c*(.010 if hizli else .026)+rng.random()*.03,mt[c],rk,int(rng.integers(2,4)) if hizli else (int(rng.integers(2,5)) if t>=SIL and t<CAG else int(rng.integers(5,10)) if t<.2 else int(rng.integers(4,9))))
for t,s in SAAT:
  for c in range(5):
    if not SC[c] or SC[c][-1][1]!=s[c]:ekle(SC[c],t+c*.03,s[c],'b',3 if t else 1)
def hal(L,t):
  a=(' ','b');b=None
  k=-1
  for i,e in enumerate(L):
    if e[0]<=t:k=i
    else:break
  if k<0:return huc(' ','b'),huc(' ','b'),1
  p=(L[k-1][1],L[k-1][2]) if k else (' ','b');return huc(*p),huc(L[k][1],L[k][2]),(t-L[k][0])/ADIM
CG,CY=1920,2140;PX=200.
BAS=H_ is not None and cv2.imread('harf.png')[156:306,:1920].astype(np.float32)
ST=np.full((CY,CG,3),(9,7,8),np.float32);ST[36:186,60:1860]=BAS[:,20:1820];cv2.rectangle(ST,(1290,44),(1846,178),(9,7,8),-1)
def ys(r):return 236+(r//2)*376+(r%2)*160
XB=(1920-G*102)//2+4
def tabela(t):
  im=ST.copy()
  for c in range(5):x=1312+c*104;a,b,f=hal(SC[c],t);z=np.zeros((CH,CW,3),np.float32);ciz(z,0,0,a,b,f);im[48:174,x:x+CW]=cv2.resize(z,(CW,126),interpolation=cv2.INTER_AREA)
  for r in range(10):
    for c in range(G):a,b,f=hal(HUC[r][c],t);ciz(im,XB+c*102,ys(r),a,b,f)
  return im
A=cv2.imread('A.png').astype(np.float32);B=cv2.imread('B.png').astype(np.float32)
# ışık haritası: tabela düzlemindeki gri levhadan
GA=10.8;kA=1296/GA;kB=1620/(GA*2.1);TA=1152-6.2*kA;TB=1440-13.02*kB
x0,x1=648-4.78*kA,648+4.78*kA;y0,y1=TA+.04*kA,TA+10.66*kA;IS=A[int(y0):int(y1),int(x0):int(x1)];IS=cv2.GaussianBlur(IS,(0,0),14);IS=cv2.resize(IS,(CG,CY),interpolation=cv2.INTER_CUBIC);IS=IS/IS.mean((0,1))[None,None]*np.array([.97,1.0,1.03],np.float32);IS=np.clip(.74+.36*IS,0,1.35)
CA=[(0,1.0),(SA+.3,1.05),(SIL+.2,.476),(CAG-.2,.47),(ONA+1.0,1.0),(J,1.04),(99,1.04)]
def zz(t):
  for (a,p),(b,q) in zip(CA,CA[1:]):
    if a<=t<b:return math.exp(mix(math.log(p),math.log(q),ss(a,b,t)))
  return CA[-1][1]
def yazi(k):a=cv2.imread(f'y_{k}.png',cv2.IMREAD_UNCHANGED).astype(np.float32);return a[:,:,:3],a[:,:,3:]/255
YZI={'var':yazi('var')}
gx,gy=np.meshgrid(np.arange(1080),np.arange(1920));VIN=(1-.32*np.clip(np.hypot((gx-540)/900,(gy-820)/1250),0,1.2)**2.2)[:,:,None].astype(np.float32)
SBT=340.
_l=cv2.imread('/home/claude/kulis/icons/icon-512.png');LG=np.zeros((310,310,4),np.float32);_m=np.zeros((310,310),np.float32);_r=44
cv2.rectangle(_m,(60+_r,60),(250-_r,250),1,-1);cv2.rectangle(_m,(60,60+_r),(250,250-_r),1,-1);[cv2.circle(_m,p,_r,1,-1,cv2.LINE_AA) for p in((60+_r,60+_r),(250-_r,60+_r),(60+_r,250-_r),(250-_r,250-_r))]
_q=np.zeros((310,310,3),np.float32);_q[60:250,60:250]=cv2.resize(_l[:,:,:3],(190,190),interpolation=cv2.INTER_AREA);_g=cv2.GaussianBlur(_m,(0,0),20)*.45;LG[:,:,3]=_m+(1-_m)*_g;LG[:,:,:3]=_q*_m[:,:,None]+(1-_m[:,:,None])*np.array([101,138,255],np.float32)
def kare(t):
  z=zz(t);s=100*z;py=SBT # tabelanın üst kenarı sabit
  def w(im,k,cx,ty,ek):return cv2.warpAffine(im,np.float32([[s/k,0,540-cx*s/k],[0,s/k,py-ty*s/k]]),(1080,1920),flags=ek,borderMode=cv2.BORDER_REPLICATE)
  f=w(B,kB,810,TB,cv2.INTER_AREA if s<kB else cv2.INTER_CUBIC)
  if s>62:
    a=w(A,kA,648,TA,cv2.INTER_AREA);X=5.36*s
    if X>=541:f=a
    else:
      m=np.zeros((1920,1080),np.float32);cv2.rectangle(m,(int(540-X),int(py-3.3*s)),(int(540+X),int(py+15.7*s)),1,-1);m=cv2.GaussianBlur(m,(0,0),8)*ss(62,80,s);f=f+(a-f)*m[:,:,None]
  T=tabela(t)*IS;k=s/PX;M=np.float32([[k,0,540-960*k],[0,k,py+.02*s]]);C=T
  if k<.75:q=.5 if k>.3 else .25;C=cv2.resize(T,None,fx=q,fy=q,interpolation=cv2.INTER_AREA);M=np.float32([[k/q,0,540-960*k],[0,k/q,py+.02*s]])
  g=cv2.warpAffine(C,M,(1080,1920),flags=cv2.INTER_AREA if k<.9 else cv2.INTER_LINEAR);ax=np.clip(np.arange(1080)-(540-4.8*s),0,1)*np.clip(540+4.8*s-np.arange(1080),0,1);ay=np.clip(np.arange(1920)-py,0,1)*np.clip(py+10.7*s-np.arange(1920),0,1);m=(ay[:,None]*ax[None])[:,:,None].astype(np.float32);f=f*(1-m)+g*m
  bl=cv2.GaussianBlur(cv2.resize(np.maximum(f-170,0),(270,480),interpolation=cv2.INTER_AREA),(0,0),9);f=(f+cv2.resize(bl,(1080,1920))*.75)*VIN
  o=ss(J+1.2,J+1.9,t)*(1-ss(J+4.9,J+5.6,t))
  if o>0:x,y=540-95,int(py+9.75*s)-95;R=f[y-60:y+250,x-60:x+250];a=LG[:,:,3:]*o;R[:]=R*(1-a)+LG[:,:,:3]*a
  d=ss(J+4.7,J+6.0,t);f*=1-.86*d;o=ss(J+6.0,J+6.6,t)
  if o>0:c,a=YZI['var'];a=a*o;f=f*(1-a)+c*a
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
