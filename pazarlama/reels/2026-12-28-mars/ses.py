import sys;sys.path.insert(0,'/home/claude/is/ortak')
from sesort import *
import json
P=json.load(open('p.json'));J=P['j'];M=Mix(P['dur']);G=P['geri'];T=P['tel']
mu=load(U+'Müzikler/Laniakea - The Grey Room _ Density & Time.mp3',15,P['dur']);mu/=np.sqrt(sg.lfilter([1/48000],[1,-(1-1/48000)],(mu**2).mean(1)))[:,None]*.6+.05   # sessiz girişi biraz yükselt
M.muzik(mu,.10,[(0,.0),(.4,.9),(G,1.1),(T-.05,1.25),(T+.15,.0),(T+.9,.35),(J-1.4,.35),(J,0),(99,0)])
w=load(U+'Downloads/Ses efektleri/Soft_airy_whoosh_tra_#1-1796416568314.mp3');gi=load(U+'Kulis/Sesler/giden.mp3');ge=load(U+'Kulis/Sesler/gelen.mp3');bo=load(U+'Downloads/Ses efektleri/Deep_cinematic_boom__#1-1796416561697.mp3')
for d,g in P['d']:M.add(w,d-.55,.55);M.add(gi,d+.5,.42);M.add(ge,d+1.88,.50)
M.add(w,G-.1,.8);M.add(w[::-1].copy(),G+.35,.6);M.add(bo,T-.1,.5)
M.add(load(JNG),J,.95);M.yaz('ses.wav')
