import sys;from sahne import *
O='/tmp/h/o/';n=sys.argv[1];S=int(sys.argv[2]) if len(sys.argv)>2 else 90
def P(xc,yc,w,h,m,z=.04,rot=0,**k):return kagit((X(xc),Y(yc),z),w/B,h/B,m,rot,**k)
ka=lambda f,r=.62,**k:doku(mat(f,Roughness=r,Specular_IOR_Level=.3),O+f+'.png',**k)
kr=mat('kr',Metallic=1,Base_Color=(.86,.85,.84),Roughness=.14);al=mat('al',Metallic=1,Base_Color=(.92,.64,.26),Roughness=.22)
if n=='1':
  # pazar kahvaltısı: kareli örtü, gazete, simit, zeytin, çay
  m=mat('or',Roughness=.92,Sheen_Weight=.3);nt=m.node_tree;L=nt.links.new;tc=nt.nodes.new('ShaderNodeTexCoord');A_=[]
  for d_ in 'XY':
    w=nt.nodes.new('ShaderNodeSeparateXYZ');L(tc.outputs['Object'],w.inputs[0]);a=nt.nodes.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=1.25;a.inputs[2].default_value=20;L(w.outputs[d_],a.inputs[0]);f=nt.nodes.new('ShaderNodeMath');f.operation='FRACT';L(a.outputs[0],f.inputs[0]);g=nt.nodes.new('ShaderNodeMath');g.operation='GREATER_THAN';g.inputs[1].default_value=.5;L(f.outputs[0],g.inputs[0]);A_.append(g)
  s=nt.nodes.new('ShaderNodeMath');L(A_[0].outputs[0],s.inputs[0]);L(A_[1].outputs[0],s.inputs[1]);h=nt.nodes.new('ShaderNodeMath');h.operation='MULTIPLY';h.inputs[1].default_value=.5;L(s.outputs[0],h.inputs[0]);r=nt.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.20,.17,.16,1);r.color_ramp.elements[1].color=(.10,.016,.020,1);L(h.outputs[0],r.inputs[0]);L(r.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
  o=kagit((0,0,-.05),13,17,m,n=120)
  for v in o.data.vertices:v.co.z=.07*noise.noise(Vector((v.co.x*.6,v.co.y*.5,2)))-.04
  P(520,985,860,900,ka('c-bul',.9),.05,.03,n=90,dal=.06)
  kalem(X(900),Y(1250),2.2,(.62,.05,.04),2.4)
  si=gur(mat('si',Roughness=.5,Coat_Weight=.2),5,(.36,.13,.03),(.58,.27,.08),.4,bs=12);q=halka((X(150),Y(1665),.22),.66,.21,si);su=mat('su',Base_Color=(.86,.68,.40),Roughness=.5);random.seed(3)
  for i in range(150):a=random.uniform(0,6.28);b=random.uniform(-1.1,1.1);R=.66+.21*math.sin(b);top((X(150)+R*math.cos(a),Y(1665)+R*math.sin(a),.22+.21*math.cos(b)),.030,su,(1.5,1,.6),(0,0,random.uniform(0,3)))
  cay(X(925),Y(1650),.60)
  sil((X(1010),Y(560),.05),.62,.10,mat('pt',Base_Color=(.85,.82,.77),Roughness=.2,Coat_Weight=.6),b=.04)
  for i in range(9):a=i*2.4;R=.13*math.sqrt(i);top((X(1010)+R*1.1*math.cos(a),Y(560)+R*1.1*math.sin(a),.2),.125,mat('zy%d'%i,Base_Color=(.025,.018,.02) if i%3 else (.16,.20,.03),Roughness=.16,Coat_Weight=.7),(1.15,.9,.9),(0,0,a))
  isikler(1.0);cikar(O+'03-1-bulmaca-z.png',S,poz=.4)
if n=='2':
  gz=gur(mat('ah',Roughness=.45),1.1,(.10,.045,.025),(.17,.08,.045),.1,olc=(.35,5,1),bs=9);kutu((0,0,-.4),(14,18,.5),gz,0)
  por=mat('por',Base_Color=(.86,.83,.78),Roughness=.15,Coat_Weight=.7);la=mat('la',Base_Color=(.03,.10,.30),Roughness=.18,Coat_Weight=.7);cx,cy=X(540),Y(940)
  for i in range(30):a=i/30*2*math.pi;halka((cx+2.42*math.cos(a),cy+2.42*math.sin(a),-.12),.20,.028,mat('dt',Base_Color=(.78,.72,.62),Roughness=.95))
  sil((cx,cy,-.13),2.36,.03,mat('dt2',Base_Color=(.78,.72,.62),Roughness=.95),b=0)
  sil((cx,cy,-.02),2.15,.14,por,b=.06);halka((cx,cy,.06),2.08,.035,al);halka((cx,cy,.058),1.62,.012,la)
  for i in range(24):a=i/24*2*math.pi;top((cx+1.85*math.cos(a),cy+1.85*math.sin(a),.05),.085 if i%2 else .05,la if i%2 else mat('kz',Base_Color=(.62,.05,.04),Roughness=.2),(1.7,.8,.12),(0,0,a))
  # fincan: içi görünen kâse
  bpy.ops.mesh.primitive_cylinder_add(radius=1,depth=1,vertices=128);o=bpy.context.object;import bmesh
  me=o.data;bm=bmesh.new();PR=[(.0,.10),(.70,.10),(.98,.16),(1.22,.42),(1.38,.85),(1.43,.98),(1.49,.98),(1.45,.85),(1.28,.38),(.9,.05)];R_=[]
  for r_,z_ in PR:R_.append([bm.verts.new((max(r_,.001)*math.cos(a/96*2*math.pi),max(r_,.001)*math.sin(a/96*2*math.pi),z_)) for a in range(96)])
  for u,v in zip(R_,R_[1:]):[bm.faces.new((u[i],u[(i+1)%96],v[(i+1)%96],v[i])) for i in range(96)]
  bm.to_mesh(me);o.location=(cx,cy,.02)
  ic=mat('ic',Base_Color=(.86,.83,.78),Roughness=.16,Coat_Weight=.6);nt=ic.node_tree;L=nt.links.new;tc=nt.nodes.new('ShaderNodeTexCoord');vm=nt.nodes.new('ShaderNodeVectorMath');vm.operation='LENGTH';mu=nt.nodes.new('ShaderNodeVectorMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=(1,1,0);L(tc.outputs['Object'],mu.inputs[0]);L(mu.outputs[0],vm.inputs[0]);no=nt.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=3.2;no.inputs['Detail'].default_value=9;L(tc.outputs['Object'],no.inputs[0]);k=nt.nodes.new('ShaderNodeMath');k.operation='MULTIPLY_ADD';k.inputs[1].default_value=.62;L(no.outputs[0],k.inputs[0]);L(vm.outputs['Value'],k.inputs[2]);ra=nt.nodes.new('ShaderNodeValToRGB');e=ra.color_ramp.elements;e[0].position=.0;e[0].color=(.86,.83,.78,1);e[1].position=1;e[1].color=(.05,.018,.008,1)
  q=e.new(.52);q.color=(.80,.72,.62,1);q=e.new(.56);q.color=(.07,.026,.012,1);mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=.6;mr.inputs['From Max'].default_value=2.35;L(k.outputs[0],mr.inputs[0]);L(mr.outputs[0],ra.inputs[0]);L(ra.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']);ekle(o,ic);halka((cx,cy,1.01),1.46,.035,al)
  boru([(cx+1.36,cy+.25,.8),(cx+2.0,cy+.42,.75),(cx+2.05,cy-.42,.75),(cx+1.36,cy-.25,.8)],.11,por)
  P(290,1432,500,250,ka('c-pec',.9,alfa=True),.075,.06,n=40);kg=mat('kg',Base_Color=(.90,.87,.82),Roughness=.95);P(290,1427,540,290,kg,.03,.06,n=40,dal=.03);kalem(X(730),Y(1440),.10,(.10,.05,.03),2.4)
  isikler(.95);cikar(O+'03-2-bos-fincan-z.png',S,poz=.4)
if n=='3':
  du=gur(mat('du',Roughness=.95),2,(.10,.17,.155),(.135,.215,.195),.25,bs=45);kutu((0,0,-.4),(14,18,.5),du,0)
  ah=gur(mat('ah',Roughness=.45,Coat_Weight=.3),1.3,(.22,.10,.04),(.36,.18,.075),.12,olc=(.35,5,1),bs=10);kutu((0,Y(580),.06),(4.75,1.35,.42),ah,.07);P(540,540,760,110,ka('c-bas',.6,alfa=True),.275,0,n=4)
  random.seed(5);RN=[(.90,.66,.28),(.80,.80,.82),(.72,.42,.24),(.55,.56,.60)]
  for i,(x,uz) in enumerate(((190,0),(425,150),(655,0),(890,150))):
    x_=X(x);y0=Y(640);sil((x_,y0,.36),.14,.16,al,b=.04);boru([(x_,y0,.42),(x_,y0-.05,.62),(x_,y0-.22,.62),(x_,y0-.30,.52)],.045,al)
    m_=mat('an%d'%i,Metallic=1,Base_Color=RN[i],Roughness=.26);y=y0-.55-uz/B;boru([(x_,y0-.18,.50),(x_,y+.2,.40)],.02,kr);halka((x_,y,.40),.27,.03,kr)
    # anahtar
    a=(-.16,.12,-.08,.14)[i];M=Matrix.Translation((x_,y-.24,.36))@Matrix.Rotation(a,4,'Z');Pp=[halka((0,0,0),.27,.085,m_),kutu((0,0,0),(.12,1.35,.09),m_,.02)];Pp[1].location=(0,-.90,0);[Pp.append(kutu((.13,-1.12-k*.17,0),(.20-.05*(k%2),.10,.08),m_,.01)) for k in range(3)]
    for o in Pp:o.matrix_world=M@Matrix.Translation(o.location)
    # etiket
    P(x,1110+uz+30,236,150,ka('c-a%d'%i,.6,alfa=True),.50,-a*.4,n=20);boru([(x_+.0,y-.1,.44),(x_+.10,y-1.0,.58),(x_,Y(1040+uz+30),.53)],.018,mat('ip%d'%i,Base_Color=(.62,.10,.07),Roughness=.8))
  isikler(1.0);cikar(O+'03-3-anahtarlar-z.png',S,poz=.4)
if n=='4':
  ca=gur(mat('ca',Roughness=.95,Sheen_Weight=.5),1.4,(.16,.07,.10),(.23,.11,.14),.15,bs=80);o=kagit((0,0,-.3),13,17,ca,n=150)
  for v in o.data.vertices:x,y=v.co.x,v.co.y;v.co.z=.28*noise.noise(Vector((x*.35+y*.2,y*.30,6)))+.13*abs(noise.noise(Vector((x*.6-y*.5,y*.3,3))))-.12
  cx,cy=X(520),Y(950);ro=-.09;M=Matrix.Translation((cx,cy,0))@Matrix.Rotation(ro,4,'Z');Q=[]
  de=gur(mat('de',Roughness=.5,Coat_Weight=.15),3,(.045,.085,.17),(.075,.13,.24),.35,bs=60,dist=.02);sa=gur(mat('sa',Roughness=.9),30,(.72,.64,.50),(.85,.78,.65),.6,olc=(.05,.05,3),bs=40)
  Q+=[kutu((0,0,.10),(3.55,4.75,.10),de,.05),kutu((.04,0,.42),(3.35,4.55,.56),sa,.02),kutu((0,0,.74),(3.55,4.75,.10),de,.05),kutu((-1.74,0,.42),(.12,4.75,.72),de,.05)]
  Q.append(P(540,770,560,262,ka('c-gun',.35,alfa=True),.795,0,n=4));Q[-1].location=(0,.95,.795)
  for x in(-1.55,1.55):
    for y in(-2.15,2.15):Q.append(kutu((x,y,.76),(.42,.42,.10),al,.03))
  Q.append(kutu((1.35,-.45,.83),(1.05,.62,.10),de,.04));Q.append(kutu((1.25,-.45,.93),(.62,.78,.16),al,.07));Q.append(sil((1.25,-.40,1.02),.075,.05,mat('dl',Base_Color=(.01,.01,.01)),b=0));Q.append(kutu((1.25,-.56,1.02),(.05,.22,.05),mat('dl2',Base_Color=(.01,.01,.01)),0))
  for i in range(3):Q.append(halka((-.95+i*.0,-1.35,.79+i*.001),.0+.12+i*.12,.012,al))
  for o in Q:o.matrix_world=M@Matrix.Translation(o.location)@o.rotation_euler.to_matrix().to_4x4()
  # tel toka, kilide sokulu
  p=M@Vector((1.25,-.48,1.06));tk=mat('tk',Metallic=1,Base_Color=(.05,.05,.06),Roughness=.25);boru([p,p+Vector((.35,-.22,.12)),p+Vector((.8,-.62,.10)),p+Vector((1.25,-1.0,.02)),p+Vector((1.36,-1.24,0)),p+Vector((1.14,-1.20,0)),p+Vector((.75,-.80,.0)),p+Vector((.52,-.68,.0)),p+Vector((.40,-.44,.02))],.030,tk)
  isik((-4,4.5,4.5),(0,-.2,.3),620,(1,.66,.40),1.0);isik((5,-4,4),(0,0,.4),190,(.50,.60,1),1.6);cikar(O+'03-4-gunluk-z.png',S,dunya=(.02,.018,.03),poz=.45)
