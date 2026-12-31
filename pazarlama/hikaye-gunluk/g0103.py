import sys;from ortak import *
from g29 import d,kutu,H,A
def dokular():
    Z=[]
    # 1: gazete köşesi (pazar bulmacası)
    ka=[('5 harfli:','“Beş dakika daha”nın bittiği saat'),('4 harfli:','Pazar günü yapılan plan'),('7 harfli:','Akşam 9’da gelen his')]
    hc=lambda n:''.join('<i style="display:inline-block;width:66px;height:66px;border:4px solid #1f1b18;margin-right:-4px;background:#fffdf6"></i>' for _ in range(n))
    Z.append((kutu(0,0,860,900,'background:#efe8d6;color:#1f1b18;padding:40px 52px',d('font:900 92px/96px PF;text-align:center','Pazar Bulmacası')+d('font:400 34px/44px OT;text-align:center;border-top:3px solid;border-bottom:3px solid;margin:14px 0 8px;letter-spacing:3px','CEVABI HEPİMİZ BİLİYORUZ')
      +''.join(d('margin-top:26px;font:400 48px/54px OT',f'<b>{a}</b> {b}')+d('margin-top:12px;height:70px',hc(n)) for (a,b),n in zip(ka,(5,4,7)))),860,900,f'{O}/c-bul.png',False,2))
    # 2: peçete
    Z.append((kutu(0,0,500,250,'text-align:center;color:#7d2a1c;font:700 70px/76px CV;padding-top:30px','Fincanımda<br>bu çıktı:'),500,250,f'{O}/c-pec.png',True,2))
    # 3: anahtar etiketleri
    for i,t in enumerate(('Kapıda<br>kalan','Yedeği<br>komşuda','Çantanın<br>dibinde arayan','“Anne kapıyı<br>aç” diyen')):
        Z.append((f'<div style="width:300px;height:190px;background:#f6e7c8;border-radius:24px;color:#38200f;font:700 50px/52px BC;text-align:center;display:flex;align-items:center;justify-content:center;border:5px solid #b48a4a">{t}</div>',300,190,f'{O}/c-a{i}.png',True,2))
    Z.append((f'<div style="width:900px;height:130px;font:700 100px/130px OS;letter-spacing:10px;color:#f3d9a4;text-align:center">ANAHTARLAR</div>',900,130,f'{O}/c-bas.png',True,2))
    # 4: günlük kapağı
    Z.append((kutu(0,0,640,300,'text-align:center;color:#f0c777;font:italic 700 92px/104px PF;padding-top:30px','Sevgili<br>günlük'),640,300,f'{O}/c-gun.png',True,2))
    cek(Z)
U={'1':('03-1-bulmaca',H('Bugün kaçta kalktın?',240,92)+imza(1500)+A(1574,'Dürüst yaz.')),
'2':('03-2-bos-fincan',H('Falını kendin çiz.',240,92)+imza(1590)+A(1660,'Ekran görüntüsü al, çiz, bizi etiketle.')),
'3':('03-3-anahtarlar',H('Sen hangisisin?',240,92)+imza(1500)+A(1574,'Kapıda kalan arkadaşını etiketle.')),
'4':('03-4-gunluk',H('Bu kilidi annen<br>tokayla açıyor.',246)+imza(1470)+A(1544,'Kulis’e yaz, içinde durmasın.<br>Takma adınla yazarsın, gerçek adın görünmez.'))}
if __name__=='__main__':
    if sys.argv[1]=='d':dokular()
    else:[birlestir(*U[n]) for n in sys.argv[2:]]
