import sys;from sahne import *
O='/tmp/h/o/';n=sys.argv[1];S=int(sys.argv[2]) if len(sys.argv)>2 else 90
def P(xc,yc,w,h,m,z=.04,rot=0,**k):return kagit((X(xc),Y(yc),z),w/B,h/B,m,rot,**k)
ka=lambda f,r=.62,**k:doku(mat(f,Roughness=r,Specular_IOR_Level=.3),O+f+'.png',**k)
if n=='1':
  kutu((0,0,-.3),(14,18,.6),gur(mat('d',Roughness=.8),1.3,(.018,.085,.088),(.050,.150,.145),.45,bs=9,det=9),0)
  es=gur(mat('es',Roughness=.8),5,(.45,.40,.33),(.62,.56,.46),.2)
  for x,y,w,h,r in((60,760,300,460,.12),(1040,1130,300,430,-.10),(1000,1850,420,260,.15)):P(x,y,w,h,es,.012,r,dal=.03,n=30)
  P(540,835,780,890,ka('ilan'),.05,.0,dal=.03);kk=[ka('kup0'),ka('kup1')]
  for i in range(8):
    if i in(2,5):continue
    w,h=97.5,190;x=150+w/2+i*w;o=kagit((0,0,0),h/B,w/B*.97,kk[i%2],0,n=12)
    a=(random.uniform(-.25,.10),random.uniform(-.05,.05));o.matrix_world=Matrix.Translation((X(x),Y(1280),.075))@Matrix.Rotation(a[1],4,'Z')@Matrix.Rotation(a[0],4,'X')@Matrix.Translation((0,-h/B/2,0))@Matrix.Rotation(-math.pi/2,4,'Z')
  bt=mat('bt',Base_Color=(.75,.62,.36),Roughness=.25,Alpha=.72)
  for x,y,r in((160,425,.95),(920,425,-.95)):P(x,y,210,64,bt,.11,r,n=4)
  isikler(.85);cikar(O+'29-1-kayip-z.png',S,poz=.4)
if n=='2':
  kutu((0,0,-.3),(14,18,.5),gur(mat('m',Roughness=.75),3,(.050,.012,.016),(.085,.020,.024),.2,bs=30),0)
  kp=mat('kp',Base_Color=(.12,.02,.02),Roughness=.5);yp=gur(mat('yp',Roughness=.8),40,(.62,.54,.40),(.80,.73,.58),.2,olc=(.1,.1,8));kutu((X(570),Y(905),.05),(5.0,6.05,.18),kp,.06);kutu((X(560),Y(905),.16),(4.75,5.8,.22),yp,.02);P(540,900,860,1095,ka('sozluk',.7),.30,0,dal=.015)
  al=mat('al',Base_Color=(.62,.015,.02),Roughness=.32,Coat_Weight=.4,Sheen_Weight=.4);pk=gur(mat('pk',Roughness=.55),2,(.015,.085,.055),(.022,.11,.075),.04)
  kutu((X(985),Y(1790),.45),(1.9,1.7,.9),pk,.04,.12);kutu((X(985),Y(1790),.915),(.26,1.72,.02),al,.004,.12);kutu((X(985),Y(1790),.92),(1.92,.26,.02),al,.004,.12)
  cx,cy=X(985),Y(1790)
  for a in(.5,2.2,3.7,5.3):boru([(cx,cy,1.0),(cx+.32*math.cos(a-.35),cy+.32*math.sin(a-.35),1.22),(cx+.62*math.cos(a),cy+.62*math.sin(a),1.12),(cx+.32*math.cos(a+.35),cy+.32*math.sin(a+.35),1.02),(cx,cy,1.0)],.075,al)
  top((cx,cy,1.08),.14,al)
  te=mat('te',Base_Color=(.75,.50,.22),Metallic=1,Roughness=.2);cm=mat('cm',Base_Color=(1,1,1),Transmission_Weight=1,Roughness=.02,Alpha=.18)
  for s in(-1,1):halka((X(210)+s*.50*math.cos(-.2),Y(1770)+s*.50*math.sin(-.2),.14),.37,.032,te);sil((X(210)+s*.50*math.cos(-.2),Y(1770)+s*.50*math.sin(-.2),.13),.36,.02,cm,b=0)
  boru([(X(210)-.14,Y(1770)+.05,.15),(X(210),Y(1770)+.10,.2),(X(210)+.14,Y(1770)+.0,.15)],.03,te);boru([(X(210)+.85,Y(1770)-.18,.14),(X(210)+1.3,Y(1770)-.5,.1),(X(210)+1.1,Y(1770)-1.6,.1)],.03,te);boru([(X(210)-.86,Y(1770)+.17,.14),(X(210)-1.3,Y(1770)-.1,.1),(X(210)-1.5,Y(1770)-1.3,.1)],.03,te)
  isikler(.9);cikar(O+'29-2-sozluk-z.png',S,poz=.35)
