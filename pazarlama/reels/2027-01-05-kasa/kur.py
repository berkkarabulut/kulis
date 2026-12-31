import sys;sys.path.insert(0,'/home/claude/kulis/pazarlama/reels/ortak')
import skiaort as so
from skiaort import *
from zaman import *
O='/home/claude/is/kasa/';A={k:im(O+k+'.png') for k in 'on arka cark surgu govde_on govde_arka kafa_on kafa_arka'.split()}
SK=600/A['govde_on'].width()  # deneme çizimleri küçük olabilir
rng=random.Random(5)
def koy(c,ad,x,y,g,rot=0,ton=None,a=1,cx=.5,cy=.5,ayna=False):  # g: istenen piksel genişliği
  i=A[ad];s=g/i.width();p=skia.Paint(AntiAlias=True,Alphaf=a)
  if ton:p.setColorFilter(skia.ColorFilters.Blend(C(*ton).toColor(),skia.BlendMode.kModulate))
  c.save();c.translate(x,y);c.rotate(rot);c.scale(-s if ayna else s,s);c.drawImage(i,-i.width()*cx,-i.height()*cy,SO,p);c.restore()
def mektup(c,x,y,s,rot=0,acik=False):
  c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);p=P(C(250,240,222));p.setImageFilter(GOL(12,8,.45))
  if acik:
    c.drawRect(skia.Rect.MakeXYWH(-105,-80,210,160),p);[c.drawRoundRect(skia.Rect.MakeXYWH(-80,-54+i*26,160-(i%3)*30,7),3,3,P(C(120,90,96))) for i in range(5)];c.drawRect(skia.Rect.MakeXYWH(-105,-3,210,2),P(C(200,184,160)))
  else:
    c.drawRect(skia.Rect.MakeXYWH(-120,-78,240,156),p);q=skia.Path();q.moveTo(-120,-78);q.lineTo(0,18);q.lineTo(120,-78);c.drawPath(q,P(C(206,186,158),Style=skia.Paint.kStroke_Style,StrokeWidth=4));c.drawCircle(0,12,26,P(C(190,44,40)));yazi(c,'SIR',0,20,FG7,22,P(C(255,226,206)))
  c.restore()
def bub(k):return max([0]+[abs(math.sin((T_-a)/.15*math.pi)) for a,b,q,m,h in SZ if q==k and a<T_<a+.15*h])
def guv(c,x,y,g,on,t,i,ton=None,bak=(0,0),sas=0,goz=False):
  """y ayak hizası, g gövde görseli genişliği"""
  k=g/600;nef=math.sin(t*2.1+i*1.7);kn=bub(str(i)) if i else bub('o')
  c.save();c.translate(x,y);r=skia.Paint(Color4f=C(0,0,0,.42),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,18*k));c.drawOval(skia.Rect.MakeXYWH(-190*k,-22*k,380*k,50*k),r)
  zi=-26*k*kn if not on else 0;c.translate(0,zi);c.scale(1,1+.008*nef);koy(c,'govde_on' if on else 'govde_arka',0,-300*k,g,0,ton)
  hy=-300*k-(.55+.50)*300*k-4*nef*k-10*kn*k;hr=5*math.sin(t*.9+i*2)*(0 if on and sas else 1)
  c.translate(0,hy);c.rotate(hr);koy(c,'kafa_on' if on else 'kafa_arka',0,0,420*k,0,ton)
  if on:
    s=300*k;ac=1.25 if sas else 1;kp=(max([0]+[max(0,1-abs(((t+i*.7)%3.1)-1.5)/.08)]) if not sas else 0)
    for u in(-1,1):
      ex,ey=u*.155*s,-.07*s;w,h=.105*s*ac,.115*s*ac*(1-.95*kp);c.drawOval(skia.Rect.MakeXYWH(ex-w,ey-h,2*w,2*h),P(C(255,250,240)));
      if kp<.6:c.drawOval(skia.Rect.MakeXYWH(ex-w*.74+bak[0]*w*.3,ey-h*.74+bak[1]*h*.3,1.48*w,1.48*h),P(C(236,112,36)));m=.42 if sas else .52;c.drawCircle(ex+bak[0]*w*.34,ey+bak[1]*h*.34,w*m,P(C(24,16,20)));c.drawCircle(ex+bak[0]*w*.34-w*.16,ey+bak[1]*h*.34-w*.18,w*.15,P(C(255,255,255)))
      if goz:c.drawCircle(ex,ey,.150*s,P(C(230,180,90),Style=skia.Paint.kStroke_Style,StrokeWidth=.022*s))
    if goz:c.drawLine(-.02*s,-.07*s,.02*s,-.07*s,P(C(230,180,90),StrokeWidth=.022*s))
    if kn>.2:c.drawOval(skia.Rect.MakeXYWH(-.05*s,.155*s,.10*s,.09*s*kn),P(C(120,30,34)))
  c.restore()
