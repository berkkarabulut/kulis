import sys;sys.path.insert(0,'/home/claude/is/ortak')
from orkestra import *
BIT=22.6;o=Ork(BIT,4);n=o.nota
# perde: titreyen yaylı + arp; mum yanarken sessizce bekler
for m,v in((50,.3),(57,.3),(62,.3)):n('ViolaEnsTrem',m,.2,2.4,v+.1,.16,-.1,.5,.4)
for m in(62,66,69,74):n('ViolinEnsTrem',m,1.6,2.9,.42,.12,.15,.5,.5)
for i,m in enumerate((50,57,62,66,69,74,78,81,86,90)):n('Harp',m,1.0+i*.19,1.8,.45,.40,(i-5)/9,.7,.5)
for i,m in enumerate((90,93,86)):n('Glockenspiel',m,3.4+i*.35,1.6,.3,.14,.2,.9,.5)
for m in(50,57):n('CelloEnsSusVib',m,4.8,2.9,.28,.12,0,.6,.6)
for i,m in enumerate((81,78,74)):n('Harp',m,5.6+i*.5,1.5,.35,.24,.1,.8,.5)
# ışık yanar (9.3-10.4): yükselen arp, sonra müzik kutusu: "Good Morning to All" (1893) ezgisi, 3/4, re majör
for i,m in enumerate((50,57,62,66,69,74,78,81,86)):n('Harp',m,9.15+i*.10,1.8,.5,.36,(i-4)/8,.7,.5)
B=.47;t=10.35
E=[(69,.75),(69,.25),(71,1),(69,1),(74,1),(73,2),(69,.75),(69,.25),(71,1),(69,1),(76,1),(74,2),(69,.75),(69,.25),(81,1),(78,1),(74,1),(73,1),(71,1),(79,.75),(79,.25),(78,1),(74,1),(76,1),(74,3)]
q=0
for m,d in E:
    n('Glockenspiel',m+12,t+q*B,max(.8,d*B+.5),.42,.30,.12,.9,.5);n('Harp',m,t+q*B,d*B+.3,.45,.26,-.12,.6,.4);q+=d
A=[(1,(50,57,62,66)),(4,(45,57,61,64)),(7,(45,57,61,64)),(10,(50,57,62,66)),(13,(50,57,62,66)),(16,(43,55,59,62)),(19,(50,57,62,66)),(21,(45,57,61,64)),(22,(50,57,62,66))]
for i,(b,k) in enumerate(A):
    s=(A[i+1][0]-b if i<8 else 4)*B
    for j,m in enumerate(k):n('CelloEnsSusVib' if m<58 else 'ViolinEnsSusVib',m,t+b*B,s,.35,.13,(j-1.5)/5,.6,.35)
M=Mix(BIT);mu=o.cikar(.6,.6);p=np.sqrt(np.convolve((mu**2).mean(1),np.ones(9600)/9600,'same')).max();mu=mu[:M.N];M.m[:len(mu)]+=mu/p*.24
r=np.random.default_rng(2)
def his(s,a,b,g,at,f=60,us=1.5):
    L=int(s*SR);q=np.arange(L)/L;x=bant(r.standard_normal((L,2)),a,b)*(np.sin(np.pi*q)**us*(.7+.3*np.sin(q*f)))[:,None];M.add(x.astype(np.float32)/np.abs(x).max(),at,g)
his(3.9,300,2600,.13,.8);his(.62,500,5200,.20,8.0,20,.8)  # kadife, üfleme
def tik(at):
    L=int(.03*SR);q=np.arange(L)/SR;y=(np.sin(2*np.pi*1500*q)*np.exp(-q*220)).astype(np.float32);M.add(st(y),at,.10)
tik(7.98);tik(13.2);M.m[:]*=np.interp(M.t,[0,BIT-1.2,BIT],[1,1,0])[:,None].astype(np.float32);M.yaz('s1.wav',-15)
