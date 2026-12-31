import sys;from sahne import *
O='/tmp/h/o/';n=sys.argv[1];S=int(sys.argv[2]) if len(sys.argv)>2 else 90
def P(xc,yc,w,h,m,z=.04,rot=0,**k):return kagit((X(xc),Y(yc),z),w/B,h/B,m,rot,**k)
ka=lambda f,r=.62,**k:doku(mat(f,Roughness=r,Specular_IOR_Level=.3),O+f+'.png',**k)
kr=mat('kr',Metallic=1,Base_Color=(.86,.85,.84),Roughness=.12)
if n=='1':
  kutu((0,0,-.3),(14,18,.5),gur(mat('d',Roughness=.4),3,(.030,.085,.105),(.040,.105,.125),.05),0)
  # fayans derzleri
  for i in range(-4,5):kutu((i*1.4,0,-.045),(.03,18,.02),mat('dz%d'%i,Base_Color=(.35,.42,.44),Roughness=.8),0)
  for i in range(-7,8):kutu((0,i*1.4,-.045),(14,.03,.02),mat('dy%d'%i,Base_Color=(.35,.42,.44),Roughness=.8),0)
  be=mat('be',Base_Color=(.80,.81,.82),Roughness=.28,Coat_Weight=.5);cx,cy=0,Y(1000)
  kutu((0,Y(920),.05),(5.36,6.05,.36),be,.14)
  si=mat('si',Base_Color=(.008,.010,.014),Roughness=.12,Coat_Weight=.5);kutu((0,Y(465),.25),(2.5,1.12,.10),si,.06);P(540,468,420,190,ka('ekr',.4,em=2.2,alfa=True),.31,n=2)
  P(540,1000,1000,880,ka('prog',.5,alfa=True),.236,n=2)
  halka((cx,cy,.24),0.84,.045,kr);sil((cx,cy,.34),.77,.26,mat('dm',Base_Color=(.70,.71,.73),Roughness=.35,Metallic=.2),b=.05)
  for i in range(48):a=i*math.pi/24;sil((cx+.62*math.cos(a),cy+.62*math.sin(a),.62),.028,.36,kr,b=.01,v=16)
  sil((cx,cy,.62),.62,.40,mat('dm2',Base_Color=(.86,.87,.88),Roughness=.25,Coat_Weight=.4),b=.06);a=math.radians(172)
  tr=mat('tr',Base_Color=(.9,.12,.03),Emission_Color=(1,.16,.03,1),Emission_Strength=3);a=math.radians(150);kutu((cx+.39*math.cos(a),cy+.39*math.sin(a),.825),(.36,.07,.03),tr,.012,a)
  for i,g in enumerate((150,180,210,30,0,-30)):a=math.radians(g);top((cx+0.99*math.cos(a),cy+0.99*math.sin(a),.24),.05,tr if i==0 else mat('nk%d'%i,Base_Color=(.12,.13,.15),Roughness=.4),(1,1,.5))
  isikler(.72);cikar(O+'30-1-makine-z.png',S,poz=.25)
if n=='2':
  kd=gur(mat('kd',Roughness=.8,Sheen_Weight=.8,Sheen_Tint=(1,.3,.25,1)),1.5,(.13,.004,.008),(.24,.010,.014),.15,bs=40)
  o=kagit((0,0,-.1),12,16,kd,n=120)
  for v in o.data.vertices:x,y=v.co.x,v.co.y;v.co.z=.13*math.sin(x*1.5+y*.7+1.6*noise.noise(Vector((x*.3,y*.3,0))))-.16
  P(540,945,880,1060,ka('belge',.65),.13,.0,dal=.03);al=mat('al',Base_Color=(1,.66,.26),Metallic=1,Roughness=.2)
  kx,ky=X(845),Y(1370);ku=mat('ku',Base_Color=(.60,.02,.02),Roughness=.35,Sheen_Weight=.4)
  for s in(-1,1):kutu((kx+s*.17,ky-.55,.2),(.26,.95,.02),ku,.004,s*.2)
  for i in range(28):a=i*math.pi/14;kutu((kx+.40*math.cos(a),ky+.40*math.sin(a),.23),(.24,.105,.05),ku,.015,a)
  sil((kx,ky,.26),.36,.07,al,b=.025);halka((kx,ky,.30),.27,.018,al)
  bpy.ops.mesh.primitive_circle_add(vertices=10,radius=.2,fill_type='NGON',location=(kx,ky,.305));o=bpy.context.object
  for i,v in enumerate(o.data.vertices):v.co*= 1 if i%2==0 else .45
  q=o.modifiers.new('s','SOLIDIFY');q.thickness=-.03;o.data.materials.append(al)
  kalem(X(210),Y(1810),.30,(.02,.03,.12),2.6);isikler(.95);cikar(O+'30-2-belge-z.png',S,poz=.4)
