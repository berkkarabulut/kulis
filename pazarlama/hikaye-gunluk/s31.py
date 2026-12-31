import sys;from sahne import *
O='/tmp/h/o/';n=sys.argv[1];S=int(sys.argv[2]) if len(sys.argv)>2 else 90
def P(xc,yc,w,h,m,z=.04,rot=0,**k):return kagit((X(xc),Y(yc),z),w/B,h/B,m,rot,**k)
ka=lambda f,r=.62,**k:doku(mat(f,Roughness=r,Specular_IOR_Level=.3),O+f+'.png',**k)
kr=mat('kr',Metallic=1,Base_Color=(.86,.85,.84),Roughness=.14)
if n=='1':
  dv=gur(mat('dv',Roughness=.85),1.2,(.10,.125,.085),(.135,.165,.115),.12,bs=30);kutu((0,0,-.3),(14,18,.6),dv,0)
  for i in range(-5,6):kutu((i*.62,0,-.005),(.10,18,.02),mat('cz%d'%i,Base_Color=(.16,.19,.13),Roughness=.85),0)
  ar=gur(mat('ar',Roughness=.7),12,(.30,.17,.08),(.38,.22,.11),.15);kutu((0,Y(935),.06),(4.5,6.25,.12),ar,.05)
  yp=mat('yp',Base_Color=(.80,.75,.64),Roughness=.7)
  for i in range(3):P(540+i*2,925+i*2,780,1060,yp,.13+.012*i,.004*i,n=4)
  o=P(540,925,780,1060,ka('takvim',.7),.18,0,n=90);h=1060/B;w=780/B
  for v in o.data.vertices:
    u=(v.co.x/w+.5)-(v.co.y/h+.5)*1.05-.42 # sağ alt köşe kıvrımı
    v.co.z+=max(0,u)**1.7*2.2+.015*noise.noise(Vector((v.co.x,v.co.y,0)))
  te=mat('te',Base_Color=(.35,.03,.02),Metallic=.6,Roughness=.3);kutu((0,Y(388),.25),(4.15,.16,.16),te,.04)
  for s in(-1,1):sil((s*1.6,Y(388),.35),.05,.06,kr,b=.015)
  sil((0,Y(338),.3),.07,.4,kr,b=.02)
  isikler(.9);cikar(O+'31-1-takvim-z.png',S,poz=.42)
if n=='2':
  kutu((0,0,-.3),(14,18,.5),gur(mat('d',Roughness=.75),1.5,(.12,.115,.11),(.19,.18,.17),.35,bs=14,det=9),0)
  dr=mat('dr',Metallic=1,Base_Color=(.35,.35,.37),Roughness=.35)
  for s in(-1,1):kutu((s*1.5,0,.03),(.22,14,.14),dr,.03)
  kutu((0,Y(940),.15),(5.0,5.78,.12),dr,.05);P(540,940,930,1080,ka('yasak',.35),.216,0,n=4)
  for sx in(-1,1):
    for sy in(-1,1):sil((sx*2.27,Y(940)+sy*2.66,.225),.05,.05,kr,b=.015)
  isikler(.75);cikar(O+'31-2-yasak-z.png',S,poz=.3)
if n=='4':
  kutu((0,0,-.4),(14,18,.5),gur(mat('d',Roughness=.7),1.3,(.020,.008,.028),(.040,.014,.045),.2,bs=20),0)
  gv=mat('gv',Base_Color=(.62,.10,.045),Roughness=.25,Coat_Weight=.7);ko=mat('ko',Base_Color=(.012,.011,.014),Roughness=.45);yk=mat('yk',Base_Color=(.05,.047,.055),Roughness=.45)
  y0=Y(905);kutu((0,y0,.25),(5.15,3.35,.8),gv,.32);kutu((0,y0,.66),(4.72,2.86,.06),ko,.16)
  for s,t in((-1,'s23'),(1,'s59')):
    x=s*1.165
    for k in(3,2,1):
      kutu((x,y0+.63+.018*k,.70-.0*k),(2.24,1.24,.05),yk,.05);kutu((x,y0-.63-.022*k,.70),(2.24,1.24,.05),yk,.05)
    o=P(540+s*1.165*B,905,432,480,ka(t,.42),.752,0,n=4)
    kutu((x,y0,.76),(2.28,.028,.02),ko,0)
    for q in(-1,1):kutu((x+q*1.10,y0,.78),(.06,.22,.06),kr,.015)
  # ışık zinciri
  te=mat('tel',Base_Color=(.01,.02,.012),Roughness=.6)
  for y1,sg,f in((Y(1300),.35,0),(Y(1800),-.3,2),(Y(120),-.4,1)):
    pts=[(-3.4+i*.34,y1+sg*math.sin(i*.33+f)+.06*math.sin(i*1.7),.1) for i in range(21)];boru(pts,.018,te)
    for i in range(1,20,2):
      p=pts[i];c=[(1,.30,.12),(1,.62,.25),(1,.42,.35)][i//2%3];top((p[0],p[1]-.09,.14),.075,mat('am',Base_Color=c,Emission_Color=(*c,1),Emission_Strength=7),(1,1.5,1))
      l=bpy.data.lights.new('l','POINT');l.energy=3.5;l.color=c;l.shadow_soft_size=.08;q=bpy.data.objects.new('l',l);q.location=(p[0],p[1]-.09,.42);sc.collection.objects.link(q)
  isik((-4.5,5.5,7),(0,.3,0),620,(1,.80,.62),1.5);isik((6,-5,8),(0,-2,0),160,(.8,.5,1),4);cikar(O+'31-4-saat-z.png',S,dunya=(.03,.02,.05),poz=.45)
