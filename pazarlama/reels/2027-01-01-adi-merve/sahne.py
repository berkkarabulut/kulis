"""Spor salonu. python3 sahne.py KAT ISIK S   KAT: arka | bos (Yeni yok) | usta | yeni   ISIK: gunes tavan gece kapi"""
import bpy,math,random,sys
from mathutils import Vector,noise
KAT,ISIK,S=sys.argv[1],sys.argv[2],int(sys.argv[3]);W,H=1080,1920;O='/home/claude/is/merve/'
if len(sys.argv)>4:W,H=int(W/float(sys.argv[4])),int(H/float(sys.argv[4]))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(5)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():
    if a in('Base_Color','Emission_Color') and len(v)==3:v=(*v,1)
    b.inputs[a.replace('_',' ')].default_value=v
  return m
def gur(m,s,r0,r1,bump=0,p=(.35,.7),bs=None,det=6,olc=(1,1,1),dist=.04,ruf=None):
  nt=m.node_tree;L=nt.links.new;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=olc;n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=det;r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position,e[1].position=p;e[0].color=(*r0,1);e[1].color=(*r1,1);L(tc.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],n.inputs[0]);L(n.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Base Color'])
  if ruf:q=nt.nodes.new('ShaderNodeMapRange');q.inputs[3].default_value,q.inputs[4].default_value=ruf;q.inputs[1].default_value,q.inputs[2].default_value=p;L(n.outputs[0],q.inputs[0]);L(q.outputs[0],b.inputs['Roughness'])
  if bump:n2=nt.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=bs or s;n2.inputs['Detail'].default_value=4;L(mp.outputs[0],n2.inputs[0]);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=dist;L(n2.outputs[0],bu.inputs['Height']);L(bu.outputs[0],b.inputs['Normal'])
  return m
def ekle(o,m,b=0):
  o.data.materials.append(m)
  if b:q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=4;q.limit_method='ANGLE'
  o.data.shade_smooth();return o
def kutu(l,s,m,b=.03,rot=(0,0,0)):
  bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True);o.location=l;o.rotation_euler=rot;return ekle(o,m,b)
def sil(l,r,h,m,rot=(0,0,0),b=.02,v=64):
  bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=l,rotation=rot,vertices=v);return ekle(bpy.context.object,m,b)
