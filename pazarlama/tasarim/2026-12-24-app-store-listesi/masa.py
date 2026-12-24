import bpy,bmesh,math,random,sys
from mathutils import Vector,noise,Matrix
W,H,S,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(7)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
  return m
def tex(m,f):
  t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f);m.node_tree.links.new(t.outputs['Color'],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
def obj(ad,vs,fs,m,sm=True):
  me=bpy.data.meshes.new(ad);me.from_pydata(vs,[],fs);me.materials.append(m)
  if sm:me.shade_smooth()
  o=bpy.data.objects.new(ad,me);sc.collection.objects.link(o);return o
def lathe(ad,P,m,loc,N=128):
  vs=[(r*math.cos(2*math.pi*i/N),r*math.sin(2*math.pi*i/N),z) for r,z in P for i in range(N)];fs=[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(len(P)-1) for i in range(N)]
  o=obj(ad,vs,fs,m);o.location=loc;s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=2;return o
# masa
ah=mat('ahsap',Roughness=.42);n=ah.node_tree;w=n.nodes.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=1.6;w.inputs['Detail'].default_value=9;w.inputs['Distortion'].default_value=.6;mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(4.2,.32,1);tc=n.nodes.new('ShaderNodeTexCoord');cr=n.nodes.new('ShaderNodeValToRGB');e=cr.color_ramp.elements;e[0].color=(.045,.012,.014,1);e[0].position=.32;e[1].color=(.19,.052,.040,1);e[1].position=.72
n.links.new(tc.outputs['Object'],mp.inputs['Vector']);n.links.new(mp.outputs['Vector'],w.inputs['Vector']);n.links.new(w.outputs['Fac'],cr.inputs['Fac']);n.links.new(cr.outputs['Color'],n.nodes['Principled BSDF'].inputs['Base Color'])
bpy.ops.mesh.primitive_plane_add(size=60);bpy.context.object.data.materials.append(ah)
# kâğıt
kg=mat('kagit',Roughness=.85);tex(kg,'/tmp/l/liste.png');PW,PH=8.7,10.96;NX,NY=90,110;vs=[];fs=[]
for j in range(NY+1):
  for i in range(NX+1):
    u,v=i/NX,j/NY;x=(u-.5)*PW;y=(v-.5)*PH;k=max(0,(u-.80)+(.22-v)*1.0);z=.03+.9*max(0,(u-.72)+(v-.78))**2*3+.05*noise.noise(Vector((u*2.2,v*2.2,3)))+.05
    z+=.55*max(0,(.12-u)+(.10-v))**1.5*4;vs.append((x,y,max(.012,z)))
for j in range(NY):
  for i in range(NX):a=j*(NX+1)+i;fs.append((a,a+1,a+NX+2,a+NX+1))
p=obj('kagit',vs,fs,kg);uv=p.data.uv_layers.new()
for l in p.data.loops:i=l.vertex_index;uv.data[l.index].uv=((i%(NX+1))/NX,(i//(NX+1))/NY)
p.rotation_euler=(0,0,math.radians(3.2));p.location=(-.35,1.30,0);q=p.modifiers.new('k','SOLIDIFY');q.thickness=.012
# tabak + pasta
por=mat('por',Base_Color=(.86,.80,.74,1),Roughness=.14,Coat_Weight=.7);X,Y=3.35,-6.15
lathe('tabak',[(0,.12),(1.7,.12),(2.0,.16),(2.75,.40),(2.80,.40),(2.76,.33),(2.0,.05),(1.6,.0),(0,0)],por,(X,Y,.05));alt=mat('altin',Base_Color=(.9,.42,.27,1),Metallic=.6,Roughness=.3);lathe('serit',[(2.60,.352),(2.70,.392)],alt,(X,Y,.062))
kek=mat('kek',Base_Color=(.33,.030,.028,1),Roughness=.95);n=kek.node_tree;t=n.nodes.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=9;t.inputs['Detail'].default_value=8;b=n.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.9;b.inputs['Distance'].default_value=.12;tc=n.nodes.new('ShaderNodeTexCoord');n.links.new(tc.outputs['Object'],t.inputs['Vector']);n.links.new(t.outputs['Fac'],b.inputs['Height']);n.links.new(b.outputs['Normal'],n.nodes['Principled BSDF'].inputs['Normal'])
kr=mat('krem',Base_Color=(.93,.86,.78,1),Roughness=.45,Subsurface_Weight=.25,Subsurface_Radius=(.2,.12,.08))
def dilim(z0,z1,m,sh,g):
  # ısırılmış dilim
  P=[];A0,A1=-.36,.36;R=2.35
  for i in range(17):a=A0+(A1-A0)*i/16;P.append((R*math.cos(a),R*math.sin(a)))
  for i in range(15):
    u=i/14;yy=.47*(1-2*u);xx=.98+.30*math.sin(u*math.pi*1)+.13*abs(math.sin(u*math.pi*3));P.append((xx,yy*.86))
  P=[(x+sh*noise.noise(Vector((x*3,y*3,z0))),y+sh*noise.noise(Vector((x*3+9,y*3,z0)))) for x,y in P]
  bm=bmesh.new();f=bm.faces.new([bm.verts.new((x,y,z0)) for x,y in P]);ex=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,vec=(0,0,z1-z0),verts=[v for v in ex['geom'] if isinstance(v,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
  me=bpy.data.meshes.new('d');bm.to_mesh(me);me.materials.append(m);o=bpy.data.objects.new('d',me);sc.collection.objects.link(o)
  q=o.modifiers.new('b','BEVEL');q.width=g;q.segments=4;q.limit_method='ANGLE';q.angle_limit=math.radians(40);me.shade_smooth();o.location=(X-1.55,Y+.25,.17);o.rotation_euler=(0,0,math.radians(14));return o
dilim(0,.36,kek,.10,.03);dilim(.34,.48,kr,.03,.05);dilim(.46,.82,kek,.10,.03);dilim(.80,1.02,kr,.03,.09)
# kırıntılar
for i in range(60):
  a=random.uniform(0,6.28);r=random.choice([random.uniform(.3,2.1),random.uniform(.3,1.2)]) if i<44 else random.uniform(3.0,4.2);s=random.uniform(.025,.10);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=s,location=(X+r*math.cos(a),Y+r*math.sin(a),(.19 if i<44 else .06)+s*.4));o=bpy.context.object
  for v in o.data.vertices:v.co*=1+.5*noise.noise(v.co*14+Vector((i,0,0)))
  o.data.materials.append(kek if random.random()<.75 else kr)
# sönmüş mum + bayrak yerine Kulis kürdanı
bz=mat('mum',Base_Color=(1,.30,.17,1),Roughness=.4);bpy.ops.mesh.primitive_cylinder_add(radius=.085,depth=1.15,location=(X+.42,Y+.72,1.6));o=bpy.context.object;o.data.materials.append(bz);o.data.shade_smooth()
fi=mat('fitil',Base_Color=(.02,.015,.015,1));bpy.ops.mesh.primitive_cylinder_add(radius=.018,depth=.20,location=(X+.42,Y+.72,2.26));bpy.context.object.data.materials.append(fi)
# çatal
met=mat('met',Base_Color=(.80,.76,.72,1),Metallic=1,Roughness=.18)
def kutu(l,s,r,b=.03):
  bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,0));o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True);o.data.materials.append(met);q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=4;o.matrix_world=Matrix.Translation(l)@Matrix.Rotation(r,4,'Z')@Matrix.Rotation(math.radians(-7),4,'X');o.data.shade_smooth();return o
R=math.radians(24);d=Vector((math.sin(-R),math.cos(-R)*1,0));d=Vector((-math.sin(R),math.cos(R),0));s=Vector((d.y,-d.x,0));c0=Vector((X-1.35,Y-.75,.42))
kutu(c0-d*1.55,(.15,2.6,.05),R);kutu(c0+d*.05,(.46,.55,.05),R,.02)
for i in range(4):kutu(c0+d*.62+s*(-.18+.12*i)+Vector((0,0,-.04)),(.055,.85,.045),R,.015)
# kalem (mercan keçeli)
ka=mat('kalem',Base_Color=(.93,.20,.09,1),Roughness=.28,Coat_Weight=.5);kb=mat('kb',Base_Color=(.93,.88,.82,1),Roughness=.35)
def kal(P,m,M):
  o=lathe('kl',P,m,(0,0,0),48);o.matrix_world=M;return o
M=Matrix.Translation((-4.95,-1.2,.27))@Matrix.Rotation(math.radians(-24),4,'Z')@Matrix.Rotation(math.radians(-90),4,'X')
kal([(0,-2.9),(.2,-2.9),(.24,-2.8),(.24,.9),(.24,.95)],kb,M);kal([(.245,.9),(.245,1.5),(.20,1.75),(.10,1.95),(.09,2.05)],ka,M);kal([(.09,2.0),(.075,2.2),(.03,2.32),(0,2.33)],ka,M);kal([(.25,-2.95),(.25,-1.9)],ka,M)
# ışık
def isik(t,loc,h,en,c,s):
  l=bpy.data.lights.new('l',t);l.energy=en;l.color=c
  if t=='AREA':l.size=s
  else:l.shadow_soft_size=s;l.spot_size=math.radians(62);l.spot_blend=.9
  o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
isik('SPOT',(-8,8,13),(0,.3,0),8600,(1,.86,.70),.9);isik('AREA',(9,2,7),(0,-1,0),420,(1,.50,.36),5);isik('AREA',(0,-13,8),(0,-3,0),420,(.86,.80,1),6)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.055,.035,.05,1)
c=bpy.data.cameras.new('c');c.lens=85;c.sensor_fit='HORIZONTAL';c.sensor_width=36;co=bpy.data.objects.new('c',c);co.location=(0,-10.2,24.2);co.rotation_euler=(Vector((0,-.55,0))-co.location).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(co);sc.camera=co
sc.render.engine='CYCLES';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5
sc.render.resolution_x=W;sc.render.resolution_y=H;sc.view_settings.view_transform='Standard';sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=97;sc.render.filepath=OUT
bpy.ops.render.render(write_still=True)
