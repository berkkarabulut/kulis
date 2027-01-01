"""Gece açılan buzdolabı. python3 sahne.py PARÇA örnek yüzde ; PARÇA: bos dolu pizzali limon tencere yumurta pizza"""
import bpy,math,random,sys
from mathutils import Vector
K,S,PR=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);O='/home/claude/is/dolap/'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(4)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():
    if 'Color' in a and len(v)==3:v=(*v,1)
    b.inputs[a.replace('_',' ')].default_value=v
  return m
def gur(m,s,r0,r1,bump=.1,bs=None,p=(.35,.7)):
  nt=m.node_tree;L=nt.links.new;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=6;r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position,e[1].position=p;e[0].color=(*r0,1);e[1].color=(*r1,1);L(tc.outputs['Object'],n.inputs[0]);L(n.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color']);n2=nt.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=bs or s;L(tc.outputs['Object'],n2.inputs[0]);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=.03;L(n2.outputs[0],bu.inputs['Height']);L(bu.outputs[0],b.inputs['Normal']);return m
def ekle(o,m,b=0):
  o.data.materials.append(m)
  if b:q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=4;q.limit_method='ANGLE'
  o.data.shade_smooth();return o
def kutu(l,s,m,b=.02,rot=(0,0,0)):
  bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True);o.location=l;o.rotation_euler=rot;return ekle(o,m,b)
def sil(l,r,h,m,b=.01,r2=None,rot=(0,0,0)):
  bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=h,location=l,vertices=96,rotation=rot);return ekle(bpy.context.object,m,b)
def kure(l,s,m,rot=(0,0,0)):bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=l,segments=64,ring_count=40,rotation=rot);o=bpy.context.object;o.scale=s;return ekle(o,m)
def torus(l,R,r,m,rot=(0,0,0),sc_=(1,1,1)):bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=l,rotation=rot,major_segments=96,minor_segments=20);o=bpy.context.object;o.scale=sc_;return ekle(o,m)
def tornala(l,P,m):  # profil (r,z) döndür
  me=bpy.data.meshes.new('t');N=96;V=[];F=[]
  for r,z in P:V+=[(r*math.cos(2*math.pi*i/N),r*math.sin(2*math.pi*i/N),z) for i in range(N)]
  for j in range(len(P)-1):F+=[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for i in range(N)]
  me.from_pydata(V,[],F);o=bpy.data.objects.new('t',me);sc.collection.objects.link(o);o.location=l;return ekle(o,m)
def alan(loc,h,en,c,s,sy=None):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s
  if sy:l.shape='RECTANGLE';l.size_y=sy
  o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.10,.12,.17,1)
pl=mat('pl',Base_Color=(.80,.88,.93),Roughness=.32);pl2=mat('pl2',Base_Color=(.66,.77,.85),Roughness=.35);cam=mat('cam',Base_Color=(.72,.92,.90),Roughness=.08,Transmission_Weight=.75,Alpha=1.);kr=mat('kr',Metallic=1,Base_Color=(.85,.87,.9),Roughness=.18)
# gövde
kutu((0,1.72,1),(4.2,.1,7),pl,0)
for x in(-1,1):
  kutu((x*1.86,.3,1),(.16,3,7),pl,.02)
  for z in(-.14,2.42):kutu((x*1.76,.3,z),(.10,2.7,.07),pl2,.02)
for i in range(9):kutu((-1.44+i*.36,1.66,1.2),(.16,.05,1.9),pl2,.03)
def raf(z):
  kutu((0,.36,z-.045),(3.5,2.5,.07),cam,.015);kutu((0,-.90,z-.045),(3.54,.09,.13),kr,.03)
raf(0);raf(2.56)
isik=mat('is',Base_Color=(1,1,1),Emission_Color=(1,.94,.82),Emission_Strength=7);kutu((0,1.60,2.28),(1.5,.06,.20),isik,.03)
# üst raf
def kavanoz(x,y,z,r,h,ic,kap):
  sil((x,y,z+h*.44),r*.93,h*.84,ic,.05);sil((x,y,z+h*.48),r,h*.94,mat('kg',Base_Color=(1,1,1),Roughness=.04,Transmission_Weight=1,IOR=1.15),.05);sil((x,y,z+h*1.02),r*.9,h*.16,kap,.02)
