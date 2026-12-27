import bpy,math,random,sys
from mathutils import Vector,noise
N,W,H,S,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;random.seed(N)
def mat(n,**k):
  m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
  return m
def nd(m,t,**k):
  n=m.node_tree.nodes.new(t)
  for a,v in k.items():
    if a in n.inputs:n.inputs[a].default_value=v
  return n
def tc(m,olc=(1,1,1)):
  a=nd(m,'ShaderNodeTexCoord');p=nd(m,'ShaderNodeMapping');p.inputs['Scale'].default_value=olc;m.node_tree.links.new(a.outputs['Object'],p.inputs[0]);return p.outputs[0]
def rampa(m,src,E):
  r=nd(m,'ShaderNodeValToRGB');e=r.color_ramp.elements
  while len(e)<len(E):e.new(.5)
  for x,(p,c) in zip(e,E):x.position=p;x.color=(*c,1)
  m.node_tree.links.new(src,r.inputs[0]);return r.outputs[0]
def bagla(m,o,i):m.node_tree.links.new(o,m.node_tree.nodes['Principled BSDF'].inputs[i])
def tumsek(m,src,g,d=.03):b=nd(m,'ShaderNodeBump');b.inputs['Strength'].default_value=g;b.inputs['Distance'].default_value=d;m.node_tree.links.new(src,b.inputs['Height']);bagla(m,b.outputs[0],'Normal')
FONT=bpy.data.fonts.load('/home/claude/is/saniye/P.ttf')
KAL={0:.34,10:.95,9:.70,8:.60,7:.55,6:.80,5:.55,4:.70,3:.62,2:.80,1:.62}[N];BV={0:.16,10:.03,9:.045,8:.05,7:.012,6:.24,5:.07,4:.10,3:.09,2:.17,1:.22}[N]
c=bpy.data.curves.new('y','FONT');c.body=str(N);c.font=FONT;c.size=4.6 if N!=10 else 3.75;c.align_x='CENTER';c.extrude=max(.01,KAL/2-BV);c.bevel_depth=BV;c.bevel_resolution=6 if N not in(7,) else 2;c.offset=-BV*.75;c.space_character=.92;c.resolution_u=20
o=bpy.data.objects.new('y',c);sc.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o=bpy.context.object
v=[p.co for p in o.data.vertices];x0,x1=min(p.x for p in v),max(p.x for p in v);y0,y1=min(p.y for p in v),max(p.y for p in v);z0=min(p.z for p in v);sk=(3.35 if N!=10 else 2.98)/(y1-y0)
for p in o.data.vertices:p.co=Vector(((p.co.x-(x0+x1)/2)*sk,-(p.co.z)*1.0,(p.co.y-y0)*sk))
o.data.update();bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
def yeniden(v,duz=0):
  q=o.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=v;q.use_smooth_shade=True
  if duz:q=o.modifiers.new('s','SMOOTH');q.factor=.5;q.iterations=duz
def yerdeg(g,olc,tip='CLOUDS'):
  t=bpy.data.textures.new('t',tip);t.noise_scale=olc;q=o.modifiers.new('d','DISPLACE');q.texture=t;q.strength=g;q.mid_level=.5
DUV={10:((.105,.115,.135),(.05,.056,.07)),9:((.075,.10,.14),(.03,.045,.07)),8:((.16,.13,.10),(.07,.05,.035)),7:((.22,.19,.15),(.10,.08,.06)),6:((.33,.12,.13),(.15,.04,.05)),5:((.10,.20,.25),(.035,.085,.12)),4:((.12,.24,.36),(.04,.10,.19)),3:((.42,.26,.11),(.20,.10,.035)),2:((.55,.17,.10),(.28,.06,.035)),1:((.62,.24,.22),(.36,.10,.10)),0:((.20,.10,.12),(.1,.05,.06))}[N]
if N==10:
  yeniden(.035);yerdeg(.05,.25);yerdeg(.03,.05);m=mat('beton',Roughness=.92,Specular_IOR_Level=.2);t=tc(m);n=nd(m,'ShaderNodeTexNoise',Scale=2.2,Detail=12);m.node_tree.links.new(t,n.inputs[0]);bagla(m,rampa(m,n.outputs[0],[(.3,(.16,.16,.165)),(.7,(.40,.39,.38))]),'Base Color');n2=nd(m,'ShaderNodeTexVoronoi',Scale=17);m.node_tree.links.new(t,n2.inputs[0]);tumsek(m,rampa(m,n2.outputs[0],[(.05,(0,0,0)),(.28,(1,1,1))]),.5,.03)
