import sys;sys.path.insert(0,'../../hikaye-gunluk')
from sahne import *
O='/home/claude/is/bahane/';n=sys.argv[1];q=int(sys.argv[2]);S=int(sys.argv[3])
def P(xc,yc,w,h,m,z,rot=0,k=4):return kagit((X(xc),Y(yc),z),w/B,h/B,m,rot,n=k)
kr=mat('kr',Metallic=1,Base_Color=(.86,.85,.84),Roughness=.14);al=mat('al',Metallic=1,Base_Color=(.95,.64,.28),Roughness=.2);ko=mat('ko',Base_Color=(.012,.010,.016),Roughness=.3,Coat_Weight=.5)
RK=[(.05,.22,.75),(.95,.52,.03),(.03,.45,.28),(.55,.08,.55),(.20,.19,.18),(.90,.05,.05)]
def top_(x,y,z,r,c,ru=.18):
  m=mat('t%d'%random.randrange(10**6),Base_Color=c,Roughness=ru,Coat_Weight=.6 if ru<.5 else 0);return top((X(x),Y(y),z),r/B,m)
def cik(w,h,saydam,kam=None):
  sc.render.film_transparent=saydam
  if saydam:sc.render.image_settings.color_mode='RGBA'
  if kam:
    cx,cy,g=kam;wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.07,.05,.07,1);c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=g/B;c.sensor_fit='HORIZONTAL';co=bpy.data.objects.new('c',c);co.location=(X(cx),Y(cy),30);sc.collection.objects.link(co);sc.camera=co
    sc.render.engine='CYCLES';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6;sc.render.resolution_x=w;sc.render.resolution_y=h;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.55;sc.render.image_settings.file_format='PNG';sc.render.filepath=O+(n if n in('claw','joy','ball') else n)+(str(q) if n in('claw','joy','ball') else '')+'.png';bpy.ops.render.render(write_still=True)
  else:cikar(O+n+'.png',S,poz=.55,w=w,h=h,dunya=(.07,.05,.07))
def govde(cam=True):
  L=[];g=mat('g',Base_Color=(.62,.035,.022),Roughness=.25,Coat_Weight=.6);g2=mat('g2',Base_Color=(.80,.60,.40),Roughness=.3,Coat_Weight=.4)
  def ku(x0,y0,x1,y1,z,d,m,b=.05):
    o=kutu((X((x0+x1)/2),Y((y0+y1)/2),z),((x1-x0)/B,(y1-y0)/B,d),m,b);L.append(o);return o
  ku(30,40,1050,300,1.55,.9,g,.16);ku(55,300,1025,530,1.5,.8,ko,.08)
  ku(30,520,105,1290,1.45,.8,g,.09);ku(975,520,1050,1290,1.45,.8,g,.09);ku(30,518,1050,548,1.6,.6,al,.04)
  ku(15,1265,1065,1330,1.75,1.0,g2,.08)
  # alt panel: ödül gözü için boşluk bırakılır
  ku(30,1325,385,1920,1.4,.8,g,.05);ku(695,1325,1050,1920,1.4,.8,g,.05);ku(380,1325,700,1375,1.4,.8,g,.03);ku(380,1660,700,1920,1.4,.8,g,.03)
  for a in((375,1365,705,1385),(375,1650,705,1672),(372,1365,392,1672),(688,1365,708,1672)):ku(*a,1.85,.12,al,.03)
  for x in(105,975):ku(x-9,548,x+9,1268,1.88,.06,al,.02)
  L.append(P(540,165,900,150,doku(mat('tab',Roughness=.4),O+'tabela.png',.5,True),2.03))
  # kumanda gövdesi ve düğmeye yuva
  o=sil((X(210),Y(1500),1.86),.62,.16,ko,b=.04);L.append(o);o=halka((X(210),Y(1500),1.93),.60,.04,al);L.append(o)
  o=sil((X(870),Y(1500),1.86),.50,.16,ko,b=.04);L.append(o);o=halka((X(870),Y(1500),1.93),.50,.04,al);L.append(o);o=sil((X(870),Y(1500),1.98),.40,.20,mat('dg',Base_Color=(1,.45,.03),Roughness=.2,Coat_Weight=.6,Emission_Color=(1,.35,.03,1),Emission_Strength=.6),b=.07);L.append(o)
  return L
