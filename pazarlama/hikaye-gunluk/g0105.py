import sys;from ortak import *
from g29 import d,kutu,H,A
def dokular():
    Z=[]
    # 1: çikolata ambalajı
    Z.append((kutu(0,0,640,620,'background:linear-gradient(90deg,#8d1e2c,#b52c3a 45%,#8d1e2c);color:#ffe9cf;text-align:center;padding-top:80px',d('font:900 150px/140px PF','Diyet')+d('font:600 62px/80px BC;letter-spacing:9px;margin-top:10px','5. GÜN')+d('border-top:4px solid #ffe9cf99;width:420px;margin:34px auto 0;padding-top:26px;font:500 46px/54px BC','Sadece bir kare<br>alıp bırakacaktım.')),640,620,f'{O}/e-cik.png',False,2))
    # 2: senet
    cz=lambda w,h=66:f'<span style="display:inline-block;border-bottom:4px dotted #55705f;height:{h}px;width:{w}px"></span>'
    Z.append((kutu(0,0,860,1000,'background:#f3f1df;color:#203a2c;padding:26px;',kutu(26,26,808,948,'border:12px double #3d6b52;padding:40px 50px;background-image:radial-gradient(#3d6b5216 2px,transparent 3px);background-size:22px 22px',
      d('text-align:center;font:700 100px/104px PF','SIR SENEDİ')+d('text-align:center;font:italic 400 42px/54px OT;margin-top:6px;color:#3d6b52','üçüncü kişiye devredilemez')
      +d('font:400 52px/92px OT;margin-top:30px',f'Ben {cz(300)},<br>{cz(330)} bana ne<br>anlattıysa kimseye söylemem.<br>Söylersem {cz(390)}<br>ısmarlarım.')
      +d('display:flex;justify-content:space-between;font:700 42px/50px OT;margin-top:56px',f'<div>İmza<br>{cz(240,80)}</div><div>Şahit <i style="font-weight:400">(o da sussun)</i><br>{cz(330,80)}</div>'))),860,1000,f'{O}/e-sen.png',False,2))
    # 3: çorap etiketleri
    for i,t in enumerate(('Çift çorabı<br>olmayan','Teki farklı<br>gezen','Deliğe rağmen<br>giyen','Terliği çorapla<br>giyen')):
        Z.append((f'<div style="width:350px;height:150px;background:#fffaf0;border-radius:16px;color:#2b2030;font:700 50px/54px BC;text-align:center;padding-top:20px">{t}</div>',350,150,f'{O}/e-c{i}.png',True,2))
    cek(Z)
U={'1':('05-1-cikolata',H('Yılın 5. günü.<br>Kararlar ne durumda?',236,90)+imza(1500)+A(1574,'Bozduysan söyle, yalnız değilsin.')),
'2':('05-2-senet',H('Önce bunu imzalat.',238,92)+imza(1570)+A(1642,'Ekran görüntüsü al, doldur, bizi etiketle.')),
'3':('05-3-corap',H('Bunlardan biri<br>mutlaka sensin.',236,92)+imza(1580)+A(1652,'Diğer üçünü etiketle.')),
'4':('05-4-cam',H('Kulis’te kalır.',1170,100)+imza(1420)+A(1494,'Kulis’e yaz, içinde durmasın.<br>Takma adınla yazarsın, gerçek adın görünmez.'))}
if __name__=='__main__':
    if sys.argv[1]=='d':dokular()
    else:[birlestir(*U[n]) for n in sys.argv[2:]]
