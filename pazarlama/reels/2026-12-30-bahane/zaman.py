"""Kareleri de sesi de süren tek zaman çizelgesi. (x, y ekran pikseli; claw y = gövde altı)"""
import numpy as np
SURE=40.2
TOP={0:(385,1150),2:(585,1150),4:(785,1155),1:(485,968),3:(685,968),5:(868,985)}
BO=150;UST=690
def ez(a):a=np.clip(a,0,1);return a*a*(3-2*a)
def ara(t,K):
    """K: [(t,deger)], arası yumuşak"""
    if t<=K[0][0]:return K[0][1]
    for (a,u),(b,v) in zip(K,K[1:]):
        if t<=b:return u+(v-u)*float(ez((t-a)/(b-a)))
    return K[-1][1]
CX=[(0,300),(1.2,760),(2.5,540)];CY=[(0,UST),(2.7,UST)];AC=[(0,6),(2.7,6)]
OLAY=[];SLIP={}
for i,k in enumerate((0,1,2,3)):
    t=2.7+3.6*i;x,y=TOP[k]
    CX+=[(t,CX[-1][1]),(t+.75,x),(t+3.6,x)];CY+=[(t+.75,UST),(t+1.35,y-BO),(t+1.62,y-BO),(t+2.45,UST)];AC+=[(t+1.35,6),(t+1.6,0),(t+1.98,0),(t+2.12,6)]
    SLIP[k]=(t+1.62,t+1.98);OLAY+=[('move',t,.75),('inis',t+.75,.6),('kavra',t+1.6),('cik',t+1.62,.8),('dus',t+2.0),('tak',t+2.27),('laf',t+2.05,k)]
x,y=TOP[4];CX+=[(17.1,CX[-1][1]),(18.0,x),(20.7,x),(22.2,520),(24.0,520)];CY+=[(18.0,UST),(18.8,y-BO),(19.2,y-BO),(20.2,UST),(23.9,UST)];AC+=[(18.8,6),(19.15,0),(22.48,0),(22.6,7)]
x5,y5=TOP[5];CX+=[(24.4,x5),(25.4,x5),(26.05,207),(27.6,207),(29.5,400)];CY+=[(24.4,UST),(24.8,y5-BO),(24.95,y5-BO),(25.4,UST),(40,UST)];AC+=[(24.8,7),(24.92,0),(26.18,0),(26.28,7)]
OLAY+=[('move',17.1,.9),('inis',18.0,.8),('kavra',19.15),('cik',19.2,1.0),('move',20.7,1.5),('dus',22.5),('tak',22.95),('tak2',23.3),('move',24.0,.4),('inis',24.4,.4),('kavra',24.92),('cik',24.95,.45),('move',25.4,.65),('dus',26.2),('tak',26.95),('tak2',27.25),('kazan',27.85)]
LED=[(0,'0_2'),(3.5,'1_1'),(4.75,'1_2'),(7.1,'2_1'),(8.35,'2_2'),(10.7,'3_1'),(11.95,'3_2'),(14.3,'4_1'),(15.55,'4_2'),(18.2,'5_1'),(19.5,'5_2'),(20.95,'5b_1'),(22.65,'5c_1'),(24.5,'6_1'),(26.25,'6_2'),(27.9,'7_1'),(28.5,'7_2')]
KAPAN=30.6;JNG_T=31.7
def pence(t):
    x,y,a=ara(t,CX),ara(t,CY),ara(t,AC)
    if 20.9<t<22.5:s=(t-20.9)/1.6;x+=7*s*np.sin(t*47);a+=1.0*s*(1+np.sin(t*31))
    return x,y,a
def top(k,t):
    """(x,y,açı, borunun içinde mi)"""
    x,y=TOP[k]
    def dusme(t0,x0,y0,x1,y1,g=5200,don=0):
        T=np.sqrt(2*max(1,y1-y0)/g);u=t-t0
        if u<T:return x0+(x1-x0)*.55*u/T,y0+.5*g*u*u,don*u/T
        u-=T;Tb=.26;h=30
        if u<Tb:return x0+(x1-x0)*(.55+.45*u/Tb),y1-4*h*(u/Tb)*(1-u/Tb),don
        return x1,y1,don
    if k in SLIP:
        a,b=SLIP[k]
        if a<t<b:px,py,_=pence(t);return px,py+BO,0,0
        if t>=b:_,y0,_=pence(b);return (*dusme(b,x,y0+BO,x,y),0)
    if k==4:
        if 19.2<t<22.5:px,py,_=pence(t);return px,py+BO,0,0
        if t>=22.5:return (*dusme(22.5,520,UST+BO,x,y,3600,360),0)
    if k==5:
        if 24.95<t<26.2:px,py,_=pence(t);return px,py+BO,0,0
        if 26.2<=t<26.72:return 207,UST+BO+.5*5200*(t-26.2)**2,0,1
        if t>=26.72:
            X,Y,D=dusme(26.72,470,1330,540,1552,5200,360);return X,Y,D,2
    return x,y,0,0
def kamera(t):
    z=ara(t,[(0,1.0),(2.4,1.0),(3.4,1.12),(17.1,1.12),(18.6,1.28),(20.4,1.12),(23.8,1.12),(25.9,1.12),(26.8,1.0),(30.5,1.0),(40.2,1.22)])
    cx=ara(t,[(0,540),(17.1,540),(18.6,640),(20.4,540),(30.5,540)]);cy=ara(t,[(0,960),(2.4,960),(3.4,850),(17.1,850),(18.6,800),(20.4,850),(25.9,850),(26.8,960),(30.5,960)])
    hw,hh=540/z,960/z;return z,min(max(cx,hw),1080-hw),min(max(cy,hh),1920-hh)