kz=mat('kz',Base_Color=(.72,.05,.05),Roughness=.3);ys=gur(mat('ys',Roughness=.4),7,(.13,.25,.03),(.38,.46,.08));al=mat('al',Metallic=1,Base_Color=(.85,.60,.25),Roughness=.3);be=mat('be',Base_Color=(.94,.92,.86),Roughness=.35)
kavanoz(-1.15,.3,2.56,.34,.72,kz,al);kavanoz(-.36,.55,2.56,.30,.92,ys,mat('kk',Base_Color=(.85,.85,.88),Metallic=1,Roughness=.3))
tornala((.45,.3,2.56),[(0,0),(.27,0),(.29,.04),(.29,.95),(.14,1.25),(.14,1.45),(0,1.45)],be);sil((.45,.3,4.06),.16,.14,mat('mv',Base_Color=(.1,.25,.7),Roughness=.4),.02)
kutu((1.2,.4,2.80),(.62,.8,.46),mat('ty',Base_Color=(.95,.62,.16),Roughness=.5),.05)
# arkada: salça, tereyağı
kavanoz(1.28,1.15,0,.27,.66,mat('tu',Base_Color=(.80,.30,.06),Roughness=.4),al);kavanoz(-1.38,1.2,0,.24,.80,ys,al)
# sebzelik
kutu((0,-.72,-1.05),(3.44,.06,1.55),mat('sb',Base_Color=(.82,.93,.97),Roughness=.38,Transmission_Weight=.9,IOR=1.1),.06);kutu((0,-.79,-.52),(1.1,.10,.12),pl2,.05)
mr=gur(mat('mr',Roughness=.6),5,(.10,.32,.05),(.35,.58,.14),.5,9);hv=mat('hv',Base_Color=(.95,.32,.03),Roughness=.5);dm=mat('dm',Base_Color=(.80,.04,.03),Roughness=.25)
kure((-1.0,.1,-1.0),(.55,.5,.5),mr);[kure((.0+i*.42,.0,-1.28+.1*(i%2)),(.26,.26,.25),dm) for i in range(2)]
for i in range(4):tornala((1.25,.0-.05*i,-1.35+i*.2),[(0,-.6),(.05,-.55),(.13,.4),(.10,.5),(0,.52)],hv).rotation_euler=(0,1.35+.1*i,0)
KH={}
def grup(n):KH[n]=[o for o in sc.objects if o.type in('MESH',) and o.name not in _on];_on.update(o.name for o in sc.objects)
_on=set(o.name for o in sc.objects)
# limon
if 1:
  m=gur(mat('li',Roughness=.38,Subsurface_Weight=.15),3,(.93,.60,.02),(1,.78,.06),.35,34)
  q=[(0,-.50)];
  for i in range(1,48):
    a=-math.pi/2+math.pi*i/48;q.append((.375*math.cos(a)**.85,.36*math.sin(a)+(.13*abs(math.sin(a))**12)*(1 if a>0 else -1)))
  q.append((0,.50));tornala((-1.15,-.15,.50),q,m).rotation_euler=(0,-.16,0);sil((-1.15-.085,-.15,1.02),.035,.07,mat('sp',Base_Color=(.22,.26,.06),Roughness=.7),.01)
  sil((-1.12,-.15,.03),.33,.05,mat('tb',Base_Color=(.20,.36,.62),Roughness=.2),.02,.41);grup('limon')
# tencere
if 1:
  em=mat('em',Base_Color=(.62,.025,.03),Roughness=.16,Coat_Weight=.6);X=-.18;ka=mat('ka',Base_Color=(.93,.87,.76),Roughness=.2,Coat_Weight=.5)
  tornala((X,-.1,0),[(0,0),(.46,0),(.52,.04),(.545,.12),(.55,.74),(.57,.76),(.57,.79),(0,.79)],em);torus((X,-.1,.775),.565,.022,kr)
  tornala((X,-.1,.79),[(.565,0),(.55,.04),(.40,.12),(.18,.17),(0,.18)],em);torus((X,-.1,.80),.555,.018,ka);sil((X,-.1,.99),.045,.07,kr,.01);kure((X,-.1,1.06),(.105,.105,.07),mat('tp',Base_Color=(.03,.03,.035),Roughness=.3))
  for g in(-1,1):torus((X+g*.60,-.1,.58),.12,.032,mat('ku%d'%g,Base_Color=(.03,.03,.035),Roughness=.3),(.35,0,0),(.8,1,1))
  grup('tencere')