if n=='3':
  kutu((0,0,-.4),(14,18,.5),gur(mat('d',Roughness=.7),2,(.040,.045,.060),(.065,.070,.090),.2,bs=12),0)
  kt=gur(mat('kt',Roughness=.85),14,(.36,.20,.095),(.45,.265,.135),.25,olc=(.25,6,1),bs=18,dist=.012);kutu((0,Y(925),.1),(5.2,6.2,.7),kt,.05)
  kutu((0,Y(925),.449),(.018,6.2,.012),mat('yr',Base_Color=(.06,.03,.015),Roughness=.9),0)
  bn=mat('bn',Base_Color=(.62,.40,.18),Roughness=.16,Alpha=.62,Coat_Weight=.6);P(540,925,210,1196,bn,.462,0,n=6)
  P(540,880,800,860,ka('etiket',.55),.475,.025,dal=.01);P(790,1420,400,128,ka('kirilacak',.8,alfa=True),.466,-.06,n=4).visible_shadow=False
  # sicim
  sc_=gur(mat('sc',Roughness=.9),30,(.45,.33,.20),(.68,.55,.38),.6,olc=(1,8,1),bs=60)
  isikler(.95);cikar(O+'30-3-koli-z.png',S,poz=.4)
if n=='4':
  kd=gur(mat('kd',Roughness=.72,Sheen_Weight=1,Sheen_Tint=(1,.35,.3,1)),1.2,(.17,.006,.012),(.30,.014,.022),.12,bs=60)
  for s in(-1,1):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=420,y_subdivisions=90,size=1);o=bpy.context.object;o.scale=(3.6,12,1);bpy.ops.object.transform_apply(scale=True)
    for v in o.data.vertices:
      x,y=v.co.x,v.co.y;u=(x*s+1.8);ac=-.05+.16*max(0,min(1,(-y+2.2)/5))
      f=u*8.6+.5*noise.noise(Vector((u*.8,y*.16,s)));v.co.z=.26*math.sin(f)+.09*math.sin(f*2.3+1)+.05*noise.noise(Vector((x*2,y*.6,3)));v.co.x=x+s*ac*(1-u/3.6)*1.2
    o.location=(s*1.82,0,0);ekle(o,kd)
  isp=mat('isp',Emission_Color=(1,.50,.20,1),Emission_Strength=2.2,Base_Color=(0,0,0));kutu((0,0,-1.2),(1.2,13,.02),isp,0)
  al=mat('al',Base_Color=(.95,.62,.28),Metallic=1,Roughness=.24);la=mat('la',Base_Color=(.055,.012,.014),Roughness=.3,Coat_Weight=.6)
  y0=Y(940);kutu((0,y0,.62),(3.35,1.9,.10),al,.05);kutu((0,y0,.66),(3.17,1.72,.09),la,.04);P(540,940,620,330,ka('tabela',.5,em=.35,alfa=True),.712,n=2)
  for s in(-1,1):boru([(s*1.35,y0+.93,.62),(s*.7,y0+1.55,.58),(0,y0+1.98,.55)],.025,al)
  sil((0,y0+2.0,.5),.09,.3,al,b=.03);top((0,y0+2.0,.68),.10,al)
  isik((0,8,9),(0,.4,0),950,(1,.80,.62),1.2);isik((-6,-4,7),(0,0,0),130,(1,.45,.4),3);cikar(O+'30-4-perde-z.png',S,dunya=(.02,.01,.012),poz=.45)
