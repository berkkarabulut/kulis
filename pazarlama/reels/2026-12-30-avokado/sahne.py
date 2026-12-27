import bpy,math,random,sys
from mathutils import Vector,noise
# KAT: arka (gölgeler dahil, kahramanlar görünmez) | avo | muz    ISIK: g1..g5 gündüz güneşi, gun ortam, gece ay, buz buzdolabı ışığı, m maske
KAT,ISIK,W,H,S,OUT=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(8)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
  return m
def gurultu(m,sc_,r0,r1,bump=.0,det=6,p=(.35,.7),bsc=None):
  nt=m.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc_;n.inputs['Detail'].default_value=det;r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position,e[1].position=p;e[0].color=(*r0,1);e[1].color=(*r1,1);nt.links.new(tc.outputs['Object'],n.inputs[0]);nt.links.new(n.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Base Color'])
  if bump:
    n2=nt.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=bsc or sc_;n2.inputs['Detail'].default_value=3;nt.links.new(tc.outputs['Object'],n2.inputs[0]);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=.05;nt.links.new(n2.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],b.inputs['Normal'])
  return m
def ekle(o,m,b=0,seg=4,smooth=True):
  o.data.materials.append(m)
  if b:q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=seg;q.limit_method='ANGLE'
  if smooth:o.data.shade_smooth()
  return o
def kutu(l,s,m,b=.03,rot=None,seg=4):
  bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True);ekle(o,m,b,seg);o.location=l
  if rot:o.rotation_euler=rot
  return o
def sil(l,r,h,m,rot=(0,0,0),b=.02,r2=None,v=64):
  bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=h,location=l,rotation=rot,vertices=v);return ekle(bpy.context.object,m,b)
KH=[] # kahramanlar
# --- avokado: ön yüzü kesik yarım. yarıçap profili
def prof(z): # z -1..1.45
  t=(z+1.0)/2.62;t=min(1,max(0,t));return 1.0*math.sqrt(max(0,1-(2*t-1)**2))*(1.0-.40*t+.10*math.sin(t*math.pi))
def avokado():
  n=96;rows=70;vs=[];fs=[]
  for j in range(rows+1):
    z=-1.0+2.62*(.5-.5*math.cos(math.pi*j/rows));r=prof(z)*1.02
    for i in range(n):
      a=2*math.pi*i/n;x=r*math.sin(a);y=r*math.cos(a)*.82
      vs.append((x,y,z))
  for j in range(rows):
    for i in range(n):fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
  me=bpy.data.meshes.new('a');me.from_pydata(vs,[],fs);o=bpy.data.objects.new('a',me);sc.collection.objects.link(o);kab=gurultu(mat('kabuk',Roughness=.36,Coat_Weight=.25),9,(.010,.030,.006),(.045,.115,.016),.55,5,(.35,.68),16);me.materials.append(kab);me.shade_smooth()
  bpy.ops.mesh.primitive_cube_add(size=6,location=(0,-3-.10,0));k=bpy.context.object;q=o.modifiers.new('k','BOOLEAN');q.object=k;q.operation='DIFFERENCE';q.solver='EXACT';k.hide_render=True;k.display_type='WIRE'
  # et: iki renkli yüz levhası
  def yuz(olc,y,m,kal,pah):
    c=bpy.data.curves.new('y','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=kal;c.bevel_depth=pah;c.bevel_resolution=6;s=c.splines.new('POLY');P=[]
    for j in range(121):
      z=-1.0+2.62*(.5-.5*math.cos(math.pi*j/120));P.append((prof(z),z))
    P=P+[(-x,z) for x,z in P[-2:0:-1]];s.points.add(len(P)-1)
    for i,(x,z) in enumerate(P):s.points[i].co=(x*olc,(z-.12)*olc+.12,0,1)
    s.use_cyclic_u=True;ob=bpy.data.objects.new('y',c);ob.rotation_euler=(math.pi/2,0,0);ob.location=(0,y,0);c.materials.append(m);sc.collection.objects.link(ob);return ob
  et=mat('et',Base_Color=(.74,.80,.26,1),Roughness=.42,Subsurface_Weight=.25,Subsurface_Radius=(.2,.2,.05),Subsurface_Scale=.3);et2=mat('et2',Base_Color=(.42,.62,.10,1),Roughness=.42,Subsurface_Weight=.2,Subsurface_Scale=.2)
  A=[o,yuz(.955,-.085,et2,.02,.05),yuz(.86,-.125,et,.02,.05)]
  bpy.ops.mesh.primitive_uv_sphere_add(radius=.44,location=(0,-.12,-.30),segments=64,ring_count=40);p=bpy.context.object;p.scale=(1,.9,1.05);ekle(p,gurultu(mat('cek',Roughness=.28,Coat_Weight=.5),3,(.16,.052,.016),(.30,.115,.038),.15,5,(.3,.7),5));A.append(p)
  bpy.ops.mesh.primitive_torus_add(major_radius=.455,minor_radius=.035,location=(0,-.150,-.30),rotation=(math.pi/2,0,0));A.append(ekle(bpy.context.object,mat('et3',Base_Color=(.60,.66,.18,1),Roughness=.5)))
  ko=mat('kol',Base_Color=(.030,.075,.012,1),Roughness=.5)
  for s in(-1,1):
    c=bpy.data.curves.new('k','CURVE');c.dimensions='3D';c.bevel_depth=.062;c.bevel_resolution=6;c.use_fill_caps=True;q=c.splines.new('NURBS');Q=[(s*.90,.0,-.12),(s*1.16,-.12,-.22),(s*1.22,-.28,-.52),(s*1.06,-.36,-.70)] if s<0 else [(s*.90,.0,-.12),(s*1.20,-.10,-.20),(s*1.28,-.22,-.50),(s*1.16,-.34,-.74)];q.points.add(3);[setattr(q.points[i],'co',(*z,1)) for i,z in enumerate(Q)];q.use_endpoint_u=True;q.order_u=4;ob=bpy.data.objects.new('k',c);c.materials.append(ko);sc.collection.objects.link(ob);A.append(ob)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.095,location=Q[-1]);A.append(ekle(bpy.context.object,ko))
    A.append(kutu((s*.34,-.10,-1.14),(.17,.17,.34),ko,.07));bpy.ops.mesh.primitive_uv_sphere_add(radius=.15,location=(s*.36,-.20,-1.27));f=bpy.context.object;f.scale=(1,1.45,.62);A.append(ekle(f,ko))
  bos=bpy.data.objects.new('AV',None);sc.collection.objects.link(bos)
  for o in A+[k]:o.parent=bos
  bos.location=(.98,0,1.36);bos.scale=(.98,)*3;bos.rotation_euler=(0,0,math.radians(-7));return A
