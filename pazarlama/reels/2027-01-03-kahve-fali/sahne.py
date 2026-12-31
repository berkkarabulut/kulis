"""Tepeden Türk kahvesi. python3 sahne.py kapali|acik S"""
import sys,os
sys.path.insert(0,'/home/claude/kulis/pazarlama/hikaye-gunluk')
from sahne import *
O='/home/claude/is/fal/';K=sys.argv[1];S=int(sys.argv[2])
def P(xc,yc,w,h,m,z,rot=0,n=4):return kagit((X(xc),Y(yc),z),w/B,h/B,m,rot,n=n)
ah=gur(mat('ah',Roughness=.42,Coat_Weight=.25),1.0,(.075,.026,.012),(.16,.062,.028),.12,olc=(.35,5,1),bs=9);kutu((0,0,-.5),(16,20,.6),ah,0)
P(540,985,1240,1240,doku(mat('dan',Roughness=.95),O+'dantel.png',0,True),-.18,.1)
por=mat('por',Base_Color=(.90,.87,.82),Roughness=.14,Coat_Weight=.8);al=mat('al',Base_Color=(1,.68,.30),Metallic=1,Roughness=.18)
cx,cy=X(540),Y(985)
# tabak: iç bükey profil döndürülür
def don(P_,m,v=160,l=(cx,cy,0)):
  V=[];F=[];n=len(P_)
  for r,z in P_:
    for i in range(v):a=2*math.pi*i/v;V.append((r*math.cos(a),r*math.sin(a),z))
  for j in range(n-1):
    for i in range(v):F.append((j*v+i,j*v+(i+1)%v,(j+1)*v+(i+1)%v,(j+1)*v+i))
  F.append(tuple(range(v))[::-1]);me=bpy.data.meshes.new('d');me.from_pydata(V,[],F);o=bpy.data.objects.new('d',me);o.location=l;sc.collection.objects.link(o);me.materials.append(m);me.shade_smooth();return o
don([(.01,-.10),(1.35,-.10),(1.6,-.06),(2.25,.12),(2.40,.20),(2.43,.21),(2.42,.16)],por)
o=P(540,985,4.72*B,4.72*B,doku(mat('de',Roughness=.18,Coat_Weight=.7),O+'desen.png',0,True),0,n=120)
for v in o.data.vertices:
  r=math.hypot(v.co.x,v.co.y);v.co.z=.012+(-.10 if r<1.35 else -.10+.04*(r-1.35)/.25 if r<1.6 else -.06+.18*(r-1.6)/.65 if r<2.25 else .12+.08*(r-2.25)/.15)
halka((cx,cy,.21),2.41,.028,al)
R=1.62
if K=='acik':
  don([(.01,.12),(.95,.12),(1.22,.22),(1.42,.62),(1.54,1.25),(R,1.95),(R+.03,1.99),(R+.07,1.97),(R+.02,1.6),(1.45,.7),(1.15,.05),(.9,-.02)],por);halka((cx,cy,1.99),R+.035,.030,al)
  # kulp
  boru([(cx+1.55,cy+.02,1.6),(cx+2.15,cy+.05,1.65),(cx+2.35,cy+.02,1.2),(cx+2.0,cy,.7),(cx+1.45,cy,.7)],.105,por)
else:
  don([(.01,2.02),(.80,2.02),(.92,1.98),(.94,1.86),(1.05,1.80),(1.32,1.55),(1.48,.95),(R,.10),(R+.04,.06),(R+.02,.02)][::-1],por);halka((cx,cy,2.02),.80,.022,al);halka((cx,cy,.08),R+.03,.03,al)
  boru([(cx+1.42,cy,1.35),(cx+2.0,cy+.03,1.35),(cx+2.25,cy,.95),(cx+1.95,cy,.5),(cx+1.55,cy,.45)],.105,por)
  P(540,985,1.55*B,1.55*B,doku(mat('de2',Roughness=.18,Coat_Weight=.7),O+'desen2.png',0,True),2.035,n=4)
# lokum tabağı: sol alt
lx,ly=X(262),Y(1500);don([(.01,-.12),(.95,-.12),(1.12,-.02),(1.16,.0),(1.15,-.06)],mat('cm',Base_Color=(.30,.07,.05),Roughness=.2,Coat_Weight=.7),l=(lx,ly,0));halka((lx,ly,.0),1.15,.022,al)
for (dx,dy,r),c in(((-.44,.10,.16),(.93,.40,.48)),((.44,-.04,-.12),(.62,.80,.42))):
  kutu((lx+dx,ly+dy,.26),(.80,.76,.70),gur(mat('lk%f'%dx,Roughness=.6,Subsurface_Weight=.5,Subsurface_Radius=(.4,.3,.2),Subsurface_Scale=.3),9,tuple(v*.88 for v in c),c,.10,bs=60),.13,r)
random.seed(3)
for i in range(120):a=random.random()*6.28;r=random.random()**.5*1.02;top((lx+r*math.cos(a),ly+r*math.sin(a),-.09),random.uniform(.008,.024),mat('ps%d'%i,Base_Color=(.95,.93,.9),Roughness=.9),(1,1,.5))
# su bardağı: sağ üst dışarıda
sx,sy=X(985),Y(330);cam=mat('cam',Base_Color=(1,1,1),Roughness=.02,Transmission_Weight=1,IOR=1.33);sil((sx,sy,.75),.62,1.6,cam,b=.05).visible_shadow=False;halka((sx,sy,1.56),.62,.022,cam)
isikler(1.0);cikar(O+K+'.png',S,poz=.42,dunya=(.07,.055,.05))
