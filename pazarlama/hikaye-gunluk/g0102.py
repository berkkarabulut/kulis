import sys;from ortak import *
from g29 import d,kutu,H,A
def dokular():
    Z=[]
    # 1: buzdolabı notu
    Z.append((kutu(0,0,520,560,'background:#fdf8ec;color:#26313f;text-align:center;padding-top:70px;background-image:repeating-linear-gradient(#0000 0 78px,#9cc4dd88 78px 81px)',d('font:700 96px/104px CV','Son börek<br>benim.')+d('font:700 78px/86px CV;color:#b32222;margin-top:22px','Saydım.')+d('font:700 60px/66px CV;margin-top:26px;text-align:right;padding-right:50px','Annen')),520,560,f'{O}/b-not.png',False,2))
    s=lambda n,c,t:Z.append((f'<div style="width:300px;height:300px;font:900 270px/300px PF;color:{c};text-align:center">{t}</div>',300,300,f'{O}/b-h{n}.png',True,2))
    # 2: tutanak, doldurulup paylaşılır
    cz=lambda w,h=76:f'<div style="border-bottom:4px dotted #6b7686;height:{h}px;width:{w}px"></div>'
    r=lambda a,b:d('margin-top:30px;font:600 46px/52px BC;color:#1d2a44;letter-spacing:.5px',a)+b
    kc=lambda t:f'<span style="display:inline-block;margin-right:34px;font:500 44px/60px BC;color:#26313f"><i style="display:inline-block;width:38px;height:38px;border:4px solid #1d2a44;border-radius:6px;vertical-align:-6px;margin-right:12px"></i>{t}</span>'
    Z.append((kutu(0,0,780,1080,'background:#fbf9f1;color:#1d2a44;padding:58px 62px',
      d('text-align:center;font:700 82px/86px OS;letter-spacing:1px','“BİR ŞEY YOK”')+d('text-align:center;font:500 58px/70px OS;letter-spacing:6px;border-bottom:7px double #1d2a44;padding-bottom:20px','TUTANAĞI')
      +r('“Bir şey yok” diyen:',cz(656,66))+r('Aslında olan:',cz(656,66)+cz(656))+r('Nasıl anlaşıldı:',d('margin-top:12px',kc('Kapıyı çarptı')+kc('“İyi” dedi')+'<br>'+kc('Fazla sessizdi')+kc('Bulaşık yıkadı')))+r('Barışma tarihi:',cz(420,60))
      +'<div style="position:absolute;right:52px;bottom:38px;width:200px;height:200px;border:9px solid #b3262acc;border-radius:50%;transform:rotate(-14deg);color:#b3262acc;font:700 44px/46px OS;text-align:center;padding-top:50px">VAR<br>BİR ŞEY</div>'),780,1080,f'{O}/b-tut.png',False,2))
    # 3: pizza bayrakları
    for i,t in enumerate(('Son dilimi<br>soran','Kenarını<br>bırakan','“Bir ısırık<br>alayım” diyen','Parasını<br>hâlâ atmayan')):
        Z.append((f'<div style="width:330px;height:150px;background:#fff6e4;border:7px solid #b3231b;border-radius:14px;color:#3a1712;font:700 50px/54px BC;text-align:center;padding-top:14px">{t}</div>',330,150,f'{O}/b-p{i}.png',True,2))
    # 4: yastık nakışı
    Z.append((f'<div style="width:900px;height:560px;text-align:center;color:#c8553d;font:italic 600 118px/124px CT;padding-top:84px;-webkit-text-stroke:3px #c8553d">Bu yastık<br>çok şey<br>duydu.</div>',900,560,f'{O}/b-yas.png',True,2))
    cek(Z)
U={'1':('02-1-buzdolabi',H('Sizin evde en çok<br>ne yüzünden kavga çıkar?',232,84)+imza(1490)+A(1565,'Bize yaz. Anneni ele vermeyiz.')),
'2':('02-2-tutanak',H('Tutanağı sen tut.',236,92)+imza(1622)+A(1690,'Ekran görüntüsü al, doldur, bizi etiketle.')),
'3':('02-3-pizza',H('Sizin grupta<br>hangisi kim?',236,92)+imza(1500)+A(1574,'Parayı atmayanı etiketle. O biliyor.')),
'4':('02-4-yastik',H('Yastık cevap vermez.<br>Kulis verir.',246)+imza(1420)+A(1494,'Kulis’e yaz, içinde durmasın.<br>Takma adınla yazarsın, gerçek adın görünmez.'))}
if __name__=='__main__':
    if sys.argv[1]=='d':dokular()
    else:[birlestir(*U[n]) for n in sys.argv[2:]]