def muz():
  # hafif kavisli muz, ayakta
  n=40;N=70;vs=[];fs=[]
  def mer(t):a=(t-.5)*1.30;return Vector((-1.75+1.95*math.cos(a)-.0,0,1.95*math.sin(a)*1.42+1.72))
  for j in range(N+1):
    t=j/N;r=.43*min(1,(math.sin(math.pi*min(1,t*1.04+.012))+.0)**.42)*(1-.10*t) if t<.93 else 0
    g=.43*(math.sin(math.pi*.5*min(1,t/.16+.10)))**.7*(1.0 if t<.70 else max(.20,1-.80*((t-.70)/.17)**1.4 if t<.87 else .20));p=mer(t);d=(mer(min(1,t+.01))-mer(max(0,t-.01))).normalized();u=Vector((d.z,0,-d.x));w=Vector((0,1,0))
    for i in range(n):
      a=2*math.pi*i/n;k=1+.045*math.cos(5*a+.4);vs.append(p+(u*math.cos(a)+w*math.sin(a))*g*k)
  for j in range(N):
    for i in range(n):fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
  fs.append(tuple(range(n))[::-1]);fs.append(tuple(N*n+i for i in range(n)));me=bpy.data.meshes.new('m');me.from_pydata([tuple(v) for v in vs],[],fs);me.shade_smooth();o=bpy.data.objects.new('m',me);sc.collection.objects.link(o)
  m=mat('muz',Roughness=.42,Subsurface_Weight=.12,Subsurface_Scale=.2);nt=m.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=0;mr.inputs[2].default_value=3.6;nt.links.new(tc.outputs['Object'],sp.inputs[0]);nt.links.new(sp.outputs[2],mr.inputs[0]);nt.links.new(mr.outputs[0],r.inputs[0]);e[0].position=.0;e[0].color=(.05,.03,.01,1);e[1].position=1;e[1].color=(.10,.07,.02,1)
  for p_,c in((.035,(.62,.44,.03)),(.12,(.90,.58,.025)),(.74,(.92,.62,.03)),(.88,(.60,.52,.06)),(.965,(.35,.30,.05))):x=e.new(p_);x.color=(*c,1)
  nt.links.new(r.outputs[0],b.inputs['Base Color']);me.materials.append(m);A=[o]
  ko=mat('kolm',Base_Color=(.70,.42,.02,1),Roughness=.5)
  for s in(-1,1):
    cx=.18;c=bpy.data.curves.new('k','CURVE');c.dimensions='3D';c.bevel_depth=.055;c.bevel_resolution=6;c.use_fill_caps=True;q=c.splines.new('NURBS');Q=[(cx+s*.36,-.05,1.45),(cx+s*.62,-.15,1.36),(cx+s*.70,-.26,1.10),(cx+s*.60,-.34,.90)];q.points.add(3);[setattr(q.points[i],'co',(*z,1)) for i,z in enumerate(Q)];q.use_endpoint_u=True;q.order_u=4;ob=bpy.data.objects.new('k',c);c.materials.append(ko);sc.collection.objects.link(ob);A.append(ob);bpy.ops.mesh.primitive_uv_sphere_add(radius=.085,location=Q[-1]);A.append(ekle(bpy.context.object,ko))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.15,location=(-.02+s*.24,-.16,.07));f=bpy.context.object;f.scale=(1,1.45,.6);A.append(ekle(f,ko));c2=kutu((-.02+s*.22,-.05,.20),(.13,.13,.30),ko,.05);A.append(c2)
  bos=bpy.data.objects.new('MZ',None);sc.collection.objects.link(bos)
  for o in A:o.parent=bos
  bos.location=(-1.18,.05,-.02);bos.scale=(.90,)*3;bos.rotation_euler=(0,0,math.radians(8));return A
