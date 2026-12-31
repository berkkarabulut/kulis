"""Eşyaya yüz çizer (Adı Merve'den genelleştirildi). ciz(f, y, M, ...) f: BGR float kare, y: yüz ölçüleri, M: 2x3 dönüşüm"""
import cv2,numpy as np,math
def ciz(f,y,M,b=(0,0),k=0.,s=0.,ag='duz',konus=0.,ten=(120,120,120),isk=(1,1,1),kas_renk=None,kas_kal=8,kas_hep=False,iris=(30,46,78),goz=(228,240,248)):
  """y: c göz ortası, dx, rx, ry, ag ağız noktası. b bakış, k kapak 0-1, s kaş (+çatık, -üzgün)"""
  H,W=f.shape[:2];ten=np.array(ten,np.float32);isk=np.array(isk,np.float32);ol=math.hypot(M[0,0],M[1,0]);S=3 if y['rx']*ol<60 else 2;R=int(y['rx']*ol*3.8+y['dx']*ol*.6);mx,my=y['c'];C=(M[0,0]*mx+M[0,1]*my+M[0,2],M[1,0]*mx+M[1,1]*my+M[1,2])
  x0,y0,x1,y1=int(C[0]-R),int(C[1]-R*.95),int(C[0]+R),int(C[1]+R*1.15);X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(W,x1),min(H,y1)
  if X1-X0<8 or Y1-Y0<8:return
  h_,w_=Y1-Y0,X1-X0;big=cv2.resize(f[Y0:Y1,X0:X1],(w_*S,h_*S),interpolation=cv2.INTER_CUBIC)
  T=lambda p:tuple(int(round(v)) for v in((M[0,0]*p[0]+M[0,1]*p[1]+M[0,2]-X0)*S,(M[1,0]*p[0]+M[1,1]*p[1]+M[1,2]-Y0)*S));Q=S*ol
  ac=math.degrees(math.atan2(M[1,0],M[0,0]));koyu=np.array([14,14,22],np.float32)*max(.4,isk.max());I=lambda v:max(1,int(v));tp=lambda a:tuple(map(float,a));an=lambda:np.zeros(big.shape[:2],np.uint8)
  for g in(-1,1):
    cx,cy=y['c'][0]+g*y['dx'],y['c'][1];rx,ry=y['rx'],y['ry'];c=T((cx,cy));go=an();cv2.ellipse(go,(c[0],c[1]+int(.07*ry*Q)),(I(rx*1.10*Q),I(ry*1.10*Q)),ac,0,360,255,-1,cv2.LINE_AA);gg=cv2.GaussianBlur(go,(0,0),max(1,.10*rx*Q))[...,None].astype(np.float32)/255*.42;big[:]=big*(1-gg)+ten*.22*gg
    if k>=.93:cv2.ellipse(big,T((cx,cy+ry*.1)),(I(rx*Q*.85),I(ry*Q*.32)),ac,15,165,tp(koyu*.6+ten*.2),I(.13*rx*Q),cv2.LINE_AA)
    else:
      m=an();cv2.ellipse(m,c,(I(rx*Q),I(ry*Q)),ac,0,360,255,-1,cv2.LINE_AA);ey=np.empty_like(big);ey[:]=np.array(goz,np.float32)*isk;yk=(np.arange(h_*S)-c[1])/(ry*Q);xk=(np.arange(w_*S)-c[0])/(rx*Q);sh=1-.30*np.clip(-yk,0,1)[:,None]**1.5-.16*np.clip(np.hypot(yk[:,None],xk[None]),0,1)**4;ey*=sh[...,None].astype(np.float32)
      p=T((cx+b[0]*rx*.40,cy+b[1]*ry*.42));pr=rx*.62*Q;cv2.circle(ey,p,I(pr),tp(np.array(iris,np.float32)*isk),-1,cv2.LINE_AA);cv2.circle(ey,p,I(pr*.74),(10.,12.,18.),-1,cv2.LINE_AA);v=float(252*max(.6,isk.max()));cv2.circle(ey,(p[0]-int(pr*.34),p[1]-int(pr*.40)),I(pr*.27),(v,)*3,-1,cv2.LINE_AA);cv2.circle(ey,(p[0]+int(pr*.36),p[1]+int(pr*.36)),I(pr*.12),(v*.6,)*3,-1,cv2.LINE_AA)
      if k>.02:ly=c[1]-ry*Q+2*ry*Q*k;yy=np.arange(h_*S)[:,None];xx=np.arange(w_*S)[None];eg=math.tan(math.radians(ac))-g*.30*s;kb=(xx-c[0])*eg-.12*ry*Q*(1-((xx-c[0])/(rx*Q))**2);lm=np.clip((ly+kb-yy)/1.5+.5,0,1)[...,None].astype(np.float32);ln=np.clip(1-np.abs(ly+kb-yy)/(.06*rx*Q+1),0,1)[...,None].astype(np.float32);ey=ey*(1-lm)+ten*.95*lm;ey=ey*(1-ln)+ten*.35*ln
      m=m[...,None].astype(np.float32)/255;big[:]=big*(1-m)+ey*m
    if kas_hep or abs(s)>.15:
      yk=cy-ry*1.42+k*ry*.25;ic=T((cx-g*rx*.80,yk+s*ry*.32));di=T((cx+g*rx*.98,yk-s*ry*.20+ry*.07));o_=T((cx,yk-ry*.16+s*ry*.05));rk=ten*.32 if kas_renk is None else np.array(kas_renk,np.float32)*isk
      cv2.polylines(big,[np.array([[(1-a)**2*ic[i]+2*a*(1-a)*o_[i]+a*a*di[i] for i in(0,1)] for a in np.linspace(0,1,18)],np.int32)],False,tp(rk),I(kas_kal*Q),cv2.LINE_AA)
  a=T(y['ag']);w=y.get('aw',y['rx']*.72);q=y['rx']/40;kr=tp(koyu);kl=I(5.5*q*Q)
  if konus>.12 or ag=='o':
    kk=konus if konus>.12 else .55;cv2.ellipse(big,a,(I(w*Q*(.95-.2*kk)),I((5+17*kk)*q*Q)),ac,0,360,tp(np.array([22,16,60],np.float32)*isk),-1,cv2.LINE_AA)
    if kk>.4:cv2.ellipse(big,(a[0],a[1]+int((5+17*kk)*q*Q*.55)),(I(w*Q*.52),I(6.5*kk*q*Q)),ac,0,360,tp(np.array([96,92,214],np.float32)*isk),-1,cv2.LINE_AA)
  elif ag=='gul':cv2.ellipse(big,(a[0],a[1]-I(10*q*Q)),(I(w*Q*1.15),I(17*q*Q)),ac,15,165,kr,kl,cv2.LINE_AA)
  elif ag=='uz':cv2.ellipse(big,(a[0],a[1]+I(9*q*Q)),(I(w*Q*.9),I(10*q*Q)),ac,200,340,kr,kl,cv2.LINE_AA)
  elif ag!='yok':cv2.line(big,T((y['ag'][0]-w*.75,y['ag'][1])),T((y['ag'][0]+w*.75,y['ag'][1])),kr,kl,cv2.LINE_AA)
  f[Y0:Y1,X0:X1]=cv2.resize(big,(w_,h_),interpolation=cv2.INTER_AREA)
