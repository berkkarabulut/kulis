# Doğum günü sahnesi: 3B pasta. python3 pasta.py dik|yatay mum|isik ornek olcek
import bpy,math,sys,random,json
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
kip,isik,N,OL=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=N; cy.use_denoising=True; cy.max_bounces=6; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=4
W,H=(1080,1920) if kip=='dik' else (1920,1200)
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.resolution_percentage=OL
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
def mat(ad,col,ro=.5,met=0,sss=0,ssr=(1,.4,.25),coat=0,sheen=0,bump=0,bs=60):
    m=bpy.data.materials.new(ad); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; I=b.inputs
    I['Base Color'].default_value=(*col,1); I['Roughness'].default_value=ro; I['Metallic'].default_value=met
    I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=ssr; I['Subsurface Scale'].default_value=.05
    I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.06; I['Sheen Weight'].default_value=sheen
    if bump:
        n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bs; n.inputs['Detail'].default_value=5
        c=t.nodes.new('ShaderNodeTexCoord'); t.links.new(c.outputs['Object'],n.inputs['Vector'])
        p=t.nodes.new('ShaderNodeBump'); p.inputs['Strength'].default_value=bump; p.inputs['Distance'].default_value=.02
        t.links.new(n.outputs['Fac'],p.inputs['Height']); t.links.new(p.outputs['Normal'],I['Normal'])
    return m
krema=mat('krema',(.93,.80,.66),.42,sss=.35,bump=.10,bs=40)
mercan=mat('mercan',(.86,.165,.10),.45,sss=.25,bump=.10,bs=30)
altin=mat('altin',(1,.70,.32),.20,1,bump=.03,bs=8)
visne=mat('visne',(.16,.002,.008),.10,sss=.12,coat=1)
sap=mat('sap',(.10,.13,.03),.5)
fitil=mat('fitil',(.015,.01,.008),.9)
mumm=mat('mum',(.96,.88,.76),.35,sss=.8,ssr=(1,.55,.3)); mumm.node_tree.nodes['Principled BSDF'].inputs['Subsurface Scale'].default_value=.16
kadife=mat('kadife',(.24,.008,.018),.85,sheen=.0,bump=.12,bs=25)
def yuzey(ad,f,nu,nv,m,kapaU=True):
    v=[f(i/nu,j/nv) for j in range(nv+1) for i in range(nu if kapaU else nu+1)]; w=nu if kapaU else nu+1
    q=[(j*w+i,j*w+(i+1)%w,(j+1)*w+(i+1)%w,(j+1)*w+i) for j in range(nv) for i in range(nu)]
    me=bpy.data.meshes.new(ad); me.from_pydata(v,[],q); me.shade_smooth(); me.materials.append(m)
    o=bpy.data.objects.new(ad,me); sc.collection.objects.link(o); return o
def torna(ad,pr,m,n=128):
    return yuzey(ad,lambda u,v:(lambda k:(k[0]*math.cos(u*6.28318),k[0]*math.sin(u*6.28318),k[1]))(pr[round(v*(len(pr)-1))]),n,len(pr)-1,m)
def yum(p,k=10): # Catmull-Rom ile yumuşat
    r=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(0,i-1)],p[i],p[i+1],p[min(len(p)-1,i+2)]
        for s in range(k):
            t=s/k; r.append(tuple(.5*((2*b[x])+(c[x]-a[x])*t+(2*a[x]-5*b[x]+4*c[x]-d[x])*t*t+(-a[x]+3*b[x]-3*c[x]+d[x])*t**3) for x in(0,1)))
    return r+[p[-1]]