AV=avokado();MZ=muz()
# --- mutfak
tz=mat('tezgah',Roughness=.30,Coat_Weight=.35);nt=tz.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.16,2.2,1);n1=nt.nodes.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=2.4;n1.inputs['Detail'].default_value=9;n1.inputs['Distortion'].default_value=1.0;r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.32;e[0].color=(.26,.115,.045,1);e[1].position=.75;e[1].color=(.52,.28,.12,1);nt.links.new(tc.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],n1.inputs[0]);nt.links.new(n1.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Base Color'])
kutu((0,.2,-.30),(16,5.4,.60),tz,.05);kutu((0,-2.2,-4.5),(16,.6,8),mat('dolap',Base_Color=(.055,.13,.125,1),Roughness=.45),.03);[kutu((x,-2.52,-1.05),(1.0,.06,.07),mat('kulp%d'%x,Base_Color=(.75,.55,.30,1),Metallic=1,Roughness=.3),.02) for x in(-2,2)]
fay=mat('fayans',Roughness=.12,Coat_Weight=.6);nt=fay.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(math.pi/2,0,0);br=nt.nodes.new('ShaderNodeTexBrick');br.inputs['Scale'].default_value=1;br.inputs['Brick Width'].default_value=1.0;br.inputs['Row Height'].default_value=.5;br.inputs['Mortar Size'].default_value=.016;br.inputs['Mortar Smooth'].default_value=.3;br.inputs['Color1'].default_value=(.66,.60,.50,1);br.inputs['Color2'].default_value=(.60,.54,.45,1);br.inputs['Mortar'].default_value=(.36,.31,.26,1);nt.links.new(tc.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],br.inputs[0]);nt.links.new(br.outputs[0],b.inputs['Base Color']);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.6;bu.inputs['Distance'].default_value=.02;bu.invert=True;nt.links.new(br.outputs[1],bu.inputs['Height']);nt.links.new(bu.outputs[0],b.inputs['Normal'])
# pencere sağda değil, sol dışarıda: güneş soldan dolaşır. duvar düz
kutu((0,3.0,5),(24,.3,14),fay,0)
raf=mat('raf',Base_Color=(.30,.14,.055,1),Roughness=.4);kutu((0,2.5,6.05),(9,.8,.14),raf,.03)
for i,(x,c,r0,h) in enumerate([(-2.5,(.72,.20,.10),.34,.95),(-1.6,(.80,.72,.60),.30,.70),(1.7,(.10,.22,.22),.32,1.0),(2.55,(.80,.50,.22),.28,.75)]):sil((x,2.45,6.12+h/2),r0,h,mat('kav%d'%i,Base_Color=(*c,1),Roughness=.3,Coat_Weight=.5),b=.05);sil((x,2.45,6.12+h+.05),r0*.92,.10,raf,b=.02)
# duvar takvimi
kutu((0,2.79,5.22),(1.46,.06,1.46),mat('tk',Base_Color=(.86,.82,.74,1),Roughness=.7),.02);kutu((0,2.75,5.82),(1.46,.08,.30),mat('tk2',Base_Color=(.80,.16,.08,1),Roughness=.5),.02);[sil((x,2.70,5.97),.045,.12,mat('tel%f'%x,Base_Color=(.8,.8,.8,1),Metallic=1,Roughness=.25),(math.pi/2,0,0)) for x in(-.45,.45)]
# yan oyuncular
lim=gurultu(mat('limon',Roughness=.38,Coat_Weight=.2),22,(.85,.58,.02),(.92,.68,.04),.25,3)
for l,r0 in(((-3.0,1.3,.42),.44),((-2.35,1.75,.40),.42)):
  bpy.ops.mesh.primitive_uv_sphere_add(radius=r0,location=l,segments=48,ring_count=32);o=bpy.context.object;o.scale=(1.22,.95,.95);o.rotation_euler=(0,0,random.random()*3);ekle(o,lim)
