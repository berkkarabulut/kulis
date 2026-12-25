# Dudak oynatma aracı arkadaki seyirciyi donuk bırakıyor. Kling'le hareketlendirilen seyirciyi konuşanın arkasına oturtur.
# python3 seyirci.py teyze.mp4 cikis.mp4
import cv2,numpy as np,subprocess,sys
K=sys.argv[1];O=sys.argv[2];X0,Y0,X1,Y1=620,440,1080,1240
def oku(p):
  c=cv2.VideoCapture(p);r=[]
  while 1:
    o,f=c.read()
    if not o:break
    r.append(f)
  return r
F=oku(K);S=oku('/tmp/k/seyirci.mp4')
EK=float(sys.argv[3]) if len(sys.argv)>3 else 0  # konuşma bitince sessiz bekleme (sn): son kareler yavaşça gidip gelir
if EK:
  son=len(F)-1;g=[]
  for k in range(int(EK*25)):
    u=son-4.5*(1-np.cos(k/25*2*np.pi/1.9));a=int(u);v=u-a
    if a>=son:g.append(F[son].copy());continue
    fl=cv2.DISOpticalFlow_create(1).calc(cv2.cvtColor(F[a],6),cv2.cvtColor(F[a+1],6),None);hh,ww=fl.shape[:2];q,w2=np.meshgrid(np.arange(ww,dtype=np.float32),np.arange(hh,dtype=np.float32))
    v=np.float32(v);A1=cv2.remap(F[a],q-fl[...,0]*v,w2-fl[...,1]*v,1,borderMode=cv2.BORDER_REPLICATE);B1=cv2.remap(F[a+1],q+fl[...,0]*(1-v),w2+fl[...,1]*(1-v),1,borderMode=cv2.BORDER_REPLICATE);g.append(cv2.addWeighted(A1,float(1-v),B1,float(v),0))
  F+=g
n=len(F);W=X1-X0;H=Y1-Y0
plate=[cv2.resize(s[2:510,2:289],(W,H),interpolation=cv2.INTER_CUBIC) for s in S]
def pl(i):
  u=min(len(plate)-1.001,i/(n-1)*(len(plate)-1.01));a=int(u);k=u-a;return cv2.addWeighted(plate[a],1-k,plate[a+1],k,0)
# bölge ağırlığı: kenarlarda yumuşak geçiş
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
B=ss(20,95,xx)*ss(0,60,yy)*(1-ss(H-90,H-20,yy))
# ilk maske
im=F[0];m=np.full(im.shape[:2],cv2.GC_BGD,np.uint8)
cv2.fillPoly(m,[np.int32([[300,1919],[20,1400],[215,1100],[270,900],[290,600],[540,560],[760,620],[850,1000],[980,1130],[1040,1500],[1000,1919]])],cv2.GC_PR_FGD)
for s in ([[430,760],[560,680],[700,760],[720,1000],[640,1130],[450,1080]],[[250,1250],[480,1200],[700,1200],[850,1300],[880,1700],[200,1700]]):cv2.fillPoly(m,[np.int32(s)],cv2.GC_FGD)
cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),7,cv2.GC_INIT_WITH_MASK)
def tek(a):
  a=a.astype(np.uint8);k,l,s,_=cv2.connectedComponentsWithStats(a);a=(l==1+np.argmax(s[1:,4])).astype(np.uint8)
  c,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);o=np.zeros_like(a);cv2.drawContours(o,c,-1,1,-1);return cv2.morphologyEx(o,cv2.MORPH_OPEN,np.ones((7,7)))
M=tek((m&1)==1)
# çalışma alanı: teyzenin sağ yanı
wx,wy,wX,wY=360,520,1080,1320
dis=cv2.DISOpticalFlow_create(1);prev=cv2.cvtColor(F[0][wy:wY,wx:wX],6);mk=M[wy:wY,wx:wX].copy()
gx,gy=np.meshgrid(np.arange(wX-wx,dtype=np.float32),np.arange(wY-wy,dtype=np.float32))
ff=subprocess.Popen(f'ffmpeg -y -v error -f rawvideo -pix_fmt bgr24 -s 1080x1920 -r 25 -i - -i {K} -map 0:v -map 1:a -c:v libx264 -crf 12 -preset fast -pix_fmt yuv420p -c:a aac -b:a 192k {O}'.split(),stdin=subprocess.PIPE)
for i,f in enumerate(F):
  c=f[wy:wY,wx:wX];g=cv2.cvtColor(c,6)
  if i:
    fl=dis.calc(g,prev,None);mk=cv2.remap(mk,gx+fl[...,0],gy+fl[...,1],cv2.INTER_NEAREST)
  prev=g
  q=np.where(mk>0,cv2.GC_PR_FGD,cv2.GC_PR_BGD).astype(np.uint8);q[cv2.erode(mk,np.ones((25,25)),borderValue=1)>0]=cv2.GC_FGD;q[cv2.dilate(mk,np.ones((25,25)))==0]=cv2.GC_BGD
  h=cv2.resize(c,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);qh=cv2.resize(q,(h.shape[1],h.shape[0]),interpolation=cv2.INTER_NEAREST)
  cv2.grabCut(h,qh,None,np.zeros((1,65)),np.zeros((1,65)),2,cv2.GC_INIT_WITH_MASK)
  mk=tek(cv2.resize(((qh&1)==1).astype(np.uint8)*255,(c.shape[1],c.shape[0]),interpolation=cv2.INTER_LINEAR)>127)
  A=cv2.ximgproc.guidedFilter(g,(cv2.dilate(mk,np.ones((3,3)))*255).astype(np.float32),7,60) if hasattr(cv2,'ximgproc') else mk*255.
  A=np.clip((A/255-.08)/.84,0,1)
  al=np.zeros((1920,1080),np.float32);al[wy:wY,wx:wX]=A;al=al[Y0:Y1,X0:X1]
  w=(B*(1-al))[...,None];r=f[Y0:Y1,X0:X1].astype(np.float32);f[Y0:Y1,X0:X1]=np.clip(r*(1-w)+pl(i).astype(np.float32)*w,0,255).astype(np.uint8)
  ff.stdin.write(f.tobytes())
ff.stdin.close();ff.wait();print('tamam',n)