def boru(P,r,m,duz=False):
  c=bpy.data.curves.new('e','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;c.resolution_u=24;c.use_fill_caps=True;s=c.splines.new('POLY' if duz else 'NURBS');s.points.add(len(P)-1)
  for i,p in enumerate(P):s.points[i].co=(*p,1)
  if not duz:s.use_endpoint_u=True;s.order_u=4
  o=bpy.data.objects.new('e',c);c.materials.append(m);sc.collection.objects.link(o);return o
def girya(x,y,R,govde,sap,aci,sr=.17):
  """gülle gövde (altı düz), üstte halka sap"""
  bpy.ops.mesh.primitive_uv_sphere_add(radius=R,segments=128,ring_count=80);o=bpy.context.object
  for v in o.data.vertices:
    z=v.co.z/R;v.co.z=max(-.90*R,v.co.z*(1.0 if z<0 else 1.0));
    if v.co.z<=-.899*R:pass
  ekle(o,govde);A=[o]
  P=[(-.52*R,0,.72*R),(-.70*R,0,1.15*R),(-.66*R,0,1.62*R),(-.30*R,0,1.84*R),(.30*R,0,1.84*R),(.66*R,0,1.62*R),(.70*R,0,1.15*R),(.52*R,0,.72*R)]
  A.append(boru(P,sr*R,sap));bos=bpy.data.objects.new('B',None);sc.collection.objects.link(bos)
  for q in A:q.parent=bos
  bos.location=(x,y,.90*R);bos.rotation_euler=(0,0,math.radians(aci));return A
demir=gur(mat('demir',Metallic=.35,Coat_Weight=.15),2.6,(.030,.030,.034),(.075,.070,.070),.35,(.4,.75),14,8,ruf=(.42,.62))
# pas: alt ve kenarlarda
usta=girya(-1.22,.10,1.26,demir,gur(mat('sap',Metallic=.8),7,(.10,.085,.075),(.30,.26,.23),.2,(.4,.7),20,ruf=(.28,.5)),10)
vin=gur(mat('vin',Coat_Weight=.55,Subsurface_Weight=.08,Subsurface_Scale=.1),1.2,(.86,.115,.085),(.90,.145,.105),.03,bs=40,ruf=(.28,.34));yeni=girya(1.28,-.35,.94,vin,mat('sap2',Metallic=1,Base_Color=(.86,.86,.88),Roughness=.16),-12,.15)
# --- salon
zem=gur(mat('zem',Specular_IOR_Level=.35),60,(.018,.018,.022),(.040,.040,.048),.25,(.45,.6),90,3,ruf=(.45,.65));kutu((0,4,-.25),(30,26,.5),zem,0)
nk=[mat('nk%d'%i,Base_Color=c,Roughness=.8) for i,c in enumerate(((.10,.16,.32),(.42,.09,.05),(.25,.25,.27)))]
for i in range(700):o=kutu((random.uniform(-4.5,4.5),random.uniform(-3.5,5),.004),(random.uniform(.015,.05),random.uniform(.015,.05),.006),random.choice(nk),0,(0,0,random.random()*3))
# tuğla duvar
tu=mat('tug',Roughness=.85);nt=tu.node_tree;L=nt.links.new;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(math.pi/2,0,0);br=nt.nodes.new('ShaderNodeTexBrick')
for k,v in{'Scale':1,'Brick Width':.92,'Row Height':.30,'Mortar Size':.022,'Mortar Smooth':.4}.items():br.inputs[k].default_value=v
br.inputs['Color1'].default_value=(.26,.105,.070,1);br.inputs['Color2'].default_value=(.36,.165,.110,1);br.inputs['Mortar'].default_value=(.24,.20,.175,1);L(tc.outputs['Object'],mp.inputs[0]);L(mp.outputs[0],br.inputs[0]);L(br.outputs[0],b.inputs['Base Color']);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.8;bu.inputs['Distance'].default_value=.04;bu.invert=True;L(br.outputs[1],bu.inputs['Height']);L(bu.outputs[0],b.inputs['Normal'])
kutu((0,6.2,6),(34,.4,16),tu,0)
kr=mat('kr',Metallic=1,Base_Color=(.75,.75,.78),Roughness=.22);si=mat('si',Base_Color=(.022,.022,.026),Roughness=.4)
# dambıl rafı
for zz in(1.0,2.15):kutu((.2,5.0,zz),(7.4,.9,.09),si,.02);kutu((.2,4.6,zz+.10),(7.4,.06,.16),si,.02)
for x in(-3.4,3.8):kutu((x,5.1,1.4),(.14,.9,2.9),si,.02)
RD=[(.85,.32,.04),(.05,.30,.42),(.60,.04,.05),(.10,.10,.12)]
for j,zz in enumerate((1.05,2.20)):
  for i in range(8):
    x=-2.95+i*.88;r=.27-.012*j;c=mat('dm%d%d'%(i,j),Base_Color=RD[(i+j)%4],Roughness=.35)
    for s in(-1,1):sil((x,4.95+s*.30,zz+r),r,.26,c,(math.pi/2,0,0),.04)
    sil((x,4.95,zz+r),.07,.5,kr,(math.pi/2,0,0),.01)
# asılı tabela (tarih buraya yazılır)
ta=mat('ta',Base_Color=(.030,.026,.030),Roughness=.45);kutu((0,3.4,5.68),(3.3,.12,1.25),ta,.05);kutu((0,3.33,5.68),(3.12,.02,1.07),mat('ta2',Base_Color=(.055,.045,.05),Roughness=.6),.02)
for x in(-1.35,1.35):boru([(x,3.4,6.2),(x,3.4,12)],.018,kr,True)
# halter ve top, yanlarda
sil((-3.55,2.2,.95),.95,.20,si,(math.pi/2,0,math.radians(72)),.05);sil((-3.30,2.1,.95),.70,.18,mat('pl',Base_Color=(.55,.05,.04),Roughness=.4),(math.pi/2,0,math.radians(72)),.05)
bpy.ops.mesh.primitive_uv_sphere_add(radius=1.0,location=(3.9,2.6,1.0),segments=64,ring_count=40);ekle(bpy.context.object,mat('pt',Base_Color=(.05,.24,.30),Roughness=.45,Coat_Weight=.2))
def alan(loc,h,en,c,s,sy=None):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s
  if sy:l.shape='RECTANGLE';l.size_y=sy
  o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o);return o
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'].inputs[0]
if ISIK=='gunes':
  bg.default_value=(.05,.055,.07,1);l=bpy.data.lights.new('g','SUN');l.energy=7.5;l.color=(1,.80,.58);l.angle=.02;o=bpy.data.objects.new('g',l);d=Vector((.80,.62,-.62));o.rotation_euler=(-d).to_track_quat('Z','Y').to_euler();sc.collection.objects.link(o)
  # pencere kasası: ışık bölmeli düşer
  dd=d.normalized();q=dd.to_track_quat('Z','Y');mer=-dd*14+Vector((.3,2.0,2.2));m=mat('pm',Base_Color=(0,0,0))
  def p(x,y,w,h):o=kutu((0,0,0),(w,h,.05),m,0);o.location=mer+q@Vector((x,y,0));o.rotation_euler=q.to_euler();o.visible_camera=o.visible_glossy=o.visible_diffuse=False
  p(-13.2,0,20,40);p(13.2,0,20,40);p(0,13.4,40,20);p(0,-13.4,40,20);[p(x,0,.22,12) for x in(-1.6,0,1.6)];p(0,.6,12,.22)
  alan((-7,-5,7),(0,0,1.5),420,(1,.88,.74),4);alan((5,-6,5),(1,0,1),130,(.75,.85,1),4)
