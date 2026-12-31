import sys;from ortak import *
from g29 import d,kutu,H,A
def dokular():
    Z=[]
    # 30-1 çamaşır makinesi
    P=[('PAMUKLU 90°','Her şeye sinirliyim'),('HASSAS','Dokunsan ağlarım'),('SIKMA','Ay sonunu bekliyorum'),('HIZLI 15','Her yere geç kaldım'),('ÖN YIKAMA','Daha uyanmadım'),('BEKLETME','Cevap yazmayacağım')]
    t=''
    for i,(a,b) in enumerate(P):
        sol=i<3;y=60+(i%3)*300
        t+=kutu(40 if sol else 640,y,320,220,f'text-align:{"left" if sol else "right"}',d('font:700 56px/60px BC;color:#23262b;letter-spacing:1px',a)+d('font:500 41px/46px BC;color:#4b5058;margin-top:8px',b))
    Z.append((t,1000,880,f'{O}/prog.png',True,2))
    Z.append((d('font:600 96px/150px PM;color:#7fe3ff;text-align:center;text-shadow:0 0 24px #2bb8ff','30:12')+d('font:600 34px/40px BC;letter-spacing:4px;color:#7fe3ff;text-align:center;margin-top:-14px','ÇARŞAMBA'),420,190,f'{O}/ekr.png',True,2))
    # 30-2 belge
    n=lambda w:f'<span style="display:inline-block;width:{w}px;border-bottom:4px dotted #6b4a1c;height:52px"></span>'
    b=kutu(0,0,880,1060,'background:#f8f0dc;color:#2a1c0c;text-align:center',
      kutu(26,26,828,1008,'border:10px solid #b98a35')+kutu(46,46,788,968,'border:3px solid #b98a35')
      +kutu(80,92,720,900,'',d('font:700 34px/44px PF;letter-spacing:10px;color:#9a6d1e','2026 ÖDÜLLERİ')+d('font:900 96px/110px PF;margin:6px 0 34px','Başarı Belgesi')
      +d('font:400 46px/84px PF',f'Sayın {n(470)}<br>yıl boyunca gösterdiği<br>{n(640)}<br>performansından dolayı')
      +d('font:italic 700 52px/84px PF;margin-top:16px',f'En İyi {n(400)}')+d('font:400 46px/70px PF','ödülüne layık görülmüştür.')
      +'<div style="position:absolute;left:0;bottom:0;text-align:left"><div style="font:700 66px/60px CV;transform:rotate(-5deg);color:#1c2f6b">Grup Sohbeti</div><div style="border-top:3px solid #6b4a1c;width:290px;font:400 32px/46px PF">Jüri Başkanı</div></div>'))
    Z.append((b,880,1060,f'{O}/belge.png',False,2))
    # 30-3 koli etiketi
    sat=lambda a,t,r='#1b1a19':f'<div style="display:flex;font:600 47px/50px BC;color:{r};margin-bottom:17px"><span style="width:104px;font-weight:700">{a}</span><span style="flex:1">{t}</span></div>'
    e=kutu(0,0,800,860,'background:#f7f5f0;color:#1b1a19;border:7px solid #1b1a19',
      '<div style="display:flex;border-bottom:7px solid #1b1a19;height:190px"><div style="flex:1;padding:20px 34px;border-right:7px solid #1b1a19"><div style="font:600 32px/38px BC;letter-spacing:3px">GÖNDEREN</div><div style="font:700 120px/118px BC">2026</div></div><div style="flex:1;padding:20px 34px"><div style="font:600 32px/38px BC;letter-spacing:3px">ALICI</div><div style="font:700 120px/118px BC">2027</div></div></div>'
      +d('padding:28px 34px',d('font:600 32px/38px BC;letter-spacing:3px;margin-bottom:18px','İÇİNDEKİLER')+sat('17 ad.','“Mutlaka görüşelim”')+sat('4 ad.','yarım kalmış dizi')+sat('1 yıl','kullanılmamış spor üyeliği')+sat('1 ad.','açıldığı gün biten diyet')+sat('1 ad.','kimseye söylenmemiş şey','#c8371f'))
      +'<div style="position:absolute;left:34px;bottom:26px;right:34px;display:flex;justify-content:space-between;align-items:flex-end"><div style="width:400px;height:96px;background:repeating-linear-gradient(90deg,#111 0 6px,transparent 6px 12px,#111 12px 22px,transparent 22px 27px,#111 27px 30px,transparent 30px 40px)"></div><div style="font:600 34px/38px BC;text-align:right">İade kabul<br>edilmez</div></div>')
    Z.append((e,800,860,f'{O}/etiket.png',False,2))
    Z.append((d('position:absolute;inset:14px;border:12px solid #c8371f;border-radius:14px;color:#c8371f;font:700 118px/160px BC;letter-spacing:6px;text-align:center','KIRILACAK'),660,212,f'{O}/kirilacak.png',True,2))
    # 30-4 perde tabelası
    Z.append((kutu(0,0,620,330,'color:#ffe9c9;text-align:center;display:flex;align-items:center;justify-content:center',d('font:600 64px/76px BC;letter-spacing:2px','İKİNİZ DE<br>İSTERSENİZ<br>AÇILIR')),620,330,f'{O}/tabela.png',True,2))
    cek(Z)
U={'1':('30-1-makine',H('Kafan hangi programda?',232,88)+imza(1530)+A(1604,'Programını yaz, çamaşırları biz asarız.')),
'2':('30-2-belge',H('Birine ödül ver.',232)+imza(1545)+A(1618,'Ekran görüntüsü al, doldur,<br>hikâyende etiketle.')),
'3':('30-3-koli',H('2026’dan kargo var.',232)+imza(1540)+A(1614,'Sen bu koliye ne koyardın?')),
'4':('30-4-perde',H('Perdenin arkasında<br>kim var?',244)+'<div style="position:absolute;left:0;top:1260px;width:1080px;height:660px;background:linear-gradient(transparent,#140204d8 28%,#140204e6)"></div>'+imza(1400)+A(1474,'Kulis’te takma adınla sohbet edersin, fotoğrafın perdenin arkasında durur. İkiniz de isterseniz perde açılır.'))}
if __name__=='__main__':
    if sys.argv[1]=='d':dokular()
    else:[birlestir(*U[n]) for n in sys.argv[2:]]
