import json
y=json.load(open('../fis/y.json'))
q=lambda s,m,fs=76:f"<div class=d style='left:420px;width:460px;top:1128px;text-align:left;font-size:44px;font-weight:700;color:#FFB08F;letter-spacing:2px'>{s}</div><div class=c style='left:420px;width:460px;top:1186px;text-align:left;font-size:{fs}px;line-height:1.12'>{m}</div>"
M=[('20:40','“Şarj aleti<br>olan var mı?”'),('21:15','“Bir daha çek,<br>gözüm kapalı.”'),('22:30','“Uyumuyorum,<br>dinleniyorum.”'),('23:20','“Bu yıl farklı<br>olacak.”'),('23:59','“3, 2, 1!”<br>“Daha var.”'),('00:01','“Tüm sevdiklerime<br>mutlu yıllar.”'),('00:02','“Teşekkürler,<br>sizin de.”'),('00:07','“Mutlu yıllar.<br>Nasılsın?”'),('00:41','“Kimseye<br>söyleme ama…”')]
Y={f'q{i}':q(a,b,70 if i!=5 else 62) for i,(a,b) in enumerate(M)}
b=lambda t,top,fs:f"<div class=c style='top:{top}px;font-size:{fs}px;left:60px;width:860px'>{t}</div>"
Y['c1']=b('Birinci çinko!',1190,118);Y['c2']=b('İkinci çinko!',1190,118);Y['tb']=b('Tombala!',1130,170)+"<div class=d style='top:1350px;left:60px;width:860px;font-size:50px'>Kartı kaydet, bu gece oyna.</div>"
Y['logo']=y['logo'].replace('Kulis’e yaz.','Sırrını Kulis’e yaz.');Y['var']=y['var'];json.dump(Y,open('y.json','w'),ensure_ascii=False)
