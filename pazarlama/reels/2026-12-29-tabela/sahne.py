import bpy,math,random,sys
from mathutils import Vector
MOD,W,H,S,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
# z=0 tabelanın üst kenarı. tabela düzlemi y=0, genişlik 9.6, yükseklik 10.7. zemin z=-24.4
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(5)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
  return m
def kutu(l,s,m,b=.06,rot=None,seg=3):
  bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True);o.data.materials.append(m)
  if b:q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=seg
  o.location=l
  if rot:o.rotation_euler=rot
  o.data.shade_smooth();return o
def sil(l,r,h,m,rot=(0,0,0),v=40):
  bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=l,rotation=rot,vertices=v);o=bpy.context.object;o.data.materials.append(m);o.data.shade_smooth();return o
Z0=-24.4
kasa=mat('kasa',Base_Color=(.03,.028,.032,1),Roughness=.42,Metallic=.4);gri=mat('gri',Base_Color=(.42,.42,.42,1),Roughness=.75,Specular_IOR_Level=.15);celik=mat('celik',Base_Color=(.10,.10,.115,1),Roughness=.4,Metallic=.7)
tas=mat('tas',Base_Color=(.20,.165,.15,1),Roughness=.8);vag=mat('vagon',Base_Color=(.028,.05,.075,1),Roughness=.25,Coat_Weight=.6);serit=mat('serit',Base_Color=(.75,.25,.12,1),Roughness=.4)
cam=mat('cam',Base_Color=(0,0,0,1),Emission_Color=(1,.62,.28,1),Emission_Strength=2.2);camk=mat('camk',Base_Color=(.01,.012,.02,1),Roughness=.08);amp=mat('amp',Emission_Color=(1,.74,.45,1),Emission_Strength=22);gece=mat('gece',Base_Color=(0,0,0,1),Emission_Color=(.16,.30,.75,1),Emission_Strength=1.7)
# tabela
kutu((0,.62,-5.35),(10.1,1.2,11.2),kasa,.12);kutu((0,0,-5.35),(9.6,.04,10.7),gri,0)
for x in(-5.0,5.0):kutu((x,-.10,-5.35),(.24,.30,11.2),kasa,.05)
for z in(.12,-10.82):kutu((0,-.10,z),(10.24,.30,.24),kasa,.05)
kutu((0,-1.3,.75),(10.2,.35,.28),kasa,.08);kutu((0,-1.32,.59),(9.6,.22,.05),mat('fl',Emission_Color=(1,.86,.68,1),Emission_Strength=16),0)
for x in(-4.2,4.2):sil((x,.6,8),.11,16,celik);kutu((x,-.5,.78),(.12,1.7,.12),celik,.03)
# salon: sütunlar, kemer kirişleri, vagonlar
for i in range(12):
  y=-8+i*11
  for s in(-1,1):
    x=s*8.6;sil((x,y,-9.5),.36,30,celik);sil((x,y,Z0+.6),.62,1.2,celik)
    kutu((x*1.0,y,3.8),(.5,.5,3),celik,.05)
    c=bpy.data.curves.new('k','CURVE');c.dimensions='3D';c.bevel_depth=.16;sp=c.splines.new('POLY');sp.points.add(16)
    for k in range(17):a=k/16*math.pi/2;sp.points[k].co=(s*(8.6-8.6*(1-math.cos(a))),y,3+7*math.sin(a),1)
    o=bpy.data.objects.new('k',c);c.materials.append(celik);sc.collection.objects.link(o)
  if i%1==0 and i>0:
    for s in(-1,1):sil((s*4.6,y+4,-9.2),.05,8,celik);bpy.ops.mesh.primitive_uv_sphere_add(radius=.42,location=(s*4.6,y+4,-13.4));bpy.context.object.data.materials.append(amp)
for s in(-1,1):
  for v in range(4):
    y0=6+v*27;x=s*13.2;kutu((x,y0+13,Z0+4.4),(5.6,26,8.0),vag,.7,None,6);kutu((x-s*2.82,y0+13,Z0+2.3),(.03,25.6,.35),serit,0)
    for k in range(9):kutu((x-s*2.82,y0+2.2+k*2.7,Z0+5.4),(.04,1.75,2.0),cam if random.random()<.72 else camk,.02)
