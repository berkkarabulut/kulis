import bpy,math,random,sys
from mathutils import Vector,noise,Matrix
MOD,W,H,S,OUT=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5] # A masa | F1..F3 fındık | P pul (fıçı)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(6 if MOD=='A' else ord(MOD[-1]))
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
  return m
def gur(m,sc_,r0,r1,bump=0,p=(.35,.7),bs=None,olc=(1,1,1),det=6):
  nt=m.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=olc;n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc_;n.inputs['Detail'].default_value=det;r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position,e[1].position=p;e[0].color=(*r0,1);e[1].color=(*r1,1);nt.links.new(tc.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],n.inputs[0]);nt.links.new(n.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Base Color'])
  if bump:n2=nt.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=bs or sc_;nt.links.new(mp.outputs[0],n2.inputs[0]);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=.03;nt.links.new(n2.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],b.inputs['Normal'])
  return m
def ekle(o,m,b=0,seg=4):
  o.data.materials.append(m)
  if b:q=o.modifiers.new('b','BEVEL');q.width=b;q.segments=seg;q.limit_method='ANGLE'
  o.data.shade_smooth();return o
def top(l,r,m,sc3=(1,1,1),rot=None,seg=48):
  bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=l,segments=seg,ring_count=seg*2//3);o=bpy.context.object;o.scale=sc3
  if rot:o.rotation_euler=rot
  return ekle(o,m)
def sil(l,r,h,m,rot=(0,0,0),b=.02,v=64):bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=l,rotation=rot,vertices=v);return ekle(bpy.context.object,m,b)
def boru(P,r,m):
  c=bpy.data.curves.new('e','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;c.resolution_u=10;c.use_fill_caps=True;s=c.splines.new('NURBS');s.points.add(len(P)-1)
  for i,p in enumerate(P):s.points[i].co=(*p,1)
  s.use_endpoint_u=True;s.order_u=4;o=bpy.data.objects.new('e',c);c.materials.append(m);sc.collection.objects.link(o);return o
FM=[gur(mat('f%d'%i,Roughness=.38,Coat_Weight=.3),5,a,b,.12,olc=(3,3,.5)) for i,(a,b) in enumerate((((.20,.075,.022),(.36,.15,.045)),((.24,.095,.028),(.42,.19,.065)),((.17,.06,.018),(.32,.13,.04))))]
def findik(l,r,i,rot):
  o=top((0,0,0),r,FM[i%3],(1,.94,1.0));t=top((0,0,0),r*1.004,mat('ft',Base_Color=(.62,.46,.28,1),Roughness=.75),(1,.94,1));
  # alt taban açık renk: kesik
  import bmesh;bm=bmesh.new();bm.from_mesh(t.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>-r*.62],context='VERTS');bm.to_mesh(t.data);bm.free()
  M=Matrix.Translation(l)@rot.to_matrix().to_4x4()
  for q in(o,t):q.matrix_world=M@Matrix.Diagonal((1,.94,1.02,1))
from mathutils import Euler
if MOD[0]=='F':
  i=int(MOD[1]);findik((0,0,.2),.2,i,Euler((1.1+.5*i,.4*i,1.7*i)))
elif MOD=='P':
  ah=gur(mat('ah',Roughness=.5),3,(.52,.30,.13),(.74,.49,.25),.1,olc=(1,7,1));sil((0,0,.3),.50,.6,ah,b=.06);bpy.ops.mesh.primitive_torus_add(major_radius=.40,minor_radius=.012,location=(0,0,.602));ekle(bpy.context.object,mat('ck',Base_Color=(.22,.10,.035,1),Roughness=.6))
