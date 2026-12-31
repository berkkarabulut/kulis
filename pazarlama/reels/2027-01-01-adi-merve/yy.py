import json
def b(t,l,k,dy,sag=False):
  return f"<div style='position:absolute;{'right' if sag else 'left'}:{l}px;bottom:{1920-dy}px;background:#FFF5E8;border-radius:42px;padding:24px 36px 30px;font:700 58px/64px FG;color:#2a1510;white-space:nowrap;text-align:center;box-shadow:0 14px 40px #0006'>{t}"+(f"<div style='position:absolute;{'right' if sag else 'left'}:{k}px;bottom:-15px;width:34px;height:34px;background:#FFF5E8;transform:rotate(45deg);border-radius:4px'></div>" if k else "<div style='position:absolute;right:-13px;top:50px;width:34px;height:34px;background:#FFF5E8;transform:rotate(45deg);border-radius:4px'></div>")+"</div>"
Y=dict(y1=b('Geliyorlar!',120,150,850,True),y2=b('Adı Merve!',120,150,850,True),y3=b('Her gün gelecekmiş!',90,180,850,True),y4=b('Merve biraz gecikti.',90,180,850,True),y5=b('Trafik vardır.',120,150,850,True),y6=b('Söz vermişti ama.',90,180,850,True),y7=b('MERVE!',150,120,850,True),
u1=b('Adlarını öğrenme.',110,150,665),u2=b('Burak da vermişti.',110,150,665),u3=b('2019’da.',150,120,665),k1=b('Tuvalet ne tarafta?',110,0,640,True))
for i,g in enumerate(('1 OCAK','5 OCAK','12 OCAK','20 OCAK')):Y[f'g{i+1}']=f"<div style='position:absolute;left:290px;width:500px;top:362px;text-align:center;font:800 94px/114px FG;letter-spacing:1px;color:#FFD9B8;text-shadow:0 0 26px #ff8a4a99'>{g}</div>"
LOGO=open('/home/claude/kulis/icons/logo.svg').read().replace('#','%23').replace('"',"'").replace('\n',' ')
Y['s1']="<div class=c style='top:560px;font-size:104px'>Merve hâlâ<br>spora gidiyor.</div><div class=d style='top:830px;font-size:46px'>Öyle söylüyor.</div>"
import base64;lg=base64.b64encode(open('/home/claude/kulis/icons/logo.svg','rb').read()).decode()
Y['s2']=f"<div class=c style='top:520px;font-size:104px'>Doğrusunu<br>Kulis’e yaz.</div><div class=d style='top:800px;font-size:46px'>Takma adınla yazarsın,<br>gerçek adın görünmez.</div><img src='data:image/svg+xml;base64,{lg}' style='top:980px'>"
Y['s3']="<div class=c style='top:1215px;font-size:66px'>Herkesin bir kulisi var.</div>"
json.dump(Y,open('y.json','w'),ensure_ascii=False)