elif N==9:
  m=mat('celik',Base_Color=(.56,.58,.61,1),Metallic=1,Roughness=.24,Anisotropic=.6);t=tc(m,(.6,1,60));n=nd(m,'ShaderNodeTexNoise',Scale=6,Detail=4);m.node_tree.links.new(t,n.inputs[0]);r=nd(m,'ShaderNodeMapRange');r.inputs[3].default_value=.16;r.inputs[4].default_value=.38;m.node_tree.links.new(n.outputs[0],r.inputs[0]);bagla(m,r.outputs[0],'Roughness');tumsek(m,n.outputs[0],.06,.01)
elif N==8:
  m=mat('ahsap',Roughness=.45,Coat_Weight=.15);t=tc(m,(5.5,1.2,.42));n=nd(m,'ShaderNodeTexNoise',Scale=1.6,Detail=9,Distortion=1.6);m.node_tree.links.new(t,n.inputs[0]);bagla(m,rampa(m,n.outputs[0],[(.30,(.20,.080,.028)),(.52,(.46,.23,.095)),(.75,(.60,.34,.16))]),'Base Color');tumsek(m,n.outputs[0],.25,.03)
elif N==7:
  m=mat('karton',Roughness=.88,Specular_IOR_Level=.15);t=tc(m);n=nd(m,'ShaderNodeTexNoise',Scale=60,Detail=5);m.node_tree.links.new(t,n.inputs[0]);bagla(m,rampa(m,n.outputs[0],[(.3,(.42,.26,.13)),(.7,(.54,.35,.19))]),'Base Color');t2=tc(m,(1,1,1));w=nd(m,'ShaderNodeTexWave',Scale=5.5);w.bands_direction='X';m.node_tree.links.new(t2,w.inputs[0]);tumsek(m,w.outputs[1],.16,.02)
elif N==6: # örgü
  yeniden(.05,6);m=mat('yun',Base_Color=(.66,.075,.07,1),Roughness=.95,Sheen_Weight=1,Sheen_Tint=(1,.5,.45,1),Specular_IOR_Level=.05);t=tc(m,(1,1,1));a=nd(m,'ShaderNodeTexWave',Scale=4.2,Distortion=0);a.bands_direction='X';m.node_tree.links.new(t,a.inputs[0])
  sp=nd(m,'ShaderNodeSeparateXYZ');m.node_tree.links.new(t,sp.inputs[0]);ax=nd(m,'ShaderNodeMath');ax.operation='PINGPONG';ax.inputs[1].default_value=.085;m.node_tree.links.new(sp.outputs[0],ax.inputs[0]);ad=nd(m,'ShaderNodeMath');ad.operation='ADD';m.node_tree.links.new(ax.outputs[0],ad.inputs[0]);m.node_tree.links.new(sp.outputs[2],ad.inputs[1]);co=nd(m,'ShaderNodeCombineXYZ');m.node_tree.links.new(ad.outputs[0],co.inputs[0]);w=nd(m,'ShaderNodeTexWave',Scale=3.1);w.bands_direction='X';m.node_tree.links.new(co.outputs[0],w.inputs[0]);mu=nd(m,'ShaderNodeMath');mu.operation='MULTIPLY_ADD';mu.inputs[1].default_value=6;m.node_tree.links.new(ax.outputs[0],mu.inputs[0]);m.node_tree.links.new(w.outputs[1],mu.inputs[2]);n=nd(m,'ShaderNodeTexNoise',Scale=55,Detail=5);m.node_tree.links.new(t,n.inputs[0]);tumsek(m,mu.outputs[0],1,.055)
  bagla(m,rampa(m,w.outputs[1],[(.0,(.24,.012,.014)),(.7,(.72,.085,.075))]),'Base Color')