# ayaklı altın tabak
Z0=.62
torna('ayak',yum([(.02,0),(.62,.0),(.66,.03),(.60,.07),(.30,.13),(.13,.22),(.10,.34),(.15,.42),(.11,.48),(.18,.55),(.5,.585),(1.28,.60),(1.36,.635),(1.37,.655),(1.33,.655),(1.24,.62),(.02,Z0)]),altin,160)
# gövde: perde gibi kıvrımlı krema
YH=1.02;R=1.0;KV=34
def govde(u,v):
    a=u*6.28318
    if v<.72: z=v/.72*(YH-.10); r=R; g=1
    else:
        t=(v-.72)/.28
        if t<.35: q=t/.35*math.pi/2; r=R-.10+.10*math.cos(q); z=YH-.10+.10*math.sin(q); g=math.cos(q)
        else: r=(R-.10)*(1-(t-.35)/.65); z=YH; g=0
    r+=g*(.030*abs(math.sin(a*KV/2))**.7-.012)
    return(r*math.cos(a),r*math.sin(a),Z0+z)
yuzey('govde',govde,KV*22,90,mercan)
# krema sıkması
def sikma(ad,x,y,z,s,h,don,m=krema,yat=0):
    def f(u,v):
        a=u*6.28318; r=s*(math.sin(min(1,v*4+.35)*math.pi/2))*(1-v)**.62; r*=1+.17*math.cos(7*a)
        A=a+v*2.6+don; w=.05*s*math.sin(v*5)
        return(r*math.cos(A)+w,r*math.sin(A),h*v**.9)
    o=yuzey(ad,f,84,26,m); o.location=(x,y,z); o.rotation_euler=(0,yat,0); return o
random.seed(4); n=12
for i in range(n):
    a=(i+.5)/n*6.28318; x,y=.77*math.cos(a),.77*math.sin(a)
    sikma(f's{i}',x,y,Z0+YH-.01,.205,.27,random.random()*6)
    if i%2==0:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=.125,location=(x*.99,y*.99,Z0+YH+.27)); o=bpy.context.object; o.scale=(1,1,.93); o.data.shade_smooth(); o.data.materials.append(visne)
        c=bpy.data.curves.new('sp','CURVE'); c.dimensions='3D'; c.bevel_depth=.011; c.bevel_resolution=4; s=c.splines.new('BEZIER'); s.bezier_points.add(1); yn=1 if x>0 else -1
        for p,co in zip(s.bezier_points,((x,y,Z0+YH+.375),(x+.10*yn,y-.02,Z0+YH+.66))): p.co=co; p.handle_left_type=p.handle_right_type='FREE'
        s.bezier_points[0].handle_right=(x,y,Z0+YH+.5); s.bezier_points[0].handle_left=(x,y,Z0+YH+.3); s.bezier_points[1].handle_left=(x+.03*yn,y-.01,Z0+YH+.6); s.bezier_points[1].handle_right=(x+.14*yn,y-.02,Z0+YH+.7)
        o=bpy.data.objects.new('sp',c); sc.collection.objects.link(o); c.materials.append(sap)
for i in range(30): # etek sırası
    a=i/30*6.28318; sikma(f'e{i}',1.045*math.cos(a),1.045*math.sin(a),Z0-.005,.135,.17,random.random()*6)
