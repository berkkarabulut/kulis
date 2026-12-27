import sys;sys.path.insert(0,'/home/claude/is/ortak')
from sesort import *
import json
Z=json.load(open('z.json'));M=Mix(Z['dur']);J=Z['j'];Zb=Z['Zb'];Zs=Z['Zs'];rng=np.random.default_rng(4)
mu=load(U+'Müzikler/Yılbaşı (Kulis FM)/Christmas Chores - RKVC.mp3',0,Z['dur'])
M.muzik(mu,.085,[(0,.9),(Zb-.3,.9),(Zb+.6,1.15),(Zs,1.1),(J-1.2,.9),(J+.2,0),(99,0)])
def yazici(d):  # termal yazıcı: hızlı adımlı motor + kâğıt hışırtısı
  n=int(d*SR);t=np.arange(n)/SR;g=rng.standard_normal((n,2)).astype(np.float32);k=.5+.5*np.sign(np.sin(2*np.pi*92*t));h=bant(g,1800,6500)*(k[:,None]*.8+.2);v=(np.sin(2*np.pi*184*t)+.6*np.sin(2*np.pi*368*t+.4)+.35*np.sin(2*np.pi*736*t))*.10;e=np.minimum(1,np.minimum(t/.008,(d-t)/.02));return ((h*.5+v[:,None])*e[:,None]).astype(np.float32)
for a,d in Z['OL']:M.add(yazici(d),a,.17)
M.add(yazici(J+.5-Zb-.2)*np.linspace(1,.12,int((J+.5-Zb-.2)*SR))[:,None].astype(np.float32),Zb+.2,.17)
w=load(U+'Downloads/Ses efektleri/Soft_airy_whoosh_tra_#1-1796416568314.mp3');M.add(w,Zb+.1,.35)
M.add(load(JNG),J,.95);M.yaz('ses.wav')
