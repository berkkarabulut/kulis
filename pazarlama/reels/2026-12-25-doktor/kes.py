# Kesilmiş kafa fotoğrafları (bulvar gazetesi ve haber ekranı için). python3 kes.py
import cv2,numpy as np
F="foto/";O="/tmp/d/"
def kes(ad,fg,sure,cik,bg=()):
  im=cv2.imread(F+ad);H,W=im.shape[:2];m=np.full((H,W),cv2.GC_BGD,np.uint8)
  cv2.fillPoly(m,[np.int32(fg)],cv2.GC_PR_FGD)
  for s in sure:cv2.fillPoly(m,[np.int32(s)],cv2.GC_FGD)
  for s in bg:cv2.fillPoly(m,[np.int32(s)],cv2.GC_BGD)
  cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_MASK)
  a=((m==1)|(m==3)).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(a);a=(l==1+np.argmax(s[1:,4])).astype(np.uint8)
  c,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);a=np.zeros_like(a);cv2.drawContours(a,c,-1,1,-1)
  a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((9,9)));a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3)))*255,(0,0),1.6)
  o=np.dstack([im,a]);y,x=np.where(a>20);cv2.imwrite(O+cik,o[y.min():y.max()+1,x.min():x.max()+1]);print(cik,o.shape)
kes("studyo.jpg",[[300,1919],[20,1400],[215,1100],[270,900],[290,600],[540,580],[740,640],[830,1000],[960,1150],[1020,1500],[1000,1919]],
 [[[430,760],[560,680],[700,760],[720,1000],[640,1130],[450,1080]],[[250,1250],[480,1200],[700,1200],[850,1300],[880,1700],[200,1700]]],"k-teyze.png")
kes("mutfak.jpg",[[60,1919],[60,1500],[200,1160],[290,1000],[300,640],[520,570],[740,640],[800,900],[830,1090],[1010,1250],[1020,1919]],
 [[[430,760],[540,680],[680,740],[700,1000],[560,1130],[430,1000]],[[180,1300],[450,1200],[750,1180],[900,1350],[900,1800],[180,1800]]],"k-teyze2.png")
kes("doktor.jpg",[[0,1919],[0,1300],[330,960],[140,560],[170,300],[420,130],[700,190],[790,420],[800,720],[1079,1000],[1079,1919]],
 [[[320,420],[600,330],[720,520],[690,900],[500,1000],[330,800]],[[200,1400],[450,1100],[850,1100],[1000,1400],[1000,1800],[200,1800]]],"k-doktor.png")
s=[cv2.imread(O+f,-1) for f in("k-teyze.png","k-teyze2.png","k-doktor.png")];c=[]
for a in s:
  a=cv2.resize(a,(int(a.shape[1]*700/a.shape[0]),700));k=a[...,3:]/255.;c.append((a[...,:3]*k+np.float32([60,220,255])*(1-k)).astype(np.uint8))
cv2.imwrite(O+"kes.jpg",np.hstack(c))