# yumurta
if 1:
  m=gur(mat('yu',Roughness=.5,Subsurface_Weight=.1),26,(.60,.33,.19),(.86,.60,.42),.06,60,(.28,.42));X=.84;q=[(0,-.40)]
  for i in range(1,48):a=-math.pi/2+math.pi*i/48;q.append((.33*math.cos(a)*(1-.10*math.sin(a)),.40*math.sin(a)+(.06*max(0,math.sin(a))**2)))
  q.append((0,.46));tornala((X,-.15,.56),q,m)
  tornala((X,-.15,0),[(0,0),(.21,0),(.22,.03),(.11,.08),(.11,.14),(.25,.22),(.32,.36),(.295,.36),(.20,.22),(0,.2)],mat('yk',Base_Color=(.16,.52,.56),Roughness=.2,Coat_Weight=.5));grup('yumurta')
# pizza kutusu (tencerenin üstünde)
if 1:
  kt=gur(mat('kt',Roughness=.85),9,(.62,.40,.22),(.76,.53,.32),.08,40);X=.12
  kutu((X,.05,1.34),(1.62,1.5,.44),kt,.02);kutu((X,.03,1.64),(1.70,1.58,.18),kt,.015);kz2=mat('kz2',Base_Color=(.72,.06,.04),Roughness=.7);kutu((X,-.762,1.64),(1.705,.012,.182),kz2,.0)
  pass
  grup('pizza')
  if K not in('pizza','pizzali'):[setattr(o,'hide_render',True) for o in KH['pizza']]
if K=='bos':[setattr(o,'hide_render',True) for n in KH for o in KH[n]]
if K in('dolu','pizzali'):[setattr(o,'visible_camera',False) for n in KH for o in KH[n]]
if K in KH:
  for o in sc.objects:
    if o.type=='MESH' and o not in KH[K]:o.visible_camera=False
  if K!='pizza' :pass
  sc.render.film_transparent=True
alan((0,1.2,2.40),(0,.2,0),46,(1,.95,.86),2.6,.5)
alan((0,-4.5,3.6),(0,0,.5),150,(1,.90,.80),2.4);alan((-3,-4,.8),(0,0,.5),40,(.70,.84,1),1.5);alan((0,.3,4.9),(0,.3,2.5),60,(1,.95,.88),2.5)

