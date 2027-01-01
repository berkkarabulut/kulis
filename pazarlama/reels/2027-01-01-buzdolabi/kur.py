import sys;sys.path.insert(0,'/home/claude/is/ortak')
from skiaort import *
from zaman import *
O='/home/claude/is/dolap/';A={k:im(O+k+'.png') for k in 'limon tencere yumurta pizza dolu pizzali'.split()}
U=337.5;px=lambda x:540+x*U;py=lambda z:960-(z-1.096)*U
# k: merkez x, taban z, yüz ortası z, göz boyu, göz aralığı, ten, tepe z
Y=dict(l=(-1.15,.02,.55,44,46,(226,160,28),1.05),t=(-.18,0,.42,56,66,(150,18,20),1.13),y=(.84,0,.62,42,42,(206,150,112),1.03),p=(.12,1.12,1.36,42,62,(190,136,86),1.73));AD=dict(l='limon',t='tencere',y='yumurta',p='pizza')
def karan(t):
  v=0.
  for a,b in ISIK:v=max(v,ss(a,a+.26,t)*(1-ss(b,b+.26,t)))
  return v
def bub(k,t):return max([0]+[abs(math.sin((t-a)/.16*math.pi)) for a,b,q,m,h in SZ if q==k and a<t<a+.16*h])
def hal(k,t):
  z=dict(bx=0,by=0,kas=0,agz='gul',kap=.04);D=karan(t)>.5
  kon=[q for a,b,q,m,h in SZ if a-.1<t<b+.15 and q!='i'];K=kon[0] if kon else None
  X=dict(l=-1.15,t=-.18,y=.84,p=.12);bak=lambda q:dict(bx=max(-1,min(1,(X[q]-X[k])*1.3)),by=(-.9 if q=='p' else (.9 if k=='p' else 0)))
  if t<1.5:z.update(kas=-.7,agz='o' if k!='l' else 'gul',kap=0,bx=0)
  elif t<3.0:z.update(agz='sirit',kas=-.5,kap=.0)
  elif t<3.9:z.update(agz='sirit' if t<3.5 else 'duz',kas=-.8,kap=0)
  elif t<5.0:z.update(agz='uz',kas=-.3 if k!='t' else .7,kap=.15)
  elif t<8.4:
    z.update(agz='uz' if k!='l' else 'duz',kas=dict(t=1.,y=-.6,l=.1)[k] if k!='p' else 0,kap=dict(t=.12,y=.05,l=.42)[k] if k!='p' else 0)
    if K and K!=k:z.update(**bak(K))
  elif t<12.1:
    z.update(agz='sirit' if t>9.9 else 'o',kas=-.8,kap=0)
    if 9.9<t<10.25 or t>11.7:z.update(bx=.0)
    if t>10.3:z.update(agz='duz' if k!='t' else 'sirit')
  elif t<15.2:
    z.update(agz='duz' if k!='y' else 'uz',kas=dict(l=.3,t=.5,y=.8).get(k,0),kap=.18)
    if K and K!=k:z.update(**bak(K))
  elif t<18.05:z.update(bx=1,by=-.5,kas=-.7,agz='o' if t<15.8 else 'duz',kap=0)
  elif t<19.0:z.update(bx=1 if t<18.5 else .5,by=-1,kas=-1,agz='o',kap=0)
  elif t<21.0:z.update(**bak('p'));z.update(kas=.1 if t<20 else .9,agz='duz' if t<20 else 'uz',kap=.1)
  elif t<23.3:z.update(**bak('p'));z.update(kas=1.1,agz='uz',kap=.16)
  else:z.update(**bak('p'));z.update(kas=1.2,agz='duz' if t<25 else 'gul',kap=.28)
  if k=='p':
    z=dict(bx=0,by=0,kas=-.3,agz='gul',kap=.05)
    if 21<t<23.3:z.update(by=1,bx=-.4,agz='duz' if t>21.8 else 'gul',kas=-.6)
    if t>=23.3:z.update(bx=-1 if t<24.5 else (1 if t<25 else 0),by=.9,kas=-1.1,agz='o',kap=0)
  if k=='t' and 5.2<t<6.5:z.update(bx=0,kas=1.1,kap=0)
  kp=max(0,1-abs(((t+ord(k)*.47)%2.9)-1.4)/.085)
  if not 10.2<t<12.0 and t>1.4:z['kap']=max(z['kap'],kp)
  return z
