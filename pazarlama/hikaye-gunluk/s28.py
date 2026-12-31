import sys;from sahne import *
O='/tmp/h/o/';n=sys.argv[1];S=int(sys.argv[2]) if len(sys.argv)>2 else 96
if n=='1':
  kutu((0,0,-.3),(14,18,.5),gur(mat('masa',Roughness=.62),2.2,(.075,.018,.014),(.17,.045,.030),.12,olc=(4,.35,1),bs=6),0)
  k=doku(mat('fis',Roughness=.6,Specular_IOR_Level=.3),O+'fis.png');kagit((0,Y(935),.03),X(540+425)-X(540-425),X(540+425)-X(540-425)and(X(965)-X(115))*1170/860,k,.014,.16,.05)
  cay(X(925),Y(1800),.46);kalem(X(150),Y(1770),-.35,L=2.4)
  isikler(.9);cikar(O+'28-1-fis-z.png',S,poz=.35)
if n=='2':
  du=gur(mat('duvar',Roughness=.5),3,(.035,.016,.020),(.055,.024,.028),.1);kutu((0,0,-.3),(14,18,.4),du,0)
  ce=gur(mat('celik',Metallic=1,Roughness=.33),9,(.52,.50,.50),(.66,.64,.63),.10,olc=(.12,14,1),bs=30,dist=.006)
  cx,cy=0,Y(935);kutu((cx,cy,.02),(4.35,6.05,.22),ce,.05,0)
  kr=mat('kr',Metallic=1,Base_Color=(.86,.84,.83),Roughness=.10);si=mat('si',Base_Color=(.01,.01,.012),Roughness=.2)
  for sx in(-1,1):
    for sy in(-1,1):sil((sx*2.0,cy+sy*2.86,.14),.065,.05,kr,b=.015);kutu((sx*2.0,cy+sy*2.86,.166),(.085,.014,.01),si,.002,.6*sx*sy)
  kutu((0,Y(478),.13),(2.82,.98,.10),si,.05);le=doku(mat('led',Roughness=.25),O+'led.png',1.6);kagit((0,Y(478),.185),2.6,.85,le,n=2)
  bk=mat('but',Base_Color=(.80,.78,.75),Roughness=.3,Coat_Weight=.4)
  for i in range(7):
    y=Y(640+i*128+5);x=X(270);halka((x,y,.14),.272,.032,kr)
    if i==4:
      m=mat('yan',Base_Color=(.05,.02,.02),Roughness=.3);halka((x,y,.155),.237,.024,mat('yh',Emission_Color=(1,.20,.06,1),Emission_Strength=30))
    else:m=bk
    sil((x,y,.17),.232,.12,m,b=.03);t=doku(mat('t%d'%i,Roughness=.4),O+'n%d.png'%i,2.2 if i==4 else 0,True);kagit((x,y,.236),.46,.46,t,n=2)
  w=560/1022*128*7/B*1;kagit((X(350)+w/2,Y(645+128*3),.136),w,128*7/B,doku(mat('kat',Roughness=.5),O+'kat.png',0,True),n=2)
  isikler(.75);isik((0,Y(935),9),(0,0,0),120,(1,.9,.85),7);cikar(O+'28-2-asansor-z.png',S,poz=.3)

if n=='3':
  m=gur(mat('mars',Roughness=.9),1.6,(.30,.085,.030),(.62,.25,.10),.5,bs=5,p=(.35,.68),det=10);top((0,0,0),2.5,m);isik((-7,-6,7),(0,0,0),3000,(1,.9,.8),1);sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA';cikar(O+'mars.png',64,dunya=(0,0,0),w=560,h=560)
if n=='4':
  si=gur(mat('siva',Roughness=.9),2.2,(.050,.040,.058),(.085,.062,.082),.35,bs=22);kutu((0,0,-.3),(14,18,.6),si,0)
  ce=mat('cer',Base_Color=(.42,.37,.35),Roughness=.5);me=mat('mer',Base_Color=(.30,.26,.27),Roughness=.6);pe=mat('per',Base_Color=(.10,.09,.12),Roughness=.8);ko=mat('kor',Base_Color=(.02,.02,.025),Roughness=.4);kl=mat('kli',Base_Color=(.55,.54,.54),Roughness=.5)
  cz=gur(mat('camk',Roughness=.12),.8,(.010,.014,.030),(.030,.042,.085),0)
  XS=[205,540,875];YS=[520,800,1080,1360];yan={(1,0):0,(0,1):1,(2,1):2,(1,2):3,(0,3):4}
  w,h=1.46,1.16
  for j,yy in enumerate(YS):
    kutu((0,Y(yy)-.84,.0),(14,.07,.10),me,.02)
    for i,xx in enumerate(XS):
      x,y=X(xx),Y(yy)
      for l,s0 in(((x,y+h/2,.05),(w+.16,.09,.16)),((x,y-h/2,.05),(w+.16,.09,.16)),((x-w/2,y,.05),(.09,h,.16)),((x+w/2,y,.05),(.09,h,.16))):kutu(l,s0,ce,.015)
      kutu((x,y-h/2-.07,.12),(w+.32,.09,.30),me,.02)
      if (i,j) in yan:
        k=yan[(i,j)];kagit((x,y,.012),w,h,doku(mat('p%d'%k,Roughness=.9),O+'p%d.png'%k,1.25 if k<4 else 1.7),n=2);l=bpy.data.lights.new('l','POINT');l.energy=26;l.color=(1,.62,.32) if k<4 else (1,.36,.2);l.shadow_soft_size=.4;o=bpy.data.objects.new('l',l);o.location=(x,y,.9);sc.collection.objects.link(o)
      else:
        kagit((x,y,.012),w,h,cz,n=2);kutu((x,y,.04),(.05,h,.07),ce,.01)
        for s1 in(-1,1):
          for q in range(5):sil((x+s1*(w/2-.09-q*.055),y,.03),.034,h,pe,(math.pi/2,0,0),0,16)
  # klima, korkuluk, saksı, yağmur borusu
  for (i,j) in((2,0),(0,2)):
    x,y=X(XS[i]),Y(YS[j])-.66;kutu((x+.25,y-.02,.22),(.62,.30,.34),kl,.03);halka((x+.17,y-.02,.40),.11,.012,ko);sil((x+.17,y-.02,.39),.105,.02,ko)
  ye=gur(mat('ye',Roughness=.6),6,(.02,.09,.025),(.05,.18,.05));sk=mat('sk',Base_Color=(.45,.14,.06),Roughness=.7)
  for xx,yy in((470,800),(610,800),(810,1360),(940,1360),(875,1360)):
    x,y=X(xx),Y(yy)-.50;sil((x,y,.30),.09,.18,sk,(math.pi/2,0,0),.01,40,.065)
    for q in range(26):a=random.uniform(.2,2.9);L=random.uniform(.10,.24);boru([(x,y+.08,.3),(x+.5*L*math.cos(a),y+.08+.7*L*math.sin(a),.33),(x+L*math.cos(a),y+.08+L*math.sin(a),.33)],.012,ye)
  boru([(X(372),6,.1),(X(372),0,.1),(X(372),-6,.1)],.045,me)
  isik((-5,8,8),(0,0,0),330,(.45,.58,1),3);isik((5,-6,7),(0,-2,0),70,(1,.6,.5),3);cikar(O+'28-4-isik-z.png',S,dunya=(.02,.025,.05),poz=.45)
