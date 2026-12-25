# Kayan fayanslar: terlik.jpg'deki zemini desen x ışık diye ayırır, fayans sıralarını kaydırır. python3 fayans.py [önizleme]
import cv2,numpy as np,sys,subprocess,os
W=os.path.dirname(os.path.abspath(__file__));O="/tmp/d/fay";os.makedirs(O,exist_ok=True)
im=cv2.imread(W+"/foto/terlik.jpg");H,Wd=im.shape[:2];f=im.astype(np.float32)/255
src=np.float32([[0,0],[1,0],[0,4],[1,4]]);dst=np.float32([[430,1055],[632,1055],[382,1715],[719,1715]])
M=np.linalg.inv(cv2.getPerspectiveTransform(src,dst))
X,Y=np.meshgrid(np.arange(Wd,dtype=np.float32),np.arange(H,dtype=np.float32));Z=M[2,0]*X+M[2,1]*Y+M[2,2]
U=((M[0,0]*X+M[0,1]*Y+M[0,2])/Z).astype(np.float32);V=((M[1,0]*X+M[1,1]*Y+M[1,2])/Z).astype(np.float32)
# ön plan maskesi (etek, çorap, terlik)
m=np.full((H,Wd),cv2.GC_PR_BGD,np.uint8);m[1000:]=cv2.GC_BGD;m[:,:55]=cv2.GC_BGD;m[:,815:]=cv2.GC_BGD;m[540:,:240]=cv2.GC_BGD;m[600:,790:]=cv2.GC_BGD
cv2.fillPoly(m,[np.int32([[85,0],[790,0],[785,515],[690,520],[675,570],[560,560],[540,595],[400,595],[375,565],[220,570],[80,520]])],cv2.GC_FGD)
for p in([[275,640],[395,620],[425,780],[540,900],[555,950],[480,975],[400,960],[330,900],[280,830]],[[460,610],[580,610],[590,740],[640,760],[760,870],[765,910],[700,930],[600,900],[530,830],[455,770]]):cv2.fillPoly(m,[np.int32(p)],cv2.GC_FGD)
cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
fg=((m==1)|(m==3)).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(fg);fg=(l==1+np.argmax(s[1:,4])).astype(np.uint8)
fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,np.ones((9,9)));fga=cv2.GaussianBlur(cv2.erode(fg,np.ones((3,3))).astype(np.float32),(0,0),1.3)
cv2.imwrite(O+"/maske.jpg",(fga*255).astype(np.uint8))
# tek fayansın deseni: aynı fazdaki bütün fayansların ışığa bölünmüş ortancası
N=300;hata=cv2.dilate(fg,np.ones((25,25)));gu,gv=np.meshgrid((np.arange(N,dtype=np.float32)+.5)/N,(np.arange(N,dtype=np.float32)+.5)/N);L=[]
F=cv2.getPerspectiveTransform(src,dst)
for v in range(-1,5):
  for u in range(-3,4):
    q=F@np.stack([(gu+u).ravel(),(gv+v).ravel(),np.ones(N*N)]);x=(q[0]/q[2]).reshape(N,N).astype(np.float32);y=(q[1]/q[2]).reshape(N,N).astype(np.float32)
    if x.min()<2 or x.max()>Wd-3 or y.max()>H-3 or cv2.remap(hata,x,y,1).max()>0:continue
    t=cv2.remap(f,x,y,cv2.INTER_CUBIC);L.append(t/np.maximum(cv2.GaussianBlur(t,(0,0),70,borderType=cv2.BORDER_REFLECT),.05))