def yuz(c,k,t,g):
  """g: karanlık 0-1, gözler karanlıkta parlak kalır"""
  _,_,_,s,ar,ten,_=Y[k];z=hal(k,t);f=1-.74*g;ten=tuple(v*(1-.9*g) for v in ten);ak=C(255*(1-.10*g),252*(1-.06*g),246);w,h=s*.92,s*1.08
  for u in(-1,1):
    c.save();c.translate(u*ar,0);q=skia.Path();q.addOval(skia.Rect.MakeXYWH(-w,-h,2*w,2*h));p=P(ak);p.setImageFilter(GOL(7,5,.35*(1-g)));c.drawPath(q,p);c.save();c.clipPath(q,True)
    X,Y_=z['bx']*w*.40,z['by']*h*.40;iri=dict(l=(70,120,60),t=(96,58,34),y=(50,104,150),p=(110,60,30))[k];c.drawCircle(X,Y_,s*.58,P(C(*[v*(1-.45*g) for v in iri])));c.drawCircle(X,Y_,s*.42,P(C(20,14,18)));c.drawCircle(X-s*.20,Y_-s*.22,s*.16,P(C(255,255,255)));c.drawCircle(X+s*.18,Y_+s*.2,s*.07,P(C(255,255,255,.7)))
    if z['kap']>.02:c.save();c.rotate(-u*z['kas']*13);c.drawRect(skia.Rect.MakeXYWH(-2*w,-2.2*h,4*w,1.2*h+2*h*z['kap']),P(C(*[v*.96 for v in ten])));c.restore()
    c.restore()
    ka=z['kas'];y=-h*1.28+z['kap']*h*.25;kk=P(C(*[v*.42*(1 if g<.5 else 4.5) for v in ten]),Style=skia.Paint.kStroke_Style,StrokeWidth=s*.24,StrokeCap=skia.Paint.kRound_Cap);r=skia.Path();r.moveTo(-u*w*.8,y+s*.36*ka);r.quadTo(0,y-s*.20,u*w*.85,y-s*.22*ka);c.drawPath(r,kk);c.restore()
  my=s*1.75 if k!='p' else s*.55;c.save()
  if k=='p':c.translate(0,s*.25)
  ko=bub(k,t);ag=z['agz'];kc=(C(52,10,16) if k!='p' else C(70,34,18)) if g<.5 else C(150,140,165);hat=P(kc,Style=skia.Paint.kStroke_Style,StrokeWidth=s*.15,StrokeCap=skia.Paint.kRound_Cap)
  kon=any(q==k and a<t<a+.16*h_ for a,b,q,m,h_ in SZ)
  if kon or ag=='o':
    r=ko if kon else .6;a=s*(.50-.08*r);b=s*(.10+.46*r);R=skia.Rect.MakeXYWH(-a,my-b*.6,2*a,2*b*.75);c.save();q=skia.Path();q.addOval(R);c.drawPath(q,P(C(60,12,20)));c.clipPath(q,True);c.drawOval(skia.Rect.MakeXYWH(-a*.7,my+b*.35,a*1.4,b),P(C(222,92,96)));c.restore()
    if g>.5:c.drawOval(R,P(C(150,140,165),Style=skia.Paint.kStroke_Style,StrokeWidth=s*.07))
  elif ag=='sirit':
    a=s*.78;q=skia.Path();q.moveTo(-a,my-s*.18);q.quadTo(0,my+s*.02,a,my-s*.18);q.quadTo(a*.75,my+s*.55,0,my+s*.56);q.quadTo(-a*.75,my+s*.55,-a,my-s*.18);c.drawPath(q,P(C(255,252,246)));c.save();c.clipPath(q,True);[c.drawLine(i*s*.27,my-s*.3,i*s*.27,my+s*.6,P(C(190,170,170),StrokeWidth=s*.035)) for i in range(-3,4)];c.drawLine(-a,my+s*.2,a,my+s*.2,P(C(170,150,150),StrokeWidth=s*.045));c.restore();c.drawPath(q,P(C(52,10,16),Style=skia.Paint.kStroke_Style,StrokeWidth=s*.09))
  elif ag=='gul':c.drawArc(skia.Rect.MakeXYWH(-s*.62,my-s*.52,s*1.24,s*.86),25,130,False,hat)
  elif ag=='uz':c.drawArc(skia.Rect.MakeXYWH(-s*.5,my+s*.02,s,s*.66),208,124,False,hat)
  else:c.drawLine(-s*.36,my+s*.05,s*.36,my+s*.05,hat)
  c.restore()