if n=='bg':
  du=gur(mat('du',Roughness=.7),1.2,(.10,.022,.16),(.17,.045,.25),.1);kutu((0,0,-1.6),(8,14,.3),du,0)
  for i in range(-6,7):kutu((i*.52,0,-1.43),(.05,12,.03),mat('ci%d'%i,Base_Color=(.35,.10,.30),Roughness=.5),.01)
  zem=mat('ze',Base_Color=(.10,.03,.12),Roughness=.6);kutu((0,Y(1290),-.4),(6,.2,3),zem,0)
  for j,(yy,zz,sa) in enumerate(((900,-1.0,9),(985,-.75,8),(1090,-.5,9),(1190,-.3,8))):
    for i in range(sa):
      x=330+i*78+(j%2)*36+random.uniform(-8,8)
      if x<940:c=random.choice(RK[:4]+RK[5:]);top_(x,yy+random.uniform(-14,14),zz,62,tuple(v*.55 for v in c),.3)
  # çıkış borusu
  cm=mat('cm',Base_Color=(.85,.9,1),Roughness=.05,Alpha=.18,Coat_Weight=1)
  kutu((X(210),Y(1190),-.3),(205/B,170/B,.05),mat('dl',Base_Color=(.004,.003,.006),Roughness=1),0)
  for o in govde():o.visible_camera=False
  for i in range(5):l=bpy.data.lights.new('l','POINT');l.energy=26;l.color=(1,.72,.5) if i%2 else (1,.45,.7);l.shadow_soft_size=.3;o=bpy.data.objects.new('l',l);o.location=(-2+i,Y(600),.5);sc.collection.objects.link(o)
  # ödül gözünün içi
  kutu((0,Y(1520),.2),(340/B,310/B,.05),mat('oi',Base_Color=(.02,.008,.015),Roughness=.8),0)
  isikler(.8);cik(1620,2880,False)
if n=='fg':
  govde();cm=mat('cm',Base_Color=(.8,.88,1),Roughness=.08,Alpha=.13,Coat_Weight=1);P(210,1175,196,200,cm,.9);kutu((X(210),Y(1073),.95),(205/B,.06,.10),al,.02);kutu((X(309),Y(1172),.95),(.05,200/B,.08),al,.02)
  isikler(.8);cik(1620,2880,True)
if n=='ball':
  top_(540,960,0,104,RK[q],.75 if q==4 else .16)
  if q==4:o=bpy.context.object
  e=doku(mat('et',Roughness=.55),O+f'et{q}.png',0,True);o=kagit((X(540),Y(960),0),164/B,164/B,e,n=30);R=106/B
  for v in o.data.vertices:v.co.z=math.sqrt(max(.01,R*R-v.co.x**2-v.co.y**2))
  isikler(.8);cik(360,360,True,(540,960,240))
if n=='claw':
  arka=q>=10;a=math.radians(6+(q%10)*5.2)
  if not arka:
   pass
  if not arka:sil((0,Y(800),0),.10,.9,kr,(math.pi/2,0,0),b=.01);sil((0,Y(850),0),.36,.42,mat('gk',Base_Color=(.80,.06,.03),Roughness=.22,Coat_Weight=.6),(math.pi/2,0,0),b=.06);sil((0,Y(895),0),.44,.12,al,(math.pi/2,0,0),b=.03);sil((0,Y(808),0),.30,.10,al,(math.pi/2,0,0),b=.03)
  for th in((-math.pi/2,) if arka else (0,math.pi)):
    # parmak: dirsekten dışa, sonra içe; a açıklık
    def pt(r,y):return (r*math.cos(th),Y(895)-y,r*math.sin(th))
    r1=.30+.52*math.sin(a+.55);y1=.62*math.cos(a);r2=.12+1.05*math.sin(a+.12);y2=1.22*math.cos(a*.7)+.05
    P_=[pt(.30,0),pt(r1*.8,y1*.35),pt(r1,y1*.8),pt((r1+r2)/2+.05,(y1+y2)/2),pt(r2,y2),pt(max(.02,r2-.16),y2+.10)];boru(P_,.058,kr);top(pt(.30,.0),.10,al);top(P_[-1],.075,mat('uc%d'%int(th*10),Base_Color=(.8,.06,.03),Roughness=.4))
  isikler(.8);cik(690,690,True,(540,960,460))
if n=='joy':
  t=math.radians((q-2)*13);x,y=X(210),Y(1500);sil((x,y,.0),.20,.2,ko,b=.05);tx,ty=x+1.05*math.sin(t),y+.72*math.cos(t)
  boru([(x,y,.1),((x+tx)/2,(y+ty)/2,.3),(tx,ty,.5)],.075,kr);top((tx,ty,.55),.30,mat('jt',Base_Color=(.80,.04,.025),Roughness=.18,Coat_Weight=.7))
  isikler(.8);cik(600,600,True,(210,1440,400))
