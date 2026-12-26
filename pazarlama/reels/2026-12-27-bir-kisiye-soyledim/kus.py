import cairocffi as c,numpy as np,math
def yuzey(n=360):
    s=c.ImageSurface(c.FORMAT_ARGB32,n,n);x=c.Context(s);x.scale(n,n);x.set_line_cap(1);x.set_line_join(1);return s,x
def al(s,n=360):a=np.frombuffer(s.get_data(),np.uint8).reshape(n,n,4).astype(np.float32)/255;return a[:,:,[2,1,0,3]].copy()
P=(.95,.36,.40);A=(1,.58,.55);K=(.72,.30,.33)
def ayakta(egik=0):
    s,x=yuzey();x.set_source_rgb(*K);x.set_line_width(.012)
    for a in(.50,.535):x.move_to(a,.50);x.line_to(a+.012,.76);x.line_to(a-.003,1.0);x.stroke()
    x.set_source_rgb(*P);x.save();x.translate(.52,.44);x.rotate(.16);x.scale(.17,.088);x.arc(0,0,1,0,7);x.restore();x.fill()
    x.move_to(.60,.40);x.curve_to(.72,.42,.80,.50,.76,.54);x.curve_to(.70,.53,.62,.52,.56,.51);x.fill()
    x.set_source_rgb(*A);x.save();x.translate(.51,.415);x.rotate(.16);x.scale(.13,.045);x.arc(0,0,1,0,7);x.restore();x.fill()
    x.set_source_rgb(*P);x.set_line_width(.034)
    if egik:x.move_to(.38,.42);x.curve_to(.24,.36,.22,.55,.27,.70);x.curve_to(.30,.80,.27,.90,.23,.93);x.stroke();hx,hy=.23,.93
    else:x.move_to(.38,.42);x.curve_to(.22,.38,.42,.24,.36,.13);x.curve_to(.34,.075,.28,.07,.265,.10);x.stroke();hx,hy=.265,.105
    x.arc(hx,hy,.027,0,7);x.fill();x.set_source_rgb(.16,.08,.12);x.set_line_width(.02);x.move_to(hx-.02,hy+.008);x.curve_to(hx-.05,hy+.015,hx-.055,hy+.035,hx-.045,hy+.05);x.stroke();return al(s)
def ucan(f):
    s,x=yuzey();x.set_source_rgb(*K);x.set_line_width(.012);x.move_to(.60,.52);x.line_to(.93,.55);x.stroke()
    x.set_source_rgb(*P);x.set_line_width(.026);x.move_to(.42,.50);x.curve_to(.30,.49,.2,.52,.09,.50);x.stroke();x.arc(.085,.50,.02,0,7);x.fill();x.save();x.translate(.51,.505);x.scale(.12,.042);x.arc(0,0,1,0,7);x.restore();x.fill()
    k=math.sin(f*2*math.pi/8);y=.5-.36*k
    x.move_to(.43,.49);x.curve_to(.45,.5-.2*k,.50,y+.03*k,.60,y);x.curve_to(.62,.5-.22*k,.60,.5-.05*k,.60,.51);x.fill()
    x.set_source_rgb(.18,.09,.13);x.move_to(.545,.5-.33*k);x.line_to(.60,y);x.curve_to(.617,.5-.28*k,.615,.5-.2*k,.607,.5-.14*k);x.curve_to(.6,.5-.22*k,.585,.5-.28*k,.545,.5-.33*k);x.fill();return al(s)
DUR=[ayakta(0),ayakta(1)];UC=[ucan(f) for f in range(8)]
