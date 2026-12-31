"""python3 raf.py zemin i S | urun i açılar S   — şerit durak durak çizilir, ölçek Q"""
import sys,os
sys.path.insert(0,'/home/claude/kulis/pazarlama/hikaye-gunluk')
from sahne import *
from zaman import ADIM,N
O='/home/claude/is/stt/';is_=sys.argv[1];I=int(sys.argv[2]);S=int(sys.argv[-1]);Q=1.0
YA,YU=1330,395                   # ürünlerin bastığı raf, üst raf (ekran pikseli)
LX=lambda i:(ADIM*i)/B           # durak merkezi (birim), durak 0 = 0
def im(f,r=.45,**k):return doku(mat(f,Roughness=r,Specular_IOR_Level=.35),O+f+'.png',**k)
# --- raf
me=mat('me',Base_Color=(.80,.79,.76),Roughness=.35);ar=mat('ar',Base_Color=(.60,.59,.57),Roughness=.6);ray=mat('ray',Base_Color=(.86,.10,.07),Roughness=.3,Coat_Weight=.4);ka=mat('ka',Base_Color=(.10,.10,.11),Roughness=.5)
L=LX(N-1)+14;mx=LX(N-1)/2
kutu((mx,0,-3.1),(L,16,.2),ar,0)
for i in range(-3,int(L)):kutu((-7+i*1.1,0,-2.99),(.03,16,.02),ka,0)
def raf(y):
  kutu((mx,Y(y)-.09,-1.1),(L,.18,3.8),me,.03)
  kutu((mx,Y(y)-.42,.86),(L,.74,.10),ray,.03)
raf(YA);raf(YU);raf(2230)
for i in range(N):
  o=kagit((LX(i),Y(YA)-.42,.925),420/B*.92,120/B*.92,im(f'et{i}'),0,n=2)
  if i==0:kagit((LX(i),Y(YU)-.42,.925),1000/B*.74,170/B*.74*.98,im('tab'),0,n=2)
# üst raftaki kutuların altı, alt raftakilerin üstü: renkli dolgu
random.seed(8)
RK=[(.30,.05,.012),(.34,.17,.015),(.03,.07,.20),(.25,.05,.11),(.13,.008,.014),(.025,.09,.06)]
x=-6.
while x<L-6:
  w=random.uniform(1.1,1.8);c=random.choice(RK);kutu((x+w/2,Y(YU)+1.25,-.6),(w*.94,2.4,1.2),mat('d%d'%random.randrange(10**7),Base_Color=c,Roughness=.4),.03);h=random.uniform(1.6,2.0);c=random.choice(RK);kutu((x+w/2,Y(2230)+h/2,-.5),(w*.94,h,1.2),mat('e%d'%random.randrange(10**7),Base_Color=c,Roughness=.4),.03);x+=w
def yuz(f):return im(f,.32)
w,h=500*.98/B,680*.98/B;de=1.25
def urun(i,x,z,a=0,tekrar=False):
  """a: derece"""
  M=Matrix.Translation((x,Y(YA),z))@Matrix.Rotation(math.radians(a),4,'Y')
  P=[]
  if i<4:
    REN=[(.76,.09,.005),(.88,.40,.01),(.48,.68,.92),(.92,.28,.46)][i]
    P.append(kutu((0,h/2,0),(w,h,de),mat('g%d'%i,Base_Color=REN,Roughness=.35),.035))
    P.append(kagit((0,h/2,de/2+.004),w-.03,h-.03,yuz(f'on{i}'),0,n=2))
    b=kagit((0,h/2,0),w-.03,h-.03,yuz(f'ar{i}'),0,n=2);b.location=(0,h/2,-de/2-.004);b.rotation_euler=(0,math.pi,0);P.append(b)
    if i==2:# süt kutusu: kapak
      P.append(sil((.0,h+.10,0),.26,.22,mat('kp',Base_Color=(.03,.10,.35),Roughness=.3),(math.pi/2,0,0),b=.03))
  if i==4:# konserve, bombeli
    R=230/B;H=560/B;gm=mat('mt',Metallic=1,Base_Color=(.82,.80,.77),Roughness=.22)
    bpy.ops.mesh.primitive_cylinder_add(radius=R,depth=H,vertices=160,end_fill_type='NOTHING');o=bpy.context.object
    # y ekseni boyunca, UV çepeçevre, dışa şişkin
    me_=o.data;uv=me_.uv_layers.active
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.subdivide(number_cuts=1);bpy.ops.object.mode_set(mode='OBJECT')
    # elle ızgara: subdivide yerine temiz ağ
    bpy.data.objects.remove(o);nu,nv=160,24;V=[];F_=[];UV=[]
    for q in range(nv+1):
      yy=q/nv;s=1+.075*math.sin(math.pi*yy)**1.4
      for p in range(nu):
        th=-math.pi+2*math.pi*p/nu;V.append((R*s*math.sin(th),yy*H,R*s*math.cos(th)))
    for q in range(nv):
      for p in range(nu):
        F_.append((q*nu+p,q*nu+(p+1)%nu,(q+1)*nu+(p+1)%nu,(q+1)*nu+p));UV+=[(p/nu,q/nv),((p+1)/nu,q/nv),((p+1)/nu,(q+1)/nv),(p/nu,(q+1)/nv)]
    ms=bpy.data.meshes.new('can');ms.from_pydata(V,[],F_);ul=ms.uv_layers.new();[setattr(ul.data[k],'uv',u) for k,u in enumerate(UV)]
    o=bpy.data.objects.new('can',ms);sc.collection.objects.link(o);ms.materials.append(im('can',.28));ms.shade_smooth();o.location=(0,.10,0);P.append(o)
    for yy in(.07,H+.13):P.append(halka((0,yy,0),R*1.01,.065,gm,(math.pi/2,0,0)))
    P.append(top((0,H+.13,0),R*.97,gm,(1,.17,1)))
  if i==5:# kavanoz
    R=205/B;H=470/B;cam=mat('cam',Base_Color=(.95,.98,.94),Roughness=.04,Transmission_Weight=1,IOR=1.2);ic=gur(mat('ic',Roughness=.45),2.2,(.10,.012,.03),(.36,.05,.06),.1)
    P.append(sil((0,H*.47,0),R*.90,H*.86,ic,(math.pi/2,0,0),b=.16));P.append(sil((0,H/2,0),R,H,cam,(math.pi/2,0,0),b=.16));P[-1].visible_shadow=False
    P.append(sil((0,H+.16,0),R*.90,.34,gur(mat('kap',Metallic=.7,Roughness=.45),5,(.30,.17,.07),(.62,.40,.18),.2),(math.pi/2,0,0),b=.05))
    for f,yon in(('kon',0),('kar',math.pi)):
      W_=400/B;Hh=330/B*1.0;g=kagit((0,0,0),W_,Hh,im(f,.8),0,n=40)
      for v in g.data.vertices:
        th=v.co.x/(R*1.012)+yon;yy=v.co.y;v.co=(R*1.012*math.sin(th),yy+H*.46,R*1.012*math.cos(th))
      P.append(g)
  for o in P:o.matrix_world=M@(o.matrix_basis.copy())
  return P