else:
  # örtü
  ku=mat('kumas',Roughness=.85,Sheen_Weight=.35,Sheen_Tint=(.5,.9,.7,1));nt=ku.node_tree;b=nt.nodes['Principled BSDF'];tc=nt.nodes.new('ShaderNodeTexCoord');n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.4;n.inputs['Detail'].default_value=5;r=nt.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].color=(.010,.050,.036,1);e[1].color=(.020,.088,.062,1);nt.links.new(tc.outputs['Object'],n.inputs[0]);nt.links.new(n.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Base Color'])
  w1=nt.nodes.new('ShaderNodeTexWave');w1.inputs['Scale'].default_value=16;w2=nt.nodes.new('ShaderNodeTexWave');w2.bands_direction='Y';w2.inputs['Scale'].default_value=16;ad=nt.nodes.new('ShaderNodeMath');nt.links.new(tc.outputs['Object'],w1.inputs[0]);nt.links.new(tc.outputs['Object'],w2.inputs[0]);nt.links.new(w1.outputs[1],ad.inputs[0]);nt.links.new(w2.outputs[1],ad.inputs[1]);bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.35;bu.inputs['Distance'].default_value=.01;nt.links.new(ad.outputs[0],bu.inputs['Height']);nt.links.new(bu.outputs[0],b.inputs['Normal'])
  bpy.ops.mesh.primitive_grid_add(x_subdivisions=160,y_subdivisions=220,size=1);o=bpy.context.object;o.scale=(9,14,1);bpy.ops.object.transform_apply(scale=True)
  for v in o.data.vertices:v.co.z=.05*noise.noise(Vector((v.co.x*.5,v.co.y*.35,0)))+.03*noise.noise(Vector((v.co.x*1.4+3,v.co.y*.8,1)))-.05
  ekle(o,ku)
  # kart
  bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(4.32,4.02,.07);bpy.ops.object.transform_apply(scale=True);o.location=(0,1.32,.07);ekle(o,gur(mat('kart',Roughness=.62),30,(.80,.74,.62),(.86,.80,.69),.05),.03)
  # mandalinalar
  man=gur(mat('man',Roughness=.36,Coat_Weight=.25),3,(.88,.24,.015),(.95,.34,.03),.5,bs=26);ye=gur(mat('yaprak',Roughness=.4),4,(.02,.10,.02),(.05,.19,.035),.1)
  for l,r0 in(((2.15,-3.35,.40),.50),((2.72,-2.55,.34),.42),((2.6,-4.15,.36),.44)):top(l,r0,man,(1,1,.84));top((l[0]+.02,l[1],l[2]+r0*.82),.035,ye)
  for l,a in(((1.86,-2.92,.62),.7),((2.42,-3.0,.66),2.3)):o=top(l,.22,ye,(1.35,.52,.10),(0,.15,a))
  # çam dalı
  ig=[mat('ig%d'%i,Base_Color=(*c,1),Roughness=.5) for i,c in enumerate(((.012,.075,.028),(.020,.105,.040),(.030,.13,.045)))];od=mat('od',Base_Color=(.10,.045,.02,1),Roughness=.8)
  def dal(P,n,u):
    boru(P,.035,od)
    for i in range(n):
      t=i/n;k=t*(len(P)-1);j=min(int(k),len(P)-2);p=Vector(P[j]).lerp(Vector(P[j+1]),k-j);d=(Vector(P[j+1])-Vector(P[j])).normalized();yn=random.choice([-1,1]);v=(d*.75+Vector((-d.y,d.x,0))*yn*random.uniform(.55,1.0)+Vector((0,0,random.uniform(-.1,.65)))).normalized();L=u*random.uniform(.75,1.1);boru([p,p+v*L*.5+Vector((0,0,.02)),p+v*L],.0085,random.choice(ig))
  dal([(-3.3,3.0,.12),(-2.7,3.9,.2),(-1.9,4.5,.2),(-.8,4.75,.15)],420,.42);dal([(-3.2,4.3,.2),(-2.4,4.75,.25),(-1.6,5.2,.2)],260,.40);dal([(3.2,4.9,.15),(2.6,4.45,.2),(2.3,3.95,.15)],240,.36);dal([(-3.2,-3.0,.12),(-2.75,-3.9,.16),(-2.6,-5.0,.14)],300,.38)
  kir=mat('kir',Base_Color=(.62,.018,.014,1),Roughness=.10,Coat_Weight=.8,Metallic=.3);al=mat('al',Base_Color=(1,.60,.22,1),Metallic=1,Roughness=.16)
  for l,r0,m in(((-2.25,4.05,.36),.34,kir),((-1.35,4.55,.30),.26,al),((2.62,4.35,.30),.28,kir),((-2.62,-3.75,.28),.27,al),((-2.32,-4.55,.32),.31,kir)):top(l,r0,m);sil((l[0]+r0*.55,l[1]+r0*.55,l[2]+r0*.45),.06,.09,al,(.7,.7,0))
  # fındık yığını
  PZ=[]
  for _ in range(4000):
    if len(PZ)>=13:break
    a=random.uniform(0,6.28);d=random.uniform(0,1.0)**.7*1.02;p=(.62+d*math.cos(a),-4.2+d*.74*math.sin(a))
    if all(math.dist(p,q)>.365 for q in PZ):PZ.append(p)
  for i,p in enumerate(PZ):findik((*p,.19),.19,i,Euler((random.uniform(0,3),random.uniform(0,3),random.uniform(0,6))))
  # kadife torba
  kd=mat('kad',Base_Color=(.42,.012,.02,1),Roughness=.7,Sheen_Weight=.9,Sheen_Tint=(1,.3,.25,1));n=120;R=44;vs=[];fs=[]
  for j in range(R+1):
    t=j/R;rr=1.05*math.sin(math.pi*min(1,t*1.02)*.5+.06)**.6 if t<.66 else 1.05*(1-.62*((t-.66)/.22)) if t<.88 else .40+.34*((t-.88)/.12)
    for i in range(n):a=2*math.pi*i/n;k=1+(.02+.10*max(0,t-.45))*math.sin(a*13+2*noise.noise(Vector((t*2,0,0))));y=t*2.5;vs.append((rr*k*math.cos(a),y,rr*k*math.sin(a)*.62+.52))
  for j in range(R):
    for i in range(n):fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
  me=bpy.data.meshes.new('t');me.from_pydata(vs,[],fs);o=bpy.data.objects.new('t',me);sc.collection.objects.link(o);ekle(o,kd);o.location=(-1.55,-6.35,0);o.rotation_euler=(0,0,-.25)
def isik(loc,h,en,c,s):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
isik((-4.5,5.5,7),(0,.3,0),820,(1,.80,.58),1.5);isik((6,-5,8),(0,-2,0),260,(1,.62,.42),4);isik((0,8,6),(0,0,0),170,(.6,.78,1),5)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.06,.05,.05,1)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.sensor_fit='HORIZONTAL';c.ortho_scale={'A':5.6,'F':.6,'P':1.2}[MOD[0]];co=bpy.data.objects.new('c',c);co.location=(0,0,30);sc.collection.objects.link(co);sc.camera=co
if MOD!='A':sc.render.film_transparent=True
sc.render.engine='CYCLES';sc.cycles.max_bounces=6;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.filepath=OUT;sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.5;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB' if MOD=='A' else 'RGBA'
bpy.ops.render.render(write_still=True)
