import sys;from ortak import *
from g29 import d,kutu,H,A
def dokular():
    Z=[]
    # 1: yaka etiketi
    Z.append((kutu(0,0,800,560,'background:#fffdf8;border-radius:44px;overflow:hidden;text-align:center',d('background:#c43a26;color:#fff6ea;padding:26px 0 24px;font:700 110px/110px OS;letter-spacing:6px','MERHABA')+d('font:600 50px/64px BC;color:#c43a26;margin-top:14px','benim adım')+d('font:700 150px/150px CV;color:#1b2340;margin-top:18px;transform:rotate(-3deg)','<s style="text-decoration-thickness:9px">Berna</s> Benna')),800,560,f'{O}/d-yaka.png',True,2))
    # 2: kaset etiketi, doldurulup paylaşılır
    cz=lambda w:f'<span style="display:inline-block;border-bottom:4px dotted #7d6a58;width:{w}px;height:58px"></span>'
    Z.append((kutu(0,0,800,300,'background:#f8efdb;border-radius:18px;color:#2b1f18;padding:20px 40px;border-top:26px solid #e2553b',d('font:600 46px/62px BC',f'En uzun ses kaydını atan: {cz(290)}')+d('font:600 46px/62px BC;margin-top:12px',f'Süresi: {cz(150)} dk')+d('font:600 46px/62px BC;margin-top:12px',f'Özeti: {cz(560)}')),800,300,f'{O}/d-kas.png',True,2))
    # 3: priz etiketleri
    for i,t in enumerate(('Şarjı hep<br>%3 olan','Aletini geri<br>vermeyen','Powerbank’i<br>boş gezen','Gece takıp<br>fişi unutan')):
        Z.append((f'<div style="width:330px;height:150px;background:#fdf3d8;color:#2b1f18;font:700 50px/54px BC;text-align:center;padding-top:20px;border-left:16px solid #e2553b">{t}</div>',330,150,f'{O}/d-p{i}.png',False,2))
    # 4: istek kartı
    Z.append((kutu(0,0,760,560,'background:#f7eedb;color:#33231a;padding:40px 54px;border:10px double #8c2a1c',d('font:700 72px/80px OS;letter-spacing:6px;color:#8c2a1c;text-align:center','İSTEK KARTI')
      +d('font:600 50px/60px BC;margin-top:30px','Şarkı: <span style="font:700 72px/60px CV;color:#1b2340">bizim şarkı</span>')+d('font:600 50px/60px BC;margin-top:26px','Kime: <span style="font:700 72px/60px CV;color:#1b2340">o bilir</span>')+d('font:600 50px/60px BC;margin-top:26px','İsteyen: <span style="font:700 72px/60px CV;color:#1b2340"><s>Se</s> boş ver</span>')),760,560,f'{O}/d-is.png',False,2))
    cek(Z)
U={'1':('04-1-yaka',H('Adını en kötü<br>kim, nasıl yazdı?',240,92)+imza(1470)+A(1544,'Bize yaz. Kahve bardakları da olur.')),
'2':('04-2-kaset',H('Grubun podcast’çisi<br>kim?',240,92)+imza(1500)+A(1574,'Ekran görüntüsü al, doldur, bizi etiketle.')),
'3':('04-3-priz',H('Bu dört kişi<br>her evde var.',236,92)+imza(1570)+A(1642,'Şarj aletini geri vermeyeni etiketle.')),
'4':('04-4-istek',H('Radyoda diyemediğini<br>Kulis’e yaz.',246,88)+imza(1490)+A(1564,'Takma adınla yazarsın,<br>gerçek adın görünmez.'))}
if __name__=='__main__':
    if sys.argv[1]=='d':dokular()
    else:[birlestir(*U[n]) for n in sys.argv[2:]]
