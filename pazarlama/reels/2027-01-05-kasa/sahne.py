"""python3 sahne.py PARÇA örnek yüzde  (parçalar aşağıda)"""
import bpy,math,random,sys
from mathutils import Vector
K,S,PR=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);O='/home/claude/is/kasa/'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(6)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():
    if 'Color' in a and len(v)==3:v=(*v,1)
    b.inputs[a.replace('_',' ')].default_value=v
  return m
def gur(m,s,r0,r1,bump=.1,bs=None,olc=(1,1,1)):
  nt=m.node_tree;L=nt.links.new;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=olc;n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=8;r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position,e[1].position=.35,.7;e[0].color=(*r0,1);e[1].color=(*r1,1);L(tc.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],n.inputs[0]);L(n.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color']);n2=nt.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=bs or s;n2.inputs['Detail'].default_value=4;L(mp.outputs[0],n2.inputs[0]);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=.03;L(n2.outputs[0],bu.inputs['Height']);L(bu.outputs[0],b.inputs['Normal']);return m
def ekle(o,m,b=0):
  o.data.materials.append(m)
  if b:q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=4;q.limit_method='ANGLE'
  o.data.shade_smooth();return o
def kutu(l,s,m,b=.02,rot=(0,0,0)):
  bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True);o.location=l;o.rotation_euler=rot;return ekle(o,m,b)
def sil(l,r,h,m,b=.01,r2=None,rot=(0,0,0)):
  bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=h,location=l,vertices=96,rotation=rot);return ekle(bpy.context.object,m,b)
def alan(loc,h,en,c,s,sy=None):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s
  if sy:l.shape='RECTANGLE';l.size_y=sy
  o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
def kam(loc,h,ac,w=1080,hh=1920,f=None):
  c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.angle=math.radians(ac);o=bpy.data.objects.new('c',c);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o);sc.camera=o;sc.render.resolution_x=w;sc.render.resolution_y=hh
  if f:c.dof.use_dof=True;c.dof.focus_distance=f;c.dof.aperture_fstop=.6
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'].inputs[0]
sc.render.engine='CYCLES';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.03;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.image_settings.file_format='PNG'


def cub(a,b,r,m):a,b=Vector(a),Vector(b);d=b-a;bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d.length,location=(a+b)/2,vertices=48);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return ekle(o,m)
def kure(l,s,m,rot=(0,0,0)):bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=l,segments=64,ring_count=32,rotation=rot);o=bpy.context.object;o.scale=s;return ekle(o,m)
def torus(l,R,r,m,rot=(math.pi/2,0,0)):bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=l,rotation=rot,major_segments=128,minor_segments=24);return ekle(bpy.context.object,m)
def orto(w,h,gen,x=0,z=0):
  c=bpy.data.cameras.new('c');c.type='ORTHO';c.sensor_fit='HORIZONTAL';c.ortho_scale=gen;o=bpy.data.objects.new('c',c);o.location=(x,-12,z);o.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(o);sc.camera=o;sc.render.resolution_x=w;sc.render.resolution_y=h
X90=(math.pi/2,0,0)
def say():sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA'
def celik(n,c,r,sc_=6,olc=(1,1,1)):
  m=gur(mat(n,Metallic=1,Roughness=r),sc_,tuple(v*.72 for v in c),c,.05,60,olc);return m
