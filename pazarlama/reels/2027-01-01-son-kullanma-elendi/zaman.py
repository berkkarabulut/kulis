"""Tek zaman çizelgesi. Durak i: ürünün x'i = 540+ADIM*i (şerit pikseli)"""
import numpy as np
ADIM=1060;N=6;SW=ADIM*(N-1)+1080
VAR=[-1,5.4,9.8,14.2,18.6,24.8]     # kameranın durağa vardığı an
DON=[1.5,6.0,10.4,14.8,19.4,26.0]  # ürünün dönmeye başladığı an
DS=.85                                # dönme süresi
KAPAN=29.6;JNG_T=31.4;SURE=39.8;BOZ=20.1   # BOZ: konservede müzik de bozulur
def ez(a):a=np.clip(a,0,1);return a*a*(3-2*a)
def ez2(a):a=np.clip(a,0,1);return a*a*a*(a*(a*6-15)+10)
def kx(t):
    x=0.
    for i in range(1,N):
        s=1.0 if i<5 else 1.9
        x+=ADIM*float(ez2((t-(VAR[i]-s))/s))
    return x
def aci(i,t):# derece; son anda hafif geri yaylanır
    a=(t-DON[i])/DS
    if a<=0:return 0.
    if a>=1:return 180.
    return 180*float(ez2(a))
def aciler():return sorted({int(round(180*float(ez2(k/25.5)))) for k in range(26)}-{0,1,2,176,179}|{180})
