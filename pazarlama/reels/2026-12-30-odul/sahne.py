import bpy,math,random,sys
from mathutils import Vector,noise
K,MOD,W,H,S,OUT=int(sys.argv[1]),sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(2)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
  return m
def ekle(o,m,b=0,seg=4):
  o.data.materials.append(m)
  if b:q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=seg;q.limit_method='ANGLE'
  if o.type=='MESH':o.data.shade_smooth()
  return o
def kutu(l,s,m,b=.06,rot=None,seg=5):
  bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True);ekle(o,m,b,seg);o.location=l
  if rot:o.rotation_euler=rot
  return o
def sil(l,r,h,m,rot=(0,0,0),b=.02,v=72,r2=None):
  if r2 is None:bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=l,rotation=rot,vertices=v)
  else:bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,location=l,rotation=rot,vertices=v)
  return ekle(bpy.context.object,m,b)
def boru(P,r,m,kapali=False,tip='NURBS',bev=8):
  c=bpy.data.curves.new('e','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=bev;c.resolution_u=24;c.use_fill_caps=True;s=c.splines.new(tip);s.points.add(len(P)-1)
  for i,p in enumerate(P):s.points[i].co=(*p,1)
  s.use_cyclic_u=kapali
  if tip=='NURBS':s.use_endpoint_u=not kapali;s.order_u=4
  o=bpy.data.objects.new('e',c);c.materials.append(m);sc.collection.objects.link(o);return o
def levha(YOL,kal,m,pah=.03,yer=(0,0,0),olc=1,rotz=0): # xz düzleminde, delikli olabilen 2B şekil
  c=bpy.data.curves.new('l','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=max(.001,kal/2-pah);c.bevel_depth=pah;c.bevel_resolution=5
  for P in YOL:s=c.splines.new('POLY');s.points.add(len(P)-1);[setattr(s.points[i],'co',(*p,0,1)) for i,p in enumerate(P)];s.use_cyclic_u=True
  o=bpy.data.objects.new('l',c);c.materials.append(m);o.rotation_euler=(math.pi/2,rotz,0);o.location=yer;o.scale=(olc,)*3;sc.collection.objects.link(o);return o
altin=mat('altin',Base_Color=(1,.56,.16,1),Metallic=1,Roughness=.17);altin2=mat('altin2',Base_Color=(.95,.50,.15,1),Metallic=1,Roughness=.34)
mer=mat('mermer',Base_Color=(.030,.026,.030,1),Roughness=.13,Coat_Weight=.5);nt=mer.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.1;n.inputs['Detail'].default_value=12;n.inputs['Distortion'].default_value=2.2;r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.485;e[0].color=(.020,.017,.020,1);e[1].position=.53;e[1].color=(.020,.017,.020,1);x=e.new(.507);x.color=(.42,.33,.27,1);nt.links.new(tc.outputs['Object'],n.inputs[0]);nt.links.new(n.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Base Color'])
# kaide (üstü z=0)
kutu((0,0,-1.72),(3.3,2.2,3.1),mer,.05);kutu((0,0,-.10),(3.62,2.5,.20),mer,.05);kutu((0,0,-.225),(3.44,2.32,.05),altin2,.01);kutu((0,0,-3.35),(3.8,2.7,.35),mer,.06)
kutu((0,-1.12,-.86),(3.02,.05,1.06),altin2,.02);kutu((0,-1.10,-.86),(3.10,.05,1.14),altin,.02)
for x in(-1.42,1.42):
  for z in(-.42,-1.30):bpy.ops.mesh.primitive_uv_sphere_add(radius=.035,location=(x,-1.15,z));ekle(bpy.context.object,altin)
TB=lambda R,h=.10:sil((0,0,h/2),R,h,mer,b=.02)
el=lambda cx,cz,a,b,n=40,f=0:[(cx+a*math.cos(f+2*math.pi*i/n),cz+b*math.sin(f+2*math.pi*i/n)) for i in range(n)]
if K==1: # minik maske
  D=[];n=80
  for i in range(n):
    a=2*math.pi*i/n;x=math.sin(a);z=math.cos(a);D.append((x*(.80 if z>0 else .80*(1-.30*z*z)),z*(.82 if z>0 else 1.12)))
  goz=lambda s:[(s*.33+.21*math.cos(t),.20+.13*math.sin(t)+(.10*math.cos(t)**2 if math.sin(t)>0 else .06*math.cos(t)**2)) for t in [2*math.pi*i/36*-1 for i in range(36)]]
  ag=[(.46*math.cos(math.pi+math.pi*i/20),-.30+.40*math.sin(math.pi+math.pi*i/20)) for i in range(21)]+[(.46*math.cos(-math.pi*i/20),-.30+.13*math.sin(-math.pi*i/20)) for i in range(1,20)]
  L=.34;o=levha([D,goz(-1),goz(1),ag[::-1]],.22,altin,.05,(0,0,.17+L*1.12),L);TB(.21,.07);sil((0,0,.13),.03,.16,altin);bpy.ops.mesh.primitive_uv_sphere_add(radius=.030,location=(.145,-.05,.47));ekle(bpy.context.object,mat('yas',Base_Color=(.35,.65,1,1),Roughness=.05,Transmission_Weight=.6));bpy.context.object.scale=(1,.8,1.7)
if K==2: # makas
  s=.62;g=[]
  for q in(-1,1):
    a=q*.30
    def don(p):x,z=p;return (x*math.cos(a)-z*math.sin(a),z*math.cos(a)+x*math.sin(a))
    bl=[(0.00*q,-.25),(q*-.17,-.10),(q*-.17,.55),(q*-.02,1.55),(q*.045,1.50),(q*.06,.1)];levha([[ (don(p)) for p in (bl if q<0 else bl[::-1])]],.09,altin,.02,(0,q*.055,1.02*s+.12),s)
    o=boru([(don((q*.13+.27*math.cos(t),-.78+.36*math.sin(t)))[0]*s,q*.055,don((q*.13+.27*math.cos(t),-.78+.36*math.sin(t)))[1]*s+1.02*s+.12) for t in [2*math.pi*i/14 for i in range(14)]],.072*s*1.25,altin,True)
    boru([(don(p)[0]*s,q*.055,don(p)[1]*s+1.02*s+.12) for p in((0,-.05),(q*.03,-.3),(q*.09,-.50))],.075*s,altin)
  sil((0,-.1,1.02*s+.12),.07*s*1.2,.12,altin2,(math.pi/2,0,0));TB(.34,.12)
if K==3: # ses kaydı dalgası
  h=[.25,.5,.9,1.35,.8,1.7,1.1,.55,1.25,1.95,1.4,.8,1.5,1.0,.45,.7,.3];n=len(h);TB(1.35,.12)
  for i,q in enumerate(h):x=(i-(n-1)/2)*.150;zz=1.22;boru([(x,0,zz-q/2*.98),(x,0,zz+q/2*.98)],.058,altin,tip='POLY')
  boru([(-1.27,0,1.22),(1.27,0,1.22)],.020,altin2,tip='POLY')
  for x in(-.9,.9):sil((x,0,.6),.03,1.2,altin2)
  for x in(-.9,.9):pass
if K==4: # çift tik
  T=lambda d:[(d+x,z) for x,z in((-.98,.10),(-.72,.36),(-.28,-.10),(.80,1.15),(1.04,.92),(-.26,-.62))]
  levha([T(-.02)[::-1]],.42,altin,.07,(-.40,.24,1.20),1.42);levha([T(-.02)[::-1]],.42,altin,.07,(.36,-.24,1.20),1.42);TB(1.15,.16);sil((-.65,0,.3),.09,.5,altin2);sil((.15,0,.3),.09,.5,altin2)
if K==5: # dev asma kilit
  kutu((0,.4,3.79),(8.6,3.6,7.6),altin,.75,None,10);boru([(-2.7,.4,7.4),(-2.7,.4,10.2),(-2.6,.4,12.6),(0,.4,14.4),(2.6,.4,12.6),(2.7,.4,10.2),(2.7,.4,7.4)],.62,altin)
  for x in(-2.7,2.7):sil((x,.4,7.95),.86,.35,altin2)
  sil((0,-1.42,4.5),1.55,.22,altin2,(math.pi/2,0,0),.05);kar=mat('delik',Base_Color=(.001,.001,.001,1),Roughness=.9,Specular_IOR_Level=0);sil((0,-1.50,4.95),.62,.16,kar,(math.pi/2,0,0),.0);levha([[(-.30,0),(.30,0),(.56,-1.75),(-.56,-1.75)][::-1]],.16,kar,.005,(0,-1.50,4.85))
  for x in(-3.6,3.6):
    for z in(1.0,7.2):bpy.ops.mesh.primitive_uv_sphere_add(radius=.20,location=(x,-1.40,z));ekle(bpy.context.object,altin2)
# kadife perde
kad=mat('kadife',Base_Color=(.36,.008,.016,1),Roughness=.72,Sheen_Weight=.9,Sheen_Tint=(1,.25,.22,1),Sheen_Roughness=.35,Specular_IOR_Level=.15)
NX,NZ=900,40;vs=[];
for j in range(NZ+1):
  z=-3.5+34*j/NZ
  for i in range(NX+1):
    x=-24+48*i/NX;p=x*2.9+1.6*noise.noise(Vector((x*.35,z*.03,0)));y=7+.62*math.sin(p)+.20*math.sin(p*2.3+1)+.25*noise.noise(Vector((x*.8,z*.08,3)));vs.append((x,y,z))
fs=[(j*(NX+1)+i,j*(NX+1)+i+1,(j+1)*(NX+1)+i+1,(j+1)*(NX+1)+i) for j in range(NZ) for i in range(NX)]
me=bpy.data.meshes.new('p');me.from_pydata(vs,[],fs);me.materials.append(kad);me.shade_smooth();sc.collection.objects.link(bpy.data.objects.new('p',me))
zem=mat('zemin',Base_Color=(.045,.016,.010,1),Roughness=.14,Coat_Weight=.5);kutu((0,0,-3.62),(60,40,.2),zem,0)
def spot(loc,h,en,c,a,bl=.35,r=.25):
  l=bpy.data.lights.new('s','SPOT');l.energy=en;l.color=c;l.spot_size=math.radians(a);l.spot_blend=bl;l.shadow_soft_size=r;o=bpy.data.objects.new('s',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
def isik(loc,h,en,c,s,sy=None):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s
  if sy:l.shape='RECTANGLE';l.size_y=sy
  o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
b=K==5
spot((-5,-12,15),(0,0,.4 if not b else 5),5200 if not b else 15000,(1,.88,.72),17 if not b else 48);spot((6,-10,12),(0,0,.4 if not b else 5),2600 if not b else 7000,(1,.70,.52),16 if not b else 46)
isik((-7,-3,3),(0,0,.6 if not b else 4),240 if not b else 900,(1,.55,.42),1.2,6);isik((7,-3,3),(0,0,.6 if not b else 4),170 if not b else 700,(1,.80,.62),1.0,6);isik((0,-9,-1.5),(0,0,-1),70,(1,.75,.6),4)
spot((0,-2,22),(0,7,1),5000,(1,.45,.35),60,1,1)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.010,.004,.006,1)
D=16;CZ=1.7;c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.sensor_width=36;co=bpy.data.objects.new('c',c);co.location=(0,-1.14-D,CZ);co.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co
G,mz={'A':(5.0,1.02),'B':(16.0,6.6)}[MOD];c.lens=36*D/G;c.shift_y=(mz-CZ)/G
sc.render.engine='CYCLES';sc.cycles.max_bounces=7;sc.cycles.sample_clamp_indirect=6;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.filepath=OUT;sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.35;sc.render.image_settings.file_format='PNG'
bpy.ops.render.render(write_still=True)