# ---------- MUTFAK: dışarıdan çekim (ac, kapali, kisi) ----------
MUT=K in('ac','kapali','kisi')
if MUT:
  [setattr(o,'hide_render',True) for o in KH['pizza']]
  for o in list(sc.objects):
    if o.type=='LIGHT':bpy.data.objects.remove(o)
  wd.node_tree.nodes['Background'].inputs[0].default_value=(.035,.05,.11,1)
  govde=mat('gv',Base_Color=(.62,.16,.13),Roughness=.25,Coat_Weight=.5);kr2=mat('kr2',Metallic=1,Base_Color=(.85,.82,.78),Roughness=.2)
  for x in(-1,1):kutu((x*2.06,.35,1),(.24,3.0,7.3),govde,.08)
  kutu((0,.35,4.62),(4.36,3.0,.30),govde,.08);kutu((0,.35,-2.55),(4.36,2.9,.30),govde,.08)
  for x in(-1.7,1.7):kutu((x,-.7,-2.85),(.3,.3,.35),mat('ay%f'%x,Base_Color=(.05,.05,.06)),.03)
  def kapi(l,r):
    e=bpy.data.objects.new('kp',None);sc.collection.objects.link(e);e.location=(2.18,-1.18,1);e.rotation_euler=(0,0,r)
    P_=[kutu((-2.18,-.16,0),(4.36,.32,7.36),govde,.14),kutu((-3.95,-.42,.5),(.13,.13,1.9),kr2,.05),kutu((-3.95,-.34,1.3),(.1,.2,.1),kr2,.02),kutu((-3.95,-.34,-.3),(.1,.2,.1),kr2,.02)]
    P_+=[kutu((-1.5,-.335,1.3),(.72,.02,.72),mat('no',Base_Color=(.98,.84,.35),Roughness=.8),.0,(0,.08,0)),kure((-1.5,-.37,1.62),(.07,.05,.07),mat('mg',Base_Color=(.1,.35,.75),Roughness=.3)),kutu((-2.6,-.335,.9),(.8,.02,1.0),mat('ft',Base_Color=(.93,.92,.88),Roughness=.6),.0,(0,-.06,0)),kutu((-2.6,-.35,.97),(.66,.02,.72),mat('ft2',Base_Color=(.20,.45,.55),Roughness=.6),.0,(0,-.06,0)),kure((-2.6,-.37,1.40),(.07,.05,.07),mat('mg2',Base_Color=(.9,.35,.1),Roughness=.3))]
    P_+=[kutu((-2.18,.10,z),(3.5,.5,.10),pl2,.03) for z in(-1.6,.2,1.9)]+[kutu((-2.18,.33,z+.28),(3.5,.05,.30),cam,.02) for z in(-1.6,.2,1.9)]
    P_+=[sil((-3.0,.10,-1.0),.20,1.0,mat('s1',Base_Color=(.85,.25,.10),Roughness=.3),.04),sil((-2.3,.10,-1.05),.17,.9,mat('s2',Base_Color=(.90,.75,.15),Roughness=.3),.04),sil((-1.4,.10,.65),.2,.7,mat('s3',Base_Color=(.2,.45,.2),Roughness=.3),.04)]
    for o in P_:o.parent=e
  kapi(0,0 if K=='kapali' else math.radians(112))
  du=gur(mat('du',Roughness=.8),3,(.22,.30,.38),(.27,.36,.45),.05);kutu((0,2.1,2),(40,.2,18),du,0)
  zm=gur(mat('zm',Roughness=.35),2.2,(.23,.13,.08),(.34,.20,.12),.05);kutu((0,-8,-3.1),(40,30,.2),zm,0)
  for i in range(-9,10):kutu((i*1.5,-8,-2.995),(.03,30,.012),mat('cz',Base_Color=(.10,.05,.03)),0)
  dl=mat('dl',Base_Color=(.86,.80,.70),Roughness=.45);tz=mat('tz',Base_Color=(.42,.25,.15),Roughness=.4)
  for x in(5.0,-5.0):
    kutu((x,.6,-1.2),(4.6,2.8,3.6),dl,.06);kutu((x,.5,.72),(4.8,3.1,.24),tz,.05)
    for u in(-1,1):kutu((x+u*1.12,-.84,-1.2),(2.0,.08,3.0),dl,.06);kutu((x+u*.3,-.95,-.2),(.10,.10,.6),kr2,.03)
  kutu((5.0,1.2,5.2),(4.6,1.7,2.6),dl,.06);kutu((3.9,.30,4.6),(.1,.1,.6),kr2,.03)
  # çaydanlık, bitki, pencere, saat
  tornala((3.9,.1,.84),[(0,0),(.55,0),(.62,.25),(.5,.65),(.3,.78),(0,.80)],kr2);kure((3.9,.1,1.70),(.09,.09,.08),mat('ck',Base_Color=(.05,.05,.05)))
  tornala((-3.5,.2,.84),[(0,0),(.32,0),(.42,.6),(.36,.6),(0,.55)],mat('sk',Base_Color=(.75,.36,.20),Roughness=.7))
  yp=mat('yp',Base_Color=(.10,.36,.14),Roughness=.5)
  for i in range(14):a=i*2.4;kure((-3.5+.30*math.cos(a),.2+.30*math.sin(a),1.75+.05*i),(.10,.05,.34),yp,(.5*math.sin(a),.7*math.cos(a),a))
  pc=mat('pc',Base_Color=(.02,.03,.08),Emission_Color=(.10,.17,.42),Emission_Strength=1.0);kutu((-5.0,1.98,3.9),(3.0,.06,3.0),pc,0)
  for x,z,a,b in((-5,2.4,3.3,.16),(-5,5.4,3.3,.16),(-6.5,3.9,.16,3.1),(-3.5,3.9,.16,3.1),(-5,3.9,.10,3.0),(-5,3.9,3.0,.10)):kutu((x,1.92,z),(a,.16,b),dl,.03)
  kure((-4.3,1.93,4.7),(.38,.03,.38),mat('ayy',Base_Color=(0,0,0),Emission_Color=(1,.95,.80),Emission_Strength=4))
  # battaniyeli kişi (sırtı dönük)
  _on.update(o.name for o in sc.objects);X,Yk=-1.0,-4.6
  bt=gur(mat('bt',Roughness=.95,Sheen_Weight=.6),2.5,(.16,.20,.50),(.22,.27,.62),.25,26);me=bpy.data.meshes.new('b');N=180;V=[];F=[]
  pr=[(1.22,-2.72),(1.24,-2.2),(1.18,-1.4),(1.12,-.6),(1.08,.1),(1.02,.6),(.86,1.0),(.60,1.25),(.46,1.38)]
  for j in range(41):
    u=j/40*(len(pr)-1);i=min(int(u),len(pr)-2);q=u-i;R=pr[i][0]*(1-q)+pr[i+1][0]*q;Z=pr[i][1]*(1-q)+pr[i+1][1]*q;k=1-j/40
    for n in range(N):a=2*math.pi*n/N;r_=R*(1+.055*k*math.sin(a*9+1.3*math.sin(a*2))+.025*math.sin(a*4+j*.12));V.append((X+r_*math.cos(a),Yk+r_*.80*math.sin(a),Z+(.10*math.sin(a*5) if j==0 else 0)))
  for j in range(40):F+=[(j*N+n,j*N+(n+1)%N,(j+1)*N+(n+1)%N,(j+1)*N+n) for n in range(N)]
  me.from_pydata(V,[],F);o=bpy.data.objects.new('b',me);sc.collection.objects.link(o);ekle(o,bt)
  for i in range(26):  # yıldız desen
    a=random.uniform(math.pi*1.02,math.pi*1.98);z=random.uniform(-2.4,.5);R=1.20 if z<-.8 else 1.09;kure((X+R*1.035*math.cos(a),Yk+R*.80*1.035*math.sin(a),z),(.075,.03,.075),mat('yd%d'%i,Base_Color=(.98,.82,.35),Roughness=.8),(0,0,a+math.pi/2))
  torus((X,Yk,1.30),.50,.17,bt,(0,0,0),(1,.85,1))
  tn=mat('tn',Base_Color=(.80,.52,.38),Roughness=.5,Subsurface_Weight=.1);sc_=gur(mat('sc',Roughness=.55),9,(.05,.025,.015),(.13,.065,.035),.6,30)
  kure((X,Yk,2.05),(.70,.68,.78),tn);kure((X,Yk-.07,2.16),(.80,.76,.80),sc_)
  for i in range(34):a=i*2.399;t=i/34;rr=math.sqrt(t);kure((X+.62*rr*math.cos(a),Yk-.25+.40*rr*math.sin(a),2.80-.45*t),(.085,.085,.30),sc_,(.9*rr*math.sin(a+1),.9*rr*math.cos(a),a))
  for u in(-1,1):kure((X+u*.79,Yk+.05,2.0),(.10,.14,.20),tn);kure((X+u*.45,Yk-.25,-2.86),(.34,.58,.20),mat('tr%d'%u,Base_Color=(.90,.45,.50),Roughness=.95,Sheen_Weight=.7))
  grup('kisi')
  acik=K!='kapali'
  if acik:
    alan((0,1.2,2.40),(0,.2,0),150,(1,.95,.86),2.6,.5);alan((0,-.95,1.2),(-.4,-9,0),620,(1,.93,.80),3.2,5.5);alan((0,.3,4.3),(0,.3,2.5),80,(1,.95,.88),2.5)
  alan((-9,-6,9),(0,-2,0),330 if acik else 520,(.45,.60,1),4);alan((7,-12,8),(0,-3,0),150 if acik else 230,(1,.70,.45),4)
  alan((-5,1.6,4),(-3,-6,-2),60,(.5,.65,1),2)
  if K!='kisi':[setattr(o,'hide_render' if K=='kapali' else 'visible_camera',K=='kapali') for o in KH['kisi']]
  else:
    for o in sc.objects:
      if o.type=='MESH' and o not in KH['kisi']:o.visible_camera=False
    sc.render.film_transparent=True
c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.angle=2*math.atan(1.6/9);o=bpy.data.objects.new('c',c);o.location=(0,-9.15,1.096);o.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(o);sc.camera=o;c.dof.use_dof=K in('bos','dolu','pizzali');c.dof.focus_distance=9.1;c.dof.aperture_fstop=.35
if MUT:c.angle=math.radians(26.5);o.location=(2.6,-21,2.2);o.rotation_euler=(Vector((.15,0,.95))-o.location).to_track_quat('-Z','Y').to_euler();c.dof.use_dof=False
sc.render.engine='CYCLES';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=7;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.03;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.35
sc.render.resolution_x=1080;sc.render.resolution_y=1920;sc.render.resolution_percentage=PR;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
sc.render.filepath=O+K+'.png';bpy.ops.render.render(write_still=True)
