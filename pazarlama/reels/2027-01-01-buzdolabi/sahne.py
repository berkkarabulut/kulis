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
c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.angle=2*math.atan(1.6/9);o=bpy.data.objects.new('c',c);o.location=(0,-9.15,1.096);o.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(o);sc.camera=o;c.dof.use_dof=K in('bos','dolu','pizzali');c.dof.focus_distance=9.1;c.dof.aperture_fstop=.35
sc.render.engine='CYCLES';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=7;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.03;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.35
sc.render.resolution_x=1080;sc.render.resolution_y=1920;sc.render.resolution_percentage=PR;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
sc.render.filepath=O+K+'.png';bpy.ops.render.render(write_still=True)