def poz(k,t):
  """kayma x,y, dönüş, ezilme"""
  x=y=r=0.;y=20. if k=='p' else 0.;e=1+.008*math.sin(t*2.6+ord(k));b=bub(k,t);e+=.035*b
  if k=='p':
    q=min(1,max(0,(t-GIR[0])/(GIR[1]-GIR[0])));q=1-(1-q)**3;x=1500*(1-q);r=-5*(1-q)+3.2*math.exp(-max(0,t-GIR[1])*5)*math.sin(max(0,t-GIR[1])*26)
  if k=='t':
    u=t-18.75
    if u>0:e-=.10*math.exp(-u*4)*math.cos(u*17)+.018*ss(0,.5,u)
    if 5.2<t<5.9 or 21.1<t<21.9:a=5.2 if t<10 else 21.1;x+=7*math.sin((t-a)*58)*math.exp(-(t-a)*3.4)
  if k!='p' and 8.35<t<9.1:y-=34*abs(math.sin((t-8.35)/.32*math.pi))*math.exp(-(t-8.35)*4.5)*(1.2 if k=='y' else .6)
  if k!='p' and t<.5:y-=22*abs(math.sin(t/.25*math.pi))*(1-t/.5)
  if k=='p' and t>GIR[1]:  # tencere ezilince kutu da iner
    u=t-18.75;y+=.97*U*(.10*math.exp(-u*4)*math.cos(u*17)+.018*ss(0,.5,u))
  for a in(4.9,12.35,23.55):  # kapı çarpınca sallanma
    if t>a-.02:r+=(1.4 if k!='p' else .7)*math.exp(-(t-a)*6)*math.sin((t-a)*30)
  return x,y,r,e
def cis(c,k,t,g):
  X,tz,yz,*_=Y[k];x,y,r,e=poz(k,t);bx,by=px(X),py(tz);c.save();c.translate(bx+x,by+y);c.rotate(r);c.scale(1/math.sqrt(e),e);c.translate(-bx,-by);i=A[AD[k]];p=skia.Paint()
  if g>0:m=1-.85*g;p.setColorFilter(skia.ColorFilters.Matrix([m,0,0,0,0, 0,m*(1+.05*g),0,0,.004*g, 0,0,m*(1+.5*g),0,.022*g, 0,0,0,1,0]))
  c.drawImageRect(i,skia.Rect.MakeWH(W,H),SO,p)
  if k=='p':yazi(c,'PİZZA',px(X),py(1.595),FG7,46,P(C(255,238,214,1-.8*g)))
  c.translate(px(X),py(yz));yuz(c,k,t,g);c.restore()