if ISIK=='tavan':
  bg.default_value=(.045,.043,.042,1);alan((0,-1.5,9),(0,.2,0),720,(1,.93,.84),6,1.2);alan((0,4.2,9.5),(0,5.5,2),520,(1,.90,.78),9,.8);alan((-5,-7,4),(0,0,1.2),170,(1,.9,.8),3)
if ISIK=='gece':
  bg.default_value=(.006,.009,.020,1);alan((-6.5,-1.5,8),(0,1,1),300,(.38,.55,1),1.6,3);alan((4.5,5.4,3.2),(1.2,0,1.2),30,(1,.30,.16),.5)
if ISIK=='kapi':
  bg.default_value=(.004,.004,.006,1);o=alan((8.5,-4.5,3.2),(-.5,1.6,1.4),2300,(1,.84,.62),1.6,4.2);o.data.spread=math.radians(60)
c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.angle=2*math.atan(2.75/11.6);co=bpy.data.objects.new('c',c);co.location=(0,-11.5,3.0);co.rotation_euler=(Vector((0,0,2.35))-co.location).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(co);sc.camera=co;c.dof.use_dof=True;c.dof.focus_distance=11.0;c.dof.aperture_fstop=.22
KH={'usta':usta,'yeni':yeni}
if KAT in('arka','bos'):
  for o in usta+yeni:o.visible_camera=False
  if KAT=='bos':[setattr(o,'hide_render',True) for o in yeni]
else:
  for o in sc.objects:
    if o.type in('MESH','CURVE') and o not in KH[KAT]:o.visible_camera=False
  sc.render.film_transparent=True
sc.render.engine='CYCLES';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.03;sc.cycles.sample_clamp_indirect=4;sc.render.resolution_x=W;sc.render.resolution_y=H
sc.render.image_settings.file_format='OPEN_EXR';sc.render.image_settings.color_mode='RGBA';sc.render.image_settings.color_depth='16';sc.view_settings.view_transform='Standard'
sc.render.filepath=O+f'{KAT}_{ISIK}.exr';bpy.ops.render.render(write_still=True)
