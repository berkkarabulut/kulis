import json
def b(t,l,w,k,dy=745,cls=''):  # l: sol, w: genişlik (0=auto), k: kuyruk x
  return f"<div style='position:absolute;left:{l}px;bottom:{1920-dy}px;background:#FFF5E8;border-radius:40px;padding:24px 34px 28px;font:700 52px/60px FG;color:#2a1510;white-space:nowrap;text-align:center;box-shadow:0 14px 40px #0005'>{t}<div style='position:absolute;left:{k-l-16}px;bottom:-15px;width:32px;height:32px;background:#FFF5E8;transform:rotate(45deg);border-radius:4px'></div></div>"
y=json.load(open('../fis/y.json'))
Y=dict(m1=b('Hazır mısın?',110,0,300),a1=b('Daha değilim.',560,0,720),m2=b('Şimdi?',190,0,300),a2=b('Acele ettirme.',545,0,720),m3=b('Bugün?',190,0,300),a3=b('Kendimi tanıma<br>sürecindeyim.',520,0,720),a4=b('Sorun sende değil,<br>bende.',480,0,720),a5=b('Hazırım.',600,0,720),a6=b('Muz?',640,0,720),m7=b('Hazır mısın?',110,0,300),a7=b('Dün gece 03:12’de<br>hazırdım.',480,0,720),a8=b('Geç kaldın.',580,0,720))
g=lambda a,c:f"<div style='position:absolute;left:421px;width:238px;top:366px;text-align:center;font:800 88px/92px FG;color:#2a1a14;letter-spacing:-1px'>{a}<div style='font:700 38px/44px FG;color:#b5391d;letter-spacing:1px'>{c}</div></div>"
Y.update(g1=g('PZT','1. GÜN'),g2=g('SAL','2. GÜN'),g3=g('ÇAR','3. GÜN'),g4=g('PER','4. GÜN'),g5=g('03:12','CUMA GECESİ').replace('font:800 88px/92px','font:800 80px/92px').replace('font:700 38px/44px','font:700 27px/44px').replace('#2a1a14','#FFE9CF').replace('#b5391d','#FFB08F'),g6=g('CMT','6. GÜN'))
Y['logo']=y['logo'].replace('Kulis’e yaz.','Hazır olmayı bekleme.').replace('Takma adınla yazarsın,<br>gerçek adın görünmez.','Kulis’e yaz. Takma adınla,<br>gerçek adın görünmez.');Y['var']=y['var']
json.dump(Y,open('y.json','w'),ensure_ascii=False)