elif N==5:m=mat('cam',Base_Color=(.93,.98,.98,1),Roughness=.0,Transmission_Weight=1,IOR=1.47)
elif N==4:
  yeniden(.035,3);yerdeg(.10,.38);yerdeg(.035,.10);m=mat('buz',Base_Color=(.86,.95,1,1),Roughness=.07,Transmission_Weight=1,IOR=1.31);t=tc(m);n=nd(m,'ShaderNodeTexNoise',Scale=7,Detail=7);m.node_tree.links.new(t,n.inputs[0]);tumsek(m,n.outputs[0],.35,.05);n3=nd(m,'ShaderNodeTexNoise',Scale=2.1,Detail=8);m.node_tree.links.new(t,n3.inputs[0]);bagla(m,rampa(m,n3.outputs[0],[(.52,(.03,.03,.03)),(.75,(.45,.45,.45))]),'Roughness')
  su=mat('su',Base_Color=(.9,.97,1,1),Roughness=.02,Transmission_Weight=1,IOR=1.33)
  for i in range(15):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=random.uniform(.10,.36),location=(random.uniform(-1.7,1.7),random.uniform(-1.0,.3),.0),segments=48,ring_count=24);q=bpy.context.object;q.scale=(1.5,1.0,.13);q.data.materials.append(su);q.data.shade_smooth()
elif N==3: # kum
  yeniden(.030);yerdeg(.05,.30);yerdeg(.022,.022);m=mat('kum',Roughness=1,Specular_IOR_Level=.1);t=tc(m);n=nd(m,'ShaderNodeTexNoise',Scale=75,Detail=3);m.node_tree.links.new(t,n.inputs[0]);bagla(m,rampa(m,n.outputs[0],[(.3,(.42,.25,.11)),(.7,(.80,.56,.31))]),'Base Color');tumsek(m,n.outputs[0],.9,.03)
  import bmesh
  me=bpy.data.meshes.new('k');bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=1,radius=.026);bm.to_mesh(me);me.materials.append(m)
  for i in range(2600):
    a=random.uniform(0,6.28);d=abs(random.gauss(0,.62));q=bpy.data.objects.new('k',me);x=1.55*math.cos(a)*(.75+d*.5) if i%3 else random.uniform(-1.7,1.7);y=-.25+(.35+d*.75)*math.sin(a);q.location=(x,y,.016+.10*max(0,.6-d)*random.random());q.scale=(random.uniform(.5,1.35),)*3;sc.collection.objects.link(q)
  for i in range(150):q=bpy.data.objects.new('k',me);z=random.uniform(.1,3.0);q.location=(random.uniform(.55,1.45)+.15*(3-z)*random.random(),-.42-.05*random.random(),z);q.scale=(random.uniform(.5,1.1),)*3;sc.collection.objects.link(q)
elif N==2: # jöle
  yeniden(.045,5);m=mat('jole',Base_Color=(1,.20,.10,1),Roughness=.045,Transmission_Weight=1,IOR=1.36,Coat_Weight=.5);vo=nd(m,'ShaderNodeVolumeAbsorption',Density=1.15);vo.inputs[0].default_value=(1,.22,.11,1);m.node_tree.links.new(vo.outputs[0],m.node_tree.nodes['Material Output'].inputs['Volume']);bagla(m,rampa(m,nd(m,'ShaderNodeValue').outputs[0],[(0,(1,.62,.52)),(1,(1,.62,.52))]),'Base Color')