print("fayans örneği",len(L))
# en net fayans: 3. sıra, orta sütun; diğerleri ona hizalanıp gürültüsü alınır
q=F@np.stack([gu.ravel(),(gv+3).ravel(),np.ones(N*N)]);t=cv2.remap(f,(q[0]/q[2]).reshape(N,N).astype(np.float32),(q[1]/q[2]).reshape(N,N).astype(np.float32),cv2.INTER_CUBIC)
P=t/np.maximum(cv2.GaussianBlur(t,(0,0),70,borderType=cv2.BORDER_REFLECT),.05);cv2.imwrite(O+"/desen.jpg",np.clip(P*150,0,255).astype(np.uint8))
PT=np.tile(P,(3,3,1));mips=[P]+[cv2.GaussianBlur(PT,(0,0),s)[N:2*N,N:2*N] for s in(1.6,3.2,6)]
mw=[cv2.copyMakeBorder(p,2,2,2,2,cv2.BORDER_WRAP) for p in mips]
du=np.abs(np.gradient(U,axis=1))*N;dv=np.abs(np.gradient(V,axis=0))*N;lod=np.clip(np.log2(np.maximum(np.maximum(du,dv*.7),1)),0,3).astype(np.float32)
def desen(u,v):
  x=(u-np.floor(u))*N-.5+2;y=(v-np.floor(v))*N-.5+2;r=np.zeros_like(f)
  for i,p in enumerate(mw):
    w=np.clip(1-np.abs(lod-i),0,1)
    if w.max()>0:r+=cv2.remap(p,x.astype(np.float32),y.astype(np.float32),cv2.INTER_LINEAR)*w[...,None]
  return r
D0=desen(U,V);gri=lambda a:a@np.float32([.114,.587,.299])
kf=(1-cv2.dilate(fg,np.ones((13,13)))).astype(np.float32)
def ort(a,s):
  k=np.maximum(cv2.GaussianBlur(kf,(0,0),s),1e-3)
  return cv2.GaussianBlur(a*kf,(0,0),s)/k if a.ndim==2 else cv2.GaussianBlur(a*kf[...,None],(0,0),s)/k[...,None]
oran=np.clip(gri(f)/np.maximum(gri(D0),.1),0,1.6);dol=ort(oran,30)
oran=np.where(kf>0,oran,dol)
q8=(oran/1.6*255).astype(np.uint8);lum=np.zeros_like(oran);Tm=[(0,900,31),(900,1300,55),(1300,1920,75)]
for a,b,k in Tm:
  w=np.clip((Y-a+40)/80,0,1)*np.clip((b+40-Y)/80,0,1);lum+=w*cv2.medianBlur(q8,k).astype(np.float32)/255*1.6
lum[1880:]=lum[1879];lum=cv2.GaussianBlur(lum,(0,0),5)
renk=ort(f/np.maximum(D0,.15),38);renk=renk/np.maximum(gri(renk),.05)[...,None]
isik=(lum[...,None]*renk).astype(np.float32)
zem=np.clip((Y-640)/120,0,1)[...,None]*np.clip((V+7)/1.5,0,1)[...,None]
FPS=30;SN=2.8;T=int(FPS*SN);eio=lambda x:np.where(x<.5,4*x**3,1-(-2*x+2)**3/2)
sira=np.floor(V).astype(int);yon={}
def kay(t):
  o=np.zeros_like(U)
  for r in range(-8,7):
    a=.25+.07*((r*5)%7);h=[2,-1,1,-2,3,-1,2][r%7];x=np.clip((t-a)/1.75,0,1);o[sira==r]=h*float(eio(x))
  return o
def kare(t):
  o=kay(t);z=desen(U-o,V)*isik;k=min(1,max(0,(t-.1)/.2));z=f*(1-k*zem)+z*(k*zem)
  s=16*np.sin(np.clip((t-.3)/2.1,0,1)*np.pi*2)*np.clip((2.6-t)/.4,0,1);A=np.float32([[1,.012*s/16,s],[0,1,0]]) # teyze hafifçe savrulur
  a=cv2.warpAffine(fga,A,(Wd,H),borderMode=cv2.BORDER_REPLICATE)[...,None];b=cv2.warpAffine(f,A,(Wd,H),borderMode=cv2.BORDER_REPLICATE)
  arka=np.where(fga[...,None]>.02,desen(U-o,V)*isik,z);return np.clip((arka*(1-a)+b*a)*255,0,255).astype(np.uint8)
if len(sys.argv)>1:
  c=[cv2.resize(kare(t),(432,768)) for t in(0,.7,1.1,1.5,2.7)];cv2.imwrite(O+"/on.jpg",np.hstack(c))
else:
  p=subprocess.Popen(f"ffmpeg -y -v error -f rawvideo -pix_fmt bgr24 -s {Wd}x{H} -r {FPS} -i - -c:v libx264 -crf 13 -preset veryfast -pix_fmt yuv420p {O}/fayans.mp4".split(),stdin=subprocess.PIPE)
  for i in range(T):p.stdin.write(kare(i/FPS).tobytes())
  p.stdin.close();p.wait();print("bitti",T)
