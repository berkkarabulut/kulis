"""Buğulu cam: gece şehri, buğu, parmakla yazı, akan damlalar (OpenCV)"""
import cv2,numpy as np,skia,math
W,H=1080,1920;r=np.random.default_rng(6);O='/tmp/h/o/'
im=np.zeros((H,W,3),np.float32);yy=np.linspace(0,1,H)[:,None,None];im[:]=np.array([.085,.045,.03])*(1-yy)+np.array([.05,.04,.07])*yy
def bok(n,y0,y1,r0,r1,g):
  L=np.zeros((H,W,3),np.float32)
  for _ in range(n):
    c=[(.10,.42,1),(.12,.62,1),(.20,.22,1),(.85,.65,.45),(.25,.80,1)][r.integers(5)];x,y=r.integers(-40,W+40),int(np.clip(r.normal((y0+y1)/2,(y1-y0)/4),y0,y1));R=int(r.integers(r0,r1));D=np.zeros((H,W),np.float32);cv2.circle(D,(int(x),y),R,1,-1,cv2.LINE_AA);cv2.circle(D,(int(x),y),R,1.5,3,cv2.LINE_AA);L+=D[...,None]*np.array(c,np.float32)*g*r.uniform(.4,1)
  return cv2.GaussianBlur(L,(0,0),2)
im+=bok(46,250,1500,26,74,.34)+bok(40,900,1700,40,95,.26)
bug=cv2.GaussianBlur(im,(0,0),46)*1.25+np.array([.27,.235,.215]);ince=cv2.resize(r.standard_normal((H//2,W//2)).astype(np.float32),(W,H));bug*=1+.05*cv2.GaussianBlur(ince,(0,0),1.2)[...,None];bug*=(1+.10*cv2.resize(r.standard_normal((24,14)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC))[...,None]
# parmak yazısı
import glob,subprocess
k=glob.glob('/tmp/h/f/fontsource-caveat-*/package/files')[0]
s=skia.Surface(W,H);c=s.getCanvas()
def el(m,y,sz,rot):
  # Caveat latin + latin-ext: eksik harf öbür dosyadan
  T=[skia.Typeface.MakeFromFile(f) for f in F];fo=[skia.Font(t,sz) for t in T];wid=0;P=[]
  for ch in m:
    f=next((q for q,t in zip(fo,T) if t.unicharToGlyph(ord(ch))),fo[0]);w=f.measureText(ch);P.append((ch,f,wid));wid+=w
  c.save();c.translate(540,y);c.rotate(rot);p=skia.Paint(AntiAlias=True,Color=skia.ColorWHITE,Style=skia.Paint.kStrokeAndFill_Style,StrokeWidth=3,StrokeJoin=skia.Paint.kRound_Join);[c.drawString(ch,x-wid/2,0,f,p) for ch,f,x in P];c.restore()
F=[]
for a in('latin','latin-ext'):
  from fontTools.ttLib import TTFont
  t=TTFont(f'{k}/caveat-{a}-700-normal.woff2');t.flavor=None;t.save(f'/tmp/h/cv-{a}.ttf');F.append(f'/tmp/h/cv-{a}.ttf')
el('Cama yazdığın',620,196,-3);el('silinir.',830,240,-3)
m=np.array(s.makeImageSnapshot().toarray())[...,3].astype(np.float32)/255
# yazının alt ucundan akan damlalar
dr=np.zeros((H,W),np.float32);ys,xs=np.where(m>.5)
for i in range(9):
  x=int(r.choice(xs[(xs<600)|(xs>800)]));col=ys[xs==x];y=int(col.max());L=int(r.integers(60,330));xx=x
  for j in range(L):xx+=r.normal(0,.35);cv2.circle(dr,(int(xx),y+j),int(4+2*math.sin(j*.05)),1,-1,cv2.LINE_AA)
  cv2.circle(dr,(int(xx),y+L),10,1,-1,cv2.LINE_AA)
for i in range(14):
  x=int(r.integers(0,W));y=int(r.integers(0,1500));xx=x
  for j in range(int(r.integers(100,520))):xx+=r.normal(0,.5);cv2.circle(dr,(int(xx),y+j),4,1,-1,cv2.LINE_AA) if y+j<H else None
kn=np.clip(cv2.GaussianBlur(np.maximum(m,dr),(0,0),1.6)*1.1,0,1);net=cv2.GaussianBlur(im,(0,0),5)*.62
kir=np.clip(cv2.GaussianBlur(kn,(0,0),5)-kn,0,1)   # kenarda biriken su
out=bug*(1-kn[...,None])+net*kn[...,None]+kir[...,None]*.16
# damlacıklar
for i in range(1500):
  x,y=int(r.integers(0,W)),int(r.integers(0,H));R=float(r.gamma(1.5,1.6)+1)
  if m[y,x]>.3 or R>11:continue
  a=int(R)+3;y0,y1,x0,x1=max(0,y-a),min(H,y+a),max(0,x-a),min(W,x+a);Y,X=np.mgrid[y0:y1,x0:x1];dd=np.sqrt((X-x)**2+((Y-y)/1.1)**2)/R;al=np.clip((1-dd)*R,0,1)[...,None];sh=((Y-y)/R)[...,None];base=bug[y0:y1,x0:x1];out[y0:y1,x0:x1]=out[y0:y1,x0:x1]*(1-al*.55)+(base*(.55+.55*sh)+.02)*al*.55;cv2.circle(out,(int(x-R*.3),int(y-R*.4)),max(1,int(R*.18)),(.75,.7,.68),-1,cv2.LINE_AA) if R>4 else None
g=np.linspace(0,1,H)[:,None,None];out*=1-.80*np.clip((g-.50)/.14,0,1);out=np.clip(out,0,1)**(1/1.45);cv2.imwrite(O+'05-4-cam-z.png',(out*255).astype(np.uint8))