dom=mat('dom',Base_Color=(.70,.035,.012,1),Roughness=.16,Coat_Weight=.7)
for l,r0 in(((2.75,1.5,.50),.54),((3.3,.8,.44),.48)):
  bpy.ops.mesh.primitive_uv_sphere_add(radius=r0,location=l,segments=48,ring_count=32);o=bpy.context.object;o.scale=(1,1,.86);ekle(o,dom)
  for k in range(5):a=k*2*math.pi/5;q=kutu((l[0]+.13*math.cos(a),l[1]+.13*math.sin(a),l[2]+r0*.86),(.26,.07,.02),mat('yap',Base_Color=(.05,.16,.02,1),Roughness=.5),.01,(0,.25,a))
sil((-3.55,.4,.55),.30,1.1,mat('su',Base_Color=(.85,.90,.92,1),Roughness=.03,Transmission_Weight=.95,IOR=1.45),b=.03)
# görünürlük
for o in AV+MZ:
  if KAT=='arka':o.visible_camera=False;o.visible_glossy=True
if KAT in('avo','muz'):
  ben=AV if KAT=='avo' else MZ
  for o in list(sc.objects):
    if o.type in('MESH','CURVE') and o not in ben:o.visible_camera=False
  sc.render.film_transparent=True
def alan(loc,h,en,c,s,sy=None):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s
  if sy:l.shape='RECTANGLE';l.size_y=sy
  o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
def gunes(d,en,c,ang=.012):
  l=bpy.data.lights.new('g','SUN');l.energy=en;l.color=c;l.angle=ang;o=bpy.data.objects.new('g',l);o.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
def pencere(d): # güneş yönüne dik, pencere kasası gölgesi atan maske
  m=mat('pm',Base_Color=(0,0,0,1));dd=Vector(d).normalized();mer=dd*13+Vector((0,0,2.0));q=dd.to_track_quat('Z','Y')
  def p(x,y,w,h):o=kutu((0,0,0),(w,h,.05),m,0);o.location=mer+q@Vector((x,y,0));o.rotation_euler=q.to_euler();o.visible_camera=False;o.visible_glossy=False;o.visible_diffuse=False
  for x in(-9.1,9.1):p(x,0,12,40)
  for y in(-9.6,9.6):p(0,y,40,12)
  p(0,0,.22,14);p(0,1.2,14,.22)
wc=(0,0,0)
if ISIK[0]=='g' and ISIK[1:].isdigit():
  i=int(ISIK[1:]);a=math.radians([-68,-48,-26,8,40][i-1]);e=math.radians([20,36,48,40,18][i-1]);d=(math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e));gunes(d,[4.2,5.0,5.4,5.0,4.2][i-1],[(1,.62,.32),(1,.80,.58),(1,.92,.80),(1,.80,.55),(1,.45,.20)][i-1]);pencere(d)
elif ISIK=='gun':alan((-6,-7,7),(0,0,1.5),520,(.92,.95,1),6);alan((5,-8,5),(0,0,1.5),240,(1,.88,.74),5);wc=(.10,.105,.12)
elif ISIK=='gece':gunes((-.62,-.60,.62),1.3,(.42,.58,1),.02);pencere((-.62,-.60,.62));wc=(.010,.016,.040)
elif ISIK=='buz':alan((5.2,-3.6,2.6),(0,0,1.4),260,(.80,.92,1),1.2,4)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(*wc,1)
D=17;CZ=2.6;c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.sensor_width=36;co=bpy.data.objects.new('c',c);co.location=(0,-D,CZ);co.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co
G,mz=5.7,2.05;c.lens=36*D/G;c.shift_y=(mz-CZ)/G
if KAT!='arka':
  sc.render.use_border=True;sc.render.use_crop_to_border=False;x0,x1=((.40,1.0) if KAT=='avo' else (.0,.60));sc.render.border_min_x=x0;sc.render.border_max_x=x1;sc.render.border_min_y=.28;sc.render.border_max_y=.72
sc.render.engine='CYCLES';sc.cycles.max_bounces=6;sc.cycles.sample_clamp_indirect=4;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.view_settings.view_transform='Raw';sc.render.filepath=OUT;sc.render.image_settings.file_format='OPEN_EXR';sc.render.image_settings.color_depth='16';sc.render.image_settings.color_mode='RGBA'
bpy.ops.render.render(write_still=True)
import numpy as np
im=bpy.data.images.load(OUT);im.colorspace_settings.name='Non-Color';w,h=im.size;a=np.empty(w*h*4,np.float32);im.pixels.foreach_get(a);np.save(OUT[:-4]+'.npy',a.reshape(h,w,4)[::-1].astype(np.float16))