if n=='3':
  ys=mat('ys',Base_Color=(.055,.20,.155),Roughness=.38,Coat_Weight=.35);kr=mat('kr',Metallic=1,Base_Color=(.8,.78,.76),Roughness=.18);si=mat('si',Base_Color=(.012,.012,.014),Roughness=.35)
  kutu((0,0,-.3),(14,18,.5),gur(mat('m',Roughness=.6),2.2,(.055,.022,.010),(.13,.055,.025),.12,olc=(4,.35,1),bs=6),0)
  kutu((0,Y(940),.03),(5.25,6.27,.2),ys,.12);kutu((0,Y(930),.12),(4.7,5.7,.06),si,.03);P(540,940,860,1040,ka('test'),.17,0,dal=.02)
  for y in(412,1470):sil((0,Y(y),.30),.10,4.9,kr,(0,math.pi/2,0),.02)
  for x in(105,975):
    for y in(362,1518):sil((X(x),Y(y),.15),.07,.06,kr,b=.015);kutu((X(x),Y(y),.182),(.10,.016,.008),si,.002,.5)
  kalem(X(880),Y(1850),2.75,(.62,.03,.03),2.5)
  isikler(.85);cikar(O+'29-3-test-z.png',S,poz=.4)
if n=='4':
  kutu((0,0,-.3),(14,18,.5),gur(mat('m',Roughness=.45),2,(.008,.014,.034),(.018,.028,.062),.1,bs=20),0)
  bm=ka('bilet',.6,alfa=True)
  P(540,925,940,752,bm,.10,.07,dal=.02);P(560,1118,330,142,ka('iptal',.8,alfa=True),.2,.24,n=4).visible_shadow=False
  me=mat('me',Base_Color=(.8,.62,.34),Metallic=1,Roughness=.2)
  # vagon penceresinden düşen ışık şeritleri
  gb=mat('gb',Base_Color=(0,0,0),Roughness=1)
  for i in range(0):kutu((-5+i*2.1,3.2+i*.5,5),(.5,9,.05),gb,0,.45)
  halka((X(170),Y(1700),.12),.36,.035,me);an=mat('an',Base_Color=(.78,.55,.25),Metallic=1,Roughness=.25);kutu((X(170)+.75,Y(1700)-.12,.12),(.95,.09,.07),an,.02,-.15);halka((X(170)+.32,Y(1700)-.05,.12),.15,.05,an);kutu((X(170)+1.05,Y(1700)-.26,.12),(.09,.2,.07),an,.01,-.15);kutu((X(170)+1.2,Y(1700)-.27,.12),(.09,.16,.07),an,.01,-.15)
  isik((-5,6,9),(0,.2,0),1100,(1,.72,.45),.5);isik((6,-4,8),(0,-1,0),240,(.45,.6,1),4);cikar(O+'29-4-bilet-z.png',S,dunya=(.03,.04,.08),poz=.5)
