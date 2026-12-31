import sys;sys.path.insert(0,'/home/claude/is/ortak')
from orkestra import *
BIT=22.6;J=99;o=Ork(BIT,4);n=o.nota
# perde: titreyen yayli + arp; 2026 dururken bekler; yedi oturunca (7.3) genis akor
for m,v in((50,.3),(57,.3),(62,.3)):n('ViolaEnsTrem',m,.2,2.4,v+.1,.16,-.1,.5,.4)
for m in(62,66,69,74):n('ViolinEnsTrem',m,1.6,3.1,.45,.13,.15,.5,.4)
for i,m in enumerate((50,57,62,66,69,74,78,81,86,90)):n('Harp',m,1.1+i*.19,1.8,.45,.42,(i-5)/9,.7,.5)
for i,m in enumerate((90,93,86,90)):n('Glockenspiel',m,3.4+i*.33,1.6,.3,.16,.2,.9,.5)
# 6 yukari (5.1): adim adim cikan pizzikato; 7 iner (6.1): inen arp
for i,m in enumerate((69,71,73,74,76,78)):n('ViolinEnsPizz',m,5.1+i*.17,.4,.5,.36,.2,.5)
for i,m in enumerate((93,90,88,86,83,81,78,76)):n('Harp',m,6.15+i*.14,1.4,.5,.40,.25,.8,.4)
for m in(45,52):n('CelloEnsSusVib',m,5.1,2.1,.35,.16,0,.6,.3)
t=7.35
for m,p in((38,0),(50,-.1),(57,0),(62,.1),(66,.15),(69,-.15),(74,.2)):n('CelloEnsSusVib' if m<58 else 'ViolinEnsSusVib',m,t,1.7,.55,.27,p,.7,.5)
for m,p in((43,0),(50,-.1),(59,0),(62,.1),(67,.15),(71,-.15)):n('CelloEnsSusVib' if m<58 else 'ViolinEnsSusVib',m,t+1.7,1.5,.45,.23,p,.7,.7)
n('Timpani',38,t,1.5,.6,.5)
for i,m in enumerate((86,90,93,98)):n('Glockenspiel',m,t+.03+i*.09,2,.4,.22,.1,1,.6)
for i,m in enumerate((74,78,81,83,79,74)):n('Harp',m,t+.6+i*.4,1.6,.45,.34,-.1,.8,.5)
# sonrası: aynı akorlar sakinleşir, arp ve çan
for k,(at,s,ak) in enumerate(((10.6,3.2,(47,54,59,62,66)),(13.6,3.2,(43,50,59,62,67)),(16.6,2.2,(45,52,61,64,69)),(18.6,3.4,(38,50,57,62,66)))):
    for j,m in enumerate(ak):n('CelloEnsSusVib' if m<58 else 'ViolinEnsSusVib',m,at,s,.38,.17,(j-2)/6,.65,.5)
    for i,j in enumerate((1,2,3,4,3,2)):n('Harp',ak[j]+12,at+.1+i*.42,1.5,.4,.28,-.1,.8,.5)
    n('Glockenspiel',ak[4]+24,at+.1,2,.32,.16,.15,1,.6)
M=Mix(BIT);mu=o.cikar(.6,.6);p=np.sqrt(np.convolve((mu**2).mean(1),np.ones(9600)/9600,'same')).max();mu=mu[:M.N];M.m[:len(mu)]+=mu/p*.24
r=np.random.default_rng(2);L=int(3.9*SR);q=np.arange(L)/L;x=bant(r.standard_normal((L,2)),300,2600)*(np.sin(np.pi*q)**1.5*(.7+.3*np.sin(q*60)))[:,None];M.add(x.astype(np.float32)/np.abs(x).max(),.9,.13)
L=int(.03*SR);q=np.arange(L)/SR;M.add(st((np.sin(2*np.pi*1500*q)*np.exp(-q*220)).astype(np.float32)),13.4,.10)
M.m[:]*=np.interp(M.t,[0,BIT-1.2,BIT],[1,1,0])[:,None].astype(np.float32);M.yaz('s2.wav',-15)