if K in('on','cark','surgu'):
  bg.default_value=(.05,.06,.085,1);sc.view_settings.exposure=.55
  du=celik('du',(.13,.155,.19),.42,3);kp=celik('kp',(.42,.45,.50),.26,5);kn=celik('kn',(.24,.26,.31),.30,5);pr=mat('pr',Metallic=1,Base_Color=(.83,.56,.24),Roughness=.22);kr=mat('kr',Metallic=1,Base_Color=(.80,.80,.84),Roughness=.10);sy=mat('sy',Base_Color=(.01,.01,.014),Roughness=.5);cz=-.15
  G=[];W=[];B=[]
  G.append(kutu((0,.6,0),(8,.6,12),du,0))
  for i in range(-2,3):
    for j in range(-3,4):G.append(kutu((i*1.8,.26,j*1.8+.75),(1.74,.12,1.74),du,.04));[G.append(kure((i*1.8+a*.75,.19,j*1.8+.75+b*.75),(.055,.04,.055),kn)) for a in(-1,1) for b in(-1,1)]
  G.append(sil((0,.10,cz),2.02,.40,kn,.05,rot=X90));G.append(torus((0,-.10,cz),1.90,.09,pr));G.append(sil((0,-.06,cz),1.74,.36,kp,.08,rot=X90));G.append(torus((0,-.24,cz),1.30,.035,kn));G.append(sil((0,-.22,cz),1.22,.12,kn,.04,rot=X90))
  for i in range(24):q=i/24*2*math.pi;G.append(sil((1.52*math.cos(q),-.25,cz+1.52*math.sin(q)),.065,.08,kr,.015,rot=X90))
  # mektup yarığı
  G.append(kutu((0,-.31,1.02),(1.5,.10,.30),pr,.05));G.append(kutu((0,-.365,1.0),(1.26,.05,.07),sy,0))
  for x in(-1,1):
    for z in(.95,-1.25):G.append(kutu((x*2.36,-.10,z),(.80,.46,.62),kn,.06));G.append(kutu((x*2.36,-.35,z),(.56,.06,.38),kp,.03));G.append(torus((x*2.36,-.38,z),.12,.025,pr));G.append(kutu((x*1.30,-.22,z),(.34,.24,.44),kn,.05)) if 0 else None
  # çark
  W.append(sil((0,-.62,0),.26,.30,pr,.05,rot=X90));W.append(torus((0,-.62,0),.74,.065,kr))
  for i in range(5):q=i/5*2*math.pi+math.pi/2;W.append(cub((0,-.62,0),(.93*math.cos(q),-.62,.93*math.sin(q)),.045,kr));W.append(kure((.95*math.cos(q),-.62,.95*math.sin(q)),(.09,.09,.09),pr))
  B.append(cub((-.45,-.36,0),(.45,-.36,0),.115,kr));B.append(cub((.30,-.36,0),(.36,-.36,0),.135,pr))
  if K=='on':o=sil((0,-.36,cz),.36,.1,kp,.03,rot=X90);G.append(o)
  for L,k in((G,'on'),(W,'cark'),(B,'surgu')):
    for o in L:
      if o:o.hide_render=(k!=K)
  alan((-3.5,-5,5.5),(0,0,.3),620,(1,.93,.84),1.6,3);alan((4.5,-4.5,-1),(0,0,0),300,(.40,.60,1),.8,4);alan((0,-6,-5),(0,0,0),120,(1,.45,.28),3);alan((0,-3,6),(0,0,1),200,(1,1,1),4,.5)
  if K=='on':orto(1200,2100,6.0)
  else:say();orto(520,520,2.6)
if K=='arka':
  bg.default_value=(.014,.014,.024,1);sc.view_settings.exposure=.65
  nt=None;tah=gur(mat('tah',Roughness=.8),1.6,(.36,.21,.10),(.56,.36,.18),.12,24,(1,1,7));ka=gur(mat('ka',Roughness=.75),2,(.46,.29,.13),(.64,.44,.23),.1,24,(6,1,1));yr=gur(mat('yr',Roughness=.65),1.5,(.055,.042,.045),(.10,.075,.07),.1,30,(1,9,1));sy=mat('sy',Base_Color=(.012,.012,.016),Roughness=.5)
  kutu((0,3,0),(20,.2,20),mat('uz',Base_Color=(.02,.022,.04),Roughness=1),0);kutu((0,-3,-2.6),(20,14,.2),yr,0)
  # kasanın arkası: kontrplak dekor
  for i in range(-1,2):
    for j in range(3):kutu((i*1.72,1.2,-1.5+j*2.0),(1.70,.05,1.98),tah,.008)
  for x in(-2.5,-.86,.86,2.5):kutu((x,1.10,.6),(.14,.14,6.2),ka,.01)
  for z in(-2.3,-.5,1.5,3.6):kutu((0,1.12,z),(5.2,.12,.14),ka,.01)
  for x in(-1.7,1.7):cub((x,1.0,2.6),(x*1.05,-1.0,-2.5),.07,ka);kutu((x*1.05,-1.0,-2.38),(.7,.42,.28),mat('kum%d'%x,Base_Color=(.36,.27,.17),Roughness=1),.12)
  sil((0,1.0,.9),.95,.10,ka,.02,rot=X90);kutu((0,.92,.9),(.22,.12,1.3),tah,.01)
  # okuma kürsüsü: ters sandık
  for j in range(3):kutu((0,-.2,-2.3+j*.42),(1.5,.9,.38),ka,.015)
  kutu((0,-.68,-1.85),(.12,.06,1.2),tah,.01)
  sil((0,-.5,4.6),.012,2.4,sy,0);sil((0,-.5,3.36),.07,.16,sy,.01);b=kure((0,-.5,3.2),(.13,.13,.16),mat('amp',Base_Color=(0,0,0),Emission_Color=(1,.72,.38),Emission_Strength=16))
  l=bpy.data.lights.new('n','POINT');l.energy=420;l.color=(1,.70,.38);l.shadow_soft_size=.16;o=bpy.data.objects.new('n',l);o.location=(0,-.8,3.0);sc.collection.objects.link(o)
  alan((-5,-5,3),(0,1,0),160,(.40,.52,1),2);alan((5,-6,0),(0,0,-1),60,(1,.45,.3),2);kam((0,-13,.9),(0,0,.55),25.5)