# mum: ince burgulu
MB=Z0+YH-.02; MH=.92; mr=.062
yuzey('mum',lambda u,v:(lambda a,r:(r*math.cos(a),r*math.sin(a),MB+MH*min(1,v*1.03)))(u*6.28318+v*9,(mr*(1+.13*math.cos(5*u*6.28318)))*(1 if v<.97 else max(0,1-(v-.97)/.03*.98))),60,120,mumm)
yuzey('serit',lambda u,v:(lambda a,r:(r*math.cos(a),r*math.sin(a),MB+.0+.10*v))(u*6.28318,.10+.03*math.sin(v*3.14)),60,10,altin)
yuzey('fitil',lambda u,v:(.008*math.cos(u*6.28)+.02*v*v,.008*math.sin(u*6.28),MB+MH-.01+.085*v),10,8,fitil)
ALEV=Vector((.02,0,MB+MH+.075))
# sahne zemini: cilalı tahta
fm=mat('zemin',(.10,.03,.018),.22,coat=.3); t=fm.node_tree; b=t.nodes['Principled BSDF']
c=t.nodes.new('ShaderNodeTexCoord'); br=t.nodes.new('ShaderNodeTexBrick'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,math.pi/2)
t.links.new(c.outputs['Object'],mp.inputs[0]); t.links.new(mp.outputs[0],br.inputs['Vector'])
for k,v in {'Color1':(.13,.042,.022,1),'Color2':(.065,.02,.012,1),'Mortar':(.006,.002,.002,1)}.items(): br.inputs[k].default_value=v
br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=5; br.inputs['Row Height'].default_value=.55; br.inputs['Mortar Size'].default_value=.008
ns=t.nodes.new('ShaderNodeTexNoise'); m2=t.nodes.new('ShaderNodeMapping'); m2.inputs['Scale'].default_value=(14,.8,1); t.links.new(c.outputs['Object'],m2.inputs[0]); t.links.new(m2.outputs[0],ns.inputs['Vector'])
mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.6; t.links.new(br.outputs['Color'],mx.inputs[6]); t.links.new(ns.outputs['Color'],mx.inputs[7]); t.links.new(mx.outputs[2],b.inputs['Base Color'])
bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.data.materials.append(fm)
# arkada kapalı kadife fon
yuzey('fon',lambda u,v:((u-.5)*26,5.2+.22*math.sin(u*150+1.2*math.sin(u*23))+.10*math.sin(u*337+v*1.5),v*13),1500,10,kadife,False)
def spot(loc,hed,en,col,aci,yum=.5,size=.3):
    l=bpy.data.lights.new('s','SPOT'); l.energy=en; l.color=col; l.spot_size=math.radians(aci); l.spot_blend=yum; l.shadow_soft_size=size
    o=bpy.data.objects.new('s',l); o.location=loc; o.rotation_euler=(Vector(hed)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']
if isik=='mum':
    bg.inputs[0].default_value=(.05,.012,.02,1); bg.inputs[1].default_value=.10
    l=bpy.data.lights.new('a','POINT'); l.energy=80; l.color=(1,.50,.18); l.shadow_soft_size=.07; o=bpy.data.objects.new('a',l); o.location=ALEV+Vector((0,-.10,.16)); sc.collection.objects.link(o)
    spot((-4,3.5,5),(0,0,1.3),420,(.85,.30,.34),40)
    spot((4,2.6,4.6),(0,0,1.2),260,(1,.40,.22),40)
    spot((-1.5,-6,4),(0,0,1),190,(1,.52,.26),30,1,1.2)
    spot((0,1,2.2),(0,5.2,2.6),130,(1,.36,.16),110,1,1)
else:
    bg.inputs[0].default_value=(.30,.10,.08,1); bg.inputs[1].default_value=.22
    spot((-3.4,-4.0,6.8),(0,0,1.1),2100,(1,.86,.70),34,.6,.45)
    spot((4.2,2.4,5.4),(0,0,1.3),1500,(1,.60,.40),36,.6,.4)
    spot((-4.4,2.2,4.6),(0,0,1.3),620,(1,.42,.40),36,.6,.4)
    spot((0,-1,9),(0,5.2,3.4),1900,(1,.50,.34),62,1,.6)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(0,-11.2,3.35); hed=Vector((0,0,1.75)); co.rotation_euler=(hed-co.location).to_track_quat('-Z','Y').to_euler()
cam.sensor_fit='VERTICAL'; cam.sensor_height=36
if kip=='dik': cam.lens=50; cam.shift_y=.145
else: cam.lens=80; cam.shift_x=-.37; cam.shift_y=.015
cam.dof.use_dof=True; cam.dof.focus_distance=(Vector((0,-.6,1.6))-co.location).length; cam.dof.aperture_fstop=1.0
bpy.context.view_layer.update()
g=lambda p:[round(q,4) for q in(lambda k:(k.x,1-k.y))(world_to_camera_view(sc,co,Vector(p)))]
json.dump({'w':W,'h':H,'alev':g(ALEV),'alt':g((0,-1,0)),'sol':g((-1.37,0,.6)),'sag':g((1.37,0,.6)),'birim':g((0,0,MB+1))[1]-g((0,0,MB))[1]},open(f'k-{kip}.json','w'))
sc.render.filepath=f'/tmp/w/p-{kip}-{isik}.png'; bpy.ops.render.render(write_still=True)
