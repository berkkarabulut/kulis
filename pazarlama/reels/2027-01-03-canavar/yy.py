import json,base64
def b(t,l,k,dy,sag=False,p=58):
  s='right' if sag else 'left'
  return f"<div style='position:absolute;{s}:{l}px;bottom:{1920-dy}px;background:#FFF5E8;border-radius:42px;padding:24px 36px 30px;font:700 {p}px/{p+6}px FG;color:#2a1510;white-space:nowrap;text-align:center;box-shadow:0 14px 40px #0006'>{t}<div style='position:absolute;{s}:{k}px;bottom:-15px;width:34px;height:34px;background:#FFF5E8;transform:rotate(45deg);border-radius:4px'></div></div>"
Y=dict(c1=b('Hrrrr…',520,110,1190),y1=b('Bi dakka.',130,140,622,True),c2=b('Korkmuyor musun?',400,230,1190),y2=b('Son video.',130,140,622,True),
c3=b('Üç gecedir<br>öyle diyorsun.',110,200,850),c4=b('Ben de<br>uyuyamıyorum.',110,200,850),c5=b('Neye bakıyorsun?',110,200,850),y3=b('Eskimin yeni sevgilisine.',100,170,622,True,54),c6=b('Kay kenara.',130,170,850),
c7=b('Aaa, sana benziyor.',110,160,425),y4=b('DEĞİL Mİ?!',130,140,622,True),c8=b('Annesi de güzelmiş.',110,160,425))
for i,h in enumerate(('03:07','03:41','04:26','05:58','07:00')):Y[f'h{i+1}']=f"<div style='position:absolute;left:243px;width:400px;top:455px;text-align:center;font:800 112px/116px FG;letter-spacing:4px;color:#ff7a52;text-shadow:0 0 28px #ff5a2ecc'>{h}</div>"
lg=base64.b64encode(open('/home/claude/kulis/icons/logo.svg','rb').read()).decode()
Y['s1']="<div class=c style='top:560px;font-size:104px'>Gece üçte<br>kime baktığını,</div>"
Y['s2']=f"<div class=c style='top:560px;font-size:112px'>Kulis’e yaz.</div><div class=d style='top:730px;font-size:46px'>Takma adınla yazarsın,<br>gerçek adın görünmez.</div><img src='data:image/svg+xml;base64,{lg}' style='top:920px'>"
Y['s3']="<div class=c style='top:1155px;font-size:66px'>Herkesin bir kulisi var.</div>"
json.dump(Y,open('y.json','w'),ensure_ascii=False)