if K in('govde_on','govde_arka','kafa_on','kafa_arka'):
  bg.default_value=(.06,.06,.09,1);sc.view_settings.exposure=.75;A=K.endswith('arka')
  gr=gur(mat('gr',Roughness=.7,Sheen_Weight=.5),5,(.30,.33,.40),(.42,.45,.53),.25,30);kg=gur(mat('kg',Roughness=.7),6,(.10,.115,.15),(.17,.19,.24),.25,30);bo=mat('bo',Metallic=.55,Base_Color=(.10,.30,.26),Roughness=.32);bo2=mat('bo2',Metallic=.55,Base_Color=(.30,.13,.34),Roughness=.34);kf=gur(mat('kf',Roughness=.6),6,(.17,.21,.29),(.25,.30,.39),.2,30);gg=mat('gg',Base_Color=(.13,.10,.10),Roughness=.4);by=mat('by',Base_Color=(.85,.80,.76),Roughness=.6);ay=mat('ay',Base_Color=(.75,.20,.12),Roughness=.5)
  f=-1 if not A else 1   # yüz yönü
  if K.startswith('govde'):
    kure((0,0,-.55),(.60,.62,.78),gr);kure((0,f*.12,.08),(.36,.36,.42),bo2);kure((0,f*.10,.26),(.31,.31,.30),bo)
    for x in(-1,1):
      kure((x*.52,-f*.06,-.58),(.17,.50,.62),kg,(0,x*.14,0))
      if A:[kure((x*(.30-.06*i),-.60,-.98+.16*i),(.20,.05,.30),kg,(0,x*.5,0)) for i in range(2)]
      if not A:
        cub((x*.22,-.15,-1.2),(x*.22,-.22,-1.52),.035,ay);[cub((x*.22,-.22,-1.52),(x*.22+q*.13,-.52,-1.55),.03,ay) for q in(-1,0,1)]
    if A:[kutu((i*.13,-.42,-1.38),(.15,.05,.62),kg,.02,(.35,0,-i*.05)) for i in(-1,0,1)]
  else:
    kure((0,0,0),(.36,.36,.35),kf);kure((0,f*.0,-.16),(.30,.30,.24),kf)
    if not A:
      bpy.ops.mesh.primitive_cone_add(radius1=.095,radius2=.018,depth=.34,location=(0,-.46,-.10),rotation=(math.pi/2+.35,0,0),vertices=48);ekle(bpy.context.object,gg);kure((-.045,-.36,-.02),(.065,.06,.05),by);kure((.045,-.36,-.02),(.065,.06,.05),by)
    else:kure((0,-.05,-.28),(.27,.30,.12),bo)
  alan((0,-1.6 if A else -2.4,4.5),(0,0,0),90 if A else 130,(1,.74,.44),.8);alan((-4,-4,1.5),(0,0,0),60 if A else 90,(.45,.58,1),1);alan((3.4,-3,-.6),(0,0,0),40,(1,.5,.35),.8)
  if A:alan((0,3,2.5),(0,0,0),220,(1,.72,.4),1.2)
  say();orto(600,900,2.0,0,-.55) if K.startswith('govde') else orto(420,420,1.4)
sc.render.filepath=O+K+'.png';sc.render.resolution_percentage=PR;bpy.ops.render.render(write_still=True)