ON_=[(-1,.95),(1,.95),(-1,-1.25),(1,-1.25)]
def on(c,t):
  ge=t>=K2;z=1.0+.05*ss(0,11,t) if not ge else 1.05+.03*ss(K2,J,t);sar=sum(math.exp(-(t-k)*12)*math.sin((t-k)*95)*7 for k in KL if t>k);c.save();c.translate(540,1000+sar);c.scale(z,z);c.translate(-540,-1000)
  i=A['on'];c.drawImageRect(i,skia.Rect.MakeXYWH(-60,-90,1200,2100),SO)
  for n,((sx,zz),k) in enumerate(zip(ON_,KL)):
    q=ss(k-.18,k,t);x,y=540+sx*(2.36*200-58*q*1.0),960-zz*200
    c.save();c.clipRect(skia.Rect.MakeXYWH(0,y-60,1080,120));koy(c,'surgu',540+sx*(420-95*q),y,520*.72,0,ayna=sx>0);c.restore()
    ly=y-92;yan=t>k;ti=(.55+.45*math.sin(t*26)) if ge and 24.3<t<25.7 else 1;col=(70,235,120) if yan else (240,60,44);lx=540+sx*455
    c.drawCircle(lx,ly,15,P(C(20,20,24)));c.drawCircle(lx,ly,11,P(C(*col)));g=skia.Paint(Color4f=C(*col,.55*ti),MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle,22),BlendMode=skia.BlendMode.kPlus);c.drawCircle(lx,ly,24,g)
  ac=sum(72*ss(k-.35,k+.25,t) for k in KL)+288*ss(7.9,9.0,t);koy(c,'cark',540,990,520,ac)
  if MK[0]-.6<t<MK[1]:
    q=ss(MK[0]-.6,MK[0]+.2,t);u=ss(MK[0]+.35,MK[1],t);y=1500-(1500-880)*q-190*u;c.save();c.clipRect(skia.Rect.MakeXYWH(0,762,1080,1400));mektup(c,540,y,1.0+.04*math.sin(t*3)*(1-u),6*math.sin(t*2.6)*(1-u));c.restore()
  c.restore()
  if ge and t>25.3:  # tüy
    u=(t-25.3);x=640+150*math.sin(u*1.9);y=-40+u*330;c.save();c.translate(x,y);c.rotate(38*math.cos(u*1.9)+60);p=P(C(196,204,222));p.setImageFilter(GOL(14,12,.5));q=skia.Path();q.moveTo(0,-95);q.cubicTo(46,-50,40,40,4,84);q.cubicTo(-38,40,-42,-46,0,-95);c.drawPath(q,p);c.drawLine(0,-88,3,112,P(C(120,128,150),StrokeWidth=4));[c.drawLine(1,-50+j*26,(24 if j%2 else -24),-66+j*26,P(C(150,158,180),StrokeWidth=2.5)) for j in range(5)];c.restore()
MS=[(rng.uniform(-1,1),rng.uniform(.6,1),rng.uniform(0,6)) for _ in range(26)]
def arka(c,t):
  z=1.0+.05*ss(K1,K2,t);c.save();c.translate(540,1100);c.scale(z,z);c.translate(-540,-1100);i=A['arka'];c.drawImageRect(i,skia.Rect.MakeWH(1080,1920),SO);d=t>DON
  don=lambda k:t>DON+k*.09
  guv(c,540,1288,330,True,t if not d else DON,0,None,(0,1) if (not d and (13<t<15.4 or 17.5<t<19)) else (0,0),d,True);mektup(c,540,1172+4*math.sin(t*2),.92,2*math.sin(t*1.3),True)
  for w in(-1,1):koy(c,'govde_on',540,1115,1,0,a=0)
  guv(c,212,1560,380,don(1),t,1,(236,226,232),(0,0),1)
  x,y=868,1560
  if t>KUZ:u=ss(KUZ,KUZ+.8,t);guv(c,x+260*(1-u),y-520*(1-u)**1.4,380,don(3),t,4,(255,224,196),(0,0),1)
  for n,(x,tn) in enumerate(((95,(214,222,240)),(545,(255,255,255)),(1000,(228,214,222)))):guv(c,x,1905,500,don((2,0,4)[n]),t,(3,2,5)[n],tn,(0,0),1)
  # mısır
  c.save();c.translate(312,1640);p=P(C(240,236,226));p.setImageFilter(GOL(14,8,.5));q=skia.Path();q.moveTo(-62,-70);q.lineTo(62,-70);q.lineTo(46,80);q.lineTo(-46,80);q.close();c.save();c.drawPath(q,p);c.clipPath(q,True);[c.drawRect(skia.Rect.MakeXYWH(-62+k*41,-80,21,170),P(C(206,44,40))) for k in range(3)];c.restore()
  for k in range(11):c.drawCircle(-52+k*10.4,-74-7*(k%3),12,P(C(255,238,190) if k%2 else C(255,224,150)))
  for a,b,f in MS:
    u=t-15.65-f*.02
    if 0<u<1.3:c.drawCircle(a*230*u*1.3,-80-b*980*u+640*u*u,10,P(C(255,236,180)))
  c.restore();vg=skia.Paint(Shader=skia.GradientShader.MakeRadial(skia.Point(540,900),1250,[C(0,0,0,0).toColor(),C(0,0,0,0).toColor(),C(2,2,8,.8).toColor()],[0,.45,1]));c.drawPaint(vg);c.restore()
def kare(t):
  global T_;T_=t;s=skia.Surface(W,H);c=s.getCanvas();ar=K1<=t<K2;(arka if ar else on)(c,t)
  if not ar:c.drawPaint(skia.Paint(Shader=skia.GradientShader.MakeRadial(skia.Point(540,960),1250,[C(0,0,0,0).toColor(),C(0,0,0,0).toColor(),C(2,3,10,.72).toColor()],[0,.45,1])))
  YR=dict(k=(540,1470,540,1),d=(540,610,540,1),o=(540,735,540,1),x=(540,545,540,-1));YR.update({'1':(255,1010,215,1),'2':(545,1140,545,1),'4':(700,1040,860,1)})
  for a,b,k,m,h in SZ:balon(c,m,*YR[k],t,a,b)
  return kapanis(np.array(s.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType))[...,:3].astype(np.float32),t,J,JNG,BIT,['“Kimseye söylemem”','diyene değil,'],['Kulis’e yaz.'])
if __name__=='__main__':calis(kare,O,BIT)