Zp=.05
for i in range(N):
  if abs(i-I)>1:continue
  if not(i==I):urun(i,LX(i),Zp)
  if i==5:# rafın arkası: tek kavanoz, boş raf, toz
    continue
  urun(i,LX(i)+ADIM/2/B if False else LX(i)+(ADIM/2)/B,Zp-.0) if i<4 else None
  if i<4:urun(i,LX(i),Zp-1.45)
if I==5 or I==4:
  tz=mat('tz',Base_Color=(.42,.39,.35),Roughness=1);
  for q in range(60):top((LX(5)+random.uniform(-2.4,2.4),Y(YA)+.012,random.uniform(-.4,.7)),random.uniform(.015,.05),tz,(1,.35,1))
def serit(y,z,hy,en,c,s2):# boydan boya market lambası: duraklar arasında ek yeri belli olmasın
  l=bpy.data.lights.new('l','AREA');l.shape='RECTANGLE';l.size=60;l.size_y=s2;l.energy=en;l.color=c;o=bpy.data.objects.new('l',l);o.location=(mx,y,z);o.rotation_euler=(Vector((mx,hy,0))-Vector((mx,y,z))).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
serit(8,5.5,0,5200,(1,.93,.84),1.2);serit(-1,10,-.5,1500,(1,.82,.68),2)
sc.view_settings.view_transform='AgX'
wd=bpy.data.worlds.new('w');sc.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.16,.15,.15,1)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.sensor_fit='HORIZONTAL';c.ortho_scale=(1080 if is_=='zemin' else 640)/B;co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co
eg=math.radians(7);UR=(640,800,985) # ürün bölgesi: gen, yük, merkez y
cy=0 if is_=='zemin' else Y(UR[2])
co.location=(LX(I),cy*1+30*math.sin(eg),30*math.cos(eg));co.rotation_euler=(-eg,0,0)
sc.render.engine='CYCLES';sc.cycles.max_bounces=5;sc.cycles.samples=S;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.04;sc.cycles.use_denoising=True;sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.32;sc.render.image_settings.file_format='PNG'
G,Hy=(1080,1920) if is_=='zemin' else UR[:2]
sc.render.resolution_x=int(G*Q);sc.render.resolution_y=int(Hy*Q);sc.render.use_persistent_data=True
if is_=='zemin':
  urun(I,LX(I),Zp);sc.render.filepath=O+f'z{I}.png';bpy.ops.render.render(write_still=True)
else:
  P=urun(I,LX(I),Zp);T0=[o.matrix_world.copy() for o in P];m=Matrix.Translation((LX(I),0,Zp))
  for a in sys.argv[3].split(','):
    R_=m@Matrix.Rotation(math.radians(float(a)),4,'Y')@m.inverted()
    for o,t in zip(P,T0):o.matrix_world=Matrix.Translation((0,0,.55*math.sin(math.radians(min(180,float(a))))))@R_@t
    sc.render.filepath=O+f'u{I}_{int(float(a)):03d}.png';bpy.ops.render.render(write_still=True)