zem=mat('zemin',Base_Color=(.085,.075,.078,1),Roughness=.16,Specular_IOR_Level=.6);nt=zem.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.55;n.inputs['Detail'].default_value=7;r=nt.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.35;r.inputs[2].default_value=.7;r.inputs[3].default_value=.06;r.inputs[4].default_value=.42;nt.links.new(tc.outputs['Object'],n.inputs[0]);nt.links.new(n.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Roughness']);br=nt.nodes.new('ShaderNodeTexBrick');br.offset=0;br.inputs['Scale'].default_value=.42;br.inputs['Mortar Size'].default_value=.006;br.inputs['Color1'].default_value=(.10,.088,.09,1);br.inputs['Color2'].default_value=(.075,.066,.07,1);br.inputs['Mortar'].default_value=(.02,.018,.02,1);br.inputs['Row Height'].default_value=.5;nt.links.new(tc.outputs['Object'],br.inputs[0]);nt.links.new(br.outputs[0],b.inputs['Base Color'])
kutu((0,40,Z0-.5),(19.6,160,1),zem,0)
for s in(-1,1):kutu((s*8.9,40,Z0+.01),(.42,160,.03),mat('sari',Base_Color=(.85,.42,.08,1),Roughness=.5),0)
# arka duvar: büyük kemerli pencere
kutu((0,112,-6),(70,1,60),mat('duvar',Base_Color=(.05,.045,.06,1),Roughness=.9),0)
P=[(-7,0),(7,0)]+[(7*math.cos(a/24*math.pi),13+7*math.sin(a/24*math.pi)) for a in range(25)];me=bpy.data.meshes.new('p');me.from_pydata([(x,111.3,Z0+2+z) for x,z in P],[],[list(range(len(P)))]);me.materials.append(gece);o=bpy.data.objects.new('p',me);sc.collection.objects.link(o)
for x in(-4.6,-2.3,0,2.3,4.6):kutu((x,111.1,Z0+11),(.28,.3,20),celik,0)
for z in(4,8,12,16):kutu((0,111.1,Z0+z),(14,.3,.28),celik,0)
# bank, valiz, telefon
ah=mat('ahsap',Base_Color=(.24,.085,.035,1),Roughness=.35,Coat_Weight=.4);by=-9
for k in range(4):kutu((0,by-.75+k*.42,Z0+1.55),(6.2,.34,.12),ah,.04)
for k in range(3):kutu((0,by+.98+.10*k,Z0+2.15+k*.45),(6.2,.10,.34),ah,.04)
for x in(-2.6,2.6):kutu((x,by-.1,Z0+.75),(.16,1.7,.16),celik,.03);kutu((x,by-.8,Z0+.75),(.16,.16,1.5),celik,.03);kutu((x,by+.8,Z0+1.5),(.16,.16,3.0),celik,.03)
val=mat('valiz',Base_Color=(.62,.17,.09,1),Roughness=.42,Coat_Weight=.3);kutu((3.95,by+.1,Z0+1.35),(1.9,.85,2.4),val,.16);kutu((3.95,by+.1,Z0+2.75),(.75,.14,.09),celik,.03);[kutu((x,by+.1,Z0+2.62),(.09,.12,.3),celik,.02) for x in(3.6,4.3)];[kutu((x,by-.34,Z0+1.35),(.12,.04,2.42),mat('ky%f'%x,Base_Color=(.12,.05,.03,1),Roughness=.5),.01) for x in(3.4,4.5)]
ek=mat('ek',Base_Color=(0,0,0,1),Emission_Color=(.62,.74,1,1),Emission_Strength=9);kutu((-1.2,by-.72,Z0+2.06),(.46,.06,.92),kasa,.03,(-.35,0,.12));kutu((-1.2,by-.765,Z0+2.06),(.40,.02,.84),ek,0,(-.35,0,.12))
def isik(loc,h,en,c,s,sy=None):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s
  if sy:l.shape='RECTANGLE';l.size_y=sy
  o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o);o.visible_glossy=False
isik((0,-7,2.5),(0,0,-5.5),1500,(1,.86,.70),9,2);isik((0,-12,-8),(0,-9,Z0),1700,(1,.72,.46),3);isik((0,60,2),(0,60,Z0),5000,(.35,.5,1),14,80);isik((-14,-22,-6),(0,-4,-20),1300,(.45,.55,1),8)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.016,.018,.034,1)
D=36;CZ=-20;c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.sensor_width=36;co=bpy.data.objects.new('c',c);co.location=(0,-D,CZ);co.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co
G,mz={'A':(10.8,-6.2),'B':(10.8*2.1,-13.02)}[MOD];c.lens=36*D/G;c.shift_y=(mz-CZ)/G;c.clip_end=500
sc.render.engine='CYCLES';sc.cycles.max_bounces=6;sc.cycles.sample_clamp_indirect=4;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.filepath=OUT;sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.6;sc.render.image_settings.file_format='PNG'
bpy.ops.render.render(write_still=True)