elif N==1: # sabun köpüğü
  yeniden(.045,6);m=bpy.data.materials.new('kopuk');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();ou=nt.nodes.new('ShaderNodeOutputMaterial');mx=nt.nodes.new('ShaderNodeMixShader');tr=nt.nodes.new('ShaderNodeBsdfTransparent');gl=nt.nodes.new('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.02;lw=nt.nodes.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.34;cm=nt.nodes.new('ShaderNodeMath');cm.operation='MULTIPLY_ADD';cm.inputs[1].default_value=.92;cm.inputs[2].default_value=.07
  a=nt.nodes.new('ShaderNodeTexCoord');n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.9;n.inputs['Detail'].default_value=3;n.inputs['Distortion'].default_value=2.5;nt.links.new(a.outputs['Object'],n.inputs[0]);ad=nt.nodes.new('ShaderNodeMath');ad.operation='ADD';nt.links.new(n.outputs[0],ad.inputs[0]);nt.links.new(lw.outputs[1],ad.inputs[1]);hs=nt.nodes.new('ShaderNodeCombineColor');hs.mode='HSV';mu=nt.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=1.7;nt.links.new(ad.outputs[0],mu.inputs[0]);fr=nt.nodes.new('ShaderNodeMath');fr.operation='FRACT';nt.links.new(mu.outputs[0],fr.inputs[0]);nt.links.new(fr.outputs[0],hs.inputs[0]);hs.inputs[1].default_value=.55;hs.inputs[2].default_value=1.0;nt.links.new(hs.outputs[0],gl.inputs[0]);nt.links.new(lw.outputs[1],cm.inputs[0]);nt.links.new(cm.outputs[0],mx.inputs[0]);nt.links.new(tr.outputs[0],mx.inputs[1]);nt.links.new(gl.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],ou.inputs[0])
  me0=o
  for i in range(13):
    r=random.uniform(.05,.20);bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(random.uniform(-2.2,2.2),random.uniform(-.8,.8),random.uniform(.3,4.6)),segments=48,ring_count=32);q=bpy.context.object;q.data.materials.append(m);q.data.shade_smooth()
if N==0:
  yeniden(.04,4);m=mat('neon',Base_Color=(1,.35,.2,1),Emission_Color=(1,.21,.09,1),Emission_Strength=2.3,Roughness=.2)
o.data.materials.clear();o.data.materials.append(m)
if N in(9,5,7,8):
  bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.shade_auto_smooth(angle=math.radians(32))
o.rotation_euler=(0,0,math.radians(-9 if N%2 else 8));
if N==1:o.location.z=.14
else:o.location.z=.0
# sonsuz fon
P=[(-12,0)]+[(4+0*i,0) for i in range(1)]+[(4+4*math.sin(a/16*math.pi/2),4-4*math.cos(a/16*math.pi/2)) for a in range(1,17)]+[(8,30)];vs=[];fs=[]
for y,z in P:vs+=[(-30,y,z),(30,y,z)]
for i in range(len(P)-1):fs.append((2*i,2*i+1,2*i+3,2*i+2))
me=bpy.data.meshes.new('f');me.from_pydata(vs,[],fs);me.shade_smooth();f=bpy.data.objects.new('f',me);sc.collection.objects.link(f);fm=mat('fon',Base_Color=(*[v*(.42 if N else .10) for v in DUV[0]],1),Roughness=.5,Specular_IOR_Level=.3);me.materials.append(fm)
def isik(loc,h,en,c,s,sy=None):
  l=bpy.data.lights.new('l','AREA');l.energy=en;l.color=c;l.size=s
  if sy:l.shape='RECTANGLE';l.size_y=sy
  o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(Vector(h)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
isik((-5,-5,7.5),(0,0,1.6),760 if N else 60,(1,.90,.78),2.2);isik((6,-3.5,3.5),(0,0,1.8),300 if N else 20,(1,.70,.55) if N<8 else (.75,.85,1),1.6,5);isik((0,4.5,7),(0,0,2),520 if N else 60,(.75,.86,1) if N>3 else (1,.75,.6),4);isik((-6,2.5,5.5),(0,0,1.8),300 if N in(5,4,2,1) else 90,(1,.95,.9),1.2,4)
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.05,.05,.055,1)
D=15;CZ=2.4;c=bpy.data.cameras.new('c');c.sensor_fit='HORIZONTAL';c.sensor_width=36;co=bpy.data.objects.new('c',c);co.location=(0,-D,CZ);co.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co
G=5.0;c.lens=36*D/G;c.shift_y=(1.02-CZ)/G
sc.render.engine='CYCLES';sc.cycles.max_bounces=12 if N in(5,4,2,1) else 5;sc.cycles.transmission_bounces=12;sc.cycles.transparent_max_bounces=16;sc.cycles.caustics_refractive=True;sc.cycles.blur_glossy=.6;sc.cycles.sample_clamp_indirect=5;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.filepath=OUT;sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.35;sc.render.image_settings.file_format='PNG'
bpy.ops.render.render(write_still=True)
