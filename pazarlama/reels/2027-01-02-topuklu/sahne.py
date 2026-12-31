"""python3 sahne.py tavan|lamba|cephe S"""
import bpy,math,random,sys
from mathutils import Vector
K,S=sys.argv[1],int(sys.argv[2]);O='/home/claude/is/topuk/'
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
if K in('tavan','lamba'):
  bg.default_value=(.012,.016,.035,1);sc.view_settings.exposure=.7
  dv=gur(mat('dv',Roughness=.9),3,(.34,.36,.46),(.40,.42,.52),.12,40);tv=gur(mat('tv',Roughness=.95),2.2,(.46,.46,.52),(.56,.55,.60),.16,60)
  A=[]
  A.append(kutu((0,0,3.0),(9,9,.1),tv,0));A.append(kutu((0,3.2,1),(9,.1,6),dv,0));A.append(kutu((-2.9,0,1),(.1,9,6),dv,0))
  kr=mat('kr',Base_Color=(.72,.70,.72),Roughness=.6)
  for h,z in((.16,2.87),(.08,2.76)):A.append(kutu((0,3.2-h,z),(9,h*1.6,.12),kr,.03));A.append(kutu((-2.9+h,0,z),(h*1.6,9,.12),kr,.03))
  pr=mat('per',Base_Color=(.30,.045,.06),Roughness=.75,Sheen_Weight=.6)  # perde
  for i in range(16):A.append(sil((.9+i*.14,3.02+.05*math.sin(i*1.9),.6),.085,4.2,pr))
  sp=mat('sp',Base_Color=(.90,.52,.30),Roughness=.55,Transmission_Weight=.15);px=mat('px',Metallic=1,Base_Color=(.75,.55,.32),Roughness=.3);LB=[]
  LB.append(sil((0,.6,2.93),.22,.06,px));LB.append(sil((0,.6,2.38),.012,1.1,mat('ip',Base_Color=(.02,.02,.02)),0))
  bpy.ops.mesh.primitive_cone_add(radius1=.62,radius2=.26,depth=.52,location=(0,.6,1.62),vertices=96,end_fill_type='NOTHING');o=bpy.context.object;q=o.modifiers.new('s','SOLIDIFY');q.thickness=.02;LB.append(ekle(o,sp));LB.append(sil((0,.6,1.90),.08,.14,px))
  bpy.ops.mesh.primitive_uv_sphere_add(radius=.13,location=(0,.6,1.60));LB.append(ekle(bpy.context.object,mat('amp',Base_Color=(.9,.88,.82),Roughness=.3)))
  alan((-.6,-2.2,-1.2),(0,.8,3),26,(1,.42,.26),.4)              # telefonun mercan ışığı
  alan((4.2,1.6,1.4),(-2.4,1.0,2.6),160,(.42,.58,1),.5,1.6)      # sokaktan gelen mavi
  alan((0,-3,0),(0,1,3),16,(.5,.6,1),4)
  if K=='tavan':
    for o in LB:o.visible_camera=False
  else:
    for o in A:o.visible_camera=False
    sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA'
  kam((-.1,-2.6,-.9),(0,.95,2.05),46)
if K=='cephe':
  bg.default_value=(.010,.016,.045,1);sc.view_settings.exposure=.65
  sv=gur(mat('sv',Roughness=.9),2,(.20,.155,.15),(.27,.215,.20),.25,30);ce=mat('ce',Base_Color=(.42,.38,.36),Roughness=.6);de=mat('de',Metallic=.8,Base_Color=(.03,.03,.04),Roughness=.45);bt=gur(mat('bt',Roughness=.9),4,(.17,.15,.15),(.24,.215,.21),.2,40)
  kutu((0,.6,0),(16,1,26),sv,0)
  lit=len(sys.argv)>3
  for k in range(-3,4):
    z=k*2.9;kutu((0,.02,z-1.42),(16,.22,.16),ce,.02)
    for x in(-3.7,0,3.7):
      on=(k in(0,1)) and x==0
      if on:g=mat('g%d'%k,Base_Color=(0,0,0),Emission_Color=(1,.60,.26) if k==1 else (1,.70,.40),Emission_Strength=3.2)
      else:g=mat('gk%d%d'%(k,x*10),Base_Color=(.012,.018,.035),Roughness=.08,Coat_Weight=1)
      kutu((x,.02,z),(2.1,.10,2.0),g,0)
      for sx in(-1,1):kutu((x+sx*1.09,-.02,z),(.12,.2,2.16),ce,.02)
      for sz in(-1,1):kutu((x,-.02,z+sz*1.05),(2.3,.2,.12),ce,.02)
      kutu((x,-.03,z),(.07,.12,2.0),ce,.01)
      # balkon
      kutu((x,-.55,z-1.40),(2.7,1.15,.16),bt,.03)
      for i in range(15):kutu((x-1.26+i*.18,-1.08,z-1.02),(.03,.03,.72),de,0)
      kutu((x,-1.08,z-.66),(2.62,.06,.06),de,.01)
      if on:
        l=bpy.data.lights.new('l','AREA');l.energy=26;l.color=(1,.66,.34);l.shape='RECTANGLE';l.size=2;l.size_y=1.9;o=bpy.data.objects.new('l',l);o.location=(x,-.10,z);o.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(o);o.visible_camera=False
    # klima, saksı
    if k%2:kutu((1.9,-.25,z-.75),(.95,.42,.66),mat('kl%d'%k,Base_Color=(.5,.5,.5),Roughness=.5),.05)
    sil((-3.0+(k%3)*.4,-.8,z-1.2),.17,.28,mat('sk%d'%k,Base_Color=(.45,.15,.08),Roughness=.7),.02,.21)
  alan((-9,-10,13),(0,0,1),1500,(.42,.56,1),3);alan((8,-12,-9),(0,0,-3),420,(1,.52,.25),2);kam((0,-24,1.4),(0,0,1.4),20.5)
sc.render.filepath=O+K+'.png';bpy.ops.render.render(write_still=True)