def kare(t):
  s=skia.Surface(W,H);c=s.getCanvas();g=karan(t);z=1.0
  # kamera: konuşana hafif yaklaşma
  cx,cy=540,1130
  for a,b,x,zz in((5.05,8.3,470,1.14),(21.0,23.3,520,1.14),(23.7,25.6,560,1.16)):
    q=ss(a,a+.35,t)*(1-ss(b,b+.1,t))
    if q>0:cx=lerp(540,x,q);z=lerp(1,zz+.02*(t-a),q)
  z*=1.012+.004*t/6 if t<4.6 else 1.02;cx=min(1080-545/z,max(545/z,cx));tit=sum(9*math.exp(-(t-a)*9)*math.sin((t-a)*60) for a in(4.9,12.35,23.55) if t>a);c.save();c.translate(540,cy+tit);c.scale(z,z);c.translate(-cx,-cy)
  gp=ss(18.55,18.95,t);p=skia.Paint();m=1-.915*g;cf=skia.ColorFilters.Matrix([m,0,0,0,0, 0,m*(1+.05*g),0,0,.006*g, 0,0,m*(1+.5*g),0,.028*g, 0,0,0,1,0]) if g>0 else None
  for n,al in(('dolu',1),('pizzali',gp)):
    if al>0:p=skia.Paint(Alphaf=al);cf and p.setColorFilter(cf);c.drawImageRect(A[n],skia.Rect.MakeWH(W,H),SO,p)
  for k in 'lyt':cis(c,k,t,g)
  if t>GIR[0]:cis(c,'p',t,g)
  c.restore()
  # kapı: sağdan kapanan gölge
  for a,b in ISIK:
    for u,yon in((a,1),(b,-1)):
      q=(t-u)/.26
      if 0<q<1:e=q if yon>0 else 1-q;x=W*1.25*(1-e)-150;c.drawRect(skia.Rect.MakeWH(W,H),skia.Paint(Shader=skia.GradientShader.MakeLinear([skia.Point(x-160,0),skia.Point(x+160,0)],[C(6,6,14,0).toColor(),C(6,6,14,.94).toColor()])))
  # açan kişinin gölgesi
  ins=(1-g)*.5*(1 if t<18.0 else .0)
  if ins>0:dx=40*math.sin(t*.9);c.drawPaint(skia.Paint(Shader=skia.GradientShader.MakeRadial(skia.Point(540+dx,2080),820,[C(10,14,34,ins).toColor(),C(10,14,34,0).toColor()])))
  for a,b,k,m,h in SZ:
    if a<=t<b+.15:
      if k=='i':balon(c,m,540,1470,540,1,t,a,b,68)
      elif m[0].startswith('Üç gün'):balon(c,m,500,1375,500,-1,t,a,b,66)
      else:x=540+(px(Y[k][0])-cx)*z;y=cy+(py(Y[k][6])-cy)*z-34;balon(c,m,x,y if k!='p' else y-4,max(130,min(950,x)),1,t,a,b,66)
  f=np.array(s.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType))[...,:3].astype(np.float32);return son(f,t)
def son(a,t):
  dd=ss(J-.1,J+.6,t)
  if dd>0:
    a=(a*(1-dd)+cv2.GaussianBlur(a,(0,0),14)*dd)*(1-.55*dd);i=skia.Image.fromarray(np.dstack([np.clip(a,0,255).astype(np.uint8),np.full((H,W),255,np.uint8)]).copy(),colorType=skia.kBGRA_8888_ColorType);s=skia.Surface(W,H);c=s.getCanvas();c.drawImage(i,0,0)
    def bas(L,y,sz,g):
      if g<=0:return
      for i,m in enumerate(L):p=skia.Paint(AntiAlias=True,Shader=skia.GradientShader.MakeLinear([skia.Point(0,y-sz*.8),skia.Point(0,y+(len(L)-1)*sz*1.12+sz*.1)],[C(255,246,236,g).toColor(),C(255,165,133,g).toColor()]));p.setImageFilter(GOL(12,4,.7*g));yazi(c,m,540,y+i*sz*1.12,CT,sz,p)
    v=1-ss(J+2.9,J+3.2,t);bas(['Belki aç değilsin.'],660,112,ss(J+.3,J+.8,t)*v);bas(['Konuşacak birini','arıyorsun.'],830,112,ss(J+1.2,J+1.7,t)*v);g=ss(J+3.2,J+3.7,t)
    if g>0:
      bas(['Takip et,','her akşam 20:30’da','yenisi gelsin.'],560,104,g);y=960;c.saveLayerAlpha(None,int(255*g));c.clipRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(455,y,170,170),42,42),True);c.drawImageRect(LG,skia.Rect.MakeXYWH(455,y,170,170),SO);c.restore()
      yazi(c,'@kulistrsohbet',540,1200,FG7,54,P(C(255,246,236,g)));[yazi(c,m,540,1274+i*54,DM6,42,P(C(246,231,223,.92*g))) for i,m in enumerate(('Kulis’te takma adınla yazarsın,','gerçek adın görünmez.'))]
    a=np.array(s.makeImageSnapshot().toarray(colorType=skia.kBGRA_8888_ColorType))[...,:3].astype(np.float32)
  if t>BIT-.4:a=a*max(0,(BIT-t)/.4)
  return np.clip(a,0,255).astype(np.uint8)
if __name__=='__main__':calis(kare,O,BIT)
